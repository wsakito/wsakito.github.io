import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Send } from 'lucide-react';
import { Magnetic } from '../ui/Magnetic';

const KINDS = [
  { value: 'свадебное приглашение', label: 'Приглашение' },
  { value: 'сайт компании', label: 'Сайт компании' },
  { value: 'лендинг', label: 'Лендинг' },
  { value: 'био-страница или магазин', label: 'Магазин / Био' },
  { value: 'доработка сайта', label: 'Доработка' },
];

const FEATURES = [
  { value: '3D и анимации', label: '3D и моушн' },
  { value: 'музыка', label: 'Музыка' },
  { value: 'форма или анкета', label: 'Форма' },
  { value: 'английская версия', label: 'English' },
  { value: 'свой домен', label: 'Домен' },
];

interface ContactBriefProps {
  selectedKind: string;
  onChangeKind: (kind: string) => void;
}

export const ContactBrief: React.FC<ContactBriefProps> = ({
  selectedKind,
  onChangeKind,
}) => {
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    '3D и анимации',
  ]);
  const [status, setStatus] = useState<'idle' | 'copied'>('idle');

  const toggleFeature = (val: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
    );
  };

  const briefSummary =
    `Нужно: ${selectedKind}.` +
    (selectedFeatures.length > 0
      ? ` Внутри: ${selectedFeatures.join(', ')}.`
      : '');

  const handleCopyOnly = async () => {
    const msg = `Здравствуйте! ${briefSummary}`;
    try {
      await navigator.clipboard.writeText(msg);
    } catch {
      // ignore
    }
    setStatus('copied');
    window.setTimeout(() => setStatus('idle'), 2400);
  };

  const handleCopyAndOpenTelegram = async () => {
    await handleCopyOnly();
    window.open('https://t.me/wsakito', '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative z-10 px-4 py-20 sm:px-6 lg:px-10 lg:py-28"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <h2
            id="contact-title"
            className="font-display text-3xl font-normal tracking-[-0.03em] text-white sm:text-5xl"
          >
            Расскажите, что нужно
          </h2>
          <a
            href="https://t.me/wsakito"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-block font-display text-3xl font-light tracking-[-0.03em] text-indigo-200 transition hover:text-white sm:text-4xl"
          >
            @wsakito
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300/85">
            Отвечу в Telegram и предложу решение.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          className="glass-panel rounded-[32px] p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <p className="text-xs font-medium text-slate-400">Какой сайт нужен?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {KINDS.map((k) => {
                const active = selectedKind === k.value;
                return (
                  <button
                    key={k.value}
                    type="button"
                    onClick={() => onChangeKind(k.value)}
                    className={`min-h-[42px] rounded-full border px-4 text-xs font-medium transition active:scale-95 ${
                      active
                        ? 'border-white bg-white text-slate-950'
                        : 'border-white/12 bg-white/[0.04] text-slate-200 hover:border-white/30'
                    }`}
                  >
                    {k.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs font-medium text-slate-400">Что должно быть?</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {FEATURES.map((f) => {
                const active = selectedFeatures.includes(f.value);
                return (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => toggleFeature(f.value)}
                    className={`min-h-[42px] rounded-full border px-4 text-xs font-medium transition active:scale-95 ${
                      active
                        ? 'border-indigo-400/70 bg-indigo-500/25 text-indigo-100'
                        : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-white/10 bg-black/40 p-4">
            <p className="text-sm leading-relaxed text-white">{briefSummary}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <Magnetic>
                <button
                  type="button"
                  onClick={handleCopyAndOpenTelegram}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-slate-950 transition hover:bg-indigo-100 active:scale-95"
                >
                  <Send className="h-4 w-4" />
                  Скопировать и написать
                </button>
              </Magnetic>

              <button
                type="button"
                onClick={handleCopyOnly}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.05] px-4 text-xs font-medium text-slate-200 transition hover:bg-white/12"
              >
                {status === 'copied' ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Скопировано
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Копировать
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
