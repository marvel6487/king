export type ClipCategory = 'Cinematography' | 'B-Roll' | 'Action' | 'Studio';

export interface RawClipItem {
  id: string;
  title: string;
  category: ClipCategory;
  resolution: string;
  fps: string;
  codec: string;
  camera: string;
  lens: string;
  duration: string;
  timecodeStart: string;
  imageSrc?: string;
  proceduralKind?: 'kinetic-strobe' | 'neon-tunnel';
  aspectNote: string;
  description: string;
}

export interface DesignWorkItem {
  id: string;
  title: string;
  discipline: '3D Animation' | 'Graphic Design' | 'Motion Identity';
  client: string;
  year: string;
  deliverables: string;
  imageSrc?: string;
  proceduralArt?: 'waveform-sculpture' | 'swiss-monograph';
  description: string;
  specs: string;
}

export const STUDIO_METRICS = [
  { value: '140+', label: 'Commercial & Brand Films' },
  { value: '480 TB', label: 'Curated Raw Footage Archive' },
  { value: '8K 60FPS', label: '12-Bit Cinema RAW Pipeline' },
  { value: 'LA · LDN · TYO', label: 'Global Production Network' },
] as const;

export const RAW_CLIPS: RawClipItem[] = [
  {
    id: 'clip-01',
    title: 'Shinjuku Rain Drift',
    category: 'Cinematography',
    resolution: '4K 60FPS',
    fps: '60 FPS',
    codec: 'RAW / LOG',
    camera: 'ARRI ALEXA 35',
    lens: 'Atlas Orion 40mm 2x Anamorphic',
    duration: '00:14',
    timecodeStart: '01:14:22:08',
    imageSrc: '/src/assets/images/clip_cyber_drift_1797243873014.jpg',
    aspectNote: '2.39:1 Scope',
    description:
      'Low-slung Russian Arm tracking shot captured on wet asphalt in Shinjuku at ISO 1600, preserving highlight roll-off across neon reflections.',
  },
  {
    id: 'clip-02',
    title: 'Bernese Ridge Ascent',
    category: 'Action',
    resolution: '8K 60FPS',
    fps: '60 FPS',
    codec: 'RED RAW',
    camera: 'RED V-RAPTOR 8K VV',
    lens: 'Leitz Thalia 30mm Prime',
    duration: '00:18',
    timecodeStart: '02:08:41:12',
    imageSrc: '/src/assets/images/clip_alpine_action_1797243873768.jpg',
    aspectNote: '1.85:1 Flat',
    description:
      'High-altitude cinema gimbal plate gliding over sunlit granite ridgelines at twilight with zero stabilization cropping.',
  },
  {
    id: 'clip-03',
    title: 'Calibre Obsidian Macro',
    category: 'Studio',
    resolution: '4K 120FPS',
    fps: '120 FPS',
    codec: 'ProRes 4444 XQ',
    camera: 'Phantom Flex4K',
    lens: 'Laowa 24mm Probe Macro',
    duration: '00:11',
    timecodeStart: '04:32:09:19',
    imageSrc: '/src/assets/images/clip_studio_macro_1797243873243.jpg',
    aspectNote: '16:9 Studio',
    description:
      'Motion-controlled macro pass capturing brushed titanium lugs emerging from high-viscosity obsidian fluid under synchronized crimson rim strobes.',
  },
  {
    id: 'clip-04',
    title: 'Brutalist Light Pavilion',
    category: 'B-Roll',
    resolution: '4K 24FPS',
    fps: '24 FPS',
    codec: 'RAW / LOG',
    camera: 'Sony VENICE 2 8K',
    lens: 'Cooke S7/i 50mm',
    duration: '00:22',
    timecodeStart: '06:19:50:03',
    imageSrc: '/src/assets/images/clip_architectural_broll_1797243874444.jpg',
    aspectNote: '1.90:1 Full Frame',
    description:
      'Atmospheric behind-the-scenes B-roll framed inside a cast-concrete warehouse as late afternoon shafts cut across haze.',
  },
  {
    id: 'clip-05',
    title: 'Crimson Strobe Rig Pass',
    category: 'Studio',
    resolution: '4K 60FPS',
    fps: '60 FPS',
    codec: 'RAW / LOG',
    camera: 'ARRI ALEXA Mini LF',
    lens: 'Zeiss Supreme Prime 35mm',
    duration: '00:12',
    timecodeStart: '08:04:17:21',
    proceduralKind: 'kinetic-strobe',
    aspectNote: '16:9 Anamorphic',
    description:
      'Synchronized DMX light-bar sweep inside a darkened cyclorama stage, engineered for high-contrast commercial title sequences.',
  },
  {
    id: 'clip-06',
    title: 'Vector Velocity Corridor',
    category: 'Action',
    resolution: '6K 60FPS',
    fps: '60 FPS',
    codec: 'BRAW 12:1',
    camera: 'RED KOMODO-X',
    lens: 'Laowa 12mm Zero-D',
    duration: '00:16',
    timecodeStart: '09:47:33:14',
    proceduralKind: 'neon-tunnel',
    aspectNote: '2.39:1 Scope',
    description:
      'Ultra-wide perspective dolly run through rhythmic architectural light arches for automotive launch pacing tests.',
  },
];

export const DESIGN_WORKS: DesignWorkItem[] = [
  {
    id: 'work-01',
    title: 'Obsidian Resonance',
    discipline: '3D Animation',
    client: 'Vespera Audio Lab',
    year: '2026',
    deliverables: '4K 60FPS Motion Loop · Shader R&D',
    imageSrc: '/src/assets/images/art_3d_monolith_1797243874615.jpg',
    specs: 'Cinema 4D · Octane Spectral Render · Custom Dispersion Glass',
    description:
      'Interlocking brushed chrome and refractive obsidian rings sculpted to visualize acoustic phase alignment for a flagship spatial speaker launch.',
  },
  {
    id: 'work-02',
    title: 'Monolith Vol. 1 Identity',
    discipline: 'Graphic Design',
    client: 'Kunsthalle Zurich Press',
    year: '2026',
    deliverables: 'Editorial Monograph · Exhibition Posters · Foil Packaging',
    imageSrc: '/src/assets/images/art_brand_identity_1797243876915.jpg',
    specs: 'Swiss Grid System · Blind Deboss · Crimson Metallic Foil',
    description:
      'Tactile print identity pairing raw dyed slate paper stocks with sharp Swiss typographic proportions and minimalist crimson foil accents.',
  },
  {
    id: 'work-03',
    title: 'Harmonic Field Study',
    discipline: 'Motion Identity',
    client: 'Kinetix Generative Labs',
    year: '2026',
    deliverables: 'Real-Time WebGL Visuals · Stage LED Pack',
    proceduralArt: 'waveform-sculpture',
    specs: 'Custom GLSL Displacement · 60FPS Audio-Reactive Mesh',
    description:
      'Procedural parametric wave arrays driven by sub-bass frequency envelopes, deployed across 18-meter festival stage screens.',
  },
  {
    id: 'work-04',
    title: 'Nocturne Type Architecture',
    discipline: 'Graphic Design',
    client: 'Tokyo Film Retrospective',
    year: '2025',
    deliverables: 'Key Art Series · Title Sequence · OOH Posters',
    proceduralArt: 'swiss-monograph',
    specs: 'Vector Geometry · Custom Modular Display Stencil',
    description:
      'High-contrast poster architecture built around optical aperture ratios, asymmetric grids, and crisp crimson focal geometry.',
  },
];
