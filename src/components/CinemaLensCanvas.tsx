import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface CinemaLensCanvasProps {
  exploded: boolean;
  apertureClosed: boolean;
}

const _dummyPos = new THREE.Vector3();
const _dummyScale = new THREE.Vector3(1, 1, 1);
const _dummyQuat = new THREE.Quaternion();
const _dummyMat4 = new THREE.Matrix4();
const _euler = new THREE.Euler();

function createLensMarkingsTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#151619';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle brushed metal horizontal striations
    for (let y = 0; y < canvas.height; y += 3) {
      const alpha = (y % 6 === 0 ? 0.03 : 0.015);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect(0, y, canvas.width, 1);
    }

    // Center crimson hairline accent band
    ctx.fillStyle = '#FF2A5F';
    ctx.fillRect(0, 224, canvas.width, 6);

    // Precision tick marks along the circumference
    const totalTicks = 96;
    for (let i = 0; i < totalTicks; i++) {
      const x = (i / totalTicks) * canvas.width;
      const isMajor = i % 8 === 0;
      ctx.fillStyle = isMajor ? '#FFFFFF' : 'rgba(255, 255, 255, 0.42)';
      ctx.fillRect(x, isMajor ? 148 : 172, isMajor ? 4 : 2, isMajor ? 56 : 32);
    }

    // Engraved focal length & T-stop markings
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 42px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    const stops = ['T1.4', 'T2', 'T2.8', 'T4', 'T5.6', 'T8', 'T11', 'T16'];
    stops.forEach((label, idx) => {
      const x = ((idx + 0.5) / stops.length) * canvas.width;
      ctx.fillText(label, x, 122);
    });

    ctx.fillStyle = '#FF2A5F';
    ctx.font = '700 38px "Outfit", sans-serif';
    ctx.fillText('KADENCE ANAMORPHIC 35MM 2X', canvas.width * 0.28, 345);
    ctx.fillText('8K CINE PRIME · T1.4', canvas.width * 0.78, 345);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '500 28px "JetBrains Mono", monospace';
    const distances = ['1.5ft', '2ft', '3ft', '5ft', '10ft', '25ft', '50ft', '∞'];
    distances.forEach((d, idx) => {
      const x = ((idx + 0.5) / distances.length) * canvas.width;
      ctx.fillText(d, x, 430);
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = maxAniso;
  texture.needsUpdate = true;
  return texture;
}

export function CinemaLensCanvas({ exploded, apertureClosed }: CinemaLensCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const explodedRef = useRef(exploded);
  const apertureRef = useRef(apertureClosed);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    explodedRef.current = exploded;
  }, [exploded]);

  useEffect(() => {
    apertureRef.current = apertureClosed;
  }, [apertureClosed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Probe software WebGL via renderer string
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'pan-y';
    container.appendChild(canvas);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglUnavailable(true);
    };
    const handleContextRestored = () => {
      setWebglUnavailable(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0a, 0.042);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 7.6);

    // Procedural Studio Reflection Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // 3-Point Warm/Cool + Crimson Rim Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xc2d4ff, 0x16141a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.4);
    keyLight.position.set(4.5, 5.5, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xff2a5f, 16, 16, 1.8);
    rimLight.position.set(-3.8, -1.6, 2.2);
    scene.add(rimLight);

    const coolBackLight = new THREE.DirectionalLight(0x6da8ff, 1.25);
    coolBackLight.position.set(-4, 4, -5);
    scene.add(coolBackLight);

    // Disposables registry
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      materials.push(m);
      return m;
    };

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const markingsTex = createLensMarkingsTexture(maxAniso);
    textures.push(markingsTex);

    // Shared PBR Material Library (varied roughness & metalness across adjacent parts)
    const anodizedMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x141518,
        metalness: 0.78,
        roughness: 0.46,
      })
    );
    const titaniumMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xbec4cf,
        metalness: 0.94,
        roughness: 0.19,
        anisotropy: 0.85,
        clearcoat: 0.25,
      })
    );
    const markingsMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: markingsTex,
        metalness: 0.65,
        roughness: 0.34,
      })
    );
    const crimsonAccentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff2a5f,
        emissive: 0xff2a5f,
        emissiveIntensity: 0.65,
        metalness: 0.45,
        roughness: 0.22,
      })
    );
    const irisBladeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x1e1f24,
        metalness: 0.88,
        roughness: 0.32,
        side: THREE.DoubleSide,
      })
    );
    const opticalGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xeaf4ff,
        metalness: 0.05,
        roughness: 0.04,
        transmission: isSoftwareGl ? 0 : 0.92,
        transparent: true,
        opacity: isSoftwareGl ? 0.32 : 1,
        ior: 1.72,
        thickness: 0.85,
        attenuationColor: new THREE.Color(0xff4d7a),
        attenuationDistance: 4.5,
        iridescence: 0.78,
        iridescenceIOR: 1.38,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        depthWrite: isSoftwareGl ? false : true,
      })
    );
    const innerGlassMat = trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xd0e6ff,
        metalness: 0.05,
        roughness: 0.06,
        transmission: isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 1,
        ior: 1.56,
        thickness: 0.45,
        iridescence: 0.55,
        clearcoat: 1.0,
        depthWrite: false,
      })
    );

    // Master Root Group (placed slightly right on wide screens via camera/group offset)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const lensAssembly = new THREE.Group();
    // Orient lens slightly facing viewer at a dramatic 3/4 cinema angle
    lensAssembly.rotation.set(0.24, -0.42, 0.08);
    rootGroup.add(lensAssembly);

    // 1. Rear Mount & Stepped Housing (LatheGeometry)
    const lathePoints = [
      new THREE.Vector2(0.75, -1.45),
      new THREE.Vector2(1.02, -1.45),
      new THREE.Vector2(1.06, -1.15),
      new THREE.Vector2(1.18, -1.12),
      new THREE.Vector2(1.22, -0.58),
      new THREE.Vector2(1.34, -0.52),
      new THREE.Vector2(1.34, -0.15),
      new THREE.Vector2(1.18, -0.15),
      new THREE.Vector2(1.18, -1.2),
      new THREE.Vector2(0.75, -1.2),
    ];
    const rearHousingGeo = trackGeo(new THREE.LatheGeometry(lathePoints, 64));
    rearHousingGeo.rotateX(Math.PI / 2);
    const rearHousing = new THREE.Mesh(rearHousingGeo, anodizedMat);
    rearHousing.castShadow = !isSoftwareGl;
    rearHousing.receiveShadow = !isSoftwareGl;
    lensAssembly.add(rearHousing);

    // 2. Brushed Titanium Mount Flange
    const rearFlangeGeo = trackGeo(new THREE.TorusGeometry(0.98, 0.045, 20, 64));
    const rearFlange = new THREE.Mesh(rearFlangeGeo, titaniumMat);
    rearFlange.position.z = -1.46;
    lensAssembly.add(rearFlange);

    // 3. Engraved Focal & T-Stop Barrel Ring (separable along Z in exploded mode)
    const barrelGroup = new THREE.Group();
    const barrelGeo = trackGeo(new THREE.CylinderGeometry(1.38, 1.38, 0.72, 64, 1, true));
    barrelGeo.rotateX(Math.PI / 2);
    const barrelMesh = new THREE.Mesh(barrelGeo, markingsMat);
    barrelGroup.add(barrelMesh);

    const barrelInnerGeo = trackGeo(new THREE.CylinderGeometry(1.24, 1.24, 0.72, 48, 1, true));
    barrelInnerGeo.rotateX(Math.PI / 2);
    const barrelInner = new THREE.Mesh(barrelInnerGeo, anodizedMat);
    barrelGroup.add(barrelInner);

    // Crimson witness ring
    const crimsonRingGeo = trackGeo(new THREE.TorusGeometry(1.385, 0.018, 16, 72));
    const crimsonRing = new THREE.Mesh(crimsonRingGeo, crimsonAccentMat);
    crimsonRing.position.z = 0.25;
    barrelGroup.add(crimsonRing);

    barrelGroup.position.z = 0.18;
    lensAssembly.add(barrelGroup);

    // 4. Instanced Knurled Focus Gear Teeth (48 radial ridges)
    const toothCount = 48;
    const toothGeo = trackGeo(new THREE.BoxGeometry(0.036, 0.048, 0.28));
    const gearTeeth = new THREE.InstancedMesh(toothGeo, titaniumMat, toothCount);
    for (let i = 0; i < toothCount; i++) {
      const angle = (i / toothCount) * Math.PI * 2;
      const r = 1.4;
      _dummyPos.set(Math.cos(angle) * r, Math.sin(angle) * r, -0.34);
      _euler.set(0, 0, angle);
      _dummyQuat.setFromEuler(_euler);
      _dummyMat4.compose(_dummyPos, _dummyQuat, _dummyScale);
      gearTeeth.setMatrixAt(i, _dummyMat4);
    }
    gearTeeth.computeBoundingSphere();
    lensAssembly.add(gearTeeth);

    // 5. Internal 7-Blade Mechanical Iris Diaphragm
    const irisGroup = new THREE.Group();
    irisGroup.position.z = 0.42;
    lensAssembly.add(irisGroup);

    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.lineTo(0.82, 0.14);
    bladeShape.lineTo(0.72, 0.56);
    bladeShape.lineTo(0.12, 0.36);
    bladeShape.closePath();

    const bladeGeo = trackGeo(
      new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.015,
        bevelEnabled: false,
      })
    );
    const bladeCount = 7;
    const irisBlades: THREE.Mesh[] = [];
    for (let i = 0; i < bladeCount; i++) {
      const pivot = new THREE.Group();
      const angle = (i / bladeCount) * Math.PI * 2;
      pivot.position.set(Math.cos(angle) * 0.92, Math.sin(angle) * 0.92, i * 0.003);
      pivot.rotation.z = angle + Math.PI * 0.72;
      const blade = new THREE.Mesh(bladeGeo, irisBladeMat);
      pivot.add(blade);
      irisGroup.add(pivot);
      irisBlades.push(blade);
    }

    // 6. Inner Condensing Optical Element
    const innerGlassGeo = trackGeo(new THREE.SphereGeometry(1.12, 48, 32, 0, Math.PI * 2, 0, 0.78));
    innerGlassGeo.rotateX(Math.PI / 2);
    const innerGlass = new THREE.Mesh(innerGlassGeo, innerGlassMat);
    innerGlass.position.z = 0.15;
    innerGlass.renderOrder = 2;
    lensAssembly.add(innerGlass);

    // 7. Front Matte-Box Bezel & Titanium Trim Ring (separates forward in exploded view)
    const frontBezelGroup = new THREE.Group();
    frontBezelGroup.position.z = 0.85;
    lensAssembly.add(frontBezelGroup);

    const bezelGeo = trackGeo(new THREE.TorusGeometry(1.36, 0.09, 24, 64));
    const bezelMesh = new THREE.Mesh(bezelGeo, anodizedMat);
    frontBezelGroup.add(bezelMesh);

    const titaniumTrimGeo = trackGeo(new THREE.TorusGeometry(1.3, 0.025, 16, 64));
    const titaniumTrim = new THREE.Mesh(titaniumTrimGeo, titaniumMat);
    titaniumTrim.position.z = 0.07;
    frontBezelGroup.add(titaniumTrim);

    // 8. Front Convex Sapphire Optical Glass Element
    const frontGlassGeo = trackGeo(new THREE.SphereGeometry(1.42, 64, 40, 0, Math.PI * 2, 0, 0.82));
    frontGlassGeo.rotateX(Math.PI / 2);
    const frontGlass = new THREE.Mesh(frontGlassGeo, opticalGlassMat);
    frontGlass.position.z = 0.08;
    frontGlass.renderOrder = 5;
    frontBezelGroup.add(frontGlass);

    // 9. Outer Floating Orbital Gimbal Rings
    const outerGimbalGeo = trackGeo(new THREE.TorusGeometry(2.15, 0.014, 12, 96));
    const outerGimbal = new THREE.Mesh(outerGimbalGeo, titaniumMat);
    outerGimbal.rotation.set(0.55, 0.4, 0.15);
    rootGroup.add(outerGimbal);

    const crimsonArcGeo = trackGeo(new THREE.TorusGeometry(1.86, 0.012, 12, 84, Math.PI * 1.15));
    const crimsonArc = new THREE.Mesh(crimsonArcGeo, crimsonAccentMat);
    crimsonArc.rotation.set(-0.4, 0.6, 0.25);
    rootGroup.add(crimsonArc);

    // 10. Subtle Floating Studio Dust / Optical Particles (InstancedMesh)
    const moteCount = 42;
    const moteGeo = trackGeo(new THREE.OctahedronGeometry(0.022, 0));
    const moteMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.35,
      })
    );
    const motes = new THREE.InstancedMesh(moteGeo, moteMat, moteCount);
    const moteData: Array<{ x: number; y: number; z: number; speed: number; phase: number; s: number }> = [];
    for (let i = 0; i < moteCount; i++) {
      const radius = 2.4 + (i % 7) * 0.38;
      const theta = (i / moteCount) * Math.PI * 2;
      const phi = ((i * 1.618) % 1) * Math.PI - Math.PI * 0.5;
      moteData.push({
        x: Math.cos(theta) * Math.cos(phi) * radius,
        y: Math.sin(phi) * radius * 0.75,
        z: Math.sin(theta) * Math.cos(phi) * radius * 0.7,
        speed: 0.35 + (i % 5) * 0.12,
        phase: i * 0.7,
        s: 0.65 + (i % 4) * 0.25,
      });
    }
    motes.frustumCulled = false;
    scene.add(motes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Cursor & Drag Interaction State
    let targetPointerX = 0;
    let targetPointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let userOrbitX = 0;
    let userOrbitY = 0;
    let smoothOrbitX = 0;
    let smoothOrbitY = 0;

    // Damped component states
    let explodeFactor = explodedRef.current ? 1 : 0;
    let irisFactor = apertureRef.current ? 1 : 0;

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetPointerX = THREE.MathUtils.clamp(nx, -1, 1);
      targetPointerY = THREE.MathUtils.clamp(ny, -1, 1);

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        userOrbitY += dx * 0.008;
        userOrbitX = THREE.MathUtils.clamp(userOrbitX + dy * 0.006, -0.7, 0.7);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);

    // Responsive positioning: shift 3D centerpiece slightly right on wide desktop split
    const updateResponsivePlacement = (w: number, h: number) => {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (w >= 1024) {
        rootGroup.position.set(1.55, 0.05, 0);
        rootGroup.scale.setScalar(1.0);
      } else if (w >= 640) {
        rootGroup.position.set(0.65, -0.35, 0);
        rootGroup.scale.setScalar(0.84);
      } else {
        rootGroup.position.set(0, -0.7, 0);
        rootGroup.scale.setScalar(0.72);
      }
    };
    updateResponsivePlacement(width, height);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      updateResponsivePlacement(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Frame Loop with Software-WebGL Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Exponential damping for pointer parallax & manual drag
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 5.5, delta);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 5.5, delta);
      smoothOrbitX = THREE.MathUtils.damp(smoothOrbitX, userOrbitX, 6.5, delta);
      smoothOrbitY = THREE.MathUtils.damp(smoothOrbitY, userOrbitY, 6.5, delta);

      const motionScale = prefersReducedMotion ? 0 : 1;
      const floatY = Math.sin(elapsed * 0.9) * 0.08 * motionScale;
      const idleSpin = Math.sin(elapsed * 0.4) * 0.08 * motionScale;

      lensAssembly.position.y = floatY;
      lensAssembly.rotation.x = 0.22 + smoothPointerY * 0.22 + smoothOrbitX;
      lensAssembly.rotation.y = -0.44 + smoothPointerX * 0.34 + smoothOrbitY + idleSpin;
      lensAssembly.rotation.z = 0.06 - smoothPointerX * 0.08;

      // Exploded Optical Inspection animation
      const targetExplode = explodedRef.current ? 1 : 0;
      explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 6, delta);
      rearHousing.position.z = -explodeFactor * 0.65;
      rearFlange.position.z = -1.46 - explodeFactor * 0.85;
      barrelGroup.position.z = 0.18 + explodeFactor * 0.12;
      irisGroup.position.z = 0.42 + explodeFactor * 0.58;
      innerGlass.position.z = 0.15 + explodeFactor * 0.35;
      frontBezelGroup.position.z = 0.85 + explodeFactor * 1.15;

      // Iris Aperture blades animation (T1.4 open -> T5.6 closed)
      const targetIris = apertureRef.current ? 1 : 0;
      irisFactor = THREE.MathUtils.damp(irisFactor, targetIris, 8, delta);
      for (let i = 0; i < irisBlades.length; i++) {
        irisBlades[i].rotation.z = -irisFactor * 0.42;
      }

      // Orbital gimbals counter-rotation
      outerGimbal.rotation.z = 0.15 + elapsed * 0.12 * motionScale + smoothPointerX * 0.15;
      outerGimbal.rotation.x = 0.55 + smoothPointerY * 0.12;
      crimsonArc.rotation.z = 0.25 - elapsed * 0.18 * motionScale - smoothPointerX * 0.12;

      // Update floating bokeh motes without GC
      for (let i = 0; i < moteCount; i++) {
        const m = moteData[i];
        const drift = elapsed * m.speed * motionScale + m.phase;
        _dummyPos.set(
          m.x + Math.sin(drift) * 0.14 + (rootGroup.position.x * 0.6),
          m.y + Math.cos(drift * 0.8) * 0.14,
          m.z
        );
        _euler.set(drift * 0.4, drift * 0.6, 0);
        _dummyQuat.setFromEuler(_euler);
        _dummyScale.setScalar(m.s);
        _dummyMat4.compose(_dummyPos, _dummyQuat, _dummyScale);
        motes.setMatrixAt(i, _dummyMat4);
      }
      motes.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (prefersReducedMotion) {
        // Render only while transitions are settling, or keep calm low-frequency check
        if (Math.abs(explodeFactor - targetExplode) > 0.005 || Math.abs(irisFactor - targetIris) > 0.005) {
          frameId = requestAnimationFrame(tick);
        }
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    // If reduced motion is on, re-trigger frame renders whenever state changes
    const stateCheckInterval = prefersReducedMotion
      ? window.setInterval(() => {
          if (!disposed) tick();
        }, 120)
      : 0;

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      if (stateCheckInterval) clearInterval(stateCheckInterval);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div className="absolute inset-0 flex items-center justify-end pr-8 lg:pr-24 pointer-events-none opacity-80">
        <svg viewBox="0 0 360 360" className="h-80 w-80 lg:h-[460px] lg:w-[460px]" fill="none" aria-hidden="true">
          <circle cx="180" cy="180" r="160" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
          <circle cx="180" cy="180" r="128" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeDasharray="6 6" />
          <circle cx="180" cy="180" r="92" stroke="#FF2A5F" strokeWidth="2" />
          <circle cx="180" cy="180" r="54" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <circle cx="180" cy="180" r="18" fill="#FF2A5F" fillOpacity="0.25" stroke="#FF2A5F" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  return <div ref={mountRef} className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing" aria-hidden="true" />;
}
