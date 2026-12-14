import { Maximize2, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ClipCategory, RAW_CLIPS, RawClipItem } from '../data/studioData';
import { MotionPreviewPlayer } from './MotionPreviewPlayer';

interface RawClipsVaultProps {
  onSelectClip: (clip: RawClipItem, initialGrade: 'graded' | 'raw') => void;
}

const CATEGORIES: Array<'All' | ClipCategory> = [
  'All',
  'Cinematography',
  'B-Roll',
  'Action',
  'Studio',
];

function incrementTimecode(base: string, secondsOffset: number): string {
  const parts = base.split(':').map((n) => parseInt(n, 10));
  if (parts.length !== 4 || parts.some(Number.isNaN)) return base;
  const totalFrames =
    ((parts[0] * 3600 + parts[1] * 60 + parts[2]) * 24 + parts[3]) + Math.floor(secondsOffset * 24);
  const f = totalFrames % 24;
  const totalSec = Math.floor(totalFrames / 24);
  const s = totalSec % 60;
  const m = Math.floor(totalSec / 60) % 60;
  const h = Math.floor(totalSec / 3600) % 24;
  return [h, m, s, f].map((v) => String(v).padStart(2, '0')).join(':');
}

function RawClipCard({
  clip,
  globalGrade,
  onInspect,
}: {
  clip: RawClipItem;
  globalGrade: 'graded' | 'raw';
  onInspect: (clip: RawClipItem, grade: 'graded' | 'raw') => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [localGrade, setLocalGrade] = useState<'graded' | 'raw' | null>(null);
  const [elapsedHover, setElapsedHover] = useState(0);

  const activeGrade = localGrade ?? globalGrade;

  useEffect(() => {
    setLocalGrade(null);
  }, [globalGrade]);

  useEffect(() => {
    if (!hovered) {
      setElapsedHover(0);
      return;
    }
    const id = window.setInterval(() => {
      setElapsedHover((t) => t + 0.125);
    }, 125);
    return () => clearInterval(id);
  }, [hovered]);

  const timecode = incrementTimecode(clip.timecodeStart, elapsedHover);

  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121214] transition-colors duration-200 hover:border-white/20"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* 16:9 Cinema Frame */}
      <div className="relative aspect-video w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onInspect(clip, activeGrade)}
          aria-label={`Inspect ${clip.title} in fullscreen lightbox`}
          className="block h-full w-full text-left cursor-pointer"
        >
          <MotionPreviewPlayer
            clip={clip}
            isPlaying={hovered}
            gradeMode={activeGrade}
            className="h-full w-full"
          />

          {/* Top Timecode & Aspect Overlay (clean unboxed monospace) */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3 text-[11px] tracking-wider text-white/85 tabular-nums"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            <span>{timecode}</span>
            <span>{clip.aspectNote}</span>
          </div>

          {/* Center Hover Play / Inspect Cue */}
          <div
            className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-200 ${
              hovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/65 text-white shadow-lg">
              {hovered ? (
                <Maximize2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
            </span>
          </div>
        </button>
      </div>

      {/* Card Body: Clean Typography + Unboxed Metadata + Functional LUT Toggle */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3
              className="text-lg font-semibold tracking-tight text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <button
                type="button"
                onClick={() => onInspect(clip, activeGrade)}
                className="text-left transition-colors hover:text-[#FF2A5F] cursor-pointer"
              >
                {clip.title}
              </button>
            </h3>
            <span
              className="shrink-0 text-xs text-zinc-400 tabular-nums"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {clip.duration}
            </span>
          </div>

          {/* Zero-Pill Technical Metadata */}
          <div
            className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 tabular-nums"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            <span className="text-zinc-200">{clip.resolution}</span>
            <span aria-hidden="true">·</span>
            <span>{clip.codec}</span>
            <span aria-hidden="true">·</span>
            <span>{clip.camera}</span>
          </div>
        </div>

        {/* Interactive LUT Switch & Lightbox Action */}
        <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4">
          <div
            role="group"
            aria-label={`Color profile for ${clip.title}`}
            className="inline-flex items-center rounded-lg bg-[#0A0A0A] p-0.5 border border-white/[0.08]"
          >
            <button
              type="button"
              onClick={() => setLocalGrade('raw')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeGrade === 'raw'
                  ? 'bg-zinc-800 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Raw LOG
            </button>
            <button
              type="button"
              onClick={() => setLocalGrade('graded')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                activeGrade === 'graded'
                  ? 'bg-[#FF2A5F] text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Color Graded
            </button>
          </div>

          <button
            type="button"
            onClick={() => onInspect(clip, activeGrade)}
            className="text-xs font-medium text-zinc-300 transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Inspect Clip
          </button>
        </div>
      </div>
    </article>
  );
}

export function RawClipsVault({ onSelectClip }: RawClipsVaultProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ClipCategory>('All');
  const [globalGrade, setGlobalGrade] = useState<'graded' | 'raw'>('graded');

  const filteredClips =
    selectedCategory === 'All'
      ? RAW_CLIPS
      : RAW_CLIPS.filter((c) => c.category === selectedCategory);

  return (
    <section id="raw-clips" className="relative border-t border-white/[0.08] bg-[#0A0A0A] py-24 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-6 lg:px-10">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p
              className="text-xs font-medium tracking-[0.18em] uppercase text-[#FF2A5F]"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              01 · Footage Archive
            </p>
            <h2
              className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              Raw Clips Vault
            </h2>
            <p className="mt-3 text-base text-zinc-400">
              Inspect camera-original plates straight off the sensor. Hover any reel to preview
              muted motion, toggle Raw LOG against our Rec.709 master grade, or open full frame.
            </p>
          </div>

          {/* Global Grade Preset Switch */}
          <div className="flex items-center gap-3 self-start lg:self-auto">
            <span className="text-xs text-zinc-400">Master Preview:</span>
            <div
              role="group"
              aria-label="Master color grade preview"
              className="inline-flex items-center rounded-lg border border-white/10 bg-[#121214] p-1"
            >
              <button
                type="button"
                onClick={() => setGlobalGrade('raw')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  globalGrade === 'raw'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Raw LOG
              </button>
              <button
                type="button"
                onClick={() => setGlobalGrade('graded')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  globalGrade === 'graded'
                    ? 'bg-[#FF2A5F] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Color Graded
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter raw clips by category"
          className="mt-10 flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-5"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-[#0A0A0A]'
                    : 'bg-[#121214] text-zinc-400 border border-white/[0.07] hover:border-white/20 hover:text-white'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 3-Column Cinema Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredClips.map((clip) => (
            <RawClipCard
              key={clip.id}
              clip={clip}
              globalGrade={globalGrade}
              onInspect={onSelectClip}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
