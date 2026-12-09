import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DeviceMode, SITE_MAP, SiteKey } from './types/site';
import { useAudioEngine } from './hooks/useAudioEngine';
import { PortfolioScene } from './components/three/PortfolioScene';
import { EnterGate } from './components/portfolio/EnterGate';
import { Hotbar } from './components/portfolio/Hotbar';
import { HeroProfile } from './components/portfolio/HeroProfile';
import { WorkShowcase } from './components/portfolio/WorkShowcase';
import { ServicesProcessFaq } from './components/portfolio/ServicesProcessFaq';
import { ContactBrief } from './components/portfolio/ContactBrief';
import {
  renderInnerSite,
  SiteStudioModal,
} from './components/viewer/SiteStudioModal';

gsap.registerPlugin(ScrollTrigger);

const MARQUEE_ITEMS = [
  'Свадебные приглашения',
  'Строительные компании',
  'Сайты компаний',
  'Лендинги',
  'Магазины и био',
  'Моушн и 3D',
];

function parseStandaloneHash(): SiteKey | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(
    /^#\/work\/(wedding|construction|company|cafe|bio)\/?$/
  );
  return match ? (match[1] as SiteKey) : null;
}

export const App: React.FC = () => {
  const [standaloneKey, setStandaloneKey] = useState<SiteKey | null>(
    parseStandaloneHash
  );
  const [entered, setEntered] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return (
      Boolean(sessionStorage.getItem('sakito-in')) ||
      Boolean(parseStandaloneHash())
    );
  });
  const [isStill, setIsStill] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      Boolean(localStorage.getItem('sakito-still')) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  });

  const [activeSection, setActiveSection] = useState('profile');
  const [modalSite, setModalSite] = useState<SiteKey | null>(null);
  const [modalDevice, setModalDevice] = useState<DeviceMode>('iphone');
  const [briefKind, setBriefKind] = useState('свадебное приглашение');

  // Lock IntersectionObserver briefly when user clicks a hotbar item so the sliding indicator never jitters through intermediate sections
  const scrollLockUntilRef = useRef<number>(0);

  const audio = useAudioEngine('./assets/audio/intelligency.mp3', isStill);

  useEffect(() => {
    const onHash = () => setStandaloneKey(parseStandaloneHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('still', isStill);
    localStorage.setItem('sakito-still', isStill ? '1' : '');
  }, [isStill]);

  useEffect(() => {
    if (standaloneKey) {
      document.title = `${SITE_MAP[standaloneKey].title} — Sakito`;
    } else {
      document.title = 'Sakito — сайты под ваш повод';
    }
  }, [standaloneKey]);

  useEffect(() => {
    if (standaloneKey || isStill) return;
    const ctx = gsap.context(() => {
      const path = document.querySelector<SVGPathElement>('.gsap-route-path');
      if (path) {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 1.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#process',
            start: 'top 72%',
            once: true,
          },
        });
      }
    });
    return () => ctx.revert();
  }, [standaloneKey, isStill]);

  const navigateToSection = useCallback(
    (id: string) => {
      scrollLockUntilRef.current = performance.now() + 750;
      setActiveSection(id);
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: isStill ? 'auto' : 'smooth' });
    },
    [isStill]
  );

  useEffect(() => {
    if (standaloneKey) return;
    const sections = document.querySelectorAll<HTMLElement>('main > section[id]');
    const io = new IntersectionObserver(
      (entries) => {
        if (performance.now() < scrollLockUntilRef.current) return;
        for (const e of entries) {
          if (e.isIntersecting) setActiveSection(e.target.id);
        }
      },
      { rootMargin: '-42% 0px -48% 0px' }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [standaloneKey]);

  useEffect(() => {
    if (standaloneKey) return;
    const ids = ['profile', 'work', 'services', 'process', 'faq', 'contact'];
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        modalSite ||
        target?.closest('input, textarea, select, [contenteditable]')
      ) {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= ids.length) {
        e.preventDefault();
        navigateToSection(ids[num - 1]);
      } else if (
        e.key === 'm' ||
        e.key === 'M' ||
        e.key === 'ь' ||
        e.key === 'Ь'
      ) {
        e.preventDefault();
        audio.toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [audio, modalSite, navigateToSection, standaloneKey]);

  if (standaloneKey) {
    const isNarrow =
      typeof window !== 'undefined' ? window.innerWidth < 768 : false;
    return (
      <div className="min-h-[100svh] w-full">
        {renderInnerSite(standaloneKey, {
          compact: isNarrow,
          standalone: true,
          enable3D: !isStill,
          onBackToPortfolio: () => {
            window.location.hash = '';
            setStandaloneKey(null);
          },
        })}
      </div>
    );
  }

  const handleEnter = () => {
    sessionStorage.setItem('sakito-in', '1');
    setEntered(true);
    if (!localStorage.getItem('sakito-muted')) {
      void audio.play();
    }
  };

  const handlePickService = (kind: string) => {
    setBriefKind(kind);
    navigateToSection('contact');
  };

  return (
    <div className="relative min-h-[100svh] bg-[#04050a] text-white">
      <PortfolioScene paused={isStill || Boolean(modalSite)} />

      <EnterGate visible={!entered} onEnter={handleEnter} />

      <Hotbar
        activeSection={activeSection}
        isPlaying={audio.isPlaying}
        isStill={isStill}
        onSelectSection={navigateToSection}
        onToggleMusic={audio.toggle}
        onToggleStill={() => setIsStill((v) => !v)}
      />

      <main id="main" className="relative z-10 pb-24 lg:pb-0 lg:pr-16 xl:pr-0">
        <HeroProfile
          isPlaying={audio.isPlaying}
          isStill={isStill}
          currentTime={audio.currentTime}
          duration={audio.duration}
          onToggleMusic={audio.toggle}
          onSeek={audio.seekTo}
        />

        <div
          aria-hidden="true"
          className="relative z-10 overflow-hidden border-y border-white/10 bg-white/[0.02] py-4 backdrop-blur-sm"
        >
          <div className="marquee-track flex items-center gap-8 text-xs font-medium uppercase tracking-[0.22em] text-slate-300/75">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <React.Fragment key={idx}>
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-slate-500" />
              </React.Fragment>
            ))}
          </div>
        </div>

        <WorkShowcase
          onOpenSite={(key, mode) => {
            setModalDevice(mode);
            setModalSite(key);
          }}
        />

        <ServicesProcessFaq onPickService={handlePickService} />

        <ContactBrief selectedKind={briefKind} onChangeKind={setBriefKind} />
      </main>

      <footer
        className="relative z-10 border-t border-white/10 px-6 py-12 text-center text-xs text-slate-400"
        style={{ paddingBottom: 'calc(84px + env(safe-area-inset-bottom))' }}
      >
        <p className="text-slate-300">Сайт сделан вручную</p>
        <a
          href="https://t.me/wsakito"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block font-display text-xl font-light text-white transition hover:text-indigo-200"
        >
          @wsakito
        </a>
        <p className="mt-2 text-slate-500">
          Sakito, 2026. Музыка: August, Intelligency.
        </p>
      </footer>

      <SiteStudioModal
        siteKey={modalSite}
        initialDevice={modalDevice}
        onSelectSite={(key) => setModalSite(key)}
        onClose={() => setModalSite(null)}
      />
    </div>
  );
};

export default App;
