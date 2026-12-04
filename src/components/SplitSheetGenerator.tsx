import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Plus,
  Trash2,
  Copy,
  Check,
  Printer,
  Divide,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  Image as ImageIcon,
  Download,
  X,
  Loader2,
  RotateCcw,
  FileCheck2,
  ShieldAlert,
  ArrowRight,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Collaborator,
  ContractAnalysis,
  SplitCheckStatus,
  SplitContractCheckResult,
  SplitSheetData,
} from '../types';
import { trackUsageEvent } from '../services/analytics';
import { useLanguage } from '../i18n/LanguageContext';
import { TRANSLATIONS } from '../i18n/translations';
import { LiveSplitProportionBar } from './LuxuryInfographics';
import { renderSplitSheetPng } from '../utils/splitSheetImage';
import { buildDeterministicSplitCheck } from '../utils/splitContractCheck';
import { PreSignChecklist } from './PreSignChecklist';

interface UploadedFileInfo {
  name: string;
  base64: string;
  mimeType: string;
  sizeLabel: string;
}

interface SplitSheetGeneratorProps {
  onOpenGuide?: () => void;
  contractText?: string;
  onContractTextChange?: (text: string) => void;
  uploadedFile?: UploadedFileInfo | null;
  analysis?: ContractAnalysis | null;
  onGoToScanner?: () => void;
  preSignCheckedIds?: string[];
  onTogglePreSignItem?: (id: string) => void;
  onResetPreSignChecklist?: () => void;
}

const TDG_LOGO_SRC = '/assets/tdg-crest.png';
const MAX_SPLIT_CONTRACT_CLIENT_CHARS = 16_000;

function clampSplitContractClientText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length <= MAX_SPLIT_CONTRACT_CLIENT_CHARS) return trimmed;
  const headLen = Math.floor(MAX_SPLIT_CONTRACT_CLIENT_CHARS * 0.78);
  const tailLen = MAX_SPLIT_CONTRACT_CLIENT_CHARS - headLen - 64;
  return `${trimmed.slice(0, headLen)}\n\n[...]\n\n${trimmed.slice(-Math.max(0, tailLen))}`;
}

function compactAnalysisForSplitPayload(analysis: ContractAnalysis | null) {
  if (!analysis) return undefined;
  return {
    fairnessScore: analysis.fairnessScore,
    verdictLabel: analysis.verdictLabel,
    pillars: {
      ownershipAndRights: {
        riskLevel: analysis.pillars.ownershipAndRights.riskLevel,
        summary: analysis.pillars.ownershipAndRights.summary.slice(0, 320),
      },
      moneyAndDeductions: {
        riskLevel: analysis.pillars.moneyAndDeductions.riskLevel,
        summary: analysis.pillars.moneyAndDeductions.summary.slice(0, 320),
      },
      controlAndLockIn: {
        riskLevel: analysis.pillars.controlAndLockIn.riskLevel,
        summary: analysis.pillars.controlAndLockIn.summary.slice(0, 320),
      },
    },
    redFlags: analysis.redFlags.slice(0, 6).map((f) => ({
      title: f.title,
      clauseReference: f.clauseReference,
      impact: f.impact.slice(0, 240),
    })),
    yellowFlags: analysis.yellowFlags.slice(0, 6).map((f) => ({
      title: f.title,
      clauseReference: f.clauseReference,
    })),
  };
}

const DEFAULT_NOTES_SET = new Set([
  TRANSLATIONS.th.splitSheet.defaultNotes,
  TRANSLATIONS.en.splitSheet.defaultNotes,
  TRANSLATIONS.zh.splitSheet.defaultNotes,
]);

function mapRoleAcrossLocales(currentRole: string, targetPresets: string[]): string {
  const allPresetLists = [
    TRANSLATIONS.th.splitSheet.rolePresets,
    TRANSLATIONS.en.splitSheet.rolePresets,
    TRANSLATIONS.zh.splitSheet.rolePresets,
  ];
  for (const list of allPresetLists) {
    const idx = list.indexOf(currentRole);
    if (idx !== -1 && targetPresets[idx]) {
      return targetPresets[idx];
    }
  }
  return targetPresets[0] || currentRole;
}

function createInitialSplitSheet(
  rolePresets: string[],
  defaultNotes: string
): SplitSheetData {
  return {
    songTitle: '',
    artistProject: '',
    agreementDate: new Date().toISOString().split('T')[0],
    isrc: '',
    notes: defaultNotes,
    collaborators: [
      {
        id: 'collab-1',
        name: '',
        role: rolePresets[0] || 'Vocalist',
        contact: '',
        publishingShare: 50,
        masterShare: 50,
      },
      {
        id: 'collab-2',
        name: '',
        role: rolePresets[1] || 'Producer/Beatmaker',
        contact: '',
        publishingShare: 50,
        masterShare: 50,
      },
    ],
  };
}

export const SplitSheetGenerator: React.FC<SplitSheetGeneratorProps> = ({
  onOpenGuide,
  contractText = '',
  onContractTextChange,
  uploadedFile = null,
  analysis = null,
  onGoToScanner,
  preSignCheckedIds,
  onTogglePreSignItem,
  onResetPreSignChecklist,
}) => {
  const { locale, t } = useLanguage();
  const s = t.splitSheet;

  const [localCheckedIds, setLocalCheckedIds] = useState<string[]>([]);
  const activeCheckedIds = preSignCheckedIds ?? localCheckedIds;
  const handleToggleChecklistItem = (id: string) => {
    if (onTogglePreSignItem) {
      onTogglePreSignItem(id);
    } else {
      setLocalCheckedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    }
  };
  const handleResetChecklist = () => {
    if (onResetPreSignChecklist) {
      onResetPreSignChecklist();
    } else {
      setLocalCheckedIds([]);
    }
  };

  const [data, setData] = useState<SplitSheetData>(() =>
    createInitialSplitSheet(s.rolePresets, s.defaultNotes)
  );
  const [activeSmartPreset, setActiveSmartPreset] = useState<
    'producer5050' | 'beatLease' | 'producerPoints' | 'threeWayCollab' | null
  >(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const [isGeneratingOverview, setIsGeneratingOverview] = useState(false);
  const [overviewImage, setOverviewImage] = useState<{
    dataUrl: string;
    fileName: string;
  } | null>(null);
  const [localContractText, setLocalContractText] = useState(contractText);
  const [showContractCheck, setShowContractCheck] = useState(false);
  const [isCheckingContract, setIsCheckingContract] = useState(false);
  const [contractCheckResult, setContractCheckResult] =
    useState<SplitContractCheckResult | null>(null);

  const checkInFlightRef = useRef(false);
  const checkAbortRef = useRef<AbortController | null>(null);
  const checkCacheRef = useRef<Map<string, SplitContractCheckResult>>(new Map());
  const copyTimerRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      checkAbortRef.current?.abort();
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!overviewImage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOverviewImage(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overviewImage]);

  useEffect(() => {
    setLocalContractText(contractText);
  }, [contractText]);

  const effectiveContractText = onContractTextChange ? contractText : localContractText;
  const handleContractDraftChange = (next: string) => {
    if (onContractTextChange) {
      onContractTextChange(next);
    } else {
      setLocalContractText(next);
    }
  };

  // Sync default roles & default notes smoothly when user switches language
  useEffect(() => {
    setData((prev) => ({
      ...prev,
      notes: DEFAULT_NOTES_SET.has(prev.notes) ? s.defaultNotes : prev.notes,
      collaborators: prev.collaborators.map((c) => ({
        ...c,
        role: mapRoleAcrossLocales(c.role, s.rolePresets),
      })),
    }));
  }, [locale, s.defaultNotes, s.rolePresets]);

  const totalPublishing = data.collaborators.reduce(
    (sum, c) => sum + (Number.isFinite(c.publishingShare) ? c.publishingShare : 0),
    0
  );
  const totalMaster = data.collaborators.reduce(
    (sum, c) => sum + (Number.isFinite(c.masterShare) ? c.masterShare : 0),
    0
  );

  const isPublishingValid = Math.abs(totalPublishing - 100) < 0.01;
  const isMasterValid = Math.abs(totalMaster - 100) < 0.01;

  const addCollaborator = (presetIndex?: number) => {
    setActiveSmartPreset(null);
    const chosenRole =
      typeof presetIndex === 'number' && s.rolePresets[presetIndex]
        ? s.rolePresets[presetIndex]
        : s.rolePresets[1] || s.rolePresets[0];
    setData((prev) => ({
      ...prev,
      collaborators: [
        ...prev.collaborators,
        {
          id: `collab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: '',
          role: chosenRole,
          contact: '',
          publishingShare: 0,
          masterShare: 0,
        },
      ],
    }));
  };

  const applySmartPreset = (
    presetId: 'producer5050' | 'beatLease' | 'producerPoints' | 'threeWayCollab'
  ) => {
    const presetMatrix: Record<
      'producer5050' | 'beatLease' | 'producerPoints' | 'threeWayCollab',
      Array<{ rolePresetIndex: number; pub: number; master: number }>
    > = {
      producer5050: [
        { rolePresetIndex: 0, pub: 50, master: 50 },
        { rolePresetIndex: 1, pub: 50, master: 50 },
      ],
      beatLease: [
        { rolePresetIndex: 0, pub: 50, master: 100 },
        { rolePresetIndex: 1, pub: 50, master: 0 },
      ],
      producerPoints: [
        { rolePresetIndex: 0, pub: 50, master: 80 },
        { rolePresetIndex: 1, pub: 50, master: 20 },
      ],
      threeWayCollab: [
        { rolePresetIndex: 0, pub: 40, master: 40 },
        { rolePresetIndex: 1, pub: 40, master: 40 },
        { rolePresetIndex: 5, pub: 20, master: 20 },
      ],
    };

    const baseTargets = presetMatrix[presetId];
    setActiveSmartPreset(presetId);

    setData((prev) => {
      const producerRole = s.rolePresets[1] || 'Producer/Beatmaker';
      const vocalistRole = s.rolePresets[0] || 'Vocalist';
      const isSwappedPair =
        baseTargets.length === 2 &&
        prev.collaborators.length >= 2 &&
        prev.collaborators[0].role === producerRole &&
        prev.collaborators[1].role === vocalistRole;

      const resolvedTargets = isSwappedPair
        ? [baseTargets[1], baseTargets[0]]
        : baseTargets;

      const nextCollabs: Collaborator[] = resolvedTargets.map((target, idx) => {
        const existing = prev.collaborators[idx];
        const presetRole = s.rolePresets[target.rolePresetIndex] || vocalistRole;
        return {
          id:
            existing?.id ||
            `collab-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          name: existing?.name || '',
          role: existing && isSwappedPair ? existing.role : presetRole,
          contact: existing?.contact || '',
          publishingShare: target.pub,
          masterShare: target.master,
        };
      });

      // Preserve any extra collaborators that already have user-entered name/contact, zeroing shares cleanly
      for (let idx = resolvedTargets.length; idx < prev.collaborators.length; idx++) {
        const extra = prev.collaborators[idx];
        if (extra.name.trim() || extra.contact.trim()) {
          nextCollabs.push({
            ...extra,
            publishingShare: 0,
            masterShare: 0,
          });
        }
      }

      return {
        ...prev,
        collaborators: nextCollabs,
      };
    });
  };

  const handleResetForm = () => {
    setActiveSmartPreset(null);
    setData(createInitialSplitSheet(s.rolePresets, s.defaultNotes));
    setOverviewImage(null);
    setContractCheckResult(null);
    setShowContractCheck(false);
  };

  const hasContractSource = Boolean(
    analysis || effectiveContractText.trim().length > 0 || uploadedFile
  );

  const runContractComparison = async (scrollIntoView = false) => {
    setShowContractCheck(true);

    if (scrollIntoView) {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        scrollTimerRef.current = null;
        document
          .getElementById('split-contract-check-panel')
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }

    if (!analysis && !effectiveContractText.trim() && !uploadedFile) {
      setContractCheckResult(null);
      return;
    }

    const trimmedDraft = effectiveContractText.trim();
    const clampedContractDraft = trimmedDraft
      ? clampSplitContractClientText(trimmedDraft)
      : undefined;
    const compactAnalysis = compactAnalysisForSplitPayload(analysis);

    const fingerprint = JSON.stringify({
      locale,
      songTitle: data.songTitle,
      artistProject: data.artistProject,
      totalPublishing,
      totalMaster,
      collaborators: data.collaborators.map((c) => [c.name, c.role, c.publishingShare, c.masterShare]),
      notes: data.notes,
      textLen: trimmedDraft.length,
      textSample: `${trimmedDraft.slice(0, 100)}|${trimmedDraft.slice(-100)}`,
      fileName: uploadedFile?.name || '',
      fileLen: uploadedFile?.base64?.length || 0,
      verdict: analysis?.verdictLabel || '',
      score: analysis?.fairnessScore ?? null,
    });

    const cached = checkCacheRef.current.get(fingerprint);
    if (cached) {
      setContractCheckResult(cached);
      return;
    }

    if (checkInFlightRef.current) return;
    checkInFlightRef.current = true;
    setIsCheckingContract(true);

    const fallbackResult = buildDeterministicSplitCheck({
      splitSheet: data,
      totalPublishing,
      totalMaster,
      contractText: effectiveContractText,
      analysis,
      fileName: uploadedFile?.name,
      locale,
    });

    checkAbortRef.current?.abort();
    const controller = new AbortController();
    checkAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 35_000);

    try {
      const response = await fetch('/api/check-split-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          splitSheet: data,
          totalPublishing,
          totalMaster,
          contractText: clampedContractDraft,
          fileBase64: !clampedContractDraft ? uploadedFile?.base64 || undefined : undefined,
          mimeType: !clampedContractDraft ? uploadedFile?.mimeType || undefined : undefined,
          analysis: compactAnalysis,
          language: locale,
        }),
      });

      const payload = await response.json().catch(() => null);
      if (!mountedRef.current) return;

      const resolvedResult: SplitContractCheckResult =
        response.ok && payload && Array.isArray(payload.findings)
          ? {
              overallStatus: payload.overallStatus,
              summary: payload.summary || fallbackResult.summary,
              findings: payload.findings,
              sourceLabel: fallbackResult.sourceLabel,
            }
          : fallbackResult;

      if (response.ok && payload && Array.isArray(payload.findings)) {
        if (checkCacheRef.current.size >= 10) {
          const oldest = checkCacheRef.current.keys().next().value;
          if (oldest) checkCacheRef.current.delete(oldest);
        }
        checkCacheRef.current.set(fingerprint, resolvedResult);
      }

      setContractCheckResult(resolvedResult);
    } catch {
      if (mountedRef.current) {
        setContractCheckResult(fallbackResult);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (checkAbortRef.current === controller) {
        checkAbortRef.current = null;
      }
      checkInFlightRef.current = false;
      if (mountedRef.current) {
        setIsCheckingContract(false);
      }
    }

    void trackUsageEvent(
      'split_sheet_copy',
      'split-sheet',
      `contract_check:${data.collaborators.length}`
    );
  };

  const removeCollaborator = (id: string) => {
    if (data.collaborators.length <= 1) return;
    setActiveSmartPreset(null);
    setData((prev) => ({
      ...prev,
      collaborators: prev.collaborators.filter((c) => c.id !== id),
    }));
  };

  const updateCollaborator = (
    id: string,
    field: keyof Collaborator,
    value: string | number
  ) => {
    if (field === 'publishingShare' || field === 'masterShare') {
      setActiveSmartPreset(null);
    }
    setData((prev) => ({
      ...prev,
      collaborators: prev.collaborators.map((c) =>
        c.id === id ? { ...c, [field]: value } : c
      ),
    }));
  };

  const splitEqually = () => {
    setActiveSmartPreset(null);
    const count = data.collaborators.length;
    if (count === 0) return;
    const base = Math.floor((100 / count) * 100) / 100;
    const remainder = Number((100 - base * count).toFixed(2));

    setData((prev) => ({
      ...prev,
      collaborators: prev.collaborators.map((c, index) => {
        const share = index === 0 ? Number((base + remainder).toFixed(2)) : base;
        return {
          ...c,
          publishingShare: share,
          masterShare: share,
        };
      }),
    }));
  };

  const generateTextSummary = () => {
    const st = s.summaryText;
    const title = data.songTitle.trim() || st.fallbackSong;
    const artist = data.artistProject.trim() || st.fallbackArtist;
    const lines = [
      '========================================',
      st.header,
      '========================================',
      `${st.song} ${title}`,
      `${st.artist} ${artist}`,
      `${st.date} ${data.agreementDate || '-'}`,
      data.isrc.trim() ? `${st.isrc} ${data.isrc.trim()}` : '',
      '',
      st.colleaguesHeader,
      ...data.collaborators.map((c, idx) => {
        const name = c.name.trim() || `${s.docCollabFallbackPrefix}${idx + 1}`;
        const contact = c.contact.trim() ? ` (${c.contact.trim()})` : '';
        return `${idx + 1}. ${name}${contact}\n   ${st.role} ${c.role}\n   - ${st.pub} ${c.publishingShare}%\n   - ${st.master} ${c.masterShare}%`;
      }),
      '',
      `${st.totalPub} ${totalPublishing.toFixed(2)}% | ${st.totalMaster} ${totalMaster.toFixed(2)}%`,
      data.notes.trim() ? `\n${st.notesHeader}\n${data.notes.trim()}` : '',
      '',
      st.footerReply,
      st.footerBrand,
    ].filter(Boolean);

    return lines.join('\n');
  };

  const handleCopySummary = async () => {
    const summaryText = generateTextSummary();
    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedSummary(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopiedSummary(false);
    }, 2500);
    void trackUsageEvent(
      'split_sheet_copy',
      'split-sheet',
      `collaborators:${data.collaborators.length}`
    );
  };

  const handlePrint = () => {
    void trackUsageEvent(
      'split_sheet_print',
      'split-sheet',
      `collaborators:${data.collaborators.length}`
    );
    window.print();
  };

  const handleOpenOverview = async () => {
    if (isGeneratingOverview) return;
    setIsGeneratingOverview(true);
    try {
      const rendered = await renderSplitSheetPng({
        data,
        labels: s,
        totalPublishing,
        totalMaster,
        isPublishingValid,
        isMasterValid,
      });
      setOverviewImage(rendered);
      void trackUsageEvent(
        'split_sheet_print',
        'split-sheet',
        `image_overview:collaborators:${data.collaborators.length}`
      );
    } finally {
      setIsGeneratingOverview(false);
    }
  };

  const handleSaveOverviewImage = () => {
    if (!overviewImage) return;
    const link = document.createElement('a');
    link.href = overviewImage.dataUrl;
    link.download = overviewImage.fileName;
    document.body.appendChild(link);
    try {
      link.click();
    } finally {
      link.remove();
    }
    void trackUsageEvent(
      'split_sheet_print',
      'split-sheet',
      `image_save:collaborators:${data.collaborators.length}`
    );
  };

  return (
    <section className="mx-auto max-w-[1280px] space-y-8">
      {/* Header */}
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span>{s.eyebrow[0]}</span>
            <span aria-hidden="true">·</span>
            <span>{s.eyebrow[1]}</span>
            <span aria-hidden="true">·</span>
            <span>{s.eyebrow[2]}</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {s.title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            {s.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleResetForm}
            className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-red-500/50 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            <span>{s.resetFormBtn}</span>
          </button>

          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>{s.guideBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Studio Workspace */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Input Form */}
        <div className="no-print space-y-6 lg:col-span-7">
          {/* Song Information Panel */}
          <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-white">
              {s.sec1Title}
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="song-title" className="block text-xs font-medium text-zinc-300">
                  {s.songTitleLabel}
                </label>
                <input
                  id="song-title"
                  type="text"
                  value={data.songTitle}
                  onChange={(e) => setData((p) => ({ ...p, songTitle: e.target.value }))}
                  placeholder={s.songTitlePlaceholder}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="artist-project" className="block text-xs font-medium text-zinc-300">
                  {s.artistLabel}
                </label>
                <input
                  id="artist-project"
                  type="text"
                  value={data.artistProject}
                  onChange={(e) => setData((p) => ({ ...p, artistProject: e.target.value }))}
                  placeholder={s.artistPlaceholder}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="agreement-date" className="block text-xs font-medium text-zinc-300">
                  {s.dateLabel}
                </label>
                <input
                  id="agreement-date"
                  type="date"
                  value={data.agreementDate}
                  onChange={(e) => setData((p) => ({ ...p, agreementDate: e.target.value }))}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-sm text-zinc-100 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="song-isrc" className="block text-xs font-medium text-zinc-300">
                  {s.isrcLabel}
                </label>
                <input
                  id="song-isrc"
                  type="text"
                  value={data.isrc}
                  onChange={(e) => setData((p) => ({ ...p, isrc: e.target.value }))}
                  placeholder={s.isrcPlaceholder}
                  className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                />
              </div>
            </div>
          </div>

          {/* Collaborators & Shares Panel */}
          <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold text-white">
                {s.sec2Title}
              </h2>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={splitEqually}
                  className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
                >
                  <Divide className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>{s.splitEquallyBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => addCollaborator()}
                  className="studio-cta inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3 py-2 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{s.addCollabBtn}</span>
                </button>
              </div>
            </div>

            {/* Quick Music Role Preset Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-zinc-400">
                {s.quickRolesLabel}
              </span>
              {s.quickRoleButtons.map((preset) => (
                <button
                  key={preset.presetIndex}
                  type="button"
                  onClick={() => addCollaborator(preset.presetIndex)}
                  className="studio-btn-secondary inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-[#09090B] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                >
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>

            {/* Industry Smart Presets (Instant Pub & Master 100% Templates) */}
            <div className="space-y-2 border-t border-zinc-800/80 pt-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#E5C158]">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>{s.smartPresetsLabel}</span>
                </span>
                <span className="text-[11px] text-zinc-500">{s.smartPresetsHint}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'producer5050', label: s.smartPresets.producer5050 },
                    { id: 'beatLease', label: s.smartPresets.beatLease },
                    { id: 'producerPoints', label: s.smartPresets.producerPoints },
                    { id: 'threeWayCollab', label: s.smartPresets.threeWayCollab },
                  ] as const
                ).map((preset) => {
                  const isActive = activeSmartPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applySmartPreset(preset.id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap ${
                        isActive
                          ? 'border-[#D4AF37] bg-[#D4AF37] text-zinc-950'
                          : 'border-[#D4AF37]/40 bg-[#0B0B0E] text-zinc-200 hover:border-[#D4AF37] hover:text-[#E5C158]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Percentage Validation Strip */}
            <div className="flex flex-wrap items-center gap-6 border-y border-zinc-800 py-3 text-xs">
              <div className="flex items-center gap-2">
                {isPublishingValid ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-red-400" aria-hidden="true" />
                )}
                <span className="text-zinc-400">{s.pubTotalLabel}</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    isPublishingValid ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {totalPublishing.toFixed(1)}%
                </span>
                {!isPublishingValid && <span className="text-red-400">{s.mustEqual100}</span>}
              </div>

              <div className="flex items-center gap-2">
                {isMasterValid ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-red-400" aria-hidden="true" />
                )}
                <span className="text-zinc-400">{s.masterTotalLabel}</span>
                <span
                  className={`font-mono font-bold tabular-nums ${
                    isMasterValid ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {totalMaster.toFixed(1)}%
                </span>
                {!isMasterValid && <span className="text-red-400">{s.mustEqual100}</span>}
              </div>
            </div>

            {/* Live Visual Share Distribution Infographic */}
            <LiveSplitProportionBar
              collaborators={data.collaborators}
              totalPublishing={totalPublishing}
              totalMaster={totalMaster}
            />

            {/* Collaborator Rows */}
            <div className="divide-y divide-zinc-800/80">
              <AnimatePresence initial={false}>
                {data.collaborators.map((collab, idx) => (
                  <motion.div
                    key={collab.id}
                    layout="position"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="py-5 first:pt-1 last:pb-0 space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-medium text-[#D4AF37] tabular-nums">
                        {s.collabPrefix}
                        {idx + 1}
                      </span>
                      {data.collaborators.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCollaborator(collab.id)}
                          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-zinc-400 hover:bg-red-950/50 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                          aria-label={`${s.removeCollabAriaPrefix}${idx + 1}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{s.removeBtn}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="block text-xs text-zinc-400">{s.nameLabel}</label>
                        <input
                          type="text"
                          value={collab.name}
                          onChange={(e) =>
                            updateCollaborator(collab.id, 'name', e.target.value)
                          }
                          placeholder={s.namePlaceholder}
                          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs text-zinc-400">{s.roleLabel}</label>
                        <select
                          value={collab.role}
                          onChange={(e) =>
                            updateCollaborator(collab.id, 'role', e.target.value)
                          }
                          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-zinc-100 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        >
                          {s.rolePresets.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="block text-xs text-zinc-400">{s.contactLabel}</label>
                        <input
                          type="text"
                          value={collab.contact}
                          onChange={(e) =>
                            updateCollaborator(collab.id, 'contact', e.target.value)
                          }
                          placeholder={s.contactPlaceholder}
                          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs text-zinc-400">{s.pubSplitLabel}</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={collab.publishingShare}
                          onChange={(e) =>
                            updateCollaborator(
                              collab.id,
                              'publishingShare',
                              Math.max(0, Math.min(100, parseFloat(e.target.value) || 0))
                            )
                          }
                          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 font-mono text-sm text-zinc-100 tabular-nums focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs text-zinc-400">{s.masterSplitLabel}</label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={0.5}
                          value={collab.masterShare}
                          onChange={(e) =>
                            updateCollaborator(
                              collab.id,
                              'masterShare',
                              Math.max(0, Math.min(100, parseFloat(e.target.value) || 0))
                            )
                          }
                          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-2 font-mono text-sm text-zinc-100 tabular-nums focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Notes */}
            <div className="space-y-1.5 border-t border-zinc-800 pt-4">
              <label htmlFor="split-notes" className="block text-xs font-medium text-zinc-300">
                {s.notesLabel}
              </label>
              <textarea
                id="split-notes"
                rows={3}
                value={data.notes}
                onChange={(e) => setData((p) => ({ ...p, notes: e.target.value }))}
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-3 text-xs leading-relaxed text-zinc-200 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
              />
            </div>
          </div>

          {/* Contract Cross-Check Panel */}
          <div
            id="split-contract-check-panel"
            className="rounded-xl border border-zinc-800 bg-[#111114] p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-white">
                  {s.contractCheck.panelTitle}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isCheckingContract}
                  onClick={() => void runContractComparison(false)}
                  className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#15130D] px-3.5 py-2 text-xs font-semibold text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#1E1A10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  {isCheckingContract ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>{s.checkingContractBtn}</span>
                    </>
                  ) : (
                    <>
                      <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{s.checkContractBtn}</span>
                    </>
                  )}
                </button>

                {showContractCheck && (
                  <button
                    type="button"
                    onClick={() => setShowContractCheck(false)}
                    aria-label={s.contractCheck.closePanelAria}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <AnimatePresence initial={false}>
              {showContractCheck && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className="space-y-4 border-t border-zinc-800 pt-4">
                    {!hasContractSource ? (
                      <div className="space-y-3 rounded-lg border border-zinc-800 bg-[#09090B] p-4">
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-white">
                            {s.contractCheck.noContractTitle}
                          </p>
                          <p className="text-xs leading-relaxed text-zinc-400">
                            {s.contractCheck.noContractDesc}
                          </p>
                        </div>
                        <textarea
                          rows={4}
                          value={effectiveContractText}
                          onChange={(e) => handleContractDraftChange(e.target.value)}
                          placeholder={s.contractCheck.pastePlaceholder}
                          className="w-full rounded-lg border border-zinc-800 bg-[#111114] p-3 text-xs leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                        />
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            disabled={!effectiveContractText.trim() || isCheckingContract}
                            onClick={() => void runContractComparison(false)}
                            className="studio-cta inline-flex items-center gap-1.5 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 whitespace-nowrap"
                          >
                            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{s.contractCheck.runCheckNowBtn}</span>
                          </button>

                          {onGoToScanner && (
                            <button
                              type="button"
                              onClick={onGoToScanner}
                              className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white whitespace-nowrap"
                            >
                              <span>{s.contractCheck.goToScannerBtn}</span>
                              <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    ) : isCheckingContract ? (
                      <div className="flex items-center gap-2.5 rounded-lg border border-zinc-800 bg-[#09090B] p-4 text-xs text-zinc-300">
                        <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" aria-hidden="true" />
                        <span>{s.checkingContractBtn}</span>
                      </div>
                    ) : contractCheckResult ? (
                      <div className="space-y-3">
                        {/* Overall Status Banner */}
                        {(() => {
                          const statusMeta: Record<
                            SplitCheckStatus,
                            {
                              border: string;
                              bg: string;
                              text: string;
                              label: string;
                              Icon: typeof CheckCircle2;
                            }
                          > = {
                            aligned: {
                              border: 'border-emerald-900/60',
                              bg: 'bg-[#0B1410]',
                              text: 'text-emerald-400',
                              label: s.contractCheck.statusAligned,
                              Icon: CheckCircle2,
                            },
                            warning: {
                              border: 'border-[#D4AF37]/40',
                              bg: 'bg-[#13110B]',
                              text: 'text-[#D4AF37]',
                              label: s.contractCheck.statusWarning,
                              Icon: AlertTriangle,
                            },
                            conflict: {
                              border: 'border-red-900/60',
                              bg: 'bg-[#15090B]',
                              text: 'text-red-400',
                              label: s.contractCheck.statusConflict,
                              Icon: ShieldAlert,
                            },
                          };
                          const meta = statusMeta[contractCheckResult.overallStatus];
                          const StatusIcon = meta.Icon;

                          return (
                            <div className={`rounded-lg border ${meta.border} ${meta.bg} p-4 space-y-1.5`}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${meta.text}`}>
                                  <StatusIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                  <span>{meta.label}</span>
                                </span>
                                <span className="font-mono text-[11px] text-zinc-400">
                                  {s.contractCheck.sourcePrefix} {contractCheckResult.sourceLabel}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-zinc-200">
                                {contractCheckResult.summary}
                              </p>
                            </div>
                          );
                        })()}

                        {/* Findings List */}
                        <div className="divide-y divide-zinc-800/80 rounded-lg border border-zinc-800 bg-[#09090B] px-4">
                          {contractCheckResult.findings.map((finding, fIdx) => {
                            const badgeColor =
                              finding.status === 'aligned'
                                ? 'text-emerald-400'
                                : finding.status === 'conflict'
                                ? 'text-red-400'
                                : 'text-[#D4AF37]';
                            const statusText =
                              finding.status === 'aligned'
                                ? s.contractCheck.statusAligned
                                : finding.status === 'conflict'
                                ? s.contractCheck.statusConflict
                                : s.contractCheck.statusWarning;

                            return (
                              <div key={fIdx} className="py-3.5 space-y-1.5">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <p className="text-xs font-semibold text-white">
                                    {fIdx + 1}. {finding.title}
                                  </p>
                                  <span className={`font-mono text-[11px] font-semibold ${badgeColor}`}>
                                    {statusText}
                                  </span>
                                </div>
                                <p className="text-[11px] leading-relaxed text-zinc-400">
                                  <span className="font-medium text-zinc-300">
                                    {s.contractCheck.clauseLabel}{' '}
                                  </span>
                                  {finding.contractClause}
                                </p>
                                <p className="text-[11px] leading-relaxed text-zinc-400">
                                  <span className="font-medium text-zinc-300">
                                    {s.contractCheck.splitLabel}{' '}
                                  </span>
                                  {finding.splitComparison}
                                </p>
                                <p className="text-[11px] leading-relaxed text-[#E5C158]">
                                  <span className="font-medium">{s.contractCheck.recommendLabel} </span>
                                  {finding.recommendation}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Live Split Sheet Confirmation Document */}
        <div className="space-y-4 lg:sticky lg:top-24 lg:col-span-5">
          {/* Action Buttons */}
          <div className="no-print flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleOpenOverview}
              disabled={isGeneratingOverview}
              className="studio-cta flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-4 py-3 text-sm font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:cursor-wait disabled:opacity-80 whitespace-nowrap"
            >
              {isGeneratingOverview ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{s.generatingOverviewBtn}</span>
                </>
              ) : (
                <>
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  <span>{s.overviewBtn}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="studio-btn-secondary inline-flex items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-3 text-sm font-medium text-zinc-200 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>{s.printPdfBtn}</span>
            </button>

            <button
              type="button"
              disabled={isCheckingContract}
              onClick={() => void runContractComparison(true)}
              className="studio-btn-secondary flex w-full items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/45 bg-[#15130D] px-4 py-2.5 text-xs font-semibold text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#1E1A10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60 whitespace-nowrap"
            >
              {isCheckingContract ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{s.checkingContractBtn}</span>
                </>
              ) : (
                <>
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{s.checkContractBtn}</span>
                </>
              )}
            </button>
          </div>

          {/* Printable Confirmation Document */}
          <div className="print-sheet relative overflow-hidden rounded-xl border border-zinc-800 bg-[#0E0E11] p-6 sm:p-7">
            {/* Background Watermark for Printed PDF */}
            <div
              aria-hidden="true"
              className="print-watermark pointer-events-none absolute inset-0 z-0 flex select-none flex-col items-center justify-center gap-20 overflow-hidden"
            >
              <span className="-rotate-[28deg] whitespace-nowrap font-display text-3xl font-bold tracking-[0.14em] text-zinc-400/[0.045] sm:text-4xl print:text-5xl">
                The Deal Guardian
              </span>
              <span className="-rotate-[28deg] whitespace-nowrap font-display text-3xl font-bold tracking-[0.14em] text-zinc-400/[0.045] sm:text-4xl print:text-5xl">
                The Deal Guardian
              </span>
            </div>

            <div className="relative z-10 space-y-6">
              {/* Centered Top-of-Paper Brand Logo */}
              <div className="flex justify-center">
                <div className="print-logo-crest flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-[#D4AF37]/40 bg-[#050505] p-1.5 sm:h-16 sm:w-16">
                  {logoLoadFailed ? (
                    <span className="font-display text-lg font-extrabold tracking-tight">
                      <span className="print-logo-td text-white">TD</span>
                      <span className="print-logo-g text-[#D4AF37]">G</span>
                    </span>
                  ) : (
                    <img
                      src={TDG_LOGO_SRC}
                      alt="The Deal Guardian TDG Logo"
                      referrerPolicy="no-referrer"
                      onError={() => setLogoLoadFailed(true)}
                      className="h-full w-full object-contain"
                    />
                  )}
                </div>
              </div>

              <div className="border-b border-zinc-800 pb-4">
                <p className="font-mono text-xs tracking-wide text-[#D4AF37]">
                  {s.docAgreementHeader}
                </p>
                <h2 className="mt-1 font-display text-xl font-bold text-white">
                  {data.songTitle.trim() || s.docFallbackSongTitle}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                  <span>
                    {s.docArtistPrefix} {data.artistProject.trim() || '-'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {s.docDatePrefix} {data.agreementDate || '-'}
                  </span>
                  {data.isrc.trim() && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">ISRC: {data.isrc.trim()}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Summary Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400">
                      <th className="pb-2.5 font-medium">{s.docTableCollab}</th>
                      <th className="pb-2.5 text-right font-medium">{s.docTablePub}</th>
                      <th className="pb-2.5 text-right font-medium">{s.docTableMaster}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {data.collaborators.map((c, idx) => (
                      <tr key={c.id}>
                        <td className="py-3 pr-3">
                          <p className="font-medium text-zinc-100">
                            {c.name.trim() || `${s.docCollabFallbackPrefix}${idx + 1}`}
                          </p>
                          <p className="text-[11px] text-zinc-400">{c.role}</p>
                          {c.contact.trim() && (
                            <p className="text-[11px] text-zinc-500">{c.contact.trim()}</p>
                          )}
                        </td>
                        <td className="py-3 text-right font-mono font-semibold text-zinc-100 tabular-nums">
                          {c.publishingShare}%
                        </td>
                        <td className="py-3 text-right font-mono font-semibold text-zinc-100 tabular-nums">
                          {c.masterShare}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-zinc-700 font-semibold">
                      <td className="pt-3 text-zinc-300">{s.docTotalLabel}</td>
                      <td
                        className={`pt-3 text-right font-mono tabular-nums ${
                          isPublishingValid ? 'text-[#D4AF37]' : 'text-red-400'
                        }`}
                      >
                        {totalPublishing.toFixed(1)}%
                      </td>
                      <td
                        className={`pt-3 text-right font-mono tabular-nums ${
                          isMasterValid ? 'text-[#D4AF37]' : 'text-red-400'
                        }`}
                      >
                        {totalMaster.toFixed(1)}%
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {data.notes.trim() && (
                <div className="border-t border-zinc-800 pt-4 text-xs leading-relaxed text-zinc-400">
                  <p className="mb-1 font-medium text-zinc-300">{s.docNotesHeader}</p>
                  <p>{data.notes}</p>
                </div>
              )}

              {/* Signature Lines for Print */}
              <div className="grid grid-cols-2 gap-4 border-t border-zinc-800 pt-5 text-[11px] text-zinc-500">
                {data.collaborators.slice(0, 4).map((c, idx) => (
                  <div key={c.id} className="space-y-3 pt-2">
                    <div className="h-px bg-zinc-700" />
                    <p className="truncate">
                      {s.docSignPrefix}{' '}
                      {c.name.trim() || `${s.docSignFallbackPrefix}${idx + 1}`}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Overview Preview Modal (acts like Print Preview, outputs PNG image) */}
      <AnimatePresence>
        {overviewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setOverviewImage(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="split-overview-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-zinc-800 px-5 py-4 sm:px-6">
                <div className="space-y-1">
                  <h2
                    id="split-overview-modal-title"
                    className="font-display text-base font-bold text-white sm:text-lg"
                  >
                    {s.overviewModalTitle}
                  </h2>
                  <p className="text-xs text-zinc-400">{s.overviewModalSubtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOverviewImage(null)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                  aria-label={s.closeOverviewBtn}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto bg-[#09090B] p-4 sm:p-6">
                <img
                  src={overviewImage.dataUrl}
                  alt={s.overviewModalTitle}
                  className="mx-auto w-full max-w-[640px] rounded-lg border border-zinc-800 shadow-2xl"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800 bg-[#111114] px-5 py-3.5 sm:px-6">
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2.5 text-xs font-medium text-zinc-200 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                >
                  {copiedSummary ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-300">{s.copiedSummaryBtn}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      <span>{s.copySummaryBtn}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOverviewImage(null)}
                    className="studio-btn-secondary rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                  >
                    {s.closeOverviewBtn}
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveOverviewImage}
                    className="studio-cta inline-flex items-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{s.saveImageBtn}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pre-Sign Ready Check */}
      <PreSignChecklist
        checkedIds={activeCheckedIds}
        onToggleItem={handleToggleChecklistItem}
        onReset={handleResetChecklist}
      />
    </section>
  );
};
