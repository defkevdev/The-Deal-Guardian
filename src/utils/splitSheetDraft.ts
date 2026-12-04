import { TRANSLATIONS, type Locale } from '../i18n/translations';
import type { Collaborator, SplitSheetData } from '../types';

export type SmartSplitPresetId =
  | 'producer5050'
  | 'beatLease'
  | 'producerPoints'
  | 'threeWayCollab';

const STORAGE_KEY = 'tdg_split_sheet_draft_v1';

const VALID_PRESET_IDS = new Set<SmartSplitPresetId>([
  'producer5050',
  'beatLease',
  'producerPoints',
  'threeWayCollab',
]);

export const DEFAULT_NOTES_SET = new Set([
  TRANSLATIONS.th.splitSheet.defaultNotes,
  TRANSLATIONS.en.splitSheet.defaultNotes,
  TRANSLATIONS.zh.splitSheet.defaultNotes,
]);

export function mapRoleAcrossLocales(currentRole: string, targetPresets: string[]): string {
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

export function createInitialSplitSheet(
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

export function syncSplitSheetToLocale(
  prev: SplitSheetData,
  locale: Locale
): SplitSheetData {
  const target = TRANSLATIONS[locale].splitSheet;
  const nextNotes = DEFAULT_NOTES_SET.has(prev.notes) ? target.defaultNotes : prev.notes;
  const nextCollaborators = prev.collaborators.map((c) => ({
    ...c,
    role: mapRoleAcrossLocales(c.role, target.rolePresets),
  }));

  const notesChanged = nextNotes !== prev.notes;
  const rolesChanged = nextCollaborators.some(
    (c, idx) => c.role !== prev.collaborators[idx]?.role
  );

  if (!notesChanged && !rolesChanged) {
    return prev;
  }

  return {
    ...prev,
    notes: nextNotes,
    collaborators: nextCollaborators,
  };
}

function sanitizeCollaborator(raw: unknown, idx: number, rolePresets: string[]): Collaborator | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const id =
    typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `collab-${idx + 1}`;
  const name = typeof obj.name === 'string' ? obj.name : '';
  const rawRole = typeof obj.role === 'string' ? obj.role : '';
  const role = mapRoleAcrossLocales(rawRole, rolePresets);
  const contact = typeof obj.contact === 'string' ? obj.contact : '';
  const pub = Number(obj.publishingShare);
  const master = Number(obj.masterShare);

  return {
    id,
    name,
    role,
    contact,
    publishingShare: Number.isFinite(pub) ? Math.max(0, Math.min(100, pub)) : 0,
    masterShare: Number.isFinite(master) ? Math.max(0, Math.min(100, master)) : 0,
  };
}

export function loadSplitSheetDraft(locale: Locale): {
  data: SplitSheetData;
  activeSmartPreset: SmartSplitPresetId | null;
} {
  const target = TRANSLATIONS[locale].splitSheet;
  const fallbackData = createInitialSplitSheet(target.rolePresets, target.defaultNotes);

  if (typeof window === 'undefined') {
    return { data: fallbackData, activeSmartPreset: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { data: fallbackData, activeSmartPreset: null };
    }
    const parsed = JSON.parse(raw) as {
      data?: Record<string, unknown>;
      activeSmartPreset?: unknown;
    } | null;

    if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
      return { data: fallbackData, activeSmartPreset: null };
    }

    const d = parsed.data;
    const rawCollabs = Array.isArray(d.collaborators) ? d.collaborators : [];
    const collaborators = rawCollabs
      .map((item, idx) => sanitizeCollaborator(item, idx, target.rolePresets))
      .filter((item): item is Collaborator => item !== null);

    if (collaborators.length === 0) {
      return { data: fallbackData, activeSmartPreset: null };
    }

    const rawNotes = typeof d.notes === 'string' ? d.notes : target.defaultNotes;
    const notes = DEFAULT_NOTES_SET.has(rawNotes) ? target.defaultNotes : rawNotes;

    const activeSmartPreset =
      typeof parsed.activeSmartPreset === 'string' &&
      VALID_PRESET_IDS.has(parsed.activeSmartPreset as SmartSplitPresetId)
        ? (parsed.activeSmartPreset as SmartSplitPresetId)
        : null;

    return {
      data: {
        songTitle: typeof d.songTitle === 'string' ? d.songTitle : '',
        artistProject: typeof d.artistProject === 'string' ? d.artistProject : '',
        agreementDate:
          typeof d.agreementDate === 'string' && d.agreementDate.trim()
            ? d.agreementDate
            : fallbackData.agreementDate,
        isrc: typeof d.isrc === 'string' ? d.isrc : '',
        notes,
        collaborators,
      },
      activeSmartPreset,
    };
  } catch {
    return { data: fallbackData, activeSmartPreset: null };
  }
}

export function saveSplitSheetDraft(
  data: SplitSheetData,
  activeSmartPreset: SmartSplitPresetId | null
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ data, activeSmartPreset })
    );
  } catch {
    // Ignore storage quota / private-browsing failures
  }
}

export function clearSplitSheetDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures
  }
}
