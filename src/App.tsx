import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
} from 'motion/react';
import { BookOpen, Instagram, Youtube, ExternalLink, Copy, Check, X, Globe, Scale, Loader2 } from 'lucide-react';
import { WelcomeScreen } from './components/WelcomeScreen';
import type { GuideSection } from './components/HomePage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HelpChatbot } from './components/HelpChatbot';
import { SupportDonationWidget } from './components/SupportDonationWidget';
import { bootstrapGoogleAnalytics, trackUsageEvent } from './services/analytics';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import type { Locale } from './i18n/translations';
import { ContractAnalysis, SplitSheetData } from './types';
import {
  clearSplitSheetDraft,
  createInitialSplitSheet,
  loadSplitSheetDraft,
  saveSplitSheetDraft,
  SmartSplitPresetId,
  syncSplitSheetToLocale,
} from './utils/splitSheetDraft';
import {
  clearAllVaultEntries,
  loadVaultEntries,
  removeVaultEntryById,
  saveScanToVault,
  VaultScanEntry,
} from './utils/localVault';

const HomePage = lazy(() =>
  import('./components/HomePage').then((m) => ({ default: m.HomePage }))
);
const ContractScanner = lazy(() =>
  import('./components/ContractScanner').then((m) => ({ default: m.ContractScanner }))
);
const AnalysisReport = lazy(() =>
  import('./components/AnalysisReport').then((m) => ({ default: m.AnalysisReport }))
);
const SplitSheetGenerator = lazy(() =>
  import('./components/SplitSheetGenerator').then((m) => ({ default: m.SplitSheetGenerator }))
);
const AnalyticsDashboard = lazy(() =>
  import('./components/AnalyticsDashboard').then((m) => ({ default: m.AnalyticsDashboard }))
);

function fastHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0xdeadbeef;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 0x01000193);
    h2 = Math.imul(h2 ^ ch, 0x85ebca6b);
  }
  return `${input.length}:${(h1 >>> 0).toString(16)}:${(h2 >>> 0).toString(16)}`;
}

type ActiveTab = 'welcome' | 'home' | 'scanner' | 'split-sheet' | 'dashboard';

const TAB_ORDER: Record<ActiveTab, number> = {
  welcome: 0,
  home: 1,
  scanner: 2,
  'split-sheet': 3,
  dashboard: 4,
};

const LANGUAGE_OPTIONS: ReadonlyArray<{ id: Locale; label: string }> = [
  { id: 'th', label: 'ไทย' },
  { id: 'en', label: 'Eng' },
  { id: 'zh', label: '简体中文' },
];

interface UploadedFileState {
  name: string;
  base64: string;
  mimeType: string;
  sizeLabel: string;
}

function AppContent() {
  const { locale, setLocale, t } = useLanguage();

  const [activeTab, setActiveTab] = useState<ActiveTab>('welcome');
  const [slideDirection, setSlideDirection] = useState<1 | -1>(1);
  const [contractText, setContractText] = useState('');
  const [uploadedFile, setUploadedFile] = useState<UploadedFileState | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ContractAnalysis | null>(null);
  const [vaultEntries, setVaultEntries] = useState<VaultScanEntry[]>(() => loadVaultEntries());
  const [activeVaultId, setActiveVaultId] = useState<string | null>(null);
  const [vaultFileName, setVaultFileName] = useState<string | undefined>(undefined);
  const [guideSection, setGuideSection] = useState<GuideSection>('scanner');
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isTosOpen, setIsTosOpen] = useState(false);
  const [copiedContactKey, setCopiedContactKey] = useState<'instagram' | 'youtube' | null>(null);
  const [preSignCheckedIds, setPreSignCheckedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem('tdg_presign_checked_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter((item): item is string => typeof item === 'string');
        }
      }
    } catch {
      // Ignore storage failures
    }
    return [];
  });

  const [splitSheetDraftInit] = useState(() => loadSplitSheetDraft(locale));
  const [splitSheetData, setSplitSheetData] = useState<SplitSheetData>(
    splitSheetDraftInit.data
  );
  const [activeSmartPreset, setActiveSmartPreset] = useState<SmartSplitPresetId | null>(
    splitSheetDraftInit.activeSmartPreset
  );

  useEffect(() => {
    setSplitSheetData((prev) => syncSplitSheetToLocale(prev, locale));
  }, [locale]);

  useEffect(() => {
    saveSplitSheetDraft(splitSheetData, activeSmartPreset);
  }, [splitSheetData, activeSmartPreset]);

  const handleResetSplitSheetDraft = () => {
    clearSplitSheetDraft();
    setActiveSmartPreset(null);
    setSplitSheetData(
      createInitialSplitSheet(t.splitSheet.rolePresets, t.splitSheet.defaultNotes)
    );
  };

  const handleTogglePreSignItem = (id: string) => {
    setPreSignCheckedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem('tdg_presign_checked_v1', JSON.stringify(next));
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  };

  const handleResetPreSignChecklist = () => {
    setPreSignCheckedIds([]);
    try {
      window.localStorage.removeItem('tdg_presign_checked_v1');
    } catch {
      // Ignore storage failures
    }
  };

  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const analyzeInFlightRef = useRef(false);
  const analyzeAbortRef = useRef<AbortController | null>(null);
  const analyzeCacheRef = useRef<Map<string, ContractAnalysis>>(new Map());
  const copyTimerRef = useRef<number | null>(null);
  const guideScrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      analyzeAbortRef.current?.abort();
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (guideScrollTimerRef.current !== null) window.clearTimeout(guideScrollTimerRef.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    bootstrapGoogleAnalytics().finally(() => {
      if (active) {
        void trackUsageEvent('page_view', 'home', 'welcome');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isContactOpen && !isTosOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsContactOpen(false);
        setIsTosOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isContactOpen, isTosOpen]);

  const INSTAGRAM_URL = 'https://www.instagram.com/gothboikev/';
  const YOUTUBE_URL = 'https://www.youtube.com/@TDGapp';

  const handleCopyContactLink = async (key: 'instagram' | 'youtube', url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedContactKey(key);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopiedContactKey((prev) => (prev === key ? null : prev));
    }, 2500);
  };

  const goToWelcomeTop = () => {
    if (activeTab !== 'welcome') {
      setSlideDirection(-1);
    }
    setActiveTab('welcome');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToHomeTop = () => {
    if (activeTab !== 'home') {
      setSlideDirection(TAB_ORDER.home >= TAB_ORDER[activeTab] ? 1 : -1);
      void trackUsageEvent('page_view', 'home');
    }
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToGuideSection = (section: GuideSection) => {
    if (activeTab !== 'home') {
      setSlideDirection(TAB_ORDER.home >= TAB_ORDER[activeTab] ? 1 : -1);
      void trackUsageEvent('page_view', 'home', `guide:${section}`);
    }
    setGuideSection(section);
    setActiveTab('home');
    if (guideScrollTimerRef.current !== null) window.clearTimeout(guideScrollTimerRef.current);
    guideScrollTimerRef.current = window.setTimeout(() => {
      guideScrollTimerRef.current = null;
      const el = document.getElementById('user-guide-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const goToTab = (tab: ActiveTab) => {
    if (tab !== activeTab) {
      setSlideDirection(TAB_ORDER[tab] >= TAB_ORDER[activeTab] ? 1 : -1);
      if (tab !== 'dashboard' && tab !== 'welcome') {
        void trackUsageEvent('page_view', tab);
      }
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalyze = async () => {
    if (analyzeInFlightRef.current) return;

    const trimmedContract = contractText.trim();
    const fingerprint = `${locale}:${fastHash(trimmedContract)}:${uploadedFile?.name || ''}:${
      uploadedFile?.base64 ? fastHash(uploadedFile.base64) : '0'
    }`;

    const cached = analyzeCacheRef.current.get(fingerprint);
    if (cached) {
      setErrorMessage(null);
      const saved = saveScanToVault({
        fingerprint,
        locale,
        sourceType: uploadedFile ? 'pdf' : 'text',
        fileName: uploadedFile?.name,
        contractText: trimmedContract,
        analysis: cached,
      });
      setVaultEntries(saved.entries);
      setActiveVaultId(saved.savedEntry.id);
      setVaultFileName(undefined);
      setAnalysis(cached);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    analyzeInFlightRef.current = true;
    setErrorMessage(null);
    setIsAnalyzing(true);

    analyzeAbortRef.current?.abort();
    const controller = new AbortController();
    analyzeAbortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 50_000);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contractText: trimmedContract || undefined,
          fileBase64: uploadedFile?.base64 || undefined,
          fileName: uploadedFile?.name || undefined,
          mimeType: uploadedFile?.mimeType || undefined,
          language: locale,
        }),
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          payload && typeof payload.error === 'string'
            ? payload.error
            : `${t.apiErrors.serverErrorPrefix} (${response.status})`;
        setErrorMessage(message);
        return;
      }

      if (!payload || typeof payload.fairnessScore !== 'number' || !payload.pillars) {
        setErrorMessage(t.apiErrors.invalidResponse);
        return;
      }

      const result = payload as ContractAnalysis;
      if (analyzeCacheRef.current.size >= 12) {
        const oldestKey = analyzeCacheRef.current.keys().next().value;
        if (oldestKey) analyzeCacheRef.current.delete(oldestKey);
      }
      analyzeCacheRef.current.set(fingerprint, result);

      const saved = saveScanToVault({
        fingerprint,
        locale,
        sourceType: uploadedFile ? 'pdf' : 'text',
        fileName: uploadedFile?.name,
        contractText: trimmedContract,
        analysis: result,
      });
      setVaultEntries(saved.entries);
      setActiveVaultId(saved.savedEntry.id);
      setVaultFileName(undefined);

      setAnalysis(result);
      void trackUsageEvent(
        'contract_scan',
        'scanner',
        `${uploadedFile ? 'pdf' : 'text'}|score:${Number(payload.fairnessScore).toFixed(1)}|lang:${locale}`
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        setErrorMessage(t.apiErrors.timeout);
      } else {
        const detail = err instanceof Error && err.message ? ` (${err.message})` : '';
        setErrorMessage(`${t.apiErrors.networkError}${detail}`);
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (analyzeAbortRef.current === controller) {
        analyzeAbortRef.current = null;
      }
      analyzeInFlightRef.current = false;
      setIsAnalyzing(false);
    }
  };

  const handleOpenVaultEntry = (entry: VaultScanEntry) => {
    setErrorMessage(null);
    setUploadedFile(null);
    setContractText(entry.sourceType === 'text' ? entry.contractExcerpt || '' : '');
    setVaultFileName(entry.fileName);
    setAnalysis(entry.analysis);
    setActiveVaultId(entry.id);
    setActiveTab('scanner');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveVaultEntry = (id: string) => {
    setVaultEntries(removeVaultEntryById(id));
    if (activeVaultId === id) {
      setActiveVaultId(null);
    }
  };

  const handleClearVault = () => {
    setVaultEntries(clearAllVaultEntries());
    setActiveVaultId(null);
  };

  const handleResetScan = () => {
    analyzeAbortRef.current?.abort();
    setAnalysis(null);
    setErrorMessage(null);
    setContractText('');
    setUploadedFile(null);
    setActiveVaultId(null);
    setVaultFileName(undefined);
  };

  const currentViewKey =
    activeTab === 'welcome'
      ? 'welcome'
      : activeTab === 'home'
      ? 'home'
      : activeTab === 'scanner'
      ? analysis
        ? 'report'
        : 'scanner'
      : activeTab === 'split-sheet'
      ? 'split-sheet'
      : 'dashboard';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#09090B] text-zinc-100 studio-grid-bg flex flex-col">
        {/* 3-Zone Top Navigation Bar */}
        <header
          id="main-app-header"
          className="no-print sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090B]/92 backdrop-blur-md"
        >
          <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3.5 sm:px-8 lg:flex-nowrap">
            {/* Zone 1: Single-line Brand Wordmark -> navigates to Welcome Tab */}
            <button
              type="button"
              onClick={goToWelcomeTop}
              className="font-display text-lg font-bold tracking-tight text-white transition-colors hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              The Deal Guardian
            </button>

            {/* Zone 2: Clean Single-Line Navigation Links with Sliding Gold Indicator */}
            <nav
              aria-label={t.nav.ariaLabel}
              className="order-3 flex w-full items-center gap-5 overflow-x-auto text-sm font-medium lg:order-2 lg:w-auto"
            >
              <button
                type="button"
                onClick={goToHomeTop}
                className={`relative py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
                  activeTab === 'home'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span>{t.nav.home}</span>
                {activeTab === 'home' && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 500, damping: 38, mass: 0.7 }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  goToGuideSection(activeTab === 'split-sheet' ? 'split-sheet' : 'scanner')
                }
                className="relative inline-flex items-center gap-1 py-1.5 text-zinc-300 transition-colors hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
              >
                <BookOpen
                  className="h-4 w-4 shrink-0 translate-y-[0.5px] text-[#D4AF37]"
                  aria-hidden="true"
                />
                <span>{t.nav.guide}</span>
              </button>

              <button
                type="button"
                onClick={() => goToTab('scanner')}
                className={`relative py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
                  activeTab === 'scanner'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span>{t.nav.scanner}</span>
                {activeTab === 'scanner' && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 500, damping: 38, mass: 0.7 }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => goToTab('split-sheet')}
                className={`relative py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
                  activeTab === 'split-sheet'
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <span>{t.nav.splitSheet}</span>
                {activeTab === 'split-sheet' && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 500, damping: 38, mass: 0.7 }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>

              <button
                type="button"
                onClick={() => goToTab('dashboard')}
                className={`ml-auto lg:ml-4 rounded-lg border px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
                  activeTab === 'dashboard'
                    ? 'border-[#D4AF37] bg-[#D4AF37] font-bold text-zinc-950'
                    : 'border-[#D4AF37]/75 bg-[#15130D] font-semibold text-[#E5C158] hover:border-[#D4AF37] hover:bg-[#1E1A10] hover:text-white'
                }`}
              >
                <span>{t.nav.analytics}</span>
              </button>
            </nav>

            {/* Zone 3: Language Switcher (ไทย / Eng / 简体中文) + Contact Us */}
            <div className="order-2 flex items-center gap-2.5 shrink-0 lg:order-3">
              <div
                role="group"
                aria-label="Language switcher / ไทย / Eng / 简体中文"
                className="inline-flex items-center rounded-lg border border-zinc-800 bg-[#111114] p-0.5"
              >
                <Globe
                  className="ml-2 mr-1 hidden h-3.5 w-3.5 text-zinc-500 sm:inline-block"
                  aria-hidden="true"
                />
                {LANGUAGE_OPTIONS.map((opt) => {
                  const isActive = locale === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLocale(opt.id)}
                      aria-pressed={isActive}
                      className={`relative rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'text-zinc-950 font-semibold'
                          : 'text-zinc-400 hover:text-zinc-100'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="lang-active-pill"
                          transition={{ type: 'spring', stiffness: 520, damping: 36, mass: 0.7 }}
                          className="absolute inset-0 rounded-md bg-[#D4AF37]"
                        />
                      )}
                      <span className="relative z-10">{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsContactOpen(true)}
                className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#15130D] px-3.5 py-2 text-xs font-semibold text-[#D4AF37] hover:border-[#D4AF37] hover:bg-[#1E1A10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
              >
                <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.nav.contactUs}</span>
              </button>
            </div>
          </div>

          {/* Minimal Scroll Progress Hairline */}
          {!shouldReduceMotion && (
            <motion.div
              aria-hidden="true"
              style={{ scaleX: scrollYProgress }}
              className="pointer-events-none h-[1.5px] w-full origin-left bg-[#D4AF37]/65"
            />
          )}
        </header>

        {/* Main Content Area with Directional Presentation Slide Flow */}
        <main className="flex-1 overflow-x-clip px-4 py-8 sm:px-8 sm:py-12">
          <AnimatePresence mode="wait" initial={false} custom={slideDirection}>
            <motion.div
              key={currentViewKey}
              custom={slideDirection}
              variants={{
                enter: (dir: 1 | -1) =>
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: dir * 20, y: 4 },
                center: { opacity: 1, x: 0, y: 0 },
                exit: (dir: 1 | -1) =>
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: -dir * 16, y: -4 },
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <Suspense
                fallback={
                  <div
                    className="mx-auto flex min-h-[45vh] max-w-[1060px] items-center justify-center"
                    aria-busy="true"
                  >
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-[#111114]">
                      <Loader2 className="h-5 w-5 animate-spin text-[#D4AF37]" aria-hidden="true" />
                    </div>
                  </div>
                }
              >
                {activeTab === 'welcome' ? (
                  <WelcomeScreen onStart={() => goToTab('home')} />
                ) : activeTab === 'home' ? (
                  <HomePage
                    initialGuideSection={guideSection}
                    onGoToScanner={() => goToTab('scanner')}
                    onGoToSplitSheet={() => goToTab('split-sheet')}
                  />
                ) : activeTab === 'scanner' ? (
                  analysis ? (
                    <AnalysisReport
                      analysis={analysis}
                      fileName={uploadedFile?.name || vaultFileName}
                      contractText={contractText}
                      onReset={handleResetScan}
                      onOpenGuide={() => goToGuideSection('scanner')}
                      preSignCheckedIds={preSignCheckedIds}
                      onTogglePreSignItem={handleTogglePreSignItem}
                      onResetPreSignChecklist={handleResetPreSignChecklist}
                      vaultEntries={vaultEntries}
                      activeVaultId={activeVaultId}
                      onOpenVaultEntry={handleOpenVaultEntry}
                      onRemoveVaultEntry={handleRemoveVaultEntry}
                      onClearVault={handleClearVault}
                    />
                  ) : (
                    <ContractScanner
                      contractText={contractText}
                      onContractTextChange={setContractText}
                      uploadedFile={uploadedFile}
                      onFileChange={setUploadedFile}
                      isAnalyzing={isAnalyzing}
                      errorMessage={errorMessage}
                      onAnalyze={handleAnalyze}
                      onOpenGuide={() => goToGuideSection('scanner')}
                      vaultEntries={vaultEntries}
                      onOpenVaultEntry={handleOpenVaultEntry}
                      onRemoveVaultEntry={handleRemoveVaultEntry}
                      onClearVault={handleClearVault}
                    />
                  )
                ) : activeTab === 'split-sheet' ? (
                  <SplitSheetGenerator
                    data={splitSheetData}
                    onDataChange={setSplitSheetData}
                    activeSmartPreset={activeSmartPreset}
                    onActiveSmartPresetChange={setActiveSmartPreset}
                    onResetDraft={handleResetSplitSheetDraft}
                    onOpenGuide={() => goToGuideSection('split-sheet')}
                    contractText={contractText}
                    onContractTextChange={setContractText}
                    uploadedFile={uploadedFile}
                    analysis={analysis}
                    onGoToScanner={() => goToTab('scanner')}
                    preSignCheckedIds={preSignCheckedIds}
                    onTogglePreSignItem={handleTogglePreSignItem}
                    onResetPreSignChecklist={handleResetPreSignChecklist}
                  />
                ) : (
                  <ErrorBoundary>
                    <AnalyticsDashboard />
                  </ErrorBoundary>
                )}
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Dedicated Bottom Utility Dock (Prevents Floating Buttons From Overlapping Content or CTAs) */}
        <div className="no-print sticky bottom-0 z-30 border-t border-zinc-800/80 bg-[#09090B]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-2 px-3 py-2.5 sm:px-8">
            <SupportDonationWidget docked />
            <HelpChatbot
              docked
              currentTab={activeTab}
              onNavigateTab={goToTab}
            />
          </div>
        </div>

        {/* Quiet Studio Footer */}
        <footer className="no-print border-t border-zinc-800/70 bg-[#09090B]">
          <div className="mx-auto max-w-[1320px] space-y-2.5 px-4 py-6 text-xs text-zinc-500 sm:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p>{t.footer.left}</p>
              <p>{t.footer.right}</p>
            </div>
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setIsTosOpen(true)}
                className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium text-zinc-500 underline underline-offset-4 transition-colors hover:text-[#D4AF37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                <Scale className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{t.footer.termsBtn}</span>
              </button>
            </div>
          </div>
        </footer>

        {/* Contact Us Dialog with Smooth Backdrop & Panel Motion */}
        <AnimatePresence>
          {isContactOpen && (
            <motion.div
              key="contact-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="contact-us-title"
              onClick={(e) => {
                if (e.target === e.currentTarget) setIsContactOpen(false);
              }}
            >
              <motion.div
                key="contact-modal-panel"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-xl border border-zinc-800 bg-[#111114] p-6 shadow-2xl space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h2
                      id="contact-us-title"
                      className="font-display text-xl font-bold text-white"
                    >
                      {t.contactModal.title}
                    </h2>
                    <p className="text-xs text-zinc-400">
                      {t.contactModal.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsContactOpen(false)}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    aria-label={t.contactModal.closeAria}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Instagram Card */}
                <div className="rounded-lg border border-zinc-800 bg-[#09090B] p-4 space-y-3">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                      <Instagram className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      {t.contactModal.emailLabel}
                    </span>
                    <p className="text-sm font-semibold text-white">
                      @gothboikev (Kevin){' '}
                      <span className="font-normal text-[#D4AF37]">
                        {t.contactModal.founderBadge}
                      </span>
                    </p>
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block break-all font-mono text-xs text-zinc-400 underline-offset-4 hover:text-[#D4AF37] hover:underline"
                    >
                      {INSTAGRAM_URL}
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={INSTAGRAM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-cta flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                    >
                      <Instagram className="h-4 w-4" aria-hidden="true" />
                      <span>{t.contactModal.sendEmail}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopyContactLink('instagram', INSTAGRAM_URL)}
                      className={`studio-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
                        copiedContactKey === 'instagram'
                          ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white'
                      }`}
                    >
                      {copiedContactKey === 'instagram' ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.contactModal.copiedEmail}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                          <span>{t.contactModal.copyEmail}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* YouTube Card */}
                <div className="rounded-lg border border-zinc-800 bg-[#09090B] p-4 space-y-3">
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                      <Youtube className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                      {t.contactModal.youtubeLabel}
                    </span>
                    <p className="text-sm font-semibold text-white">
                      @TDGapp{' '}
                      <span className="font-normal text-[#D4AF37]">
                        {t.contactModal.youtubeBadge}
                      </span>
                    </p>
                    <a
                      href={YOUTUBE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block break-all font-mono text-xs text-zinc-400 underline-offset-4 hover:text-[#D4AF37] hover:underline"
                    >
                      {YOUTUBE_URL}
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={YOUTUBE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="studio-cta flex flex-1 items-center justify-center gap-2 rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-2 text-xs font-bold text-[#E5C158] hover:bg-[#D4AF37]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                    >
                      <Youtube className="h-4 w-4" aria-hidden="true" />
                      <span>{t.contactModal.openYoutube}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleCopyContactLink('youtube', YOUTUBE_URL)}
                      className={`studio-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
                        copiedContactKey === 'youtube'
                          ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                          : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white'
                      }`}
                    >
                      {copiedContactKey === 'youtube' ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.contactModal.copiedEmail}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                          <span>{t.contactModal.copyEmail}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Terms of Service & Legal Disclaimer Dialog */}
        <AnimatePresence>
          {isTosOpen && (
            <motion.div
              key="tos-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
              aria-labelledby="tos-modal-title"
              onClick={(e) => {
                if (e.target === e.currentTarget) setIsTosOpen(false);
              }}
            >
              <motion.div
                key="tos-modal-panel"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl"
              >
                <div className="flex items-start justify-between gap-4 border-b border-zinc-800 p-5 sm:p-6">
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] font-medium text-[#D4AF37]">
                      {t.tosModal.eyebrow}
                    </span>
                    <h2
                      id="tos-modal-title"
                      className="font-display text-lg font-bold text-white sm:text-xl"
                    >
                      {t.tosModal.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-zinc-400">
                      {t.tosModal.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsTosOpen(false)}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    aria-label={t.tosModal.closeAria}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-zinc-800/80 px-5 py-2 sm:px-6">
                  {t.tosModal.sections.map((section, idx) => (
                    <div key={idx} className="py-4 space-y-1.5">
                      <h3 className="text-xs font-semibold text-zinc-100 sm:text-sm">
                        {section.heading}
                      </h3>
                      <p className="text-xs leading-relaxed text-zinc-400">
                        {section.body}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-zinc-800 bg-[#0D0D10] px-5 py-4 sm:px-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setIsTosOpen(false)}
                    className="studio-cta rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap"
                  >
                    {t.tosModal.acknowledgeBtn}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
