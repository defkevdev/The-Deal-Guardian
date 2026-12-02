import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ScanSearch,
  FileSpreadsheet,
  Upload,
  ShieldAlert,
  Swords,
  Mail,
  Copy,
  Divide,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Printer,
  ArrowRight,
  ArrowDown,
  FileText,
  BookOpen,
} from 'lucide-react';
import { ScrollParallaxFrame, ScrollReveal } from './PresentationMotion';
import { useLanguage } from '../i18n/LanguageContext';
import {
  PainPointEmblem,
  ScannerFlowGraphic,
  SplitEquilibriumGraphic,
  StudioPillarEmblem,
} from './LuxuryInfographics';

export type GuideSection = 'scanner' | 'split-sheet' | 'tips';

const GUIDE_ORDER: Record<GuideSection, number> = {
  scanner: 0,
  'split-sheet': 1,
  tips: 2,
};

interface HomePageProps {
  initialGuideSection?: GuideSection;
  onGoToScanner: () => void;
  onGoToSplitSheet: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  initialGuideSection = 'scanner',
  onGoToScanner,
  onGoToSplitSheet,
}) => {
  const { t } = useLanguage();
  const h = t.home;

  const [guideSection, setGuideSection] = useState<GuideSection>(initialGuideSection);
  const [guideDirection, setGuideDirection] = useState<1 | -1>(1);

  useEffect(() => {
    setGuideSection(initialGuideSection);
  }, [initialGuideSection]);

  const handleSelectGuide = (next: GuideSection) => {
    if (next !== guideSection) {
      setGuideDirection(GUIDE_ORDER[next] >= GUIDE_ORDER[guideSection] ? 1 : -1);
      setGuideSection(next);
    }
  };

  const scrollToGuide = (targetSection?: GuideSection) => {
    if (targetSection) handleSelectGuide(targetSection);
    const el = document.getElementById('user-guide-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] space-y-20 pb-8">
      {/* SECTION 1: Hero */}
      <section className="grid grid-cols-1 gap-10 pt-2 sm:pt-4 lg:grid-cols-12 lg:items-center lg:gap-8">
        <div className="space-y-7 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span>{h.eyebrowBrand}</span>
            <span aria-hidden="true">·</span>
            <span>{h.eyebrowAudience}</span>
          </div>

          <h1
            className="font-display max-w-4xl font-bold tracking-tight text-white"
            style={{
              fontSize: 'clamp(2.25rem, 4.1vw, 3.5rem)',
              lineHeight: 1.12,
              textWrap: 'balance',
            }}
          >
            {h.heroTitle}
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
            {h.heroSubtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onGoToScanner}
              className="studio-cta inline-flex items-center gap-2.5 rounded-lg bg-[#D4AF37] px-6 py-3.5 text-sm font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <ScanSearch className="h-4 w-4" aria-hidden="true" />
              <span>{h.ctaScanner}</span>
            </button>

            <button
              type="button"
              onClick={onGoToSplitSheet}
              className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-5 py-3.5 text-sm font-semibold text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{h.ctaSplitSheet}</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToGuide('scanner')}
              className="group inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-zinc-400 underline-offset-4 hover:text-[#D4AF37] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <span>{h.ctaGuide}</span>
              <ArrowDown
                className="h-4 w-4 transition-transform duration-150 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-xl border border-zinc-800 bg-[#111114] divide-y divide-zinc-800/80">
            {/* Compact Header + 2 Core Tools */}
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-medium text-[#D4AF37]">
                  {h.overviewCard.eyebrow}
                </span>
                <span className="font-mono text-[11px] text-zinc-500">
                  {h.overviewCard.toolsTitle}
                </span>
              </div>

              <div className="divide-y divide-zinc-800/70 rounded-lg border border-zinc-800/90 bg-[#0B0B0E]">
                <button
                  type="button"
                  onClick={onGoToScanner}
                  className="group flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-zinc-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <ScanSearch
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-semibold text-white group-hover:text-[#D4AF37] transition-colors">
                        {h.overviewCard.tool1Label}
                      </p>
                      <p className="text-[11px] leading-relaxed text-zinc-400">
                        {h.overviewCard.tool1Summary}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#D4AF37]"
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={onGoToSplitSheet}
                  className="group flex w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-zinc-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <FileSpreadsheet
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-semibold text-white group-hover:text-[#D4AF37] transition-colors">
                        {h.overviewCard.tool2Label}
                      </p>
                      <p className="text-[11px] leading-relaxed text-zinc-400">
                        {h.overviewCard.tool2Summary}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#D4AF37]"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Compact 4 Core Pillars Highlight */}
            <div className="p-5 space-y-3">
              <p className="font-mono text-[11px] font-medium text-zinc-400">
                {h.overviewCard.pillarsTitle}
              </p>
              <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                {h.overviewCard.pillars.map((pillar) => (
                  <div
                    key={pillar.code}
                    className="border-l border-zinc-800 pl-3 space-y-0.5"
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-[#D4AF37] tabular-nums">
                        {pillar.code}
                      </span>
                      <p className="text-xs font-semibold text-zinc-100">
                        {pillar.title}
                      </p>
                    </div>
                    <p className="text-[11px] leading-snug text-zinc-400">
                      {pillar.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Why We Built This */}
      <section className="border-t border-zinc-800/80 pt-14 space-y-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <ScrollReveal className="space-y-3 lg:col-span-5">
            <p className="font-mono text-xs font-medium text-[#D4AF37]">
              {h.section1Label}
            </p>
            <h2
              className="font-display text-2xl font-bold text-white sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {h.section1Title}
            </h2>
            <p className="text-sm leading-relaxed text-zinc-400">
              {h.section1Body}
            </p>
          </ScrollReveal>

          <ScrollReveal
            delay={0.06}
            className="divide-y divide-zinc-800/80 rounded-xl border border-zinc-800 bg-[#111114] px-6 py-2 lg:col-span-7"
          >
            {h.painPoints.map((point, idx) => {
              const colorClass =
                idx === 0 ? 'text-red-400' : idx === 1 ? 'text-[#D4AF37]' : 'text-zinc-300';
              return (
                <div key={idx} className="flex items-start gap-3.5 py-5">
                  <PainPointEmblem variant={(idx % 3) as 0 | 1 | 2} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-baseline gap-2.5">
                      <span className={`font-mono text-xs font-bold tabular-nums ${colorClass}`}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="text-sm font-semibold text-white">{point.title}</h3>
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-400">{point.body}</p>
                  </div>
                </div>
              );
            })}
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 3: How It Helps */}
      <section className="border-t border-zinc-800/80 pt-14 space-y-8">
        <ScrollReveal className="space-y-2">
          <p className="font-mono text-xs font-medium text-[#D4AF37]">
            {h.section2Label}
          </p>
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {h.section2Title}
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Tool 1: Contract Scanner */}
          <ScrollReveal className="flex flex-col justify-between rounded-xl border border-[#D4AF37]/35 bg-[#111114] p-6 sm:p-7 lg:col-span-7 space-y-6">
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-semibold text-[#D4AF37]">
                    {h.tool1Tag}
                  </span>
                  <span className="text-xs text-zinc-400">{h.tool1Time}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-white">
                  {h.tool1Title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-300">
                  {h.tool1BodyPrefix}
                  <span className="text-red-400 font-medium">{h.tool1BodyHighlight}</span>
                  {h.tool1BodySuffix}
                </p>
              </div>
              <ScannerFlowGraphic />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-5">
              <button
                type="button"
                onClick={onGoToScanner}
                className="studio-cta group inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
              >
                <span>{h.tool1Cta}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => scrollToGuide('scanner')}
                className="text-xs font-medium text-zinc-400 hover:text-white"
              >
                {h.toolGuideLink}
              </button>
            </div>
          </ScrollReveal>

          {/* Tool 2: Split Sheet Generator */}
          <ScrollReveal
            delay={0.07}
            className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#111114] p-6 sm:p-7 lg:col-span-5 space-y-6"
          >
            <div className="space-y-4">
              <div className="space-y-3">
                <span className="font-mono text-xs font-semibold text-zinc-400">
                  {h.tool2Tag}
                </span>
                <h3 className="font-display text-xl font-bold text-white">
                  {h.tool2Title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {h.tool2Body}
                </p>
              </div>
              <SplitEquilibriumGraphic />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 pt-5">
              <button
                type="button"
                onClick={onGoToSplitSheet}
                className="studio-btn-secondary group inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-100 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
              >
                <span>{h.tool2Cta}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => scrollToGuide('split-sheet')}
                className="text-xs font-medium text-zinc-400 hover:text-white"
              >
                {h.toolGuideLink}
              </button>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 4: User Guide */}
      <section
        id="user-guide-section"
        className="scroll-mt-8 border-t border-zinc-800/80 pt-14 space-y-8"
      >
        <ScrollReveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span className="font-mono">{h.guideSectionLabel}</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              {h.guideTitle}
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400">
              {h.guideSubtitle}
            </p>
          </div>
        </ScrollReveal>

        {/* Guide Section Switcher with Sliding Gold Pill */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-zinc-800 pb-4">
          {(
            [
              { id: 'scanner', label: h.guideTabs.scanner },
              { id: 'split-sheet', label: h.guideTabs.splitSheet },
              { id: 'tips', label: h.guideTabs.tips },
            ] as const
          ).map((tab) => {
            const isActive = guideSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleSelectGuide(tab.id)}
                className={`relative rounded-lg px-4 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                  isActive
                    ? 'text-zinc-950'
                    : 'border border-zinc-800 bg-[#111114] text-zinc-300 hover:border-zinc-700 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="guide-tab-pill"
                    transition={{ type: 'spring', stiffness: 480, damping: 36, mass: 0.7 }}
                    className="absolute inset-0 rounded-lg bg-[#D4AF37]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Guide Content with Directional Presentation Slide */}
        <AnimatePresence mode="wait" initial={false} custom={guideDirection}>
          <motion.div
            key={guideSection}
            custom={guideDirection}
            variants={{
              enter: (dir: 1 | -1) => ({ opacity: 0, x: dir * 16 }),
              center: { opacity: 1, x: 0 },
              exit: (dir: 1 | -1) => ({ opacity: 0, x: -dir * 12 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {guideSection === 'scanner' && (
              <div className="space-y-10">
                {/* Step 1 */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  <ScrollReveal className="space-y-2.5 lg:col-span-5">
                    <p className="font-mono text-xs font-semibold text-[#D4AF37] tabular-nums">
                      {h.guideScanner.step1Tag}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">
                      {h.guideScanner.step1Title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {h.guideScanner.step1Intro}
                    </p>
                    <ul className="space-y-2 text-xs leading-relaxed text-zinc-400">
                      <li>
                        <span className="font-semibold text-[#D4AF37]">
                          {h.guideScanner.step1Point1Label}
                        </span>{' '}
                        {h.guideScanner.step1Point1Text}
                      </li>
                      <li>
                        <span className="font-semibold text-[#D4AF37]">
                          {h.guideScanner.step1Point2Label}
                        </span>{' '}
                        {h.guideScanner.step1Point2TextBefore}
                        <span className="text-zinc-200">
                          {h.guideScanner.step1Point2Highlight}
                        </span>
                        {h.guideScanner.step1Point2TextAfter}
                      </li>
                    </ul>
                  </ScrollReveal>

                  <ScrollParallaxFrame className="lg:col-span-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-3"
                    >
                      <p className="font-mono text-[11px] text-zinc-500">
                        {h.guideScanner.preview1Caption}
                      </p>
                      <div className="relative rounded-lg border border-dashed border-[#D4AF37]/70 bg-[#0B0B0D] px-4 py-4 text-center">
                        <span className="absolute -top-2.5 left-3 rounded bg-[#D4AF37] px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-950">
                          {h.guideScanner.preview1Badge1}
                        </span>
                        <Upload className="mx-auto mb-1.5 h-5 w-5 text-[#D4AF37]" />
                        <p className="text-xs font-medium text-zinc-200">
                          {h.guideScanner.preview1DropText}
                        </p>
                      </div>

                      <div className="relative space-y-2 rounded-lg border border-zinc-800 bg-[#09090B] p-3">
                        <span className="absolute -top-2.5 left-3 rounded bg-zinc-200 px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-950">
                          {h.guideScanner.preview1Badge2}
                        </span>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          <span className="rounded border border-emerald-700/50 bg-zinc-900 px-2 py-1 text-[11px] text-emerald-300">
                            {h.guideScanner.preview1Chip1}
                          </span>
                          <span className="rounded border border-red-700/50 bg-zinc-900 px-2 py-1 text-[11px] text-red-300">
                            {h.guideScanner.preview1Chip2}
                          </span>
                        </div>
                        <div className="rounded border border-zinc-800/80 bg-[#0D0D10] p-2.5 text-[11px] text-zinc-500">
                          EXCLUSIVE RECORDING &amp; 360 ARTIST AGREEMENT...
                        </div>
                      </div>
                    </div>
                  </ScrollParallaxFrame>
                </div>

                <div className="h-px bg-zinc-800/70" />

                {/* Step 2 */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  <ScrollReveal className="space-y-2.5 lg:col-span-5">
                    <p className="font-mono text-xs font-semibold text-[#D4AF37] tabular-nums">
                      {h.guideScanner.step2Tag}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">
                      {h.guideScanner.step2Title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {h.guideScanner.step2BodyPrefix}
                      <span className="font-mono font-semibold text-white tabular-nums">
                        {h.guideScanner.step2Time}
                      </span>
                      {h.guideScanner.step2BodySuffix}
                    </p>
                  </ScrollReveal>

                  <ScrollParallaxFrame className="lg:col-span-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none rounded-xl border border-zinc-800 bg-[#111114] p-5"
                    >
                      <p className="mb-2.5 font-mono text-[11px] text-zinc-500">
                        {h.guideScanner.preview2Caption}
                      </p>
                      <div className="relative pt-2">
                        <span className="absolute -top-1 left-3 rounded bg-[#D4AF37] px-1.5 py-0.5 font-mono text-[10px] font-bold text-zinc-950">
                          {h.guideScanner.preview2Badge}
                        </span>
                        <div className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#D4AF37] px-5 py-3.5 text-sm font-bold text-zinc-950">
                          <ScanSearch className="h-4 w-4" />
                          <span>{h.guideScanner.preview2Button}</span>
                        </div>
                      </div>
                    </div>
                  </ScrollParallaxFrame>
                </div>

                <div className="h-px bg-zinc-800/70" />

                {/* Step 3 */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  <ScrollReveal className="space-y-2.5 lg:col-span-5">
                    <p className="font-mono text-xs font-semibold text-[#D4AF37] tabular-nums">
                      {h.guideScanner.step3Tag}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">
                      {h.guideScanner.step3Title}
                    </h3>
                    <ul className="space-y-1.5 text-xs leading-relaxed text-zinc-400">
                      {h.guideScanner.step3Bullets.map((b, i) => {
                        const cls =
                          i === 0
                            ? 'text-red-400'
                            : i === 1
                            ? 'text-[#D4AF37]'
                            : i === 2
                            ? 'text-emerald-400'
                            : 'text-red-300';
                        return (
                          <li key={i}>
                            <span className={`font-semibold ${cls}`}>{b.label}</span> {b.text}
                          </li>
                        );
                      })}
                    </ul>
                  </ScrollReveal>

                  <ScrollParallaxFrame className="lg:col-span-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-3"
                    >
                      <p className="font-mono text-[11px] text-zinc-500">
                        {h.guideScanner.preview3Caption}
                      </p>
                      <div className="flex items-center justify-between gap-4 rounded-lg border border-red-900/60 bg-[#15090B] p-3.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-red-400">
                            <ShieldAlert className="h-4 w-4" />
                            <span>{h.guideScanner.preview3Status}</span>
                          </div>
                          <p className="text-xs font-bold text-white">
                            {h.guideScanner.preview3Verdict}
                          </p>
                        </div>
                        <div className="text-right font-mono tabular-nums shrink-0">
                          <span className="text-[10px] text-zinc-400 block">
                            {h.guideScanner.preview3ScoreLabel}
                          </span>
                          <span className="text-2xl font-bold text-red-400">2.5</span>
                          <span className="text-xs text-zinc-500"> / 10</span>
                        </div>
                      </div>

                      <div className="rounded-lg border border-red-900/70 bg-[#18080A] p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-bold text-red-100">
                          <span>{h.guideScanner.preview3RedTitle}</span>
                          <span className="font-mono text-[11px] text-red-400">
                            {h.guideScanner.preview3RedCount}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-red-200">
                          {h.guideScanner.preview3RedItem}
                        </p>
                        <p className="text-[11px] text-zinc-300">
                          {h.guideScanner.preview3RedImpact}
                        </p>
                      </div>
                    </div>
                  </ScrollParallaxFrame>
                </div>

                <div className="h-px bg-zinc-800/70" />

                {/* Step 4 */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  <ScrollReveal className="space-y-2.5 lg:col-span-5">
                    <p className="font-mono text-xs font-semibold text-[#D4AF37] tabular-nums">
                      {h.guideScanner.step4Tag}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">
                      {h.guideScanner.step4Title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {h.guideScanner.step4Body1}
                      <span className="font-semibold text-white">
                        {h.guideScanner.step4Highlight1}
                      </span>
                      {h.guideScanner.step4Body2}
                      <span className="font-semibold text-[#D4AF37]">
                        {h.guideScanner.step4Highlight2}
                      </span>
                      {h.guideScanner.step4Body3}
                    </p>
                  </ScrollReveal>

                  <ScrollParallaxFrame className="lg:col-span-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-3"
                    >
                      <p className="font-mono text-[11px] text-zinc-500">
                        {h.guideScanner.preview4Caption}
                      </p>
                      <div className="rounded-lg border border-zinc-800 bg-[#0E0E11] p-3 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D4AF37]">
                          <Swords className="h-3.5 w-3.5" />
                          <span>{h.guideScanner.preview4CounterTitle}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <p className="text-zinc-500">{h.guideScanner.preview4Old}</p>
                          <p className="text-zinc-200 flex items-start gap-1">
                            <ArrowRight className="h-3 w-3 mt-0.5 shrink-0 text-[#D4AF37]" />
                            <span>{h.guideScanner.preview4New}</span>
                          </p>
                        </div>
                      </div>

                      <div className="rounded-lg border border-[#D4AF37]/40 bg-[#0D0D10] p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                            <Mail className="h-3.5 w-3.5 text-[#D4AF37]" />
                            <span>{h.guideScanner.preview4EmailTitle}</span>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded bg-[#D4AF37] px-2.5 py-1 text-[11px] font-bold text-zinc-950">
                            <Copy className="h-3 w-3" />
                            <span>{h.guideScanner.preview4CopyBtn}</span>
                          </span>
                        </div>
                        <p className="rounded border border-zinc-800 bg-[#09090B] p-2 text-[11px] text-zinc-400">
                          {h.guideScanner.preview4EmailBody}
                        </p>
                      </div>
                    </div>
                  </ScrollParallaxFrame>
                </div>
              </div>
            )}

            {guideSection === 'split-sheet' && (
              <div className="space-y-10">
                {/* Split Sheet Step 1 */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  <ScrollReveal className="space-y-2.5 lg:col-span-5">
                    <p className="font-mono text-xs font-semibold text-[#D4AF37] tabular-nums">
                      {h.guideSplit.step1Tag}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">
                      {h.guideSplit.step1Title}
                    </h3>
                    <ul className="space-y-2 text-xs leading-relaxed text-zinc-400">
                      <li>
                        <span className="font-semibold text-zinc-200">
                          {h.guideSplit.step1Bullets[0].label}
                        </span>{' '}
                        {h.guideSplit.step1Bullets[0].text}
                      </li>
                      <li>
                        <span className="font-semibold text-zinc-200">
                          {h.guideSplit.step1Bullets[1].label}
                        </span>{' '}
                        {h.guideSplit.step1Bullets[1].textBefore}
                        <span className="text-[#D4AF37]">
                          {h.guideSplit.step1Bullets[1].highlight}
                        </span>
                        {h.guideSplit.step1Bullets[1].textAfter}
                      </li>
                      <li>
                        <span className="font-semibold text-zinc-200">
                          {h.guideSplit.step1Bullets[2].label}
                        </span>{' '}
                        {h.guideSplit.step1Bullets[2].textBefore}
                        <span className="text-zinc-200">
                          {h.guideSplit.step1Bullets[2].highlight}
                        </span>
                        {h.guideSplit.step1Bullets[2].textAfter}
                      </li>
                    </ul>
                  </ScrollReveal>

                  <ScrollParallaxFrame className="lg:col-span-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-3"
                    >
                      <p className="font-mono text-[11px] text-zinc-500">
                        {h.guideSplit.preview1Caption}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white">
                          {h.guideSplit.preview1Header}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-200">
                            <Divide className="h-3 w-3 text-[#D4AF37]" />
                            <span>{h.guideSplit.preview1SplitBtn}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 rounded bg-[#D4AF37] px-2 py-1 text-[11px] font-bold text-zinc-950">
                            <Plus className="h-3 w-3" />
                            <span>{h.guideSplit.preview1AddBtn}</span>
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 border-y border-zinc-800 py-2.5 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-emerald-400 font-mono">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {h.guideSplit.preview1PubValid}
                        </span>
                        <span className="inline-flex items-center gap-1 text-red-400 font-mono">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {h.guideSplit.preview1MasterInvalid}
                        </span>
                      </div>

                      <p className="text-[11px] text-zinc-400">
                        {h.guideSplit.preview1HintPrefix}
                        <span className="text-emerald-400">
                          {h.guideSplit.preview1HintGreen}
                        </span>
                        {h.guideSplit.preview1HintMid}
                        <span className="text-red-400">
                          {h.guideSplit.preview1HintRed}
                        </span>
                        {h.guideSplit.preview1HintSuffix}
                      </p>
                    </div>
                  </ScrollParallaxFrame>
                </div>

                <div className="h-px bg-zinc-800/70" />

                {/* Split Sheet Step 2 */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  <ScrollReveal className="space-y-2.5 lg:col-span-5">
                    <p className="font-mono text-xs font-semibold text-[#D4AF37] tabular-nums">
                      {h.guideSplit.step2Tag}
                    </p>
                    <h3 className="font-display text-lg font-bold text-white">
                      {h.guideSplit.step2Title}
                    </h3>
                    <p className="text-sm leading-relaxed text-zinc-300">
                      {h.guideSplit.step2Intro}
                    </p>
                    <ul className="space-y-2 text-xs leading-relaxed text-zinc-400">
                      <li>
                        <span className="font-semibold text-[#D4AF37]">
                          {h.guideSplit.step2Bullets[0].label}
                        </span>{' '}
                        {h.guideSplit.step2Bullets[0].text}
                      </li>
                      <li>
                        <span className="font-semibold text-zinc-200">
                          {h.guideSplit.step2Bullets[1].label}
                        </span>{' '}
                        {h.guideSplit.step2Bullets[1].text}
                      </li>
                    </ul>
                  </ScrollReveal>

                  <ScrollParallaxFrame className="lg:col-span-7">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-3"
                    >
                      <p className="font-mono text-[11px] text-zinc-500">
                        {h.guideSplit.preview2Caption}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#D4AF37] px-3 py-2 text-xs font-bold text-zinc-950">
                          <Copy className="h-3.5 w-3.5" />
                          <span>{h.guideSplit.preview2CopyBtn}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200">
                          <Printer className="h-3.5 w-3.5" />
                          <span>{h.guideSplit.preview2PrintBtn}</span>
                        </span>
                      </div>

                      <div className="rounded-lg border border-zinc-800 bg-[#0E0E11] p-3.5 space-y-2">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[#D4AF37]">
                          {h.guideSplit.preview2DocHeader}
                        </p>
                        <p className="text-sm font-bold text-white">
                          {h.guideSplit.preview2DocTitle}
                        </p>
                        <div className="grid grid-cols-3 border-t border-zinc-800 pt-2 text-[11px]">
                          <span className="text-zinc-300">{h.guideSplit.preview2DocRow}</span>
                          <span className="text-right font-mono text-zinc-200">Pub: 50%</span>
                          <span className="text-right font-mono text-zinc-200">Master: 50%</span>
                        </div>
                      </div>
                    </div>
                  </ScrollParallaxFrame>
                </div>
              </div>
            )}

            {guideSection === 'tips' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {h.guideTips.cards.map((card, i) => {
                    const titleColor =
                      i === 0
                        ? 'text-[#D4AF37]'
                        : i === 1
                        ? 'text-red-400'
                        : i === 2
                        ? 'text-amber-300'
                        : 'text-zinc-100';
                    return (
                      <div
                        key={i}
                        className="flex items-start gap-3.5 rounded-xl border border-zinc-800 bg-[#111114] p-5"
                      >
                        <StudioPillarEmblem variant={(i % 4) as 0 | 1 | 2 | 3} compact />
                        <div className="min-w-0 space-y-1.5">
                          <p className={`text-sm font-semibold ${titleColor}`}>{card.title}</p>
                          <p className="text-xs leading-relaxed text-zinc-300">{card.body}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-zinc-800 bg-[#0E0E11] p-4 text-xs leading-relaxed text-zinc-400">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                  <p>{h.guideTips.disclaimer}</p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Action Strip */}
        <ScrollReveal className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-[#111114] p-5 sm:p-6">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-white">{h.bottomStrip.title}</p>
            <p className="text-xs text-zinc-400">{h.bottomStrip.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onGoToSplitSheet}
              className="studio-btn-secondary rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              {h.bottomStrip.splitBtn}
            </button>
            <button
              type="button"
              onClick={onGoToScanner}
              className="studio-cta rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              {h.bottomStrip.scanBtn}
            </button>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
};
