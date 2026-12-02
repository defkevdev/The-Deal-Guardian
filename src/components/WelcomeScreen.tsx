import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface WelcomeScreenProps {
  onStart: () => void;
}

const TDG_LOGO_SRC = '/assets/aistudio/______________TDG________________9163fdaa.png';

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart }) => {
  const shouldReduceMotion = useReducedMotion();
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const { t } = useLanguage();

  return (
    <section
      aria-label={t.welcome.ariaLabel}
      className="mx-auto flex min-h-[calc(100vh-14.5rem)] max-w-[960px] flex-col items-center justify-center px-4 py-10 text-center"
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center space-y-8"
      >
        {/* Brand Emblem with Architectural Corner Brackets */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
          className="relative p-2.5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-4 w-4 border-l border-t border-[#D4AF37]/50"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-4 w-4 border-r border-t border-[#D4AF37]/50"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-4 w-4 border-b border-l border-[#D4AF37]/50"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 right-0 h-4 w-4 border-b border-r border-[#D4AF37]/50"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-3xl bg-[#D4AF37]/10 blur-2xl"
          />
          <div className="relative flex h-36 w-36 items-center justify-center overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#050505] shadow-2xl sm:h-44 sm:w-44">
            {logoLoadFailed ? (
              <span className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
                <span className="text-white">TD</span>
                <span className="text-[#D4AF37]">G</span>
              </span>
            ) : (
              <img
                src={TDG_LOGO_SRC}
                alt="The Deal Guardian TDG Logo"
                referrerPolicy="no-referrer"
                onError={() => setLogoLoadFailed(true)}
                className="h-full w-full object-contain p-2"
              />
            )}
          </div>
        </motion.div>

        {/* Headline & Subtitle */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-3"
        >
          <h1
            className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            {t.welcome.headline}
          </h1>
          <p className="text-base font-medium text-[#D4AF37] sm:text-xl">
            {t.welcome.subtitle}
          </p>

          {/* Hairline Architectural Divider */}
          <div aria-hidden="true" className="mx-auto flex max-w-[200px] items-center gap-3 pt-2">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]/50" />
            <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 shrink-0" fill="none">
              <polygon points="6,1 11,6 6,11 1,6" stroke="#D4AF37" strokeOpacity="0.8" strokeWidth="1" />
            </svg>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]/50" />
          </div>
        </motion.div>

        {/* Primary Action CTA */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="pt-1"
        >
          <button
            type="button"
            onClick={onStart}
            className="studio-cta inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#D4AF37] px-8 py-3.5 text-base font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#09090B] whitespace-nowrap"
          >
            <span>{t.welcome.cta}</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
};
