import { useState } from 'react';
import { ContactSection } from './components/ContactSection';
import { DesignGallery } from './components/DesignGallery';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { RawClipsVault } from './components/RawClipsVault';
import { ModalPayload, ShowreelModal } from './components/ShowreelModal';

export default function App() {
  const [modal, setModal] = useState<ModalPayload | null>(null);

  const scrollToContact = () => {
    const el = document.querySelector('#contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      <Navbar
        onWatchShowreel={() => setModal({ type: 'showreel' })}
        onStartProject={scrollToContact}
      />

      <main>
        <HeroSection
          onWatchShowreel={() => setModal({ type: 'showreel' })}
          onGetInTouch={scrollToContact}
        />

        <RawClipsVault
          onSelectClip={(clip, initialGrade) =>
            setModal({ type: 'clip', clip, initialGrade })
          }
        />

        <DesignGallery
          onSelectWork={(work) => setModal({ type: 'design', work })}
        />

        <ContactSection />
      </main>

      <footer className="border-t border-white/[0.08] bg-[#0A0A0A] py-8">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-6 text-xs text-zinc-500 sm:flex-row sm:items-center lg:px-10">
          <div className="flex items-center gap-3">
            <span
              className="font-bold tracking-tight text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              KADENCE
            </span>
            <span aria-hidden="true">·</span>
            <span>© 2026 Kadence Studio LLC. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setModal({ type: 'showreel' })}
              className="transition-colors hover:text-white cursor-pointer"
            >
              Showreel
            </button>
            <a href="#raw-clips" className="transition-colors hover:text-white">
              Raw Clips
            </a>
            <a href="#design-gallery" className="transition-colors hover:text-white">
              3D &amp; Graphics
            </a>
            <a href="#contact" className="transition-colors hover:text-white">
              Contact
            </a>
          </div>
        </div>
      </footer>

      <ShowreelModal modal={modal} onClose={() => setModal(null)} />
    </div>
  );
}
