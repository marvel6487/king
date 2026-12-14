import { ArrowUpRight, Layers } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { DESIGN_WORKS, DesignWorkItem } from '../data/studioData';

interface DesignGalleryProps {
  onSelectWork: (work: DesignWorkItem) => void;
}

export function ProceduralWaveformArt({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    let time = 0;

    const draw = (t: number) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#0B0B0E';
      ctx.fillRect(0, 0, w, h);

      // Radial studio glow
      const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
      bgGlow.addColorStop(0, 'rgba(255, 42, 95, 0.16)');
      bgGlow.addColorStop(1, 'rgba(11, 11, 14, 0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);

      const lines = 22;
      for (let l = 0; l < lines; l++) {
        const depth = l / (lines - 1);
        const yBase = h * (0.24 + depth * 0.52);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 12) {
          const nx = x / w;
          const envelope = Math.sin(nx * Math.PI);
          const wave =
            Math.sin(nx * 7 + t * 1.4 + l * 0.32) * 34 +
            Math.cos(nx * 13 - t * 0.9 + l * 0.5) * 16;
          const y = yBase + wave * envelope;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const isCrimson = l % 5 === 2;
        ctx.strokeStyle = isCrimson
          ? `rgba(255, 42, 95, ${0.35 + depth * 0.6})`
          : `rgba(255, 255, 255, ${0.12 + depth * 0.35})`;
        ctx.lineWidth = isCrimson ? 2 : 1.1;
        ctx.stroke();
      }
    };

    draw(0);
    if (prefersReducedMotion) return;

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      draw(time);
      animId = requestAnimationFrame(tick);
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  return <canvas ref={canvasRef} width={800} height={600} className={`h-full w-full object-cover ${className}`} />;
}

export function SwissMonographArt({ className = '' }: { className?: string }) {
  return (
    <div className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#101013] p-8 ${className}`}>
      <svg viewBox="0 0 600 450" className="h-full w-full" aria-hidden="true">
        <rect x="0" y="0" width="600" height="450" fill="#101013" />
        {/* Architectural grid lines */}
        <line x1="75" y1="0" x2="75" y2="450" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="300" y1="0" x2="300" y2="450" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="525" y1="0" x2="525" y2="450" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="0" y1="90" x2="600" y2="90" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
        <line x1="0" y1="360" x2="600" y2="360" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

        {/* Swiss Geometric Poster Composition */}
        <circle cx="300" cy="225" r="126" stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
        <circle cx="300" cy="225" r="88" fill="#FF2A5F" fillOpacity="0.92" />
        <rect x="212" y="137" width="88" height="176" fill="#0A0A0A" />
        <circle cx="300" cy="225" r="34" fill="#FFFFFF" />
        <line x1="120" y1="225" x2="480" y2="225" stroke="#0A0A0A" strokeWidth="3" />

        <text
          x="75"
          y="64"
          fill="#FFFFFF"
          fontSize="22"
          fontWeight="700"
          fontFamily="Outfit, sans-serif"
          letterSpacing="3"
        >
          NOCTURNE · TOKYO
        </text>
        <text
          x="75"
          y="404"
          fill="rgba(255,255,255,0.6)"
          fontSize="13"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="2"
        >
          35MM RETROSPECTIVE · EDITION 04
        </text>
        <text
          x="525"
          y="404"
          textAnchor="end"
          fill="#FF2A5F"
          fontSize="13"
          fontFamily="JetBrains Mono, monospace"
        >
          2025
        </text>
      </svg>
    </div>
  );
}

function DesignWorkCard({
  work,
  index,
  onSelect,
}: {
  work: DesignWorkItem;
  index: number;
  onSelect: (work: DesignWorkItem) => void;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#121214] transition-colors duration-200 hover:border-white/20"
    >
      <button
        type="button"
        onClick={() => onSelect(work)}
        aria-label={`Open ${work.title} project detail`}
        className="relative aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
      >
        <div className="h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
          {work.proceduralArt === 'waveform-sculpture' ? (
            <ProceduralWaveformArt />
          ) : work.proceduralArt === 'swiss-monograph' ? (
            <SwissMonographArt />
          ) : !imgFailed && work.imageSrc ? (
            <img
              src={work.imageSrc}
              alt={`${work.title} — ${work.discipline} for ${work.client}`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#19191d] to-[#0d0d10] p-6">
              <Layers className="mb-2 h-8 w-8 text-[#FF2A5F]" aria-hidden="true" />
              <span className="text-sm font-medium text-white">{work.title}</span>
            </div>
          )}
        </div>

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-80"
          aria-hidden="true"
        />

        <span className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white opacity-0 transition-all duration-200 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          {/* Unboxed Metadata Line */}
          <div
            className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 tabular-nums"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            <span className="text-[#FF2A5F]">{work.discipline}</span>
            <span aria-hidden="true">·</span>
            <span>{work.client}</span>
            <span aria-hidden="true">·</span>
            <span>{work.year}</span>
          </div>

          <h3
            className="mt-2.5 text-xl font-bold tracking-tight text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <button
              type="button"
              onClick={() => onSelect(work)}
              className="text-left transition-colors hover:text-[#FF2A5F] cursor-pointer"
            >
              {work.title}
            </button>
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{work.description}</p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-4 text-xs text-zinc-400">
          <span className="truncate pr-4" style={{ fontFamily: 'var(--font-mono)' }}>
            {work.deliverables}
          </span>
          <button
            type="button"
            onClick={() => onSelect(work)}
            className="font-medium text-white transition-colors hover:text-[#FF2A5F] whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Case
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function DesignGallery({ onSelectWork }: DesignGalleryProps) {
  return (
    <section
      id="design-gallery"
      className="relative border-t border-white/[0.08] bg-[#0C0C0E] pb-24 lg:pb-28"
    >
      {/* Editorial Marquee Section Divider */}
      <div className="overflow-hidden border-b border-white/[0.08] bg-[#0A0A0A] py-4" aria-hidden="true">
        <div
          className="marquee-track flex items-center gap-8 text-xs tracking-[0.22em] uppercase text-zinc-500"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          <span>Selected Works</span>
          <span className="text-[#FF2A5F]">·</span>
          <span>3D Motion Systems</span>
          <span className="text-[#FF2A5F]">·</span>
          <span>Brand Identity &amp; Print</span>
          <span className="text-[#FF2A5F]">·</span>
          <span>Raw Cinema Archives</span>
          <span className="text-[#FF2A5F]">·</span>
          <span>Selected Works</span>
          <span className="text-[#FF2A5F]">·</span>
          <span>3D Motion Systems</span>
          <span className="text-[#FF2A5F]">·</span>
          <span>Brand Identity &amp; Print</span>
          <span className="text-[#FF2A5F]">·</span>
          <span>Raw Cinema Archives</span>
          <span className="text-[#FF2A5F]">·</span>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 pt-20 lg:px-10 lg:pt-24">
        <div className="max-w-2xl">
          <p
            className="text-xs font-medium tracking-[0.18em] uppercase text-[#FF2A5F]"
            style={{ fontFamily: 'var(--font-mono)' }}
          >
            02 · Visual Systems
          </p>
          <h2
            className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl"
            style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
          >
            3D Animations &amp; Graphic Design
          </h2>
          <p className="mt-3 text-base text-zinc-400">
            Photorealistic CGI sequences, real-time WebGL sculptures, and tactile editorial
            design systems built for cultural launches and luxury hardware.
          </p>
        </div>

        {/* 2x2 Asymmetric High-Resolution Gallery */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
          {DESIGN_WORKS.map((work, idx) => (
            <DesignWorkCard
              key={work.id}
              work={work}
              index={idx}
              onSelect={onSelectWork}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
