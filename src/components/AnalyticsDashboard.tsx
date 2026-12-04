import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  BarChart3,
  Users,
  Eye,
  ScanSearch,
  FileSpreadsheet,
  LogIn,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Lock,
  Loader2,
  Check,
  Heart,
  Receipt,
  Trash2,
  Clock,
  X,
  EyeOff,
} from 'lucide-react';
import { auth, db, googleProvider } from '../firebase';
import {
  deleteAnalyticsEventById,
  deleteAnalyticsEventsBySession,
  ensureFounderSelfTrackingExcluded,
  fetchAnalyticsSettings,
  getCurrentSessionId,
  isSelfTrackingExcluded,
  isValidGaMeasurementId,
  saveGaMeasurementId,
  setSelfTrackingExcluded,
  StoredAnalyticsEvent,
  subscribeToAnalyticsEvents,
} from '../services/analytics';
import {
  deleteDonationRecord,
  isSafeSlipDataUrl,
  StoredDonation,
  subscribeToDonations,
  updateDonationStatus,
} from '../services/donations';
import { useLanguage } from '../i18n/LanguageContext';

type TimeRange = 'today' | '7d' | '30d' | 'all';

const FOUNDER_EMAIL = 'paekevinlee@gmail.com';

function getDateKeyOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatTime(ms: number, numberLocale: string): string {
  return new Date(ms).toLocaleString(numberLocale, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AnalyticsDashboard: React.FC = () => {
  const { t } = useLanguage();
  const d = t.dashboard;
  const numLocale = t.meta.numberLocale;

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [events, setEvents] = useState<StoredAnalyticsEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');

  const [donations, setDonations] = useState<StoredDonation[]>([]);
  const [isLoadingDonations, setIsLoadingDonations] = useState(false);
  const [donationError, setDonationError] = useState<string | null>(null);
  const [selectedSlipDonation, setSelectedSlipDonation] = useState<StoredDonation | null>(null);
  const [updatingDonationId, setUpdatingDonationId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [gaIdInput, setGaIdInput] = useState('');
  const [savedGaId, setSavedGaId] = useState('');
  const [isSavingGa, setIsSavingGa] = useState(false);
  const [gaSaveMessage, setGaSaveMessage] = useState<string | null>(null);
  const [gaErrorMessage, setGaErrorMessage] = useState<string | null>(null);

  const [excludeSelfTracking, setExcludeSelfTracking] = useState<boolean>(() =>
    isSelfTrackingExcluded()
  );
  const currentSessionId = useMemo(() => getCurrentSessionId(), []);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [confirmDeleteSessionMode, setConfirmDeleteSessionMode] = useState<
    'selected' | 'current' | null
  >(null);
  const [isDeletingSession, setIsDeletingSession] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [sessionFeedback, setSessionFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const didLoadGaSettingsRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);

      if (!currentUser) {
        didLoadGaSettingsRef.current = false;
        setIsAdminUser(false);
        setAuthReady(true);
        return;
      }

      const isFounder =
        currentUser.email?.toLowerCase() === FOUNDER_EMAIL &&
        currentUser.emailVerified;

      if (isFounder) {
        const excluded = ensureFounderSelfTrackingExcluded();
        setExcludeSelfTracking(excluded);
        setIsAdminUser(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
        const isListedAdmin = adminSnap.exists() && currentUser.emailVerified;
        if (isListedAdmin) {
          const excluded = ensureFounderSelfTrackingExcluded();
          setExcludeSelfTracking(excluded);
        }
        setIsAdminUser(isListedAdmin);
      } catch {
        setIsAdminUser(false);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const eventQueryLimit =
    timeRange === 'today' ? 150 : timeRange === '7d' ? 350 : timeRange === '30d' ? 600 : 800;
  const donationQueryLimit =
    timeRange === 'today' ? 50 : timeRange === '7d' ? 100 : timeRange === '30d' ? 150 : 200;

  useEffect(() => {
    if (!authReady || !isAdminUser) {
      setEvents([]);
      setDonations([]);
      return;
    }

    setIsLoadingEvents(true);
    setDataError(null);
    setIsLoadingDonations(true);
    setDonationError(null);

    const unsubscribe = subscribeToAnalyticsEvents(
      (items) => {
        setEvents(items);
        setIsLoadingEvents(false);
      },
      (err) => {
        setDataError(err.message);
        setIsLoadingEvents(false);
      },
      eventQueryLimit
    );

    const unsubscribeDonations = subscribeToDonations(
      (items) => {
        setDonations(items);
        setIsLoadingDonations(false);
      },
      (err) => {
        setDonationError(err.message);
        setIsLoadingDonations(false);
      },
      donationQueryLimit
    );

    if (!didLoadGaSettingsRef.current) {
      didLoadGaSettingsRef.current = true;
      fetchAnalyticsSettings()
        .then((id) => {
          const envFallback = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
          const effective = id || envFallback;
          setGaIdInput(effective);
          setSavedGaId(effective);
        })
        .catch(() => {
          // Ignore if settings doc not yet created
        });
    }

    return () => {
      unsubscribe();
      unsubscribeDonations();
    };
  }, [authReady, isAdminUser, eventQueryLimit, donationQueryLimit]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (
        cred.user.email?.toLowerCase() === FOUNDER_EMAIL &&
        cred.user.emailVerified
      ) {
        setSelfTrackingExcluded(true);
        setExcludeSelfTracking(true);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : d.loginErrorFallback;
      setAuthError(message);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleToggleSelfTracking = () => {
    const next = setSelfTrackingExcluded(!excludeSelfTracking);
    setExcludeSelfTracking(next);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSaveGaSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setGaErrorMessage(null);
    setGaSaveMessage(null);
    setIsSavingGa(true);
    try {
      const saved = await saveGaMeasurementId(gaIdInput);
      setSavedGaId(saved);
      setGaIdInput(saved);
      setGaSaveMessage(
        saved
          ? `${d.gaSavedMsgPrefix}${saved}${d.gaSavedMsgSuffix}`
          : d.gaClearedMsg
      );
    } catch (err: unknown) {
      setGaErrorMessage(err instanceof Error ? err.message : d.gaErrorFallback);
    } finally {
      setIsSavingGa(false);
    }
  };

  const filteredEvents = useMemo(() => {
    if (timeRange === 'all') return events;
    const daysLimit = timeRange === 'today' ? 0 : timeRange === '7d' ? 6 : 29;
    const minDateKey = getDateKeyOffset(daysLimit);
    return events.filter((e) => e.dateKey >= minDateKey);
  }, [events, timeRange]);

  const filteredDonations = useMemo(() => {
    if (timeRange === 'all') return donations;
    const daysLimit = timeRange === 'today' ? 0 : timeRange === '7d' ? 6 : 29;
    const minDateKey = getDateKeyOffset(daysLimit);
    return donations.filter((item) => item.dateKey >= minDateKey);
  }, [donations, timeRange]);

  const donationMetrics = useMemo(() => {
    let totalAmount = 0;
    let verifiedAmount = 0;
    let pendingAmount = 0;
    let verifiedCount = 0;
    let pendingCount = 0;

    for (const item of filteredDonations) {
      totalAmount += item.amount;
      if (item.status === 'verified') {
        verifiedAmount += item.amount;
        verifiedCount += 1;
      } else {
        pendingAmount += item.amount;
        pendingCount += 1;
      }
    }

    return {
      totalAmount,
      verifiedAmount,
      pendingAmount,
      verifiedCount,
      pendingCount,
      totalCount: filteredDonations.length,
    };
  }, [filteredDonations]);

  const handleToggleDonationStatus = async (donation: StoredDonation) => {
    setDonationError(null);
    setUpdatingDonationId(donation.id);
    const nextStatus = donation.status === 'verified' ? 'pending' : 'verified';
    try {
      await updateDonationStatus(donation.id, nextStatus);
      setSelectedSlipDonation((prev) =>
        prev && prev.id === donation.id ? { ...prev, status: nextStatus } : prev
      );
    } catch (err: unknown) {
      setDonationError(err instanceof Error ? err.message : d.errUpdateStatus);
    } finally {
      setUpdatingDonationId(null);
    }
  };

  const handleDeleteDonation = async (donationId: string) => {
    setDonationError(null);
    setUpdatingDonationId(donationId);
    try {
      await deleteDonationRecord(donationId);
      setConfirmDeleteId(null);
      setSelectedSlipDonation((prev) =>
        prev && prev.id === donationId ? null : prev
      );
    } catch (err: unknown) {
      setDonationError(err instanceof Error ? err.message : d.errDeleteDonation);
    } finally {
      setUpdatingDonationId(null);
    }
  };

  const sessionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ev of events) {
      if (!ev.sessionId) continue;
      counts.set(ev.sessionId, (counts.get(ev.sessionId) || 0) + 1);
    }
    return counts;
  }, [events]);

  const sessionOptions = useMemo(() => {
    const list = Array.from(sessionCounts.entries()).map(([sessionId, count]) => ({
      sessionId,
      count,
      isCurrent: Boolean(currentSessionId && sessionId === currentSessionId),
    }));
    list.sort((a, b) => {
      if (a.isCurrent !== b.isCurrent) return a.isCurrent ? -1 : 1;
      return b.count - a.count;
    });
    return list;
  }, [sessionCounts, currentSessionId]);

  const currentSessionCount = currentSessionId
    ? sessionCounts.get(currentSessionId) || 0
    : 0;
  const selectedSessionCount = selectedSessionId
    ? sessionCounts.get(selectedSessionId) || 0
    : 0;

  const handleDeleteSessionLogs = async (
    targetSessionId: string,
    mode: 'selected' | 'current'
  ) => {
    if (!targetSessionId || isDeletingSession) return;
    setSessionFeedback(null);
    setIsDeletingSession(true);
    try {
      const { deletedCount } = await deleteAnalyticsEventsBySession(targetSessionId);
      setConfirmDeleteSessionMode(null);
      if (mode === 'selected' && selectedSessionId === targetSessionId) {
        setSelectedSessionId('');
      }
      setSessionFeedback({
        type: 'success',
        text:
          deletedCount > 0
            ? `${d.sessionClearedMsgPrefix}${deletedCount}${d.sessionClearedMsgSuffix}`
            : d.sessionEmptyMsg,
      });
    } catch (err: unknown) {
      setSessionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : d.errDeleteSession,
      });
    } finally {
      setIsDeletingSession(false);
    }
  };

  const handleDeleteSingleEvent = async (eventId: string) => {
    if (!eventId || deletingEventId) return;
    setSessionFeedback(null);
    setDeletingEventId(eventId);
    try {
      await deleteAnalyticsEventById(eventId);
    } catch (err: unknown) {
      setSessionFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : d.errDeleteSession,
      });
    } finally {
      setDeletingEventId(null);
    }
  };

  const metrics = useMemo(() => {
    const uniqueSessions = new Set<string>();
    let pageViews = 0;
    let contractScans = 0;
    let splitSheets = 0;
    let emailCopies = 0;

    const pageCounts: Record<string, number> = {
      home: 0,
      scanner: 0,
      'split-sheet': 0,
    };

    for (const ev of filteredEvents) {
      if (ev.sessionId) uniqueSessions.add(ev.sessionId);
      if (ev.eventType === 'page_view') {
        pageViews += 1;
        if (ev.page in pageCounts) {
          pageCounts[ev.page] += 1;
        }
      } else if (ev.eventType === 'contract_scan') {
        contractScans += 1;
      } else if (
        ev.eventType === 'split_sheet_copy' ||
        ev.eventType === 'split_sheet_print'
      ) {
        splitSheets += 1;
      } else if (ev.eventType === 'email_copy') {
        emailCopies += 1;
      }
    }

    return {
      uniqueVisitors: uniqueSessions.size,
      pageViews,
      contractScans,
      splitSheets,
      emailCopies,
      pageCounts,
    };
  }, [filteredEvents]);

  const dailySeries = useMemo(() => {
    const days = [6, 5, 4, 3, 2, 1, 0].map((offset) => {
      const dateKey = getDateKeyOffset(offset);
      return {
        dateKey,
        shortLabel: dateKey.slice(5),
        visitors: new Set<string>(),
        scans: 0,
        splits: 0,
      };
    });

    const map = new Map(days.map((item) => [item.dateKey, item]));
    for (const ev of events) {
      const bucket = map.get(ev.dateKey);
      if (!bucket) continue;
      if (ev.sessionId) bucket.visitors.add(ev.sessionId);
      if (ev.eventType === 'contract_scan') bucket.scans += 1;
      if (
        ev.eventType === 'split_sheet_copy' ||
        ev.eventType === 'split_sheet_print'
      ) {
        bucket.splits += 1;
      }
    }

    const rows = days.map((item) => ({
      dateKey: item.dateKey,
      shortLabel: item.shortLabel,
      visitors: item.visitors.size,
      scans: item.scans,
      splits: item.splits,
      totalActivity: item.visitors.size + item.scans + item.splits,
    }));

    const maxVal = Math.max(
      1,
      ...rows.map((r) => Math.max(r.visitors, r.scans, r.splits))
    );

    return { rows, maxVal };
  }, [events]);

  if (!authReady) {
    return (
      <section className="mx-auto max-w-[1060px] py-16 text-center">
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#D4AF37]" aria-hidden="true" />
        <p className="mt-3 text-sm text-zinc-400">{d.checkingAuth}</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-[540px] py-8">
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-7 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#D4AF37]">
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{d.loginEyebrow}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-white">
              {d.loginTitle}
            </h1>
            <p className="text-sm leading-relaxed text-zinc-400">
              {d.loginDescPrefix}
              {d.loginDescSuffix}
            </p>
          </div>

          {authError && (
            <div
              className="flex items-start gap-2.5 rounded-lg border border-red-900/70 bg-[#18080A] px-4 py-3 text-xs text-red-200"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSigningIn}
            className="studio-cta flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#D4AF37] px-5 py-3.5 text-sm font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60"
          >
            {isSigningIn ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{d.loginBtn}</span>
          </button>
        </div>
      </section>
    );
  }

  if (!isAdminUser) {
    return (
      <section className="mx-auto max-w-[540px] py-8">
        <div className="rounded-xl border border-red-900/60 bg-[#18080A] p-7 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-red-400">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
              <span>{d.deniedBadge}</span>
            </div>
            <h1 className="font-display text-xl font-bold text-white">
              {d.deniedTitle}
            </h1>
            <p className="text-xs leading-relaxed text-zinc-300">
              {d.deniedDesc1} <span className="font-mono text-white">{user.email}</span>.{' '}
              {d.deniedDesc2}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="studio-btn-secondary inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{d.signOutBtn}</span>
          </button>
        </div>
      </section>
    );
  }

  const gaConnected = isValidGaMeasurementId(savedGaId);

  return (
    <section className="mx-auto max-w-[1200px] space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span>{d.headerEyebrow}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-[#D4AF37]">Founder</span>
          </div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            {d.headerTitle}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented Time Range Filter */}
          <div className="flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#111114] p-1">
            {(
              [
                { id: 'today', label: d.ranges.today },
                { id: '7d', label: d.ranges['7d'] },
                { id: '30d', label: d.ranges['30d'] },
                { id: 'all', label: d.ranges.all },
              ] as const
            ).map((opt) => {
              const isActive = timeRange === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTimeRange(opt.id)}
                  className={`relative rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="analytics-range-pill"
                      transition={{ type: 'spring', stiffness: 500, damping: 36, mass: 0.7 }}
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
            onClick={handleToggleSelfTracking}
            aria-pressed={excludeSelfTracking}
            title={d.excludeSelfTitle}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] whitespace-nowrap shrink-0 ${
              excludeSelfTracking
                ? 'border-[#D4AF37]/70 bg-[#15130D] text-[#E5C158] hover:border-[#D4AF37]'
                : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200'
            }`}
          >
            {excludeSelfTracking ? (
              <EyeOff className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
            )}
            <span>{d.excludeSelfLabel}</span>
            <span
              className={`font-semibold ${
                excludeSelfTracking ? 'text-[#D4AF37]' : 'text-zinc-300'
              }`}
            >
              {excludeSelfTracking ? d.excludeSelfOn : d.excludeSelfOff}
            </span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-500 hover:text-white whitespace-nowrap shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{d.signOutBtn}</span>
          </button>
        </div>
      </div>

      {dataError && (
        <div
          className="flex items-start gap-2.5 rounded-lg border border-red-900/70 bg-[#18080A] px-4 py-3 text-xs text-red-200"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
          <span>{dataError}</span>
        </div>
      )}

      {/* 4 Primary KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>{d.kpiVisitors}</span>
            <Users className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {isLoadingEvents ? '—' : metrics.uniqueVisitors.toLocaleString(numLocale)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>{d.kpiPageViews}</span>
            <Eye className="h-4 w-4 text-zinc-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {isLoadingEvents ? '—' : metrics.pageViews.toLocaleString(numLocale)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>{d.kpiScans}</span>
            <ScanSearch className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-[#D4AF37] tabular-nums">
            {isLoadingEvents ? '—' : metrics.contractScans.toLocaleString(numLocale)}
          </p>
        </div>

        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>{d.kpiSplitSheets}</span>
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-bold text-white tabular-nums">
            {isLoadingEvents ? '—' : metrics.splitSheets.toLocaleString(numLocale)}
          </p>
          <p className="text-[11px] text-zinc-500 font-mono tabular-nums">
            {d.kpiEmailCopiesPrefix}
            {metrics.emailCopies.toLocaleString(numLocale)}
            {d.kpiEmailCopiesSuffix}
          </p>
        </div>
      </div>

      {/* Middle Grid: 7-Day Activity Chart + Google Analytics 4 Configuration */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 7-Day Daily Chart */}
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 space-y-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-white">
                {d.chartTitle}
              </h2>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-zinc-400">
              <span className="text-zinc-200">{d.legendVisitors}</span>
              <span className="text-[#D4AF37]">{d.legendScans}</span>
              <span className="text-emerald-400">{d.legendSplits}</span>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-3 pt-2">
            {dailySeries.rows.map((day) => {
              const visitorHeight = Math.round((day.visitors / dailySeries.maxVal) * 100);
              const scanHeight = Math.round((day.scans / dailySeries.maxVal) * 100);
              const splitHeight = Math.round((day.splits / dailySeries.maxVal) * 100);
              return (
                <div key={day.dateKey} className="flex flex-col items-center gap-2">
                  <div className="flex h-32 w-full items-end justify-center gap-1 rounded-lg border border-zinc-800/70 bg-[#09090B] px-1.5 py-2">
                    <div
                      title={`${d.legendVisitors}: ${day.visitors}`}
                      className="w-2 rounded-t bg-zinc-300 transition-all"
                      style={{ height: `${Math.max(4, visitorHeight)}%` }}
                    />
                    <div
                      title={`${d.legendScans}: ${day.scans}`}
                      className="w-2 rounded-t bg-[#D4AF37] transition-all"
                      style={{ height: `${Math.max(day.scans > 0 ? 8 : 2, scanHeight)}%` }}
                    />
                    <div
                      title={`${d.legendSplits}: ${day.splits}`}
                      className="w-2 rounded-t bg-emerald-400 transition-all"
                      style={{ height: `${Math.max(day.splits > 0 ? 8 : 2, splitHeight)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                    {day.shortLabel}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500 tabular-nums">
                    {day.visitors}/{day.scans}/{day.splits}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Google Analytics 4 Connection Panel */}
        <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 space-y-5 lg:col-span-5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-white">
                {d.gaTitle}
              </h2>
              {gaConnected ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{d.gaConnected}</span>
                </span>
              ) : (
                <span className="text-xs text-zinc-500">{d.gaNotSet}</span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-zinc-400">
              {d.gaDescBefore}
              <span className="font-mono text-zinc-200">Measurement ID (G-XXXXXXXXXX)</span>
              {d.gaDescAfter}
            </p>
          </div>

          <form onSubmit={handleSaveGaSettings} className="space-y-3">
            <div className="space-y-1">
              <label htmlFor="ga-measurement-id" className="block text-xs font-medium text-zinc-300">
                {d.gaLabel}
              </label>
              <input
                id="ga-measurement-id"
                type="text"
                value={gaIdInput}
                onChange={(e) => setGaIdInput(e.target.value)}
                placeholder="G-XXXXXXXXXX"
                className="w-full rounded-lg border border-zinc-800 bg-[#09090B] px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
              />
            </div>

            {gaErrorMessage && (
              <p className="text-xs text-red-400" role="alert">
                {gaErrorMessage}
              </p>
            )}
            {gaSaveMessage && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{gaSaveMessage}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={isSavingGa}
              className="studio-cta w-full rounded-lg bg-[#D4AF37] px-4 py-2.5 text-xs font-bold text-zinc-950 hover:bg-[#E5C158] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] disabled:opacity-60"
            >
              {isSavingGa ? d.gaSavingBtn : d.gaSaveBtn}
            </button>
          </form>

          {/* Page Views Breakdown */}
          <div className="border-t border-zinc-800 pt-4 space-y-2">
            <p className="text-xs font-medium text-zinc-300">{d.pageViewsBreakdown}</p>
            <div className="space-y-1.5 text-xs">
              {(['home', 'scanner', 'split-sheet'] as const).map((p) => (
                <div key={p} className="flex items-center justify-between text-zinc-400">
                  <span>{d.pageLabels[p] || p}</span>
                  <span className="font-mono text-zinc-200 tabular-nums">
                    {(metrics.pageCounts[p] || 0).toLocaleString(numLocale)} {d.timesUnit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Founder-Only Support & Donations Section */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-[#D4AF37]" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-white">
                {d.donationsTitle}
              </h2>
            </div>
            <p className="text-xs text-zinc-400">
              {d.donationsRestrictedPrefix}
              {FOUNDER_EMAIL}
              {d.donationsRestrictedSuffix}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 font-mono tabular-nums">
            <span>
              {d.donationsTotalLabel}{' '}
              <strong className="text-[#D4AF37]">
                ฿
                {donationMetrics.totalAmount.toLocaleString(numLocale, {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 2,
                })}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {d.donationsVerifiedLabel}{' '}
              <strong className="text-emerald-400">
                ฿
                {donationMetrics.verifiedAmount.toLocaleString(numLocale, {
                  minimumFractionDigits: 0,
                  maximumFractionDigits: 2,
                })}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {d.donationsCountPrefix}
              {donationMetrics.totalCount.toLocaleString(numLocale)}
              {d.donationsCountSuffix}
            </span>
          </div>
        </div>

        {donationError && (
          <div
            className="flex items-start gap-2.5 rounded-lg border border-red-900/70 bg-[#18080A] px-4 py-3 text-xs text-red-200"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />
            <span>{donationError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-zinc-800/90 bg-[#09090B] p-4 space-y-1.5">
            <p className="text-xs text-zinc-400">{d.donationsKpiTotal}</p>
            <p className="font-mono text-2xl font-bold text-[#D4AF37] tabular-nums">
              {isLoadingDonations
                ? '—'
                : `฿${donationMetrics.totalAmount.toLocaleString(numLocale, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </p>
          </div>
          <div className="rounded-lg border border-zinc-800/90 bg-[#09090B] p-4 space-y-1.5">
            <p className="text-xs text-zinc-400">{d.donationsKpiVerified}</p>
            <p className="font-mono text-2xl font-bold text-emerald-400 tabular-nums">
              {isLoadingDonations
                ? '—'
                : `฿${donationMetrics.verifiedAmount.toLocaleString(numLocale, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </p>
            <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
              {donationMetrics.verifiedCount.toLocaleString(numLocale)} {d.donationsKpiVerifiedSub}
            </p>
          </div>
          <div className="rounded-lg border border-zinc-800/90 bg-[#09090B] p-4 space-y-1.5">
            <p className="text-xs text-zinc-400">{d.donationsKpiPending}</p>
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {isLoadingDonations
                ? '—'
                : `฿${donationMetrics.pendingAmount.toLocaleString(numLocale, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </p>
            <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
              {donationMetrics.pendingCount.toLocaleString(numLocale)} {d.donationsKpiPendingSub}
            </p>
          </div>
        </div>

        {filteredDonations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-800 bg-[#09090B] py-8 text-center space-y-1.5">
            <p className="text-sm font-medium text-zinc-300">{d.donationsEmptyTitle}</p>
            <p className="text-xs text-zinc-500">{d.donationsEmptySubtitle}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400">
                  <th className="py-2.5 pr-4 font-medium">{d.colDate}</th>
                  <th className="py-2.5 pr-4 font-medium">{d.colDonor}</th>
                  <th className="py-2.5 pr-4 font-medium text-right">{d.colAmount}</th>
                  <th className="py-2.5 pr-4 font-medium">{d.colStatus}</th>
                  <th className="py-2.5 text-right font-medium">{d.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filteredDonations.map((item) => {
                  const isBusy = updatingDonationId === item.id;
                  const isConfirmingDelete = confirmDeleteId === item.id;
                  return (
                    <tr key={item.id} className="hover:bg-zinc-900/40">
                      <td className="py-3 pr-4 font-mono text-zinc-400 tabular-nums whitespace-nowrap">
                        {formatTime(item.createdAtMs, numLocale)}
                      </td>
                      <td className="py-3 pr-4 font-medium text-zinc-100">
                        {item.donorName}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold text-[#D4AF37] tabular-nums whitespace-nowrap">
                        ฿
                        {item.amount.toLocaleString(numLocale, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        {item.status === 'verified' ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{d.statusVerified}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-amber-300">
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{d.statusPending}</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedSlipDonation(item)}
                            className="studio-btn-secondary inline-flex items-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-[#D4AF37]/60 hover:text-white"
                          >
                            <Receipt className="h-3 w-3 text-[#D4AF37]" aria-hidden="true" />
                            <span>{d.viewSlipBtn}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleDonationStatus(item)}
                            className={`studio-btn-secondary inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-[11px] font-medium disabled:opacity-60 ${
                              item.status === 'verified'
                                ? 'border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white'
                                : 'border-emerald-500/50 bg-emerald-950/35 text-emerald-300 hover:border-emerald-400'
                            }`}
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>
                              {item.status === 'verified' ? d.markPendingBtn : d.markVerifiedBtn}
                            </span>
                          </button>

                          {isConfirmingDelete ? (
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleDeleteDonation(item.id)}
                                className="rounded border border-red-500/60 bg-red-950/60 px-2 py-1 text-[11px] font-medium text-red-200 hover:bg-red-900/70"
                              >
                                {d.confirmDeleteBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded border border-zinc-700 px-2 py-1 text-[11px] text-zinc-400 hover:text-white"
                              >
                                {d.cancelBtn}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={d.deleteAria}
                              className="inline-flex h-7 w-7 items-center justify-center rounded border border-zinc-800 text-zinc-500 hover:border-red-500/50 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Live Recent Activity Table + Session Cleanup Tools */}
      <div className="rounded-xl border border-zinc-800 bg-[#111114] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-white">
            {d.activityTitle}
          </h2>
          <span className="font-mono text-xs text-zinc-400 tabular-nums">
            {d.activityShowingPrefix}
            {Math.min(25, filteredEvents.length)}
            {d.activityShowingMid}
            {filteredEvents.length}
            {d.activityShowingSuffix}
          </span>
        </div>

        {/* Session Test Data Cleanup Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-zinc-800/80 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-zinc-400">
              {d.sessionToolsLabel}
            </span>

            <select
              aria-label={d.sessionToolsLabel}
              value={selectedSessionId}
              onChange={(e) => {
                setSelectedSessionId(e.target.value);
                setConfirmDeleteSessionMode(null);
              }}
              className="max-w-[260px] rounded-lg border border-zinc-800 bg-[#09090B] px-3 py-1.5 font-mono text-xs text-zinc-200 focus:border-[#D4AF37] focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
            >
              <option value="">{d.sessionSelectPlaceholder}</option>
              {sessionOptions.map((opt) => (
                <option key={opt.sessionId} value={opt.sessionId}>
                  {opt.sessionId.slice(0, 14)} ({opt.count})
                  {opt.isCurrent ? ` · ${d.thisBrowserTag}` : ''}
                </option>
              ))}
            </select>

            {selectedSessionId && (
              confirmDeleteSessionMode === 'selected' ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isDeletingSession}
                    onClick={() =>
                      void handleDeleteSessionLogs(selectedSessionId, 'selected')
                    }
                    className="rounded-lg border border-red-500/60 bg-red-950/60 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900/70 disabled:opacity-60 whitespace-nowrap"
                  >
                    {isDeletingSession
                      ? d.deletingSessionBtn
                      : `${d.confirmDeleteSessionPrefix}${selectedSessionCount}${d.confirmDeleteSessionSuffix}`}
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingSession}
                    onClick={() => setConfirmDeleteSessionMode(null)}
                    className="rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white whitespace-nowrap"
                  >
                    {d.cancelBtn}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isDeletingSession}
                  onClick={() => setConfirmDeleteSessionMode('selected')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-900/60 bg-[#18080A] px-3 py-1.5 text-xs font-medium text-red-300 hover:border-red-500/60 hover:text-red-200 whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{d.deleteSelectedSessionBtn}</span>
                </button>
              )
            )}
          </div>

          {currentSessionId && (
            <div className="flex flex-wrap items-center gap-2">
              {confirmDeleteSessionMode === 'current' ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isDeletingSession}
                    onClick={() =>
                      void handleDeleteSessionLogs(currentSessionId, 'current')
                    }
                    className="rounded-lg border border-red-500/60 bg-red-950/60 px-2.5 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-900/70 disabled:opacity-60 whitespace-nowrap"
                  >
                    {isDeletingSession
                      ? d.deletingSessionBtn
                      : `${d.confirmDeleteSessionPrefix}${currentSessionCount}${d.confirmDeleteSessionSuffix}`}
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingSession}
                    onClick={() => setConfirmDeleteSessionMode(null)}
                    className="rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-white whitespace-nowrap"
                  >
                    {d.cancelBtn}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isDeletingSession}
                  onClick={() => setConfirmDeleteSessionMode('current')}
                  className="studio-btn-secondary inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-[#D4AF37]/60 hover:text-white whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>
                    {d.clearCurrentSessionBtn}
                    {currentSessionCount > 0 ? ` (${currentSessionCount})` : ''}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {sessionFeedback && (
          <div
            role={sessionFeedback.type === 'error' ? 'alert' : 'status'}
            className={`flex items-center justify-between gap-2 rounded-lg border px-3.5 py-2 text-xs ${
              sessionFeedback.type === 'error'
                ? 'border-red-900/70 bg-[#18080A] text-red-200'
                : 'border-emerald-900/60 bg-[#0B1410] text-emerald-300'
            }`}
          >
            <span>{sessionFeedback.text}</span>
            <button
              type="button"
              onClick={() => setSessionFeedback(null)}
              className="text-zinc-400 hover:text-white"
              aria-label={d.slipCloseBtn}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {filteredEvents.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-800 bg-[#09090B] py-10 text-center space-y-1.5">
            <p className="text-sm font-medium text-zinc-300">{d.activityEmptyTitle}</p>
            <p className="text-xs text-zinc-500">{d.activityEmptySubtitle}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400">
                  <th className="py-2.5 pr-4 font-medium">{d.colActivityTime}</th>
                  <th className="py-2.5 pr-4 font-medium">{d.colActivityEvent}</th>
                  <th className="py-2.5 pr-4 font-medium">{d.colActivityPage}</th>
                  <th className="py-2.5 pr-4 font-medium">{d.colActivityDetail}</th>
                  <th className="py-2.5 pr-4 text-right font-medium">{d.colActivitySession}</th>
                  <th className="py-2.5 text-right font-medium">{d.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filteredEvents.slice(0, 25).map((ev) => {
                  const isSelectedSession = Boolean(
                    selectedSessionId && ev.sessionId === selectedSessionId
                  );
                  const isCurrentBrowser = Boolean(
                    currentSessionId && ev.sessionId === currentSessionId
                  );
                  return (
                    <tr
                      key={ev.id}
                      className={
                        isSelectedSession
                          ? 'bg-[#17140D]/70 hover:bg-[#1E1A10]'
                          : 'hover:bg-zinc-900/40'
                      }
                    >
                      <td className="py-2.5 pr-4 font-mono text-zinc-400 tabular-nums whitespace-nowrap">
                        {formatTime(ev.createdAtMs, numLocale)}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-zinc-100 whitespace-nowrap">
                        {d.eventLabels[ev.eventType] || ev.eventType}
                      </td>
                      <td className="py-2.5 pr-4 text-zinc-300 whitespace-nowrap">
                        {d.pageLabels[ev.page] || ev.page}
                      </td>
                      <td className="py-2.5 pr-4 text-zinc-400 truncate max-w-[240px]">
                        {ev.detail || '—'}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedSessionId(ev.sessionId);
                            setConfirmDeleteSessionMode(null);
                          }}
                          title={ev.sessionId}
                          className={`rounded px-1.5 py-0.5 transition-colors hover:text-[#D4AF37] ${
                            isSelectedSession
                              ? 'text-[#D4AF37] font-semibold underline underline-offset-4'
                              : isCurrentBrowser
                              ? 'text-zinc-300'
                              : 'text-zinc-500'
                          }`}
                        >
                          {ev.sessionId.slice(0, 14)}
                          {isCurrentBrowser ? ` (${d.thisBrowserTag})` : ''}
                        </button>
                      </td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={deletingEventId === ev.id || isDeletingSession}
                          onClick={() => void handleDeleteSingleEvent(ev.id)}
                          aria-label={d.deleteRowAria}
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-zinc-800 text-zinc-500 hover:border-red-500/50 hover:text-red-300 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Transaction Slip Preview Modal (Admin Only) */}
      {selectedSlipDonation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="slip-preview-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedSlipDonation(null);
          }}
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-800 bg-[#111114] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800 bg-[#0E0E11] px-5 py-4">
              <div className="space-y-1">
                <h3 id="slip-preview-title" className="font-display text-base font-bold text-white">
                  {d.slipModalTitlePrefix}
                  {selectedSlipDonation.donorName}
                </h3>
                <p className="font-mono text-xs text-[#D4AF37] tabular-nums">
                  ฿
                  {selectedSlipDonation.amount.toLocaleString(numLocale, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  <span className="text-zinc-400">
                    · {formatTime(selectedSlipDonation.createdAtMs, numLocale)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlipDonation(null)}
                aria-label={d.closeSlipAria}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 text-zinc-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {isSafeSlipDataUrl(selectedSlipDonation.slipDataUrl) ? (
                <div className="flex max-h-[60vh] items-center justify-center overflow-auto rounded-lg border border-zinc-800 bg-[#09090B] p-2">
                  <img
                    src={selectedSlipDonation.slipDataUrl}
                    alt={`${d.slipAltPrefix}${selectedSlipDonation.donorName}`}
                    className="max-h-[56vh] w-auto rounded object-contain"
                  />
                </div>
              ) : (
                <div className="rounded-lg border border-zinc-800 bg-[#09090B] py-10 text-center text-xs text-zinc-400">
                  {d.slipNotFound}
                </div>
              )}

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={updatingDonationId === selectedSlipDonation.id}
                  onClick={() => void handleToggleDonationStatus(selectedSlipDonation)}
                  className={`studio-cta flex-1 rounded-lg px-4 py-2.5 text-xs font-bold ${
                    selectedSlipDonation.status === 'verified'
                      ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
                      : 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                  }`}
                >
                  {selectedSlipDonation.status === 'verified'
                    ? d.slipMarkPending
                    : d.slipMarkVerified}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSlipDonation(null)}
                  className="studio-btn-secondary rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:text-white"
                >
                  {d.slipCloseBtn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
