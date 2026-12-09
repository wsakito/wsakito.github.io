import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { FAQ_ITEMS, PROCESS_STEPS, SERVICES } from '../../types/site';

interface ServicesProcessFaqProps {
  onPickService: (briefKind: string) => void;
}

export const ServicesProcessFaq: React.FC<ServicesProcessFaqProps> = ({
  onPickService,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <>
      {/* SERVICES */}
      <section
        id="services"
        aria-labelledby="services-title"
        className="relative z-10 px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
      >
        <div className="mx-auto max-w-6xl">
          <h2
            id="services-title"
            className="font-display text-3xl font-normal tracking-[-0.03em] text-white sm:text-5xl"
          >
            Что я делаю
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((srv, idx) => (
              <motion.button
                key={srv.num}
                type="button"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.55, delay: idx * 0.05 }}
                onPointerMove={handleMove}
                onClick={() => onPickService(srv.briefKind)}
                className={`spotlight-card glass-panel group flex flex-col justify-between rounded-3xl p-6 text-left transition duration-300 hover:-translate-y-1 hover:border-white/25 ${
                  idx === 4 ? 'md:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div>
                  <span className="font-mono text-xs text-slate-400">
                    {srv.num}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-normal tracking-[-0.02em] text-white sm:text-2xl">
                    {srv.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300/85">
                    {srv.desc}
                  </p>
                </div>

                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition group-hover:translate-x-1 group-hover:text-white">
                  Обсудить
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section
        id="process"
        aria-labelledby="process-title"
        className="relative z-10 px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <h2
              id="process-title"
              className="font-display text-3xl font-normal tracking-[-0.03em] text-white sm:text-5xl"
            >
              Как я работаю
            </h2>
            <p className="mt-3 text-base text-slate-300/85">
              Любая реализация. Стоимость зависит от ваших требований.
            </p>
          </div>

          <div className="relative mt-10">
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 120"
              preserveAspectRatio="none"
              className="pointer-events-none mb-4 hidden h-14 w-full lg:block"
            >
              <path
                className="gsap-route-path"
                d="M 80 85 C 220 20, 320 20, 390 65 S 600 105, 675 45 S 840 15, 920 55"
                fill="none"
                stroke="url(#routeGrad)"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="routeGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#60a5fa" />
                  <stop offset="50%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#f8fafc" />
                </linearGradient>
              </defs>
            </svg>

            <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROCESS_STEPS.map((step, idx) => (
                <motion.li
                  key={step.num}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.55, delay: idx * 0.07 }}
                  className="glass-panel relative rounded-3xl p-6"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] font-mono text-xs text-slate-200">
                      {step.num}
                    </span>
                    <h3 className="font-display text-lg font-normal text-white">
                      {step.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300/85">
                    {step.desc}
                  </p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        aria-labelledby="faq-title"
        className="relative z-10 px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2
              id="faq-title"
              className="font-display text-3xl font-normal tracking-[-0.03em] text-white sm:text-5xl"
            >
              Вопросы
            </h2>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="glass-panel overflow-hidden rounded-2xl transition hover:border-white/20"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-slate-300/90">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};
