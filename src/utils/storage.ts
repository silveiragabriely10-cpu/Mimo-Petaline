import { ShortcutMap, StickerSheet, UploadedAsset } from '../types/sticker';
import { createStarterSheet } from '../data/presets';
import { DEFAULT_SHORTCUTS, mergeWithDefaultShortcuts } from './shortcuts';

const DB_NAME = 'MimoStickersLocalDB';
const DB_VERSION = 1;
const STORE_NAME = 'studioState';
const STATE_KEY = 'main';
const LS_FALLBACK_KEY = 'mimostickers_studio_v1';

export interface PersistedStudioState {
  sheets: StickerSheet[];
  activeSheetId: string;
  uploadedAssets: UploadedAsset[];
  shortcuts: ShortcutMap;
  lastSavedAt: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function createInitialStudioState(): PersistedStudioState {
  const starter = createStarterSheet();
  return {
    sheets: [starter],
    activeSheetId: starter.id,
    uploadedAssets: [],
    shortcuts: { ...DEFAULT_SHORTCUTS },
    lastSavedAt: Date.now(),
  };
}

export async function loadStudioState(): Promise<PersistedStudioState> {
  try {
    const db = await openDB();
    const result = await new Promise<PersistedStudioState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result as PersistedStudioState | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result && Array.isArray(result.sheets) && result.sheets.length > 0) {
      return {
        sheets: result.sheets,
        activeSheetId:
          result.sheets.some((s) => s.id === result.activeSheetId)
            ? result.activeSheetId
            : result.sheets[0].id,
        uploadedAssets: Array.isArray(result.uploadedAssets) ? result.uploadedAssets : [],
        shortcuts: mergeWithDefaultShortcuts(result.shortcuts),
        lastSavedAt: result.lastSavedAt || Date.now(),
      };
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedStudioState;
      if (parsed && Array.isArray(parsed.sheets) && parsed.sheets.length > 0) {
        return {
          sheets: parsed.sheets,
          activeSheetId: parsed.activeSheetId || parsed.sheets[0].id,
          uploadedAssets: Array.isArray(parsed.uploadedAssets) ? parsed.uploadedAssets : [],
          shortcuts: mergeWithDefaultShortcuts(parsed.shortcuts),
          lastSavedAt: parsed.lastSavedAt || Date.now(),
        };
      }
    }
  } catch {
    // ignore corrupted localStorage
  }

  return createInitialStudioState();
}

export async function saveStudioState(state: PersistedStudioState): Promise<void> {
  const payload: PersistedStudioState = {
    ...state,
    lastSavedAt: Date.now(),
  };

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(payload, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Fall back to localStorage for smaller states
    try {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(payload));
    } catch {
      // Storage quota reached
    }
  }
}

export function exportSheetBackupJson(sheet: StickerSheet): void {
  const blob = new Blob([JSON.stringify(sheet, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = sheet.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-|-$/g, '');
  a.href = url;
  a.download = `${safeName || 'cartela-adesivos'}.mimosheet.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseSheetBackupJson(text: string): StickerSheet | null {
  try {
    const parsed = JSON.parse(text) as StickerSheet;
    if (
      parsed &&
      typeof parsed.title === 'string' &&
      parsed.presetId &&
      parsed.background &&
      Array.isArray(parsed.items)
    ) {
      return {
        ...parsed,
        id: `sheet-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        updatedAt: Date.now(),
      };
    }
  } catch {
    return null;
  }
  return null;
}
