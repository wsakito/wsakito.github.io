import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  Code2,
  FileText,
  Layers,
  MonitorSmartphone,
  Pause,
  Play,
  Send,
  Sparkles,
} from 'lucide-react';
import { formatTime, sharedAudioEnergy } from '../../hooks/useAudioEngine';
import { Magnetic } from '../ui/Magnetic';

const WORDS = [
  'свадебные приглашения',
  'сайты компаний',
  'лендинги и магазины',
  'био-страницы',
];

interface HeroProfileProps {
  isPlaying: boolean;
  isStill: boolean;
  currentTime: number;
  duration: number;
  onToggleMusic: () => void;
  onSeek: (ratio: number) => void;
}

export const HeroProfile: React.FC<HeroProfileProps> = ({
  isPlaying,
  isStill,
  currentTime,
  duration,
  onToggleMusic,
  onSeek,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [typedText, setTypedText] = useState(WORDS[0]);

  useEffect(() => {
    if (isStill) return;
    let wordIdx = 0;
    let charIdx = WORDS[0].length;
    let deleting = true;
    let timer = 0;

    const tick = () => {
      const current = WORDS[wordIdx];
      if (deleting) {
        charIdx--;
        if (charIdx <= 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % WORDS.length;
        }
        setTypedText(current.slice(0, Math.max(0, charIdx)));
        timer = window.setTimeout(tick, 34);
      } else {
        const nextWord = WORDS[wordIdx];
        charIdx++;
        setTypedText(nextWord.slice(0, charIdx));
        if (charIdx >= nextWord.length) {
          deleting = true;
          timer = window.setTimeout(tick, 2200);
        } else {
          timer = window.setTimeout(tick, 68);
        }
      }
    };

    timer = window.setTimeout(tick, 2400);
    return () => window.clearTimeout(timer);
  }, [isStill]);

  useEffect(() => {
    let raf = 0;
    const renderBars = () => {
      const container = barsRef.current;
      if (container) {
        const kids = container.children;
        for (let i = 0; i < kids.length; i++) {
          const el = kids[i] as HTMLElement;
          if (isPlaying && !isStill) {
            const bin = sharedAudioEnergy.bins[2 + Math.floor(i * 1.6)] || 0;
            const scale = Math.max(0.14, bin / 255);
            el.style.transform = `scaleY(${scale.toFixed(3)})`;
          } else {
            el.style.transform = 'scaleY(0.14)';
          }
        }
      }
      raf = requestAnimationFrame(renderBars);
    };
    raf = requestAnimationFrame(renderBars);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, isStill]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || isStill || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cardRef.current.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    cardRef.current.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    setTilt({
      rx: -(y - 0.5) * 8,
      ry: (x - 0.5) * 8,
    });
  };

  const progress =
    duration > 0 ? Math.min(1000, Math.round((currentTime / duration) * 1000)) : 0;

  return (
    <section
      id="profile"
      aria-labelledby="hero-name"
      className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-4 pb-20 pt-14 sm:px-6"
      style={{ paddingTop: 'max(48px, env(safe-area-inset-top))' }}
    >
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
        transition={{ type: 'spring', stiffness: 180, damping: 20 }}
        style={{ transformPerspective: 1100 }}
        className="spotlight-card glass-panel relative w-full max-w-[540px] rounded-[32px] p-6 sm:p-9"
      >
        <div className="flex items-center justify-between">
          <a
            href="https://t.me/wsakito"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[34px] items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-xs font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/10"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            @wsakito
          </a>
        </div>

        <div className="mt-5 flex flex-col items-center text-center">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.03]">
            <svg
              className="h-14 w-14 text-white"
              viewBox="0 0 80 80"
              role="img"
              aria-label="Знак Sakito: созвездие S"
            >
              <path
                d="M58 18 L36 14 L20 26 L34 40 L50 44 L60 58 L42 68 L20 62"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeOpacity="0.65"
              />
              {[
                [58, 18, 2.8],
                [36, 14, 2],
                [20, 26, 2.3],
                [34, 40, 3.2],
                [50, 44, 2],
                [60, 58, 2.5],
                [42, 68, 2],
                [20, 62, 2.7],
              ].map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill="currentColor" />
              ))}
            </svg>
          </div>

          <h1
            id="hero-name"
            className="mt-5 font-display text-4xl font-normal tracking-[-0.04em] text-white sm:text-5xl"
          >
            Sakito
          </h1>

          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {[
              { Icon: Code2, label: 'Вёрстка вручную' },
              { Icon: Sparkles, label: '3D и моушн' },
              { Icon: MonitorSmartphone, label: 'Под любой экран' },
            ].map(({ Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-300"
              >
                <Icon className="h-3 w-3 text-indigo-300" />
                {label}
              </span>
            ))}
          </div>

          <p className="mt-5 min-h-[28px] text-base text-slate-200 sm:text-lg">
            Делаю{' '}
            <span className="font-medium text-white">{typedText}</span>
            <span
              aria-hidden="true"
              className="ml-0.5 inline-block h-4 w-[1.5px] animate-pulse bg-indigo-300 align-middle"
            />
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Magnetic>
            <a
              href="https://t.me/wsakito"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-slate-950 transition hover:bg-indigo-100 active:scale-95"
            >
              <Send className="h-4 w-4" />
              Написать в Telegram
            </a>
          </Magnetic>

          <a
            href="#work"
            className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.05] px-4 text-sm font-medium text-white transition hover:bg-white/12 active:scale-95"
          >
            <Layers className="h-4 w-4 text-slate-300" />
            Работы
          </a>

          <a
            href="#contact"
            title="Собрать бриф"
            aria-label="Собрать бриф"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/14 bg-white/[0.05] text-slate-200 transition hover:bg-white/12 hover:text-white active:scale-95"
          >
            <FileText className="h-4 w-4" />
          </a>
        </div>

        {/* Audio Player */}
        <div className="mt-7 rounded-2xl border border-white/10 bg-black/35 p-3.5 sm:p-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-pressed={isPlaying}
              aria-label={
                isPlaying
                  ? 'Пауза: August, Intelligency'
                  : 'Включить музыку: August, Intelligency'
              }
              className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-slate-800 via-slate-950 to-indigo-950 shadow-lg transition active:scale-95"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-1 rounded-full border border-dashed border-indigo-300/35 vinyl-spin ${
                  isPlaying && !isStill ? '' : 'vinyl-paused'
                }`}
              />
              {isPlaying ? (
                <Pause className="relative z-10 h-4 w-4 text-white" />
              ) : (
                <Play className="relative z-10 ml-0.5 h-4 w-4 text-white" />
              )}
            </button>

            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-medium text-slate-400">
                {isPlaying ? 'Сейчас играет' : 'На паузе'}
              </div>
              <div className="truncate text-sm font-medium text-white">
                Intelligency — August
              </div>
            </div>

            <div
              ref={barsRef}
              aria-hidden="true"
              className="hidden h-8 items-end gap-[3px] sm:flex"
            >
              {Array.from({ length: 18 }).map((_, idx) => (
                <span
                  key={idx}
                  className="h-full w-[3px] origin-bottom rounded-full bg-gradient-to-t from-indigo-500 via-sky-300 to-white transition-transform duration-75"
                  style={{ transform: 'scaleY(0.14)' }}
                />
              ))}
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2.5 text-[11px] tabular-nums text-slate-400">
            <span className="w-8">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={1000}
              value={progress}
              onChange={(e) => onSeek(Number(e.target.value) / 1000)}
              aria-label="Перемотка трека"
              className="sakito-range flex-1"
            />
            <span className="w-8 text-right">{formatTime(duration)}</span>
          </div>
        </div>
      </motion.div>

      <a
        href="#work"
        className="mt-8 inline-flex flex-col items-center gap-1.5 text-xs text-slate-400 transition hover:text-white"
      >
        <span>Листайте</span>
        <ArrowDown className="h-4 w-4 animate-bounce text-slate-400" />
      </a>
    </section>
  );
};
