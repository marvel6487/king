import { Menu, X } from 'lucide-react';
import { useState } from 'react';

interface NavbarProps {
  onWatchShowreel: () => void;
  onStartProject: () => void;
}

export function Navbar({ onWatchShowreel, onStartProject }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (href: string, isShowreel?: boolean) => {
    setMobileOpen(false);
    if (isShowreel) {
      onWatchShowreel();
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 border-b border-white/[0.08] bg-[#0A0A0A]/85">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="2"
              y="2"
              width="20"
              height="20"
              rx="4"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.5"
            />
            <circle cx="12" cy="12" r="5" stroke="#FF2A5F" strokeWidth="1.75" />
            <circle cx="12" cy="12" r="1.5" fill="#FFFFFF" />
          </svg>
          <span>KADENCE</span>
        </a>

        {/* Zone 2: 4 Concise Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-300"
        >
          <button
            type="button"
            onClick={() => handleNavClick('#showreel', true)}
            className="relative py-1 text-zinc-300 transition-colors duration-150 hover:text-white whitespace-nowrap shrink-0 cursor-pointer after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#FF2A5F] after:transition-all after:duration-200 hover:after:w-full"
          >
            Showreel
          </button>
          <a
            href="#raw-clips"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#raw-clips');
            }}
            className="relative py-1 text-zinc-300 transition-colors duration-150 hover:text-white whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#FF2A5F] after:transition-all after:duration-200 hover:after:w-full"
          >
            Raw Clips
          </a>
          <a
            href="#design-gallery"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#design-gallery');
            }}
            className="relative py-1 text-zinc-300 transition-colors duration-150 hover:text-white whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#FF2A5F] after:transition-all after:duration-200 hover:after:w-full"
          >
            3D &amp; Graphics
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#contact');
            }}
            className="relative py-1 text-zinc-300 transition-colors duration-150 hover:text-white whitespace-nowrap shrink-0 after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#FF2A5F] after:transition-all after:duration-200 hover:after:w-full"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: 1 Primary CTA Button (+ Mobile Drawer Trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartProject();
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#FF2A5F] px-4 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_0_24px_rgba(255,42,95,0.38)] transition-all duration-150 hover:bg-[#ff4070] hover:shadow-[0_0_32px_rgba(255,42,95,0.58)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Start a Project
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-[#141416] text-white transition-colors hover:border-white/25 md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#0D0D0F] px-6 py-5 md:hidden">
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => handleNavClick('#showreel', true)}
              className="flex min-h-[44px] items-center text-left text-base font-medium text-zinc-200 hover:text-white cursor-pointer"
            >
              Showreel
            </button>
            <a
              href="#raw-clips"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#raw-clips');
              }}
              className="flex min-h-[44px] items-center text-base font-medium text-zinc-200 hover:text-white"
            >
              Raw Clips
            </a>
            <a
              href="#design-gallery"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#design-gallery');
              }}
              className="flex min-h-[44px] items-center text-base font-medium text-zinc-200 hover:text-white"
            >
              3D &amp; Graphics
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                handleNavClick('#contact');
              }}
              className="flex min-h-[44px] items-center text-base font-medium text-zinc-200 hover:text-white"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartProject();
              }}
              className="mt-2 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#FF2A5F] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(255,42,95,0.35)] cursor-pointer"
            >
              Start a Project
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
