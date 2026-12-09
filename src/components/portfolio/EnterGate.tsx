import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface EnterGateProps {
  visible: boolean;
  onEnter: () => void;
}

const LETTERS = ['S', 'a', 'k', 'i', 't', 'o'];

export const EnterGate: React.FC<EnterGateProps> = ({ visible, onEnter }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="enter-gate"
          type="button"
          onClick={onEnter}
          aria-label="Войти на сайт Sakito"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(10px)' }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-black px-6 text-center outline-none"
        >
          <span className="flex items-center gap-0.5 font-display text-5xl font-light tracking-[-0.04em] text-white sm:text-7xl">
            {LETTERS.map((ch, idx) => (
              <motion.span
                key={idx}
                initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  duration: 0.6,
                  delay: 0.08 + idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {ch}
              </motion.span>
            ))}
          </span>

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.35, 0.78, 0.35] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
            className="mt-5 text-xs tracking-[0.18em] text-slate-400"
          >
            нажмите, чтобы войти
          </motion.span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};
