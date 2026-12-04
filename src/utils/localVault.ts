import type { ContractAnalysis } from '../types';
import type { Locale } from '../i18n/translations';

export const LOCAL_VAULT_STORAGE_KEY = 'tdg_local_vault_v1';
export const MAX_VAULT_ENTRIES = 5;
const MAX_STORED_EXCERPT_CHARS = 18_000;

export interface VaultScanEntry {
  id: string;
  fingerprint: string;
  savedAt: number;
  label: string;
  locale: Locale;
  sourceType: 'pdf' | 'text';
  fileName?: string;
  contractExcerpt?: string;
  analysis: ContractAnalysis;
}

export interface VaultComparisonSummary {
  older: VaultScanEntry;
  newer: VaultScanEntry;
  scoreDelta: number;
  redFlagsDelta: number;
  yellowFlagsDelta: number;
  resolvedRedTitles: string[];
  persistingRedTitles: string[];
  newRedTitles: string[];
}

function isValidContractAnalysis(value: unknown): value is ContractAnalysis {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.fairnessScore === 'number' &&
    typeof v.verdictLabel === 'string' &&
    typeof v.verdictSummary === 'string' &&
    Boolean(v.pillars && typeof v.pillars === 'object') &&
    Array.isArray(v.redFlags) &&
    Array.isArray(v.yellowFlags) &&
    Array.isArray(v.counterOfferStrategy) &&
    Boolean(v.negotiationDraft && typeof v.negotiationDraft === 'object')
  );
}

export function buildVaultEntryLabel(params: {
  fileName?: string;
  contractText?: string;
  verdictLabel: string;
}): string {
  if (params.fileName && params.fileName.trim()) {
    return params.fileName.trim().slice(0, 72);
  }
  const lines = (params.contractText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length >= 4);
  if (lines.length > 0) {
    const first = lines[0].replace(/\s+/g, ' ');
    return first.length > 64 ? `${first.slice(0, 61)}...` : first;
  }
  return params.verdictLabel.trim().slice(0, 64) || 'Contract Scan';
}

export function loadVaultEntries(): VaultScanEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_VAULT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is VaultScanEntry => {
        if (!item || typeof item !== 'object') return false;
        const entry = item as Record<string, unknown>;
        return (
          typeof entry.id === 'string' &&
          typeof entry.fingerprint === 'string' &&
          typeof entry.savedAt === 'number' &&
          typeof entry.label === 'string' &&
          (entry.locale === 'th' || entry.locale === 'en' || entry.locale === 'zh') &&
          (entry.sourceType === 'pdf' || entry.sourceType === 'text') &&
          isValidContractAnalysis(entry.analysis)
        );
      })
      .slice(0, MAX_VAULT_ENTRIES);
  } catch {
    return [];
  }
}

function persistVaultEntries(entries: VaultScanEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LOCAL_VAULT_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_VAULT_ENTRIES))
    );
  } catch {
    // Gracefully handle quota exceeded by trimming stored excerpts
    try {
      const compact = entries.slice(0, MAX_VAULT_ENTRIES).map((entry) => ({
        ...entry,
        contractExcerpt: entry.contractExcerpt?.slice(0, 4_000),
      }));
      window.localStorage.setItem(LOCAL_VAULT_STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Ignore unrecoverable storage restrictions (e.g. disabled storage)
    }
  }
}

export function saveScanToVault(params: {
  fingerprint: string;
  locale: Locale;
  sourceType: 'pdf' | 'text';
  fileName?: string;
  contractText?: string;
  analysis: ContractAnalysis;
}): { entries: VaultScanEntry[]; savedEntry: VaultScanEntry } {
  const existing = loadVaultEntries();
  const matched = existing.find((item) => item.fingerprint === params.fingerprint);
  const now = Date.now();
  const excerpt =
    params.contractText && params.contractText.trim().length > 0
      ? params.contractText.trim().slice(0, MAX_STORED_EXCERPT_CHARS)
      : undefined;

  const entry: VaultScanEntry = {
    id: matched?.id || `vault-${now}-${Math.random().toString(36).slice(2, 7)}`,
    fingerprint: params.fingerprint,
    savedAt: now,
    label: buildVaultEntryLabel({
      fileName: params.fileName,
      contractText: params.contractText,
      verdictLabel: params.analysis.verdictLabel,
    }),
    locale: params.locale,
    sourceType: params.sourceType,
    fileName: params.fileName,
    contractExcerpt: excerpt,
    analysis: params.analysis,
  };

  const next = [entry, ...existing.filter((item) => item.id !== entry.id)].slice(
    0,
    MAX_VAULT_ENTRIES
  );
  persistVaultEntries(next);
  return { entries: next, savedEntry: entry };
}

export function removeVaultEntryById(id: string): VaultScanEntry[] {
  const next = loadVaultEntries().filter((item) => item.id !== id);
  persistVaultEntries(next);
  return next;
}

export function clearAllVaultEntries(): VaultScanEntry[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LOCAL_VAULT_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
  }
  return [];
}

function normalizeTitle(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function compareVaultEntries(
  first: VaultScanEntry,
  second: VaultScanEntry
): VaultComparisonSummary {
  const [older, newer] = first.savedAt <= second.savedAt ? [first, second] : [second, first];

  const olderScore = Number(older.analysis.fairnessScore) || 0;
  const newerScore = Number(newer.analysis.fairnessScore) || 0;
  const scoreDelta = Number((newerScore - olderScore).toFixed(1));

  const olderRedCount = older.analysis.redFlags.length;
  const newerRedCount = newer.analysis.redFlags.length;
  const redFlagsDelta = newerRedCount - olderRedCount;

  const yellowFlagsDelta =
    newer.analysis.yellowFlags.length - older.analysis.yellowFlags.length;

  const newerNormalizedSet = new Set(
    newer.analysis.redFlags.map((f) => normalizeTitle(f.title))
  );
  const olderNormalizedSet = new Set(
    older.analysis.redFlags.map((f) => normalizeTitle(f.title))
  );

  const resolvedRedTitles = older.analysis.redFlags
    .filter((f) => !newerNormalizedSet.has(normalizeTitle(f.title)))
    .map((f) => f.title);

  const persistingRedTitles = newer.analysis.redFlags
    .filter((f) => olderNormalizedSet.has(normalizeTitle(f.title)))
    .map((f) => f.title);

  const newRedTitles = newer.analysis.redFlags
    .filter((f) => !olderNormalizedSet.has(normalizeTitle(f.title)))
    .map((f) => f.title);

  return {
    older,
    newer,
    scoreDelta,
    redFlagsDelta,
    yellowFlagsDelta,
    resolvedRedTitles,
    persistingRedTitles,
    newRedTitles,
  };
}
