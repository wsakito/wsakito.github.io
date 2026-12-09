import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ExternalLink,
  Monitor,
  Smartphone,
  Wifi,
  X,
} from 'lucide-react';
import { DeviceMode, SITE_MAP, SITES, SiteKey } from '../../types/site';
import { WeddingSite } from '../../sites/WeddingSite';
import { CompanySite } from '../../sites/CompanySite';
import { CafeSite } from '../../sites/CafeSite';
import { BioSite } from '../../sites/BioSite';
import { ConstructionSite } from '../../sites/ConstructionSite';

interface SiteStudioModalProps {
  siteKey: SiteKey | null;
  initialDevice: DeviceMode;
  onSelectSite: (key: SiteKey) => void;
  onClose: () => void;
}

export function renderInnerSite(
  key: SiteKey,
  props: {
    compact: boolean;
    standalone?: boolean;
    onBackToPortfolio?: () => void;
    enable3D?: boolean;
  }
) {
  switch (key) {
    case 'wedding':
      return <WeddingSite {...props} />;
    case 'construction':
      return <ConstructionSite {...props} />;
    case 'company':
      return <CompanySite {...props} />;
    case 'cafe':
      return <CafeSite {...props} />;
    case 'bio':
      return <BioSite {...props} />;
  }
}

export const SiteStudioModal: React.FC<SiteStudioModalProps> = ({
  siteKey,
  initialDevice,
  onSelectSite,
  onClose,
}) => {
  const [device, setDevice] = useState<DeviceMode>(initialDevice);
  const [isMobileViewport, setIsMobileViewport] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    setDevice(initialDevice);
  }, [initialDevice, siteKey]);

  useEffect(() => {
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!siteKey) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [siteKey, onClose]);

  if (!siteKey) return null;
  const meta = SITE_MAP[siteKey];
  if (!meta) return null;

  const effectiveCompact = isMobileViewport || device === 'iphone';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Просмотр сайта: ${meta.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#03050a]/95 backdrop-blur-2xl"
    >
      {/* TOP BAR */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="shrink-0 border-b border-white/10 bg-[#080c17]/95 px-3 py-2.5 sm:px-6"
        style={{ paddingTop: 'max(10px, env(safe-area-inset-top))' }}
      >
        <div className="flex items-center justify-between gap-2">
          {/* Left: Back + Title */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3.5 text-xs font-medium text-white transition hover:bg-white/15 active:scale-95"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Назад</span>
            </button>

            <h2 className="truncate font-display text-sm font-normal tracking-tight text-white sm:text-base">
              {meta.title}
            </h2>
          </div>

          {/* Center (Desktop XL): All 5 Sites Switcher */}
          <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 xl:flex">
            {SITES.map((s) => {
              const active = s.key === siteKey;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onSelectSite(s.key)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-white text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {s.shortTitle}
                </button>
              );
            })}
          </div>

          {/* Right: Device Toggle (Desktop) + External Tab + Close */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {!isMobileViewport && (
              <div
                role="radiogroup"
                aria-label="Режим экрана"
                className="grid grid-cols-2 rounded-full border border-white/12 bg-white/[0.05] p-1"
              >
                {(
                  [
                    { id: 'iphone', label: 'Телефон', Icon: Smartphone },
                    { id: 'desktop', label: 'Компьютер', Icon: Monitor },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = device === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setDevice(id)}
                      className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                        active
                          ? 'bg-white text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <a
              href={`#/work/${siteKey}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Открыть в новой вкладке"
              aria-label="Открыть в новой вкладке"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-slate-200 transition hover:bg-white/15 hover:text-white sm:h-10 sm:w-10"
            >
              <ExternalLink className="h-4 w-4" />
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Закрыть просмотр"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-slate-200 transition hover:bg-white/15 hover:text-white sm:h-10 sm:w-10"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet 5-Site Switcher */}
        <div className="mt-2 grid grid-cols-5 gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 xl:hidden">
          {SITES.map((s) => {
            const active = s.key === siteKey;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => onSelectSite(s.key)}
                className={`min-h-[32px] truncate rounded-full px-1 text-[10px] font-semibold transition sm:text-xs ${
                  active ? 'bg-white text-slate-950' : 'text-slate-300'
                }`}
              >
                {s.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* VIEWPORT STAGE */}
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex flex-1 items-center justify-center overflow-hidden ${
          isMobileViewport ? 'p-0' : 'p-4 sm:p-6'
        }`}
      >
        {isMobileViewport ? (
          <motion.div
            key={siteKey}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="h-full w-full overflow-y-auto overscroll-contain bg-[#04050a]"
          >
            {renderInnerSite(siteKey, {
              compact: true,
              standalone: false,
              enable3D: true,
            })}
          </motion.div>
        ) : device === 'iphone' ? (
          <motion.div
            key={`iphone-${siteKey}`}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="iphone-bezel relative flex h-full max-h-[820px] w-[414px] max-w-full flex-col rounded-[54px] p-[11px]"
          >
            <span
              aria-hidden="true"
              className="absolute -left-[3px] top-28 h-8 w-[3px] rounded-l bg-slate-500/70"
            />
            <span
              aria-hidden="true"
              className="absolute -left-[3px] top-40 h-12 w-[3px] rounded-l bg-slate-500/70"
            />
            <span
              aria-hidden="true"
              className="absolute -left-[3px] top-56 h-12 w-[3px] rounded-l bg-slate-500/70"
            />
            <span
              aria-hidden="true"
              className="absolute -right-[3px] top-44 h-16 w-[3px] rounded-r bg-slate-500/70"
            />

            <div className="relative flex flex-1 flex-col overflow-hidden rounded-[44px] bg-black">
              <div className="relative z-30 flex h-11 shrink-0 items-center justify-between bg-[#090b12]/95 px-7 text-[11px] font-semibold text-white">
                <span>9:41</span>
                <div className="flex h-6 w-24 items-center justify-end rounded-full bg-black px-2 ring-1 ring-white/10">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10182b] ring-1 ring-indigo-400/30" />
                </div>
                <div className="flex items-center gap-1.5">
                  <Wifi className="h-3.5 w-3.5" />
                  <div className="flex h-3 w-5 items-center rounded-[3px] border border-white/60 p-[1.5px]">
                    <div className="h-full w-full rounded-[1px] bg-white" />
                  </div>
                </div>
              </div>

              <div className="no-scrollbar relative flex-1 overflow-y-auto overscroll-contain">
                {renderInnerSite(siteKey, {
                  compact: effectiveCompact,
                  standalone: false,
                  enable3D: true,
                })}
              </div>

              <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-30 flex justify-center">
                <span className="h-1 w-32 rounded-full bg-white/55 mix-blend-difference" />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key={`desktop-${siteKey}`}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-full w-full max-w-[1220px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0a0e1a] shadow-[0_32px_100px_rgba(0,0,0,0.85)]"
          >
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 bg-[#0d1220] px-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть"
                  className="h-3 w-3 rounded-full bg-rose-500/80 transition hover:bg-rose-400"
                />
                <span className="h-3 w-3 rounded-full bg-amber-400/80" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80" />
              </div>
              <div className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-1 text-[11px] font-medium text-slate-300">
                wsakito.github.io/work/{siteKey}
              </div>
              <div className="w-12" />
            </div>

            <div className="no-scrollbar relative flex-1 overflow-y-auto overscroll-contain">
              {renderInnerSite(siteKey, {
                compact: false,
                standalone: false,
                enable3D: true,
              })}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};
