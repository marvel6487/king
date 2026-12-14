import { Pause, Play, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DesignWorkItem, RawClipItem } from '../data/studioData';
import { ProceduralWaveformArt, SwissMonographArt } from './DesignGallery';
import { MotionPreviewPlayer } from './MotionPreviewPlayer';

export type ModalPayload =
  | { type: 'showreel' }
  | { type: 'clip'; clip: RawClipItem; initialGrade: 'graded' | 'raw' }
  | { type: 'design'; work: DesignWorkItem };

interface ShowreelModalProps {
  modal: ModalPayload | null;
  onClose: () => void;
}

const SHOWREEL_CHAPTERS = [
  { label: '01 · Anamorphic Night Speed', start: 0, accent: '#FF2A5F' },
  { label: '02 · Spectral 3D Glass', start: 0.25, accent: '#FFFFFF' },
  { label: '03 · Kinetic Strobe Stage', start: 0.5, accent: '#FF2A5F' },
  { label: '04 · Alpine Aerial Plates', start: 0.75, accent: '#D4D4D8' },
];

function ShowreelCanvasPlayer({
  isPlaying,
  progress,
  onProgressChange,
  muted,
}: {
  isPlaying: boolean;
  progress: number;
  onProgressChange: (next: number) => void;
  muted: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Subtle Web Audio cinema drone when unmuted & playing
  useEffect(() => {
    if (muted || !isPlaying) {
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.08);
      }
      return;
    }

    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!audioCtxRef.current) {
        const ctx = new AudioCtx();
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.value = 55;
        osc2.type = 'triangle';
        osc2.frequency.value = 110.5;
        filter.type = 'lowpass';
        filter.frequency.value = 210;
        gain.gain.value = 0;

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();
        audioCtxRef.current = ctx;
        gainNodeRef.current = gain;
      }

      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(0.055, audioCtxRef.current.currentTime, 0.15);
      }
    } catch {
      // AudioContext unavailable in restricted environments; visual reel continues uninterrupted
    }
  }, [muted, isPlaying]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
        gainNodeRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    let currentProgress = progress;

    const render = (p: number) => {
      const w = canvas.width;
      const h = canvas.height;
      const t = p * 24;

      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, w, h);

      const chapterIdx = Math.min(3, Math.floor(p * 4));

      // Subtle widescreen cinema letterbox guides
      if (chapterIdx === 0) {
        // Anamorphic perspective tunnel + crimson horizon flares
        const cx = w * 0.5 + Math.sin(t * 0.9) * 40;
        const cy = h * 0.5;
        for (let i = 0; i < 16; i++) {
          const z = ((i / 16 + t * 0.18) % 1);
          const s = Math.pow(z, 1.85);
          ctx.strokeStyle = i % 4 === 0 ? `rgba(255,42,95,${0.85 * z})` : `rgba(255,255,255,${0.4 * z})`;
          ctx.lineWidth = 1 + s * 4;
          ctx.strokeRect(cx - (w * 0.65 * s) / 2, cy - (h * 0.55 * s) / 2, w * 0.65 * s, h * 0.55 * s);
        }
      } else if (chapterIdx === 1) {
        // Spectral 3D orbital rings
        const cx = w * 0.5;
        const cy = h * 0.5;
        for (let r = 0; r < 7; r++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * 0.35 + r * 0.45);
          ctx.strokeStyle = r % 2 === 0 ? 'rgba(255, 42, 95, 0.8)' : 'rgba(255, 255, 255, 0.45)';
          ctx.lineWidth = r % 2 === 0 ? 3 : 1.5;
          ctx.beginPath();
          ctx.ellipse(0, 0, 120 + r * 28, 56 + r * 14, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else if (chapterIdx === 2) {
        // Kinetic DMX light columns
        for (let i = 0; i < 12; i++) {
          const x = w * (0.08 + (i / 11) * 0.84);
          const pulse = 0.2 + 0.8 * Math.max(0, Math.sin(t * 2.4 - i * 0.5));
          const grad = ctx.createLinearGradient(x, 0, x, h);
          grad.addColorStop(0, 'rgba(0,0,0,0)');
          grad.addColorStop(0.5, `rgba(255, 42, 95, ${pulse})`);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(x - 5, 40, 10, h - 80);
        }
      } else {
        // Layered alpine ridge wave synthesis
        for (let layer = 0; layer < 5; layer++) {
          ctx.beginPath();
          const baseY = h * (0.45 + layer * 0.1);
          ctx.moveTo(0, h);
          for (let x = 0; x <= w; x += 24) {
            const ridge = Math.sin(x * 0.008 + t * 0.6 + layer) * 38 + Math.cos(x * 0.02 - layer) * 18;
            ctx.lineTo(x, baseY + ridge);
          }
          ctx.lineTo(w, h);
          ctx.closePath();
          ctx.fillStyle = layer === 2 ? 'rgba(255,42,95,0.22)' : `rgba(255,255,255,${0.05 + layer * 0.04})`;
          ctx.fill();
        }
      }

      // Subtle cinema frame reticle
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      ctx.strokeRect(36, 28, w - 72, h - 56);
    };

    render(currentProgress);

    if (!isPlaying || prefersReducedMotion) return;

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      currentProgress = (currentProgress + dt / 24) % 1;
      onProgressChange(currentProgress);
      render(currentProgress);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(animId);
  }, [isPlaying]);

  return (
    <canvas
      ref={canvasRef}
      width={1280}
      height={720}
      className="h-full w-full object-cover"
    />
  );
}

export function ShowreelModal({ modal, onClose }: ShowreelModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [muted, setMuted] = useState(true);
  const [gradeMode, setGradeMode] = useState<'graded' | 'raw'>('graded');
  const [splitCompare, setSplitCompare] = useState(false);
  const [wipePercent, setWipePercent] = useState(50);

  useEffect(() => {
    if (!modal) return;
    setIsPlaying(true);
    setProgress(0);
    setSplitCompare(false);
    setWipePercent(50);
    if (modal.type === 'clip') {
      setGradeMode(modal.initialGrade);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [modal, onClose]);

  if (!modal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio Media Inspector"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#101013] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div className="min-w-0 pr-4">
            <h3
              className="truncate text-lg font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {modal.type === 'showreel'
                ? 'KADENCE 2026 Studio Showreel'
                : modal.type === 'clip'
                ? modal.clip.title
                : modal.work.title}
            </h3>
            <p
              className="mt-0.5 truncate text-xs text-zinc-400 tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {modal.type === 'showreel'
                ? '4K 60FPS MASTER · ANAMORPHIC & 3D REEL'
                : modal.type === 'clip'
                ? `${modal.clip.camera} · ${modal.clip.lens} · ${modal.clip.resolution} · ${modal.clip.codec}`
                : `${modal.work.discipline} · ${modal.work.client} · ${modal.work.year}`}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#161619] text-zinc-200 transition-colors hover:border-white/35 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Viewport */}
        <div className="relative aspect-video w-full bg-black overflow-hidden">
          {modal.type === 'showreel' && (
            <>
              <ShowreelCanvasPlayer
                isPlaying={isPlaying}
                progress={progress}
                onProgressChange={setProgress}
                muted={muted}
              />
              <div className="pointer-events-none absolute bottom-5 left-6 right-6 flex items-center justify-between text-xs text-white/80" style={{ fontFamily: 'var(--font-mono)' }}>
                <span>
                  {SHOWREEL_CHAPTERS[Math.min(3, Math.floor(progress * 4))]?.label}
                </span>
                <span className="tabular-nums">
                  {String(Math.floor(progress * 24)).padStart(2, '0')}s / 24s
                </span>
              </div>
            </>
          )}

          {modal.type === 'clip' && (
            <div className="relative h-full w-full">
              {splitCompare ? (
                <>
                  {/* Base: Color Graded */}
                  <MotionPreviewPlayer
                    clip={modal.clip}
                    isPlaying={isPlaying}
                    gradeMode="graded"
                    progress={progress}
                    className="h-full w-full"
                  />
                  {/* Clipped Left: Raw LOG */}
                  <div
                    className="absolute inset-0"
                    style={{ clipPath: `inset(0 ${100 - wipePercent}% 0 0)` }}
                  >
                    <MotionPreviewPlayer
                      clip={modal.clip}
                      isPlaying={isPlaying}
                      gradeMode="raw"
                      progress={progress}
                      className="h-full w-full"
                    />
                  </div>
                  {/* Divider Line */}
                  <div
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#FF2A5F]"
                    style={{ left: `${wipePercent}%` }}
                  />
                  <div
                    className="pointer-events-none absolute top-4 left-4 text-[11px] font-medium text-white/90"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    RAW LOG
                  </div>
                  <div
                    className="pointer-events-none absolute top-4 right-4 text-[11px] font-medium text-[#FF2A5F]"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    REC.709 GRADED
                  </div>
                </>
              ) : (
                <MotionPreviewPlayer
                  clip={modal.clip}
                  isPlaying={isPlaying}
                  gradeMode={gradeMode}
                  progress={progress}
                  className="h-full w-full"
                />
              )}
            </div>
          )}

          {modal.type === 'design' && (
            <div className="h-full w-full">
              {modal.work.proceduralArt === 'waveform-sculpture' ? (
                <ProceduralWaveformArt />
              ) : modal.work.proceduralArt === 'swiss-monograph' ? (
                <SwissMonographArt />
              ) : (
                <img
                  src={modal.work.imageSrc}
                  alt={modal.work.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain bg-[#09090b]"
                />
              )}
            </div>
          )}
        </div>

        {/* Bottom Controls & Details */}
        <div className="border-t border-white/[0.08] bg-[#121215] px-5 py-4 sm:px-6">
          {modal.type === 'showreel' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#FF2A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#ff4070] cursor-pointer"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#18181c] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-white/30 cursor-pointer"
                  >
                    {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#FF2A5F]" />}
                    <span>{muted ? 'Unmute Score' : 'Audio On'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {SHOWREEL_CHAPTERS.map((ch) => (
                    <button
                      key={ch.label}
                      type="button"
                      onClick={() => setProgress(ch.start)}
                      className="rounded-md border border-white/10 bg-[#0A0A0A] px-2.5 py-1.5 text-[11px] text-zinc-300 transition-colors hover:border-[#FF2A5F] hover:text-white cursor-pointer"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={1}
                step={0.005}
                value={progress}
                aria-label="Scrub showreel timeline"
                onChange={(e) => setProgress(parseFloat(e.target.value))}
                className="w-full accent-[#FF2A5F] cursor-pointer"
              />
            </div>
          )}

          {modal.type === 'clip' && (
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-2xl text-sm text-zinc-300">{modal.clip.description}</p>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#18181c] px-3.5 py-2 text-xs font-medium text-white hover:border-white/30 cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSplitCompare((s) => !s)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    splitCompare
                      ? 'border-[#FF2A5F] bg-[#FF2A5F]/15 text-white'
                      : 'border-white/15 bg-[#18181c] text-zinc-300 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>{splitCompare ? 'Split Wipe Active' : 'Compare Raw vs Graded'}</span>
                </button>

                {!splitCompare ? (
                  <div className="inline-flex rounded-lg border border-white/10 bg-[#0A0A0A] p-0.5">
                    <button
                      type="button"
                      onClick={() => setGradeMode('raw')}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        gradeMode === 'raw' ? 'bg-zinc-800 text-white' : 'text-zinc-400'
                      }`}
                    >
                      Raw LOG
                    </button>
                    <button
                      type="button"
                      onClick={() => setGradeMode('graded')}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        gradeMode === 'graded' ? 'bg-[#FF2A5F] text-white' : 'text-zinc-400'
                      }`}
                    >
                      Graded
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-400" style={{ fontFamily: 'var(--font-mono)' }}>
                      Wipe
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={wipePercent}
                      aria-label="Adjust Raw LOG versus Color Graded split wipe"
                      onChange={(e) => setWipePercent(Number(e.target.value))}
                      className="w-28 accent-[#FF2A5F] cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {modal.type === 'design' && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-2xl text-sm text-zinc-300">{modal.work.description}</p>
              <span
                className="text-xs text-zinc-400 shrink-0"
                style={{ fontFamily: 'var(--font-mono)' }}
              >
                {modal.work.specs}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
