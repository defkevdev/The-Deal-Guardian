import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { db, handleFirestoreError, OperationType } from '../firebase';

export type AnalyticsEventType =
  | 'page_view'
  | 'contract_scan'
  | 'split_sheet_copy'
  | 'split_sheet_print'
  | 'email_copy';

export type TrackedPage = 'home' | 'scanner' | 'split-sheet' | 'dashboard';

export interface StoredAnalyticsEvent {
  id: string;
  eventType: AnalyticsEventType;
  page: TrackedPage;
  sessionId: string;
  dateKey: string;
  detail?: string;
  createdAtMs: number;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __dgGaLoadedId?: string;
  }
}

const SESSION_STORAGE_KEY = 'dg_analytics_session_id';
const GA_ID_REGEX = /^G-[A-Z0-9]{6,20}$/;

function getOrCreateSessionId(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const randomPart = Math.random().toString(36).slice(2, 12);
    const created = `dg_${Date.now().toString(36)}_${randomPart}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return `dg_${Date.now().toString(36)}_anon`;
  }
}

function getCalendarDateKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidGaMeasurementId(id: string): boolean {
  return GA_ID_REGEX.test(id.trim());
}

export function initGoogleAnalytics(rawId: string): boolean {
  const measurementId = rawId.trim().toUpperCase();
  if (!isValidGaMeasurementId(measurementId)) return false;

  if (window.__dgGaLoadedId === measurementId) return true;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
  }

  const existingScript = document.querySelector(
    `script[data-dg-ga-id="${measurementId}"]`
  );
  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    script.setAttribute('data-dg-ga-id', measurementId);
    document.head.appendChild(script);
  }

  window.gtag('js', new Date());
  window.gtag('config', measurementId, {
    send_page_view: false,
  });
  window.__dgGaLoadedId = measurementId;
  return true;
}

export async function bootstrapGoogleAnalytics(): Promise<string> {
  const envId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim().toUpperCase();
  if (isValidGaMeasurementId(envId)) {
    initGoogleAnalytics(envId);
    return envId;
  }

  const configId = (firebaseConfig.measurementId || '').trim().toUpperCase();
  if (isValidGaMeasurementId(configId)) {
    initGoogleAnalytics(configId);
    return configId;
  }

  try {
    const snap = await getDoc(doc(db, 'settings', 'analytics'));
    if (snap.exists()) {
      const savedId = String(snap.data()?.gaMeasurementId || '')
        .trim()
        .toUpperCase();
      if (isValidGaMeasurementId(savedId)) {
        initGoogleAnalytics(savedId);
        return savedId;
      }
    }
  } catch {
    // Non-blocking if settings document does not exist yet
  }

  return '';
}

function dispatchGtagEvent(
  eventType: AnalyticsEventType,
  page: TrackedPage,
  detail?: string
) {
  if (typeof window.gtag !== 'function' || !window.__dgGaLoadedId) return;

  if (eventType === 'page_view') {
    window.gtag('event', 'page_view', {
      page_title: `The Deal Guardian - ${page}`,
      page_location: window.location.href,
      page_path: `/${page === 'home' ? '' : page}`,
    });
    return;
  }

  window.gtag('event', eventType, {
    page,
    ...(detail ? { detail } : {}),
  });
}

export async function trackUsageEvent(
  eventType: AnalyticsEventType,
  page: TrackedPage,
  detail?: string
): Promise<void> {
  dispatchGtagEvent(eventType, page, detail);

  const eventId = `evt_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 9)}`;
  const sessionId = getOrCreateSessionId();
  const dateKey = getCalendarDateKey();
  const cleanDetail = detail ? detail.trim().slice(0, 120) : '';

  const payload: Record<string, unknown> = {
    eventType,
    page,
    sessionId,
    dateKey,
    createdAt: serverTimestamp(),
  };

  if (cleanDetail) {
    payload.detail = cleanDetail;
  }

  try {
    await setDoc(doc(db, 'analytics_events', eventId), payload);
  } catch (err) {
    // Log silently so public UX is never blocked by telemetry errors
    console.warn('Analytics write skipped:', err);
  }
}

export function subscribeToAnalyticsEvents(
  onUpdate: (events: StoredAnalyticsEvent[]) => void,
  onError: (error: Error) => void
): () => void {
  const path = 'analytics_events';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(2000)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoredAnalyticsEvent[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        const ts = d.createdAt;
        const createdAtMs =
          ts instanceof Timestamp
            ? ts.toMillis()
            : typeof ts?.toMillis === 'function'
            ? ts.toMillis()
            : Date.now();

        return {
          id: docSnap.id,
          eventType: d.eventType as AnalyticsEventType,
          page: d.page as TrackedPage,
          sessionId: String(d.sessionId || ''),
          dateKey: String(d.dateKey || ''),
          detail: typeof d.detail === 'string' ? d.detail : undefined,
          createdAtMs,
        };
      });
      onUpdate(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function fetchAnalyticsSettings(): Promise<string> {
  const path = 'settings/analytics';
  try {
    const snap = await getDoc(doc(db, 'settings', 'analytics'));
    if (!snap.exists()) return '';
    return String(snap.data()?.gaMeasurementId || '').trim();
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveGaMeasurementId(rawId: string): Promise<string> {
  const cleanId = rawId.trim().toUpperCase();
  if (cleanId !== '' && !isValidGaMeasurementId(cleanId)) {
    throw new Error(
      'รูปแบบ Measurement ID ไม่ถูกต้อง ต้องขึ้นต้นด้วย G- ตามด้วยตัวอักษร/ตัวเลข เช่น G-ABC123XYZ0'
    );
  }

  const path = 'settings/analytics';
  try {
    await setDoc(doc(db, 'settings', 'analytics'), {
      gaMeasurementId: cleanId,
      updatedAt: serverTimestamp(),
    });
    if (cleanId) {
      initGoogleAnalytics(cleanId);
    }
    return cleanId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
