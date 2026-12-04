import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileText,
  Upload,
  X,
  Shield,
  AlertCircle,
  Loader2,
  ScanSearch,
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  ChevronDown,
  Check,
} from 'lucide-react';
import {
  getSampleContracts,
  SampleContract,
  SampleContractQuality,
} from '../data/sampleContracts';
import { ScrollReveal } from './PresentationMotion';
import { useLanguage } from '../i18n/LanguageContext';
import { StudioPillarEmblem } from './LuxuryInfographics';
import { LocalVaultPanel } from './LocalVaultPanel';
import { RoyaltyAdvanceSimulator } from './RoyaltyAdvanceSimulator';
import type { VaultScanEntry } from '../utils/localVault';

interface ContractScannerProps {
  contractText: string;
  onContractTextChange: (text: string) => void;
  uploadedFile: { name: string; base64: string; mimeType: string; sizeLabel: string } | null;
  onFileChange: (
    file: { name: string; base64: string; mimeType: string; sizeLabel: string } | null
  ) => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  onAnalyze: () => void;
  onOpenGuide?: () => void;
  vaultEntries?: VaultScanEntry[];
  onOpenVaultEntry?: (entry: VaultScanEntry) => void;
  onRemoveVaultEntry?: (id: string) => void;
  onClearVault?: () => void;
}

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const ContractScanner: React.FC<ContractScannerProps> = ({
  contractText,
  onContractTextChange,
  uploadedFile,
  onFileChange,
  isAnalyzing,
  errorMessage,
  onAnalyze,
  onOpenGuide,
  vaultEntries = [],
  onOpenVaultEntry,
  onRemoveVaultEntry,
  onClearVault,
}) => {
  const { locale, t } = useLanguage();
  const s = t.scanner;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const selectedSampleSnapshotRef = useRef<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [openSampleGroup, setOpenSampleGroup] = useState<SampleContractQuality | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);

  const { good: goodSamples, bad: badSamples } = getSampleContracts(locale);
  const activeSampleList: SampleContract[] =
    openSampleGroup === 'good'
      ? goodSamples
      : openSampleGroup === 'bad'
        ? badSamples
        : [];

  // Only translate sample text on language switch when the user hasn't modified the sample text
  useEffect(() => {
    if (!selectedSampleId) return;
    if (
      selectedSampleSnapshotRef.current !== null &&
      contractText !== selectedSampleSnapshotRef.current
    ) {
      selectedSampleSnapshotRef.current = null;
      setSelectedSampleId(null);
      return;
    }

    const { good, bad } = getSampleContracts(locale);
    const matched = [...good, ...bad].find((item) => item.id === selectedSampleId);
    if (!matched) return;

    selectedSampleSnapshotRef.current = matched.text;
    if (matched.text !== contractText) {
      onContractTextChange(matched.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const handleToggleSampleGroup = (group: SampleContractQuality) => {
    setOpenSampleGroup((prev) => (prev === group ? null : group));
  };

  const handleSelectSample = (sample: SampleContract) => {
    selectedSampleSnapshotRef.current = sample.text;
    onContractTextChange(sample.text);
    if (uploadedFile) {
      onFileChange(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
    setSelectedSampleId(sample.id);
    setOpenSampleGroup(null);
  };

  const handleSelectedFile = (file: File | undefined) => {
    if (!file) return;
    setFileError(null);

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isText =
      file.type.startsWith('text/') ||
      file.name.toLowerCase().endsWith('.txt') ||
      file.name.toLowerCase().endsWith('.md');

    if (!isPdf && !isText) {
      setFileError(s.errUnsupportedType);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(s.errFileTooLarge);
      return;
    }

    if (isText) {
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        selectedSampleSnapshotRef.current = null;
        onContractTextChange(result);
        onFileChange(null);
        setSelectedSampleId(null);
      };
      reader.onerror = () => {
        setFileError(s.errReadText);
      };
      reader.readAsText(file);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      onFileChange({
        name: file.name,
        base64,
        mimeType: 'application/pdf',
        sizeLabel: formatBytes(file.size),
      });
    };
    reader.onerror = () => {
      setFileError(s.errReadPdf);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleSelectedFile(e.dataTransfer.files?.[0]);
  };

  const canSubmit = !isAnalyzing && (contractText.trim().length > 0 || uploadedFile !== null);

  return (
    <section className="mx-auto max-w-[1060px] space-y-8">
      {/* Studio Hero Statement */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
          <span>{s.eyebrow[0]}</span>
          <span aria-hidden="true">·</span>
          <span>{s.eyebrow[1]}</span>
          <span aria-hidden="true">·</span>
          <span>{s.eyebrow[2]}</span>
        </div>

        <h1
          className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
          style={{ textWrap: 'balance' }}
        >
          {s.heroTitle}
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-zinc-400">
          {s.heroSubtitle}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
            <span>{s.pillarsHeader[0]}</span>
            <span aria-hidden="true">/</span>
            <span>{s.pillarsHeader[1]}</span>
            <span aria-hidden="true">/</span>
            <span>{s.pillarsHeader[2]}</span>
            <span aria-hidden="true">/</span>
            <span>{s.pillarsHeader[3]}</span>
          </div>

          {onOpenGuide && (
            <button
              type="button"
              onClick={onOpenGuide}
              className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>{s.guideButton}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Studio Console Input Surface */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 sm:p-8">
        <div className="space-y-6">
          {/* PDF Upload Dropzone */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="contract-pdf-upload"
                className="text-sm font-medium text-zinc-200"
              >
                {s.uploadLabel}
              </label>
              <span className="text-xs text-zinc-500 tabular-nums">{s.maxFileSize}</span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {uploadedFile ? (
                <motion.div
                  key="uploaded-file-card"
                  initial={{ opacity: 0, scale: 0.985, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.985, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center justify-between gap-4 rounded-lg border border-[#D4AF37]/40 bg-[#181611] px-4 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <FileText className="h-5 w-5 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-100">
                        {uploadedFile.name}
                      </p>
                      <p className="text-xs text-zinc-400 tabular-nums">
                        {s.pdfReadyPrefix}
                        {uploadedFile.sizeLabel}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onFileChange(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    disabled={isAnalyzing}
                    className="studio-btn-secondary inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                    aria-label={s.removeFileAria}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="upload-dropzone"
                  initial={{ opacity: 0, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.985 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-6 py-8 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isDragging
                      ? 'scale-[1.01] border-[#D4AF37] bg-[#D4AF37]/10'
                      : 'border-zinc-700 bg-[#0B0B0D] hover:border-zinc-500 hover:bg-[#0E0E12]'
                  }`}
                >
                  <Upload className="mb-3 h-6 w-6 text-[#D4AF37]" aria-hidden="true" />
                  <p className="text-sm font-medium text-zinc-200">{s.dropzoneTitle}</p>
                  <p className="mt-1 text-xs text-zinc-500">{s.dropzoneSubtitle}</p>
                  <input
                    id="contract-pdf-upload"
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,.md,application/pdf,text/plain"
                    onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                    className="sr-only"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {fileError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-2 text-xs text-red-400"
                  role="alert"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{fileError}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Hairline Separator */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-zinc-800" />
            <span className="text-xs text-zinc-500">{s.orSeparator}</span>
            <div className="h-px flex-1 bg-zinc-800" />
          </div>

          {/* Paste Contract Textarea */}
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label
                htmlFor="contract-text-input"
                className="text-sm font-medium text-zinc-200"
              >
                {s.textareaLabel}
              </label>

              {/* Left = Good Contracts, Right = Bad Contracts */}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <button
                  type="button"
                  disabled={isAnalyzing}
                  aria-expanded={openSampleGroup === 'good'}
                  onClick={() => handleToggleSampleGroup('good')}
                  className={`studio-btn-secondary inline-flex min-h-[40px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    openSampleGroup === 'good'
                      ? 'border-emerald-500/60 bg-emerald-950/35 text-emerald-200'
                      : 'border-zinc-700/80 bg-zinc-900 text-zinc-200 hover:border-emerald-500/45 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>{s.goodSamplesBtn}</span>
                    <span className="font-mono text-[11px] text-zinc-400 tabular-nums">(5)</span>
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                      openSampleGroup === 'good' ? 'rotate-180 text-emerald-300' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  disabled={isAnalyzing}
                  aria-expanded={openSampleGroup === 'bad'}
                  onClick={() => handleToggleSampleGroup('bad')}
                  className={`studio-btn-secondary inline-flex min-h-[40px] items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    openSampleGroup === 'bad'
                      ? 'border-red-500/60 bg-red-950/35 text-red-200'
                      : 'border-zinc-700/80 bg-zinc-900 text-zinc-200 hover:border-red-500/45 hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                    <span>{s.badSamplesBtn}</span>
                    <span className="font-mono text-[11px] text-zinc-400 tabular-nums">(5)</span>
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-400 transition-transform duration-150 ${
                      openSampleGroup === 'bad' ? 'rotate-180 text-red-300' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>

            {/* Expandable Sample Scenarios Tab Panel */}
            <AnimatePresence mode="wait" initial={false}>
              {openSampleGroup && (
                <motion.div
                  key={openSampleGroup}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden rounded-lg border border-zinc-800 bg-[#0B0B0D]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs font-medium">
                      {openSampleGroup === 'good' ? (
                        <>
                          <ShieldCheck
                            className="h-4 w-4 shrink-0 text-emerald-400"
                            aria-hidden="true"
                          />
                          <span className="text-emerald-200">{s.goodSamplesBanner}</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle
                            className="h-4 w-4 shrink-0 text-red-400"
                            aria-hidden="true"
                          />
                          <span className="text-red-200">{s.badSamplesBanner}</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setOpenSampleGroup(null)}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                      aria-label={s.closeSamplesAria}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="divide-y divide-zinc-800/80">
                    {activeSampleList.map((sample, index) => {
                      const isSelected = selectedSampleId === sample.id && contractText === sample.text;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => handleSelectSample(sample)}
                          className={`group flex w-full items-start justify-between gap-4 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF37] ${
                            isSelected ? 'bg-[#17150F]' : 'hover:bg-zinc-900/75'
                          }`}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                              <span className="font-mono tabular-nums text-zinc-500">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-zinc-300">{sample.category}</span>
                            </div>
                            <p className="text-sm font-medium text-zinc-100 group-hover:text-white">
                              {sample.title}
                            </p>
                            <p className="text-xs leading-relaxed text-zinc-400">
                              {sample.summary}
                            </p>
                          </div>

                          <span
                            className={`mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-medium whitespace-nowrap ${
                              isSelected
                                ? 'text-[#D4AF37]'
                                : 'text-zinc-500 transition-colors group-hover:text-zinc-200'
                            }`}
                          >
                            {isSelected ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{s.selectedSample}</span>
                              </>
                            ) : (
                              <span>{s.useSample}</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <textarea
              id="contract-text-input"
              rows={9}
              value={contractText}
              onChange={(e) => {
                onContractTextChange(e.target.value);
                if (selectedSampleId || selectedSampleSnapshotRef.current !== null) {
                  selectedSampleSnapshotRef.current = null;
                  setSelectedSampleId(null);
                }
              }}
              disabled={isAnalyzing}
              placeholder={s.textareaPlaceholder}
              className="w-full rounded-lg border border-zinc-800 bg-[#09090B] p-4 font-sans text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-600 transition-colors focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] disabled:opacity-60"
            />
          </div>

          {/* Error Display */}
          <AnimatePresence>
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-start gap-3 rounded-lg border border-red-900/70 bg-[#1B090B] px-4 py-3 text-sm text-red-200"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" aria-hidden="true" />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-medium text-red-300">{s.errorTitle}</p>
                  <p className="break-words text-xs leading-relaxed text-red-200/90">{errorMessage}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Primary Analyze CTA */}
          <div className="pt-1">
            <button
              type="button"
              onClick={onAnalyze}
              disabled={!canSubmit}
              className="studio-cta flex w-full items-center justify-center gap-3 rounded-lg bg-[#D4AF37] px-6 py-4 text-base font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111114] disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>{s.analyzingBtn}</span>
                </>
              ) : (
                <>
                  <ScanSearch className="h-5 w-5" aria-hidden="true" />
                  <span>{s.analyzeBtn}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Local Vault / Recent Scans (Browser-only history & comparison) */}
      {onOpenVaultEntry && onRemoveVaultEntry && onClearVault && (
        <LocalVaultPanel
          entries={vaultEntries}
          onOpenEntry={onOpenVaultEntry}
          onRemoveEntry={onRemoveVaultEntry}
          onClearAll={onClearVault}
          collapsible={vaultEntries.length === 0}
          defaultOpen={vaultEntries.length > 0}
        />
      )}

      {/* Client-side Royalty & Advance Simulator */}
      <RoyaltyAdvanceSimulator collapsible defaultOpen={false} />

      {/* Concise Studio Pillar Overview */}
      <ScrollReveal>
        <div className="grid grid-cols-1 gap-5 border-t border-zinc-800/80 pt-7 sm:grid-cols-3">
          {s.pillarCards.map((card, index) => (
            <div key={index} className="flex items-start gap-3">
              <StudioPillarEmblem variant={(index % 3) as 0 | 1 | 2} />
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-zinc-200">{card.title}</p>
                <p className="text-xs leading-relaxed text-zinc-400">{card.body}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <Shield className="h-4 w-4 shrink-0 text-[#D4AF37]/80" aria-hidden="true" />
        <span>{s.privacyNote}</span>
      </div>
    </section>
  );
};
