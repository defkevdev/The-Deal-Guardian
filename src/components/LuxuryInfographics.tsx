import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useLanguage } from '../i18n/LanguageContext';
import type { Locale } from '../i18n/translations';
import type { Collaborator } from '../types';

interface InfographicCopy {
  heroKicker: string;
  heroCaption: string;
  heroNodes: [
    { num: string; title: string; sub: string },
    { num: string; title: string; sub: string },
    { num: string; title: string; sub: string },
  ];
  heroScaleLabel: string;
  scannerFlow: [string, string, string];
  splitGraphicTitle: string;
  splitPubLabel: string;
  splitMasterLabel: string;
  splitTotalLabel: string;
  gaugeLabel: string;
  livePubTrack: string;
  liveMasterTrack: string;
  collabFallback: string;
}

const INFOGRAPHIC_COPY: Record<Locale, InfographicCopy> = {
  th: {
    heroKicker: 'สถาปัตยกรรมการตรวจสัญญา 3 มิติ',
    heroCaption: 'สแกนจุดเสียเปรียบก่อนจรดปากกา',
    heroNodes: [
      { num: '01', title: 'สิทธิและมาสเตอร์', sub: 'Ownership & IP' },
      { num: '02', title: 'เงินและหักค่าใช้จ่าย', sub: 'Net Royalty Flow' },
      { num: '03', title: 'ระยะเวลาและอำนาจคุม', sub: 'Term & Exit Rights' },
    ],
    heroScaleLabel: 'ดัชนีความเป็นธรรม 0 — 10',
    scannerFlow: ['ไฟล์ PDF / ข้อความ', 'สแกน 3 เสาหลัก', 'คะแนน + ร่างอีเมลแก้'],
    splitGraphicTitle: 'โครงสร้างสัดส่วนลิขสิทธิ์ 100%',
    splitPubLabel: 'เนื้อร้อง / ทำนอง (Pub)',
    splitMasterLabel: 'มาสเตอร์เสียง (Master)',
    splitTotalLabel: 'ครบ 100%',
    gaugeLabel: 'คะแนนความเป็นธรรม',
    livePubTrack: 'สัดส่วน Publishing',
    liveMasterTrack: 'สัดส่วน Master',
    collabFallback: 'ผู้ร่วมสร้าง #',
  },
  en: {
    heroKicker: '3-Pillar Deal Architecture',
    heroCaption: 'Visual clause audit before you sign',
    heroNodes: [
      { num: '01', title: 'Ownership & Masters', sub: 'IP Retention' },
      { num: '02', title: 'Money & Deductions', sub: 'Net Royalty Flow' },
      { num: '03', title: 'Control & Lock-In', sub: 'Term & Exit Rights' },
    ],
    heroScaleLabel: 'Fairness Calibration 0 — 10',
    scannerFlow: ['PDF / Text Input', '3-Pillar Audit', 'Score + Counter Draft'],
    splitGraphicTitle: 'Dual-Rights 100% Equilibrium',
    splitPubLabel: 'Publishing Split',
    splitMasterLabel: 'Master Split',
    splitTotalLabel: '100% Locked',
    gaugeLabel: 'Fairness Index',
    livePubTrack: 'Publishing Distribution',
    liveMasterTrack: 'Master Distribution',
    collabFallback: 'Creator #',
  },
  zh: {
    heroKicker: '三维合约审查架构',
    heroCaption: '签署前直观识别条款风险',
    heroNodes: [
      { num: '01', title: '版权与母带归属', sub: 'Ownership & IP' },
      { num: '02', title: '分成与费用扣除', sub: 'Net Royalty Flow' },
      { num: '03', title: '期限与控制权', sub: 'Term & Exit Rights' },
    ],
    heroScaleLabel: '公平度校准 0 — 10',
    scannerFlow: ['PDF / 合约文本', '三大核心审查', '公平评分 + 谈判邮件'],
    splitGraphicTitle: '双版权 100% 分配结构',
    splitPubLabel: '词曲版权 (Pub)',
    splitMasterLabel: '录音母带 (Master)',
    splitTotalLabel: '100% 确认',
    gaugeLabel: '公平度指数',
    livePubTrack: '词曲版权分配比例',
    liveMasterTrack: '录音母带分配比例',
    collabFallback: '共创人 #',
  },
};

/**
 * Hero Architectural Deal Schematic (HomePage Hero right visual anchor)
 */
export const HeroContractSealGraphic: React.FC = () => {
  const { locale } = useLanguage();
  const copy = INFOGRAPHIC_COPY[locale];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#0D0D10] p-6 sm:p-7"
    >
      {/* Subtle architectural corner ticks */}
      <span className="pointer-events-none absolute left-3 top-3 h-2.5 w-2.5 border-l border-t border-[#D4AF37]/50" />
      <span className="pointer-events-none absolute right-3 top-3 h-2.5 w-2.5 border-r border-t border-[#D4AF37]/50" />
      <span className="pointer-events-none absolute bottom-3 left-3 h-2.5 w-2.5 border-b border-l border-[#D4AF37]/50" />
      <span className="pointer-events-none absolute bottom-3 right-3 h-2.5 w-2.5 border-b border-r border-[#D4AF37]/50" />

      {/* Ambient warm gold glow behind emblem */}
      <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#D4AF37]/[0.06] blur-3xl" />

      <div className="relative space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 pb-3.5">
          <span className="font-mono text-[11px] font-medium tracking-wider text-[#D4AF37]">
            {copy.heroKicker}
          </span>
          <span className="text-[11px] text-zinc-500">{copy.heroCaption}</span>
        </div>

        {/* Architectural Schematic: Seal + Document + 3 Pillar Leader Nodes */}
        <div className="grid grid-cols-12 items-center gap-4">
          <div className="col-span-5 flex items-center justify-center">
            <svg
              viewBox="0 0 180 180"
              className="h-40 w-40 sm:h-44 sm:w-44"
              fill="none"
            >
              {/* Concentric gold calibration rings */}
              <circle
                cx="90"
                cy="90"
                r="80"
                stroke="#D4AF37"
                strokeOpacity="0.16"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <circle
                cx="90"
                cy="90"
                r="64"
                stroke="#D4AF37"
                strokeOpacity="0.28"
                strokeWidth="1"
              />
              {/* Cardinal ticks */}
              <line x1="90" y1="6" x2="90" y2="14" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1" />
              <line x1="90" y1="166" x2="90" y2="174" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1" />
              <line x1="6" y1="90" x2="14" y2="90" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1" />
              <line x1="166" y1="90" x2="174" y2="90" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1" />

              {/* Inner Luxury Contract Sheet */}
              <rect
                x="53"
                y="42"
                width="74"
                height="96"
                rx="6"
                fill="#111115"
                stroke="#D4AF37"
                strokeOpacity="0.5"
                strokeWidth="1.25"
              />
              {/* Folded corner line */}
              <path d="M111 42V58H127" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1" />

              {/* Clause line 1: Ownership (Gold) */}
              <circle cx="66" cy="68" r="2.5" fill="#D4AF37" />
              <line x1="74" y1="68" x2="112" y2="68" stroke="#D4AF37" strokeOpacity="0.85" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="74" y1="74" x2="102" y2="74" stroke="#52525B" strokeWidth="1" strokeLinecap="round" />

              {/* Clause line 2: Money Risk (Crimson) */}
              <circle cx="66" cy="90" r="2.5" fill="#F87171" />
              <line x1="74" y1="90" x2="114" y2="90" stroke="#F87171" strokeOpacity="0.85" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="74" y1="96" x2="98" y2="96" stroke="#52525B" strokeWidth="1" strokeLinecap="round" />

              {/* Clause line 3: Control (Emerald) */}
              <circle cx="66" cy="112" r="2.5" fill="#34D399" />
              <line x1="74" y1="112" x2="110" y2="112" stroke="#34D399" strokeOpacity="0.85" strokeWidth="1.5" strokeLinecap="round" />
              <line x1="74" y1="118" x2="104" y2="118" stroke="#52525B" strokeWidth="1" strokeLinecap="round" />

              {/* Signature crest seal */}
              <circle cx="112" cy="126" r="6" fill="#0D0D10" stroke="#D4AF37" strokeWidth="1" />
              <path d="M109.5 126L111.5 128L115 124" stroke="#D4AF37" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="col-span-7 space-y-3">
            {copy.heroNodes.map((node, idx) => {
              const accent =
                idx === 0
                  ? 'border-[#D4AF37]/45 text-[#D4AF37]'
                  : idx === 1
                  ? 'border-red-400/40 text-red-300'
                  : 'border-emerald-400/40 text-emerald-300';
              const dotColor =
                idx === 0
                  ? 'bg-[#D4AF37]'
                  : idx === 1
                  ? 'bg-red-400'
                  : 'bg-emerald-400';

              return (
                <div
                  key={node.num}
                  className="flex items-center gap-3 rounded-lg border border-zinc-800/80 bg-[#111115]/90 px-3.5 py-2.5"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-bold tabular-nums ${accent}`}
                  >
                    {node.num}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-zinc-100">
                        {node.title}
                      </p>
                      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} />
                    </div>
                    <p className="truncate font-mono text-[10px] text-zinc-500">
                      {node.sub}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Precision Calibration Scale */}
        <div className="border-t border-zinc-800/80 pt-3.5 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">{copy.heroScaleLabel}</span>
            <span className="font-mono text-[#D4AF37] tabular-nums">0 · 5 · 10</span>
          </div>
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
            <div className="h-full w-full bg-gradient-to-r from-red-500/75 via-[#D4AF37]/85 to-emerald-400/80" />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Minimal Luxury 36x36 Emblem for HomePage Section 2 Pain Points
 */
export const PainPointEmblem: React.FC<{ variant: 0 | 1 | 2 }> = ({ variant }) => {
  return (
    <div
      aria-hidden="true"
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-[#0B0B0E]"
    >
      {variant === 0 && (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
          <circle cx="12" cy="12" r="8.5" stroke="#F87171" strokeOpacity="0.6" strokeWidth="1.25" />
          <path d="M9.5 11V9.25a2.5 2.5 0 0 1 5 0V11" stroke="#FAF8F2" strokeWidth="1.25" strokeLinecap="round" />
          <rect x="8.25" y="11" width="7.5" height="5.5" rx="1.5" stroke="#D4AF37" strokeWidth="1.25" />
          <circle cx="12" cy="13.75" r="0.8" fill="#D4AF37" />
        </svg>
      )}
      {variant === 1 && (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
          <line x1="4" y1="6.5" x2="20" y2="6.5" stroke="#D4AF37" strokeWidth="1.35" strokeLinecap="round" />
          <line x1="6.5" y1="11.5" x2="17.5" y2="11.5" stroke="#D4AF37" strokeOpacity="0.65" strokeWidth="1.35" strokeLinecap="round" />
          <line x1="9.5" y1="16.5" x2="14.5" y2="16.5" stroke="#F87171" strokeWidth="1.35" strokeLinecap="round" />
          <path d="M12 18.5V20.5" stroke="#F87171" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )}
      {variant === 2 && (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none">
          <circle cx="10.25" cy="12" r="5" stroke="#D4AF37" strokeWidth="1.25" />
          <circle cx="13.75" cy="12" r="5" stroke="#E4E4E7" strokeOpacity="0.7" strokeWidth="1.25" />
          <circle cx="12" cy="12" r="1.25" fill="#D4AF37" />
        </svg>
      )}
    </div>
  );
};

/**
 * Minimal Horizontal Process Graphic inside Tool 1 Card (HomePage)
 */
export const ScannerFlowGraphic: React.FC = () => {
  const { locale } = useLanguage();
  const steps = INFOGRAPHIC_COPY[locale].scannerFlow;

  return (
    <div
      aria-hidden="true"
      className="rounded-lg border border-zinc-800/80 bg-[#0B0B0E] px-4 py-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        {steps.map((label, idx) => (
          <React.Fragment key={label}>
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#D4AF37]/35 bg-[#12110C]">
                {idx === 0 && (
                  <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none">
                    <rect x="4" y="2.5" width="10" height="13" rx="1.5" stroke="#E4E4E7" strokeWidth="1.2" />
                    <line x1="6.5" y1="6.5" x2="11.5" y2="6.5" stroke="#D4AF37" strokeWidth="1.1" strokeLinecap="round" />
                    <line x1="6.5" y1="9.5" x2="11.5" y2="9.5" stroke="#71717A" strokeWidth="1.1" strokeLinecap="round" />
                  </svg>
                )}
                {idx === 1 && (
                  <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none">
                    <circle cx="8.2" cy="8.2" r="4.5" stroke="#D4AF37" strokeWidth="1.25" />
                    <line x1="11.6" y1="11.6" x2="15" y2="15" stroke="#D4AF37" strokeWidth="1.25" strokeLinecap="round" />
                  </svg>
                )}
                {idx === 2 && (
                  <svg viewBox="0 0 18 18" className="h-3.5 w-3.5" fill="none">
                    <path d="M3.5 11.5A5.5 5.5 0 0 1 14.5 11.5" stroke="#34D399" strokeWidth="1.25" strokeLinecap="round" />
                    <line x1="9" y1="11.5" x2="12" y2="7.8" stroke="#D4AF37" strokeWidth="1.25" strokeLinecap="round" />
                    <circle cx="9" cy="11.5" r="1.2" fill="#D4AF37" />
                  </svg>
                )}
              </div>
              <span className="truncate text-[11px] font-medium text-zinc-300">
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <svg viewBox="0 0 20 8" className="hidden h-2 w-5 shrink-0 sm:block" fill="none">
                <line x1="0" y1="4" x2="16" y2="4" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2 2" />
                <path d="M14 1.5L17.5 4L14 6.5" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

/**
 * Minimal Dual-Track Equilibrium Graphic inside Tool 2 Card (HomePage)
 */
export const SplitEquilibriumGraphic: React.FC = () => {
  const { locale } = useLanguage();
  const copy = INFOGRAPHIC_COPY[locale];

  return (
    <div
      aria-hidden="true"
      className="rounded-lg border border-zinc-800/80 bg-[#0B0B0E] px-4 py-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-zinc-400">{copy.splitGraphicTitle}</span>
        <span className="font-mono text-[#D4AF37] tabular-nums">{copy.splitTotalLabel}</span>
      </div>

      <div className="space-y-2">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>{copy.splitPubLabel}</span>
            <span className="font-mono text-zinc-300 tabular-nums">50% / 50%</span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <div className="h-1.5 rounded-l-full bg-[#D4AF37]" />
            <div className="h-1.5 rounded-r-full bg-zinc-400" />
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>{copy.splitMasterLabel}</span>
            <span className="font-mono text-zinc-300 tabular-nums">50% / 50%</span>
          </div>
          <div className="grid grid-cols-2 gap-1">
            <div className="h-1.5 rounded-l-full bg-[#D4AF37]/80" />
            <div className="h-1.5 rounded-r-full bg-zinc-500" />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Minimal Luxury Emblem for ContractScanner Bottom 3 Pillars & AnalysisReport Pillars
 */
export const StudioPillarEmblem: React.FC<{ variant: 0 | 1 | 2 | 3; compact?: boolean }> = ({
  variant,
  compact = false,
}) => {
  const sizeClass = compact ? 'h-7 w-7' : 'h-9 w-9';
  const svgSizeClass = compact ? 'h-4 w-4' : 'h-4.5 w-4.5';

  return (
    <div
      aria-hidden="true"
      className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#12110D]`}
    >
      {variant === 0 && (
        <svg viewBox="0 0 24 24" className={svgSizeClass} fill="none">
          <circle cx="12" cy="12" r="8" stroke="#D4AF37" strokeWidth="1.25" />
          <circle cx="12" cy="12" r="3" stroke="#FAF8F2" strokeOpacity="0.85" strokeWidth="1.2" />
          <circle cx="12" cy="12" r="1" fill="#D4AF37" />
        </svg>
      )}
      {variant === 1 && (
        <svg viewBox="0 0 24 24" className={svgSizeClass} fill="none">
          <line x1="12" y1="4.5" x2="12" y2="19.5" stroke="#D4AF37" strokeWidth="1.25" strokeLinecap="round" />
          <line x1="6" y1="8" x2="18" y2="8" stroke="#FAF8F2" strokeOpacity="0.85" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M5 13.5L7.5 8L10 13.5H5Z" stroke="#D4AF37" strokeWidth="1.15" strokeLinejoin="round" />
          <path d="M14 13.5L16.5 8L19 13.5H14Z" stroke="#D4AF37" strokeWidth="1.15" strokeLinejoin="round" />
          <line x1="8.5" y1="19.5" x2="15.5" y2="19.5" stroke="#D4AF37" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      )}
      {variant === 2 && (
        <svg viewBox="0 0 24 24" className={svgSizeClass} fill="none">
          <polygon points="12,3.5 19.5,12 12,20.5 4.5,12" stroke="#D4AF37" strokeWidth="1.25" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.2" stroke="#FAF8F2" strokeOpacity="0.85" strokeWidth="1.2" />
        </svg>
      )}
      {variant === 3 && (
        <svg viewBox="0 0 24 24" className={svgSizeClass} fill="none">
          <rect x="6" y="4.5" width="12" height="15" rx="2" stroke="#D4AF37" strokeWidth="1.25" />
          <line x1="9" y1="9" x2="15" y2="9" stroke="#FAF8F2" strokeOpacity="0.85" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="9" y1="12.5" x2="13.5" y2="12.5" stroke="#D4AF37" strokeOpacity="0.7" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="14.5" cy="16" r="1.3" fill="#D4AF37" />
        </svg>
      )}
    </div>
  );
};

/**
 * Precision Watch-Dial Fairness Gauge for AnalysisReport Card 1
 */
export const FairnessGaugeGraphic: React.FC<{
  score: number;
  scoreColorClass: string;
}> = ({ score, scoreColorClass }) => {
  const { locale } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(10, Number.isFinite(score) ? score : 0));
  const ratio = clamped / 10;

  const strokeHex =
    clamped <= 4.5 ? '#F87171' : clamped < 7.5 ? '#D4AF37' : '#34D399';

  // Semicircle / 220deg luxury dial centered at (90, 82), radius 64
  const cx = 90;
  const cy = 82;
  const r = 64;
  const startAngleDeg = -200;
  const sweepDeg = 220;
  const endAngleDeg = startAngleDeg + sweepDeg;

  const polarToCartesian = (deg: number, radius = r) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad),
    };
  };

  const describeArc = (startDeg: number, finishDeg: number, radius = r) => {
    const start = polarToCartesian(startDeg, radius);
    const end = polarToCartesian(finishDeg, radius);
    const largeArc = finishDeg - startDeg <= 180 ? '0' : '1';
    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
  };

  const trackPath = describeArc(startAngleDeg, endAngleDeg);
  const ticks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="flex shrink-0 flex-col items-center md:items-end">
      <div className="relative flex h-[126px] w-[196px] items-center justify-center">
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          {/* Outer delicate calibration ticks */}
          {ticks.map((tVal) => {
            const angle = startAngleDeg + sweepDeg * tVal;
            const inner = polarToCartesian(angle, r + 5);
            const outer = polarToCartesian(angle, r + 10);
            return (
              <line
                key={tVal}
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke="#D4AF37"
                strokeOpacity={tVal === 0.5 ? '0.65' : '0.32'}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            );
          })}

          {/* Track arc */}
          <path
            d={trackPath}
            fill="none"
            stroke="#27272A"
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Active Fairness Score Arc */}
          <motion.path
            d={trackPath}
            fill="none"
            stroke={strokeHex}
            strokeWidth="5"
            strokeLinecap="round"
            initial={{ pathLength: shouldReduceMotion ? ratio : 0 }}
            animate={{ pathLength: ratio }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        {/* Tabular numeric score nested inside dial */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex flex-col items-center text-center">
          <span className="text-[11px] font-medium text-zinc-400">
            {INFOGRAPHIC_COPY[locale].gaugeLabel}
          </span>
          <div className="mt-0.5 flex items-baseline gap-1 font-mono tabular-nums">
            <span className={`text-4xl font-bold tracking-tight ${scoreColorClass}`}>
              {clamped.toFixed(1)}
            </span>
            <span className="text-sm font-medium text-zinc-500">/ 10</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Live Dual-Track Share Distribution Infographic for SplitSheetGenerator
 */
const SEGMENT_COLORS = [
  '#D4AF37',
  '#E4E4E7',
  '#A18236',
  '#71717A',
  '#B45309',
  '#52525B',
];

export const LiveSplitProportionBar: React.FC<{
  collaborators: Collaborator[];
  totalPublishing: number;
  totalMaster: number;
}> = ({ collaborators, totalPublishing, totalMaster }) => {
  const { locale } = useLanguage();
  const copy = INFOGRAPHIC_COPY[locale];

  const renderTrack = (
    label: string,
    total: number,
    getValue: (c: Collaborator) => number
  ) => {
    const scaleBase = Math.max(100, total);
    const isExact100 = Math.abs(total - 100) < 0.01;

    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="text-zinc-400">{label}</span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              isExact100 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {total.toFixed(1)}%
          </span>
        </div>
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-900">
          {collaborators.map((c, idx) => {
            const val = Math.max(0, getValue(c));
            if (val <= 0) return null;
            const widthPct = (val / scaleBase) * 100;
            return (
              <div
                key={c.id}
                title={`${c.name.trim() || `${copy.collabFallback}${idx + 1}`}: ${val}%`}
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: SEGMENT_COLORS[idx % SEGMENT_COLORS.length],
                }}
                className="h-full border-r border-[#0E0E11] last:border-r-0 transition-all duration-200"
              />
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-3 rounded-lg border border-zinc-800/80 bg-[#0A0A0D] p-3.5">
      {renderTrack(copy.livePubTrack, totalPublishing, (c) => c.publishingShare)}
      {renderTrack(copy.liveMasterTrack, totalMaster, (c) => c.masterShare)}

      {/* Subtle collaborator color key */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-[10px] text-zinc-400">
        {collaborators.map((c, idx) => (
          <span key={c.id} className="inline-flex items-center gap-1.5 truncate max-w-[140px]">
            <span
              className="h-2 w-2 shrink-0 rounded-xs"
              style={{ backgroundColor: SEGMENT_COLORS[idx % SEGMENT_COLORS.length] }}
            />
            <span className="truncate">
              {c.name.trim() || `${copy.collabFallback}${idx + 1}`}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};
