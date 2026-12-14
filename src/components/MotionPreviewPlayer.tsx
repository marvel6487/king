import { Film } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { RawClipItem } from '../data/studioData';

interface MotionPreviewPlayerProps {
  clip: RawClipItem;
  isPlaying: boolean;
  gradeMode: 'graded' | 'raw';
  progress?: number; // 0..1 when scrubbed in lightbox
  className?: string;
}

export function MotionPreviewPlayer({
  clip,
  isPlaying,
  gradeMode,
  progress,
  className = '',
}: MotionPreviewPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgContainerRef = useRef<HTMLDivElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  // Procedural 60fps canvas cinema renderer for kinetic-strobe & neon-tunnel clips
  useEffect(() => {
    if (!clip.proceduralKind) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    let phase = (progress ?? 0) * 12;

    const renderFrame = (t: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Base dark stage
      ctx.fillStyle = gradeMode === 'raw' ? '#1c1d20' : '#08080a';
      ctx.fillRect(0, 0, w, h);

      if (clip.proceduralKind === 'kinetic-strobe') {
        const barCount = 9;
        for (let i = 0; i < barCount; i++) {
          const norm = i / (barCount - 1);
          const sweep = Math.sin(t * 2.2 + i * 0.55);
          const x = w * (0.12 + norm * 0.76) + sweep * 26;
          const intensity = 0.25 + 0.75 * Math.max(0, Math.cos(t * 2.6 - i * 0.65));

          const grad = ctx.createLinearGradient(x, 0, x, h);
          const crimsonAlpha = gradeMode === 'raw' ? intensity * 0.35 : intensity * 0.92;
          const coreColor =
            gradeMode === 'raw'
              ? `rgba(210, 195, 200, ${crimsonAlpha})`
              : `rgba(255, 42, 95, ${crimsonAlpha})`;
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.2, coreColor);
          grad.addColorStop(0.5, `rgba(255, 255, 255, ${intensity * (gradeMode === 'raw' ? 0.35 : 0.8)})`);
          grad.addColorStop(0.8, coreColor);
          grad.addColorStop(1, 'rgba(0,0,0,0)');

          ctx.fillStyle = grad;
          ctx.fillRect(x - 6, h * 0.12, 12, h * 0.76);

          // Floor reflection pool
          const floorGrad = ctx.createRadialGradient(x, h * 0.88, 2, x, h * 0.88, 120);
          floorGrad.addColorStop(0, `rgba(255, 42, 95, ${intensity * (gradeMode === 'raw' ? 0.12 : 0.36)})`);
          floorGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = floorGrad;
          ctx.fillRect(x - 120, h * 0.75, 240, h * 0.25);
        }

        // Studio silhouette rig
        ctx.fillStyle = gradeMode === 'raw' ? '#2a2b2e' : '#050506';
        ctx.fillRect(w * 0.45, h * 0.62, w * 0.1, h * 0.28);
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.57, 26, 0, Math.PI * 2);
        ctx.fill();
      } else if (clip.proceduralKind === 'neon-tunnel') {
        const cx = w * 0.5 + Math.sin(t * 1.1) * 32;
        const cy = h * 0.48 + Math.cos(t * 0.8) * 14;
        const archCount = 14;

        for (let i = 0; i < archCount; i++) {
          const z = ((i / archCount + t * 0.28) % 1);
          const scale = Math.pow(z, 1.9);
          const rx = w * 0.68 * scale;
          const ry = h * 0.56 * scale;
          const alpha = Math.min(1, z * 1.6) * (1 - z * 0.2);

          ctx.strokeStyle =
            i % 3 === 0
              ? gradeMode === 'raw'
                ? `rgba(215, 195, 200, ${alpha * 0.5})`
                : `rgba(255, 42, 95, ${alpha * 0.9})`
              : `rgba(255, 255, 255, ${alpha * (gradeMode === 'raw' ? 0.28 : 0.5)})`;
          ctx.lineWidth = Math.max(1, scale * 6);
          ctx.strokeRect(cx - rx * 0.5, cy - ry * 0.5, rx, ry);
        }

        // Horizon motion streak
        const streak = ctx.createLinearGradient(0, cy, w, cy);
        streak.addColorStop(0, 'rgba(255,42,95,0)');
        streak.addColorStop(0.5, gradeMode === 'raw' ? 'rgba(255,255,255,0.2)' : 'rgba(255,42,95,0.55)');
        streak.addColorStop(1, 'rgba(255,42,95,0)');
        ctx.fillStyle = streak;
        ctx.fillRect(0, cy - 1.5, w, 3);
      }
    };

    renderFrame(phase);

    if (!isPlaying || prefersReducedMotion) {
      return;
    }

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      phase += dt;
      renderFrame(phase);
      animId = requestAnimationFrame(loop);
    };
    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  }, [clip.proceduralKind, isPlaying, gradeMode, progress]);

  // Smooth GPU-composited camera pan/zoom on image plates while playing
  useEffect(() => {
    if (clip.proceduralKind) return;
    const el = imgContainerRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isPlaying || prefersReducedMotion) {
      el.style.transform = progress !== undefined
        ? `scale(${1.02 + progress * 0.06}) translate3d(${(progress - 0.5) * -14}px, 0, 0)`
        : 'scale(1) translate3d(0, 0, 0)';
      return;
    }

    let animId = 0;
    let start = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const zoom = 1.03 + Math.sin(elapsed * 0.7) * 0.035;
      const panX = Math.sin(elapsed * 0.55) * 10;
      const panY = Math.cos(elapsed * 0.45) * 4;
      el.style.transform = `scale(${zoom}) translate3d(${panX}px, ${panY}px, 0)`;
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(animId);
  }, [clip.proceduralKind, isPlaying, progress]);

  const gradeClass = gradeMode === 'raw' ? 'grade-raw-log' : 'grade-rec709';

  return (
    <div className={`relative overflow-hidden bg-[#121215] ${className}`}>
      {clip.proceduralKind ? (
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          className={`h-full w-full object-cover transition-[filter] duration-200 ${gradeClass}`}
        />
      ) : (
        <div
          ref={imgContainerRef}
          className={`h-full w-full will-change-transform transition-transform duration-300 ease-out ${gradeClass}`}
        >
          {!imgFailed && clip.imageSrc ? (
            <img
              src={clip.imageSrc}
              alt={`${clip.title} — ${clip.camera} ${clip.resolution} frame`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#18181c] via-[#101013] to-[#1d1116] p-6 text-center">
              <Film className="mb-2 h-8 w-8 text-[#FF2A5F]" aria-hidden="true" />
              <span className="text-sm font-medium text-white">{clip.title}</span>
              <span className="mt-1 text-xs text-zinc-400" style={{ fontFamily: 'var(--font-mono)' }}>
                {clip.camera} · {clip.resolution}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Subtle Optical Anamorphic Edge Scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25"
        aria-hidden="true"
      />
    </div>
  );
}
