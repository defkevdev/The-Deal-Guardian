import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Heart,
  X,
  Copy,
  Check,
  Upload,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
} from 'lucide-react';
import { compressSlipImage, submitDonation } from '../services/donations';
import { useLanguage } from '../i18n/LanguageContext';

const SCB_ACCOUNT_NUMBER = '4058454859';

interface SparkParticle {
  id: number;
  angle: number;
  distance: number;
  size: number;
  color: string;
  delay: number;
}

const FIREWORK_PARTICLES: SparkParticle[] = [
  { id: 1, angle: 0, distance: 56, size: 6, color: '#D4AF37', delay: 0.02 },
  { id: 2, angle: 30, distance: 46, size: 4, color: '#FDE68A', delay: 0.06 },
  { id: 3, angle: 60, distance: 60, size: 5, color: '#34D399', delay: 0.03 },
  { id: 4, angle: 90, distance: 52, size: 6, color: '#D4AF37', delay: 0.08 },
  { id: 5, angle: 120, distance: 58, size: 4, color: '#FDE68A', delay: 0.04 },
  { id: 6, angle: 150, distance: 48, size: 5, color: '#34D399', delay: 0.07 },
  { id: 7, angle: 180, distance: 56, size: 6, color: '#D4AF37', delay: 0.02 },
  { id: 8, angle: 210, distance: 48, size: 4, color: '#FDE68A', delay: 0.06 },
  { id: 9, angle: 240, distance: 60, size: 5, color: '#34D399', delay: 0.03 },
  { id: 10, angle: 270, distance: 52, size: 6, color: '#D4AF37', delay: 0.08 },
  { id: 11, angle: 300, distance: 58, size: 4, color: '#FDE68A', delay: 0.05 },
  { id: 12, angle: 330, distance: 46, size: 5, color: '#34D399', delay: 0.04 },
];

const FireworkSparkleBurst: React.FC<{ ariaLabel: string }> = ({ ariaLabel }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
      {!shouldReduceMotion && (
        <>
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.35, opacity: 0.85 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-14 w-14 rounded-full border border-[#D4AF37]/70"
          />
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.25, opacity: 0.7 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute h-12 w-12 rounded-full border border-emerald-400/60"
          />
          {FIREWORK_PARTICLES.map((p) => {
            const rad = (p.angle * Math.PI) / 180;
            const targetX = Math.cos(rad) * p.distance;
            const targetY = Math.sin(rad) * p.distance;
            return (
              <motion.span
                key={p.id}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 0.2, opacity: 0 }}
                animate={{
                  x: [0, targetX * 0.85, targetX],
                  y: [0, targetY * 0.85, targetY],
                  scale: [0.3, 1.25, 0],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: 0.85,
                  delay: p.delay,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="pointer-events-none absolute rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                }}
              />
            );
          })}
        </>
      )}

      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.65, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-[#D4AF37]/60 bg-[#1B170D]"
      >
        <span
          role="img"
          aria-label={ariaLabel}
          className="select-none text-2xl leading-none"
        >
          🙏
        </span>
      </motion.div>
    </div>
  );
};

interface SupportDonationWidgetProps {
  docked?: boolean;
}

export const SupportDonationWidget: React.FC<SupportDonationWidgetProps> = ({
  docked = false,
}) => {
  const { locale, t } = useLanguage();
  const d = t.donation;

  const shouldReduceMotion = useReducedMotion();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const submitInFlightRef = useRef(false);
  const mountedRef = useRef(true);

  const [isOpen, setIsOpen] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const [donorName, setDonorName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [slipDataUrl, setSlipDataUrl] = useState('');
  const [slipFileName, setSlipFileName] = useState('');
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(SCB_ACCOUNT_NUMBER);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = SCB_ACCOUNT_NUMBER;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedAccount(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopiedAccount(false), 2200);
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setErrorMessage(null);
    setIsProcessingImage(true);
    try {
      const compressedUrl = await compressSlipImage(file, locale);
      if (!mountedRef.current) return;
      setSlipDataUrl(compressedUrl);
      setSlipFileName(file.name);
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(err instanceof Error ? err.message : d.errProcessImage);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      if (mountedRef.current) {
        setIsProcessingImage(false);
      }
    }
  };

  const resetForm = () => {
    setDonorName('');
    setAmountInput('');
    setSlipDataUrl('');
    setSlipFileName('');
    setErrorMessage(null);
    setIsSubmitted(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleOpen = () => {
    setIsOpen(true);
    setErrorMessage(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitInFlightRef.current || isSubmitting || isProcessingImage) return;
    setErrorMessage(null);

    const cleanName = donorName.trim();
    const numericAmount = Number(amountInput);

    if (!cleanName) {
      setErrorMessage(d.errNameRequired);
      return;
    }

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setErrorMessage(d.errAmountInvalid);
      return;
    }

    if (!slipDataUrl) {
      setErrorMessage(d.errSlipRequired);
      return;
    }

    submitInFlightRef.current = true;
    setIsSubmitting(true);
    try {
      await submitDonation({
        donorName: cleanName,
        amount: numericAmount,
        slipDataUrl,
        locale,
      });
      if (!mountedRef.current) return;
      setIsSubmitted(true);
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(err instanceof Error ? err.message : d.errSubmitFailed);
    } finally {
      submitInFlightRef.current = false;
      if (mountedRef.current) {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <>
      {/* Support / Donation Trigger */}
      <div
        className={
          docked
            ? 'no-print'
            : 'no-print fixed bottom-4 left-4 z-40 sm:bottom-5 sm:left-5'
        }
      >
        <button
          type="button"
          onClick={handleOpen}
          className={`studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-[#111114]/95 px-3 py-2 text-xs font-semibold text-zinc-100 hover:border-[#D4AF37]/70 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
            docked ? 'h-10' : 'min-h-[42px] px-3.5 py-2.5 shadow-xl backdrop-blur-md'
          }`}
        >
          <Heart className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          <span>{d.triggerBtn}</span>
        </button>
      </div>

      {/* Support / Donation Modal (Portaled to document.body so fixed viewport centering ignores ancestor backdrop-filter/sticky containers) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                key="donation-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-labelledby="donation-modal-title"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setIsOpen(false);
                }}
              >
                <motion.div
                  key="donation-modal-panel"
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 6 }
                  }
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full max-w-md max-h-[85vh] overflow-y-auto rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl"
                >
                  {/* Modal Header */}
                  <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-800 bg-[#0E0E11] px-6 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
                        <Heart className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{d.modalEyebrow}</span>
                      </div>
                      <h2
                        id="donation-modal-title"
                        className="font-display text-lg font-bold text-white"
                      >
                        {d.modalTitle}
                      </h2>
                    </div>
                    <button
                      type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={d.closeAria}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 transition-colors hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                <AnimatePresence mode="wait" initial={false}>
                  {isSubmitted ? (
                    <motion.div
                      key="donation-success"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-5 py-2 text-center"
                    >
                      <FireworkSparkleBurst ariaLabel={d.thankYouEmojiAria} />

                      <div className="space-y-2">
                        <p className="font-display text-lg font-bold text-white">
                          {d.thankYouTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-zinc-400">
                          {d.thankYouSubtitle}
                        </p>
                      </div>

                      <div className="flex items-center justify-center gap-2.5 pt-2">
                        <button
                          type="button"
                          onClick={resetForm}
                          className="studio-btn-secondary rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white"
                        >
                          {d.sendAnotherBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            resetForm();
                          }}
                          className="studio-cta rounded-lg bg-[#D4AF37] px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158]"
                        >
                          {d.closeBtn}
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="donation-form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      onSubmit={handleSubmit}
                      className="space-y-4"
                    >
                      {/* SCB Bank Account */}
                      <div className="rounded-lg border border-[#D4AF37]/40 bg-[#18150D] p-4 space-y-2.5">
                        <p className="text-sm font-semibold text-white">
                          {d.accountPrompt}{' '}
                          <span className="font-mono tracking-wide text-[#D4AF37] tabular-nums">
                            {SCB_ACCOUNT_NUMBER}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyAccount}
                          className={`studio-btn-secondary inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                            copiedAccount
                              ? 'border-emerald-500/60 bg-emerald-950/40 text-emerald-300'
                              : 'border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white'
                          }`}
                        >
                          {copiedAccount ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{d.copiedAccount}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                              <span>
                                {d.copyAccount} {SCB_ACCOUNT_NUMBER}
                              </span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Donor Name Input */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="donor-name-input"
                          className="block text-xs font-medium text-zinc-200"
                        >
                          {d.donorNameLabel} <span className="text-[#D4AF37]">*</span>
                        </label>
                        <input
                          id="donor-name-input"
                          type="text"
                          maxLength={80}
                          value={donorName}
                          onChange={(e) => setDonorName(e.target.value)}
                          disabled={isSubmitting}
                          placeholder={d.donorNamePlaceholder}
                          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] disabled:opacity-60"
                        />
                      </div>

                      {/* Donation Amount Input */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="donor-amount-input"
                          className="block text-xs font-medium text-zinc-200"
                        >
                          {d.amountLabel} <span className="text-[#D4AF37]">*</span>
                        </label>
                        <input
                          id="donor-amount-input"
                          type="number"
                          min={1}
                          max={10000000}
                          step="0.01"
                          value={amountInput}
                          onChange={(e) => setAmountInput(e.target.value)}
                          disabled={isSubmitting}
                          placeholder={d.amountPlaceholder}
                          className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-sm text-zinc-100 tabular-nums placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] disabled:opacity-60"
                        />
                      </div>

                      {/* Transaction Slip Upload */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor="donation-slip-upload"
                          className="block text-xs font-medium text-zinc-200"
                        >
                          {d.slipLabel} <span className="text-[#D4AF37]">*</span>
                        </label>

                        {slipDataUrl ? (
                          <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-500/40 bg-[#0B120F] p-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <img
                                src={slipDataUrl}
                                alt={d.slipAlt}
                                className="h-12 w-12 shrink-0 rounded border border-zinc-700 object-cover"
                              />
                              <div className="min-w-0">
                                <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                  <span>{d.slipReady}</span>
                                </p>
                                <p className="truncate text-[11px] text-zinc-400">
                                  {slipFileName || 'transaction-slip.jpg'}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => {
                                setSlipDataUrl('');
                                setSlipFileName('');
                                if (fileInputRef.current) fileInputRef.current.value = '';
                              }}
                              aria-label={d.removeSlipAria}
                              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-zinc-700 text-zinc-400 hover:text-white"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isProcessingImage || isSubmitting}
                            onClick={() => fileInputRef.current?.click()}
                            className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-dashed border-zinc-700 bg-[#09090B] px-4 py-4 text-xs font-medium text-zinc-300 transition-colors hover:border-[#D4AF37]/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60"
                          >
                            {isProcessingImage ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin text-[#D4AF37]" aria-hidden="true" />
                                <span>{d.processingSlip}</span>
                              </>
                            ) : (
                              <>
                                <Upload className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
                                <span>{d.uploadSlipPrompt}</span>
                                <ImageIcon className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
                              </>
                            )}
                          </button>
                        )}

                        <input
                          id="donation-slip-upload"
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) => void handleFileChange(e.target.files?.[0])}
                          className="sr-only"
                        />
                      </div>

                      {errorMessage && (
                        <div
                          className="flex items-start gap-2 rounded-lg border border-red-900/70 bg-[#18080A] px-3.5 py-2.5 text-xs text-red-200"
                          role="alert"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
                          <span>{errorMessage}</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={isSubmitting || isProcessingImage}
                        className="studio-cta flex w-full items-center justify-center gap-2 rounded-lg bg-[#D4AF37] px-5 py-3 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            <span>{d.submittingBtn}</span>
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4" aria-hidden="true" />
                            <span>{d.submitBtn}</span>
                          </>
                        )}
                      </button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
};
