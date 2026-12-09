import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Monitor, Smartphone } from 'lucide-react';
import { DeviceMode, SITES, SiteKey, SiteMeta } from '../../types/site';
import { renderInnerSite } from '../viewer/SiteStudioModal';

interface WorkShowcaseProps {
  onOpenSite: (key: SiteKey, mode: DeviceMode) => void;
}

const ShowcaseCard: React.FC<{
  site: SiteMeta;
  index: number;
  wide?: boolean;
  onOpenSite: (key: SiteKey, mode: DeviceMode) => void;
}> = ({ site, index, wide = false, onOpenSite }) => {
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: index * 0.06 }}
      onPointerMove={handlePointerMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`spotlight-card glass-panel group overflow-hidden rounded-[28px] transition-transform duration-500 hover:-translate-y-1 ${
        wide ? 'lg:col-span-2 lg:grid lg:grid-cols-12' : 'flex flex-col'
      }`}
    >
      {/* LIVE MINIATURE PHONE PREVIEW */}
      <div
        onClick={() => onOpenSite(site.key, 'iphone')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenSite(site.key, 'iphone');
          }
        }}
        aria-label={`Открыть сайт: ${site.title}`}
        className={`relative flex cursor-pointer items-start justify-center overflow-hidden px-5 pt-6 ${
          wide
            ? 'h-[310px] sm:h-[350px] lg:col-span-6 lg:h-[360px]'
            : 'h-[310px] sm:h-[345px]'
        }`}
        style={{
          background: `radial-gradient(circle at 50% 0%, ${site.accentSoft}, rgba(7, 10, 20, 0.92) 72%)`,
        }}
      >
        <div className="iphone-bezel relative mt-2 w-[244px] shrink-0 rounded-[36px] p-[7px] transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-[1.03] sm:w-[264px]">
          <div className="relative h-[460px] overflow-hidden rounded-[30px] bg-[#0b0d14] pt-6">
            <div className="pointer-events-none absolute left-1/2 top-2 z-20 h-3.5 w-14 -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10" />
            <div
              className="pointer-events-none origin-top-left transition-transform duration-[1800ms] ease-in-out"
              style={{
                width: '390px',
                transform: `scale(0.62) translateY(${hovered ? '-190px' : '0px'})`,
              }}
            >
              {renderInnerSite(site.key, {
                compact: true,
                standalone: false,
                enable3D: false,
              })}
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#080c17] via-[#080c17]/70 to-transparent" />
      </div>

      {/* CLEAN META & ACTIONS */}
      <div
        className={`flex flex-1 flex-col justify-between p-5 sm:p-7 ${
          wide ? 'lg:col-span-6 lg:justify-center' : ''
        }`}
      >
        <div>
          <span className="text-xs font-medium text-slate-400">
            {site.subtitle}
          </span>
          <h3 className="mt-1.5 font-display text-xl font-normal tracking-[-0.02em] text-white sm:text-2xl">
            {site.title}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-300/85">
            {site.tagline}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenSite(site.key, 'iphone')}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-slate-950 transition hover:bg-indigo-100 active:scale-[0.97] sm:flex-none"
          >
            <Smartphone className="h-3.5 w-3.5" />
            Открыть здесь
          </button>

          <button
            type="button"
            onClick={() => onOpenSite(site.key, 'desktop')}
            title="Открыть в десктопном режиме"
            className="hidden min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-white/14 bg-white/[0.05] px-4 text-xs font-medium text-white transition hover:bg-white/12 active:scale-[0.97] md:inline-flex"
          >
            <Monitor className="h-3.5 w-3.5" />
            ПК
          </button>

          <a
            href={`#/work/${site.key}`}
            target="_blank"
            rel="noopener noreferrer"
            title="В новой вкладке"
            aria-label={`Открыть ${site.title} в новой вкладке`}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/14 bg-white/[0.05] text-slate-200 transition hover:bg-white/15 hover:text-white active:scale-95"
          >
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </motion.article>
  );
};

export const WorkShowcase: React.FC<WorkShowcaseProps> = ({ onOpenSite }) => {
  return (
    <section
      id="work"
      aria-labelledby="work-title"
      className="relative z-10 px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2
            id="work-title"
            className="font-display text-3xl font-normal tracking-[-0.03em] text-white sm:text-5xl"
          >
            Сайты внутри сайта
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300/85">
            Каждая карточка — живой сайт. Откройте его прямо здесь или в новой вкладке.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {SITES.map((site, idx) => (
            <ShowcaseCard
              key={site.key}
              site={site}
              index={idx}
              wide={idx === SITES.length - 1}
              onOpenSite={onOpenSite}
            />
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Все проекты являются концептами.
        </p>
      </div>
    </section>
  );
};
