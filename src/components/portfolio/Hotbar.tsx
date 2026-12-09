import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Disc3,
  GitBranch,
  HelpCircle,
  LayoutGrid,
  Pause,
  Play,
  Send,
  Sparkles,
  User,
} from 'lucide-react';

interface HotbarProps {
  activeSection: string;
  isPlaying: boolean;
  isStill: boolean;
  onSelectSection: (id: string) => void;
  onToggleMusic: () => void;
  onToggleStill: () => void;
}

const SLOTS = [
  { id: 'profile', label: 'Профиль', key: '1', Icon: User, mobile: true },
  { id: 'work', label: 'Работы', key: '2', Icon: LayoutGrid, mobile: true },
  { id: 'services', label: 'Услуги', key: '3', Icon: Sparkles, mobile: false },
  { id: 'process', label: 'Как я работаю', key: '4', Icon: GitBranch, mobile: true },
  { id: 'faq', label: 'Вопросы', key: '5', Icon: HelpCircle, mobile: false },
  { id: 'contact', label: 'Связь', key: '6', Icon: Send, mobile: true },
];

export const Hotbar: React.FC<HotbarProps> = ({
  activeSection,
  isPlaying,
  isStill,
  onSelectSection,
  onToggleMusic,
  onToggleStill,
}) => {
  const navRef = useRef<HTMLElement>(null);
  const slotRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [indicator, setIndicator] = useState<{ x: number; y: number; ready: boolean }>({
    x: 0,
    y: 0,
    ready: false,
  });

  const measureIndicator = useCallback(() => {
    const isDesktop = window.innerWidth >= 1024;
    let targetId = activeSection;

    if (!isDesktop) {
      if (targetId === 'services') targetId = 'work';
      if (targetId === 'faq') targetId = 'process';
    }

    const el = slotRefs.current[targetId];
    if (!el || !el.offsetParent) return;

    setIndicator({
      x: el.offsetLeft,
      y: el.offsetTop,
      ready: true,
    });
  }, [activeSection]);

  useLayoutEffect(() => {
    measureIndicator();
  }, [measureIndicator]);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const ro = new ResizeObserver(measureIndicator);
    ro.observe(nav);
    window.addEventListener('resize', measureIndicator);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measureIndicator);
    };
  }, [measureIndicator]);

  const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
  const effectiveActive =
    !isDesktop && activeSection === 'services'
      ? 'work'
      : !isDesktop && activeSection === 'faq'
      ? 'process'
      : activeSection;

  return (
    <nav
      ref={navRef}
      aria-label="Навигация"
      className="fixed bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full glass-pill p-1.5 lg:bottom-auto lg:left-auto lg:right-5 lg:top-1/2 lg:-translate-x-0 lg:-translate-y-1/2 lg:flex-col"
      style={{
        bottom: 'max(12px, env(safe-area-inset-bottom))',
      }}
    >
      {/* Single persistent sliding white circle — zero layoutId flicker or stretching */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-11 w-11 rounded-full bg-white shadow-md shadow-white/25"
        style={{
          opacity: indicator.ready ? 1 : 0,
          transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
          transition: isStill
            ? 'none'
            : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
        }}
      />

      {SLOTS.map(({ id, label, key, Icon, mobile }) => {
        const active = effectiveActive === id;
        return (
          <a
            key={id}
            ref={(node) => {
              slotRefs.current[id] = node;
            }}
            href={`#${id}`}
            onClick={(e) => {
              e.preventDefault();
              onSelectSection(id);
            }}
            title={`${label} (${key})`}
            aria-label={label}
            aria-current={active ? 'true' : undefined}
            className={`group relative z-10 flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-200 ${
              mobile ? 'flex' : 'hidden lg:flex'
            } ${active ? 'text-slate-950' : 'text-slate-300 hover:text-white'}`}
          >
            <Icon className="h-4 w-4" />
            <span className="pointer-events-none absolute right-14 hidden whitespace-nowrap rounded-full border border-white/12 bg-[#0c1020]/95 px-3 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100 lg:block">
              {label} <span className="ml-1 text-slate-400">{key}</span>
            </span>
          </a>
        );
      })}

      <span
        aria-hidden="true"
        className="relative z-10 mx-0.5 h-5 w-px bg-white/12 lg:my-0.5 lg:h-px lg:w-5"
      />

      {/* Music toggle */}
      <button
        type="button"
        onClick={onToggleMusic}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Пауза музыки (M)' : 'Включить музыку (M)'}
        title="Музыка (M)"
        className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full transition ${
          isPlaying
            ? 'bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400/40'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Disc3 className={`h-4 w-4 ${isPlaying && !isStill ? 'vinyl-spin' : ''}`} />
      </button>

      {/* Motion toggle */}
      <button
        type="button"
        onClick={onToggleStill}
        aria-pressed={isStill}
        aria-label={isStill ? 'Включить анимацию' : 'Остановить анимацию'}
        title={isStill ? 'Включить анимацию' : 'Пауза анимации'}
        className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full transition ${
          isStill
            ? 'bg-amber-400/20 text-amber-200'
            : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`}
      >
        {isStill ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </nav>
  );
};
