import { Aperture, ArrowDownRight, Layers, Play } from 'lucide-react';
import { useState } from 'react';
import { STUDIO_METRICS } from '../data/studioData';
import { CinemaLensCanvas } from './CinemaLensCanvas';

interface HeroSectionProps {
  onWatchShowreel: () => void;
  onGetInTouch: () => void;
}

export function HeroSection({ onWatchShowreel, onGetInTouch }: HeroSectionProps) {
  const [exploded, setExploded] = useState(false);
  const [apertureClosed, setApertureClosed] = useState(false);

  return (
    <section
      id="top"
      className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[#0A0A0A] pt-16"
    >
      {/* Subtle Architectural Glowing Grid Lines */}
      <div className="pointer-events-none absolute inset-0 studio-grid-bg opacity-80" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 studio-grid-glow opacity-55"
        style={{
          maskImage: 'radial-gradient(circle at 72% 45%, black 0%, transparent 58%)',
          WebkitMaskImage: 'radial-gradient(circle at 72% 45%, black 0%, transparent 58%)',
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-40 right-[8%] h-[520px] w-[520px] rounded-full bg-[#FF2A5F]/[0.09] blur-[140px]"
        aria-hidden="true"
      />

      {/* Interactive 3D Three.js Cinema Lens Stage */}
      <CinemaLensCanvas exploded={exploded} apertureClosed={apertureClosed} />

      {/* Readability Contrast Gradient Scrim on Left for Hero Typography */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-full bg-gradient-to-r from-[#0A0A0A] via-[#0A0A0A]/80 to-transparent lg:w-[62%]"
        aria-hidden="true"
      />

      {/* Foreground Semantic Hero Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-6 py-20 lg:px-10 lg:py-24">
        <div className="max-w-2xl">
          <p
            className="mb-5 text-xs font-medium tracking-[0.2em] uppercase text-[#FF2A5F]"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            Los Angeles · London · Tokyo
          </p>

          <h1
            className="text-4xl font-bold leading-[1.06] tracking-tight text-white sm:text-5xl lg:text-6xl"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            Crafting Raw Stories, 3D Worlds &amp; Visual Impact.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            We are an independent creative production house delivering precision film editing,
            uncurated 8K raw clip archives, real-time 3D motion graphics, and tactile brand systems.
          </p>

          {/* Primary Actions */}
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onWatchShowreel}
              className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[#FF2A5F] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(255,42,95,0.4)] transition-all duration-150 hover:bg-[#ff4070] hover:shadow-[0_0_36px_rgba(255,42,95,0.6)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Watch Showreel</span>
            </button>

            <button
              type="button"
              onClick={onGetInTouch}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/20 bg-[#121214]/90 px-6 py-3 text-sm font-semibold text-white transition-all duration-150 hover:border-white/45 hover:bg-[#19191D] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Get in Touch</span>
              <ArrowDownRight className="h-4 w-4 text-[#FF2A5F]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Compact Unobtrusive 3D Lens Inspection Controls (solid surface, zero backdrop-blur over WebGL) */}
        <div className="mt-12 flex flex-wrap items-center gap-3 self-start lg:self-end">
          <span
            className="text-xs text-zinc-400 mr-1"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            35mm Anamorphic Rig · Drag to orbit
          </span>
          <button
            type="button"
            onClick={() => setExploded((v) => !v)}
            aria-pressed={exploded}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              exploded
                ? 'border-[#FF2A5F] bg-[#FF2A5F]/15 text-white'
                : 'border-white/15 bg-[#121214] text-zinc-300 hover:border-white/30 hover:text-white'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{exploded ? 'Assemble Optics' : 'Explode Optics'}</span>
          </button>

          <button
            type="button"
            onClick={() => setApertureClosed((v) => !v)}
            aria-pressed={apertureClosed}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              apertureClosed
                ? 'border-[#FF2A5F] bg-[#FF2A5F]/15 text-white'
                : 'border-white/15 bg-[#121214] text-zinc-300 hover:border-white/30 hover:text-white'
            }`}
          >
            <Aperture className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="tabular-nums">{apertureClosed ? 'Iris T5.6' : 'Iris T1.4'}</span>
          </button>
        </div>
      </div>

      {/* Full-Width 4-Column Track Record Strip Below Hero Split */}
      <div className="relative z-10 border-t border-white/[0.08] bg-[#0C0C0E]/95">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-white/[0.08] md:grid-cols-4 md:divide-y-0">
          {STUDIO_METRICS.map((metric) => (
            <div key={metric.label} className="px-6 py-6 lg:px-10">
              <div
                className="text-xl font-bold tracking-tight text-white tabular-nums sm:text-2xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {metric.value}
              </div>
              <div className="mt-1 text-xs text-zinc-400">{metric.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
