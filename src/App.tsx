import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyRound, Sparkles } from 'lucide-react';
import { AccessGate } from './components/AccessGate';
import { ExportModal } from './components/ExportModal';
import { LeftSidebar, LeftTab } from './components/LeftSidebar';
import { RightSidebar, RightTab } from './components/RightSidebar';
import { SheetsDrawer } from './components/SheetsDrawer';
import { ShortcutsModal } from './components/ShortcutsModal';
import { StickerCanvas } from './components/StickerCanvas';
import { TopBar } from './components/TopBar';
import { UnlockPasswordModal } from './components/UnlockPasswordModal';
import { getEditableIconById } from './data/editableIcons';
import { SHEET_PRESETS, SheetTemplate } from './data/presets';
import { Language, TRANSLATIONS } from './i18n/translations';
import {
  AccessRole,
  fetchAccessStatus,
  setAccessToken,
} from './utils/accessApi';
import {
  ArrangePresetId,
  IconStickerItem,
  ImageStickerItem,
  SheetBackground,
  SheetPresetId,
  ShortcutActionId,
  ShortcutBinding,
  ShortcutMap,
  StickerItem,
  StickerSheet,
  TextStickerItem,
  UploadedAsset,
} from './types/sticker';
import { DEFAULT_SHORTCUTS, matchesShortcut } from './utils/shortcuts';
import {
  arrangeSheetItems,
  scaleAllStickersByFactor,
  standardizeAllStickersSize,
} from './utils/stickerEngine';
import {
  createInitialStudioState,
  loadStudioState,
  saveStudioState,
} from './utils/storage';

const MAX_HISTORY = 40;
const LANG_STORAGE_KEY = 'mimostickers_lang_v1';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  return 'pt';
}

export default function App() {
  const initial = createInitialStudioState();
  const [hydrated, setHydrated] = useState(false);
  const [language, setLanguage] = useState<Language>(getInitialLanguage);
  const [sheets, setSheets] = useState<StickerSheet[]>(initial.sheets);
  const [activeSheetId, setActiveSheetId] = useState<string>(initial.activeSheetId);
  const [uploadedAssets, setUploadedAssets] = useState<UploadedAsset[]>([]);
  const [shortcuts, setShortcuts] = useState<ShortcutMap>(initial.shortcuts);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [leftTab, setLeftTab] = useState<LeftTab>('illustrations');
  const [rightTab, setRightTab] = useState<RightTab>('inspector');
  const [leftCollapsed, setLeftCollapsed] = useState<boolean>(false);
  const [rightCollapsed, setRightCollapsed] = useState<boolean>(false);
  const [lastArrangePreset, setLastArrangePreset] = useState<ArrangePresetId | null>(null);
  const [batchIncludeText, setBatchIncludeText] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(0.78);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');

  // Single-Password Access Gate & Free Demo State
  const [accessRole, setAccessRole] = useState<AccessRole | null>(null);
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState(false);
  const [etsyShopUrl, setEtsyShopUrl] = useState<string | null>(null);
  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // Modals & Drawers
  const [showExportModal, setShowExportModal] = useState(false);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const [showSheetsDrawer, setShowSheetsDrawer] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Undo / Redo stacks for active sheet
  const [historyPast, setHistoryPast] = useState<StickerSheet[]>([]);
  const [historyFuture, setHistoryFuture] = useState<StickerSheet[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[language];
  const activeSheet =
    sheets.find((s) => s.id === activeSheetId) || sheets[0];

  const handleLanguageChange = useCallback((lang: Language) => {
    setLanguage(lang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
    const nextBannerText = TRANSLATIONS[lang].starterBannerText;
    const ptBannerText = TRANSLATIONS.pt.starterBannerText;
    const enBannerText = TRANSLATIONS.en.starterBannerText;
    setSheets((prev) =>
      prev.map((sheet) => ({
        ...sheet,
        items: sheet.items.map((item) => {
          if (
            item.type === 'text' &&
            item.id === 'item-title-banner' &&
            (item.text === ptBannerText || item.text === enBannerText)
          ) {
            return { ...item, text: nextBannerText };
          }
          return item;
        }),
      }))
    );
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Fetch server access configuration (never exposes secrets)
  useEffect(() => {
    let alive = true;
    fetchAccessStatus()
      .then((status) => {
        if (!alive) return;
        setNeedsPasswordSetup(status.needsPasswordSetup);
        setEtsyShopUrl(status.etsyShopUrl);
      })
      .catch(() => {
        // Ignore transient startup errors
      });
    return () => {
      alive = false;
    };
  }, []);

  const handleExitToGate = useCallback(() => {
    setAccessToken(null);
    setAccessRole(null);
    setShowExportModal(false);
    setShowSheetsDrawer(false);
    setShowShortcutsModal(false);
    setShowUnlockModal(false);
  }, []);

  // Load saved local workspace on mount
  useEffect(() => {
    let alive = true;
    const initLang = getInitialLanguage();
    const nextBannerText = TRANSLATIONS[initLang].starterBannerText;
    const ptBannerText = TRANSLATIONS.pt.starterBannerText;
    const enBannerText = TRANSLATIONS.en.starterBannerText;

    loadStudioState().then((loaded) => {
      if (!alive) return;
      const syncedSheets = loaded.sheets.map((sheet) => ({
        ...sheet,
        items: sheet.items.map((item) => {
          if (
            item.type === 'text' &&
            item.id === 'item-title-banner' &&
            (item.text === ptBannerText || item.text === enBannerText)
          ) {
            return { ...item, text: nextBannerText };
          }
          return item;
        }),
      }));
      setSheets(syncedSheets);
      setActiveSheetId(loaded.activeSheetId);
      setUploadedAssets(loaded.uploadedAssets);
      setShortcuts(loaded.shortcuts);
      setHydrated(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const fitSheetToScreen = useCallback(() => {
    const preset = SHEET_PRESETS[activeSheet.presetId];
    const availableH = Math.max(460, window.innerHeight - 155);
    const ideal = Math.min(0.95, Math.max(0.45, +(availableH / preset.heightPx).toFixed(2)));
    setZoom(ideal);
  }, [activeSheet.presetId]);

  useEffect(() => {
    fitSheetToScreen();
  }, [fitSheetToScreen]);

  // Automatic debounced local persistence
  useEffect(() => {
    if (!hydrated) return;
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveStudioState({
        sheets,
        activeSheetId,
        uploadedAssets,
        shortcuts,
        lastSavedAt: Date.now(),
      }).then(() => setSaveStatus('saved'));
    }, 550);
    return () => window.clearTimeout(timer);
  }, [hydrated, sheets, activeSheetId, uploadedAssets, shortcuts]);

  const updateActiveSheet = useCallback(
    (updater: (prev: StickerSheet) => StickerSheet, pushHistory = true) => {
      setSheets((prevSheets) => {
        const current = prevSheets.find((s) => s.id === activeSheetId) || prevSheets[0];
        if (!current) return prevSheets;
        const nextSheet = { ...updater(current), updatedAt: Date.now() };
        if (pushHistory) {
          setHistoryPast((past) => [...past.slice(-(MAX_HISTORY - 1)), current]);
          setHistoryFuture([]);
        }
        return prevSheets.map((s) => (s.id === current.id ? nextSheet : s));
      });
    },
    [activeSheetId]
  );

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((future) => [activeSheet, ...future.slice(0, MAX_HISTORY - 1)]);
      setSheets((prev) => prev.map((s) => (s.id === activeSheet.id ? previous : s)));
      return past.slice(0, -1);
    });
  }, [activeSheet]);

  const handleRedo = useCallback(() => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setHistoryPast((past) => [...past.slice(-(MAX_HISTORY - 1)), activeSheet]);
      setSheets((prev) => prev.map((s) => (s.id === activeSheet.id ? next : s)));
      return future.slice(1);
    });
  }, [activeSheet]);

  const handleUpdateItem = useCallback(
    (id: string, patch: Partial<StickerItem>, commitHistory = true) => {
      updateActiveSheet(
        (sheet) => ({
          ...sheet,
          items: sheet.items.map((item) =>
            item.id === id ? ({ ...item, ...patch } as StickerItem) : item
          ),
        }),
        commitHistory
      );
    },
    [updateActiveSheet]
  );

  const getNewItemCenter = useCallback((sheet: StickerSheet) => {
    const preset = SHEET_PRESETS[sheet.presetId];
    const jitter = ((sheet.items.length % 5) - 2) * 18;
    return {
      x: Math.round(preset.widthPx / 2 + jitter),
      y: Math.round(preset.heightPx / 2 + jitter),
    };
  }, []);

  const handleAddImageSticker = useCallback(
    (asset: {
      name: string;
      src: string;
      naturalWidth: number;
      naturalHeight: number;
      removeBgEnabled: boolean;
    }) => {
      const id = makeId('img');
      updateActiveSheet((sheet) => {
        const center = getNewItemCenter(sheet);
        const ratio = (asset.naturalWidth || 1) / Math.max(1, asset.naturalHeight || 1);
        const baseSize = 170;
        const width = ratio >= 1 ? baseSize : Math.round(baseSize * ratio);
        const height = ratio >= 1 ? Math.round(baseSize / ratio) : baseSize;

        const newItem: ImageStickerItem = {
          id,
          name: asset.name,
          type: 'image',
          src: asset.src,
          naturalWidth: asset.naturalWidth,
          naturalHeight: asset.naturalHeight,
          removeBgEnabled: asset.removeBgEnabled,
          removeBgTolerance: 24,
          x: center.x,
          y: center.y,
          width: Math.max(60, width),
          height: Math.max(60, height),
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flipX: false,
          flipY: false,
          borderEnabled: true,
          borderWidth: 12,
          borderColor: '#FFFFFF',
          borderStyle: 'solid',
          shadowEnabled: true,
          cutEnabled: true,
          cutShape: 'auto-contour',
          cutOffset: 5,
          cutLineColor: '#6D4C96',
        };
        return { ...sheet, items: [...sheet.items, newItem] };
      }, true);
      setSelectedIds([id]);
      setRightTab('inspector');
    },
    [getNewItemCenter, updateActiveSheet]
  );

  const handleAddIconSticker = useCallback(
    (iconId: string) => {
      const def = getEditableIconById(iconId);
      const id = makeId('icon');
      const localizedIconName = t.iconNames[def.id] || def.name;
      updateActiveSheet((sheet) => {
        const center = getNewItemCenter(sheet);
        const newItem: IconStickerItem = {
          id,
          name: localizedIconName,
          type: 'icon',
          iconId: def.id,
          primaryColor: def.defaultPrimary,
          secondaryColor: def.defaultSecondary,
          strokeColor: def.defaultStroke,
          strokeWidth: def.defaultStrokeWidth,
          x: center.x,
          y: center.y,
          width: 112,
          height: 112,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flipX: false,
          flipY: false,
          borderEnabled: true,
          borderWidth: 10,
          borderColor: '#FFFFFF',
          borderStyle: 'solid',
          shadowEnabled: true,
          cutEnabled: true,
          cutShape: 'auto-contour',
          cutOffset: 4,
          cutLineColor: '#6D4C96',
        };
        return { ...sheet, items: [...sheet.items, newItem] };
      }, true);
      setSelectedIds([id]);
      setRightTab('inspector');
    },
    [getNewItemCenter, t.iconNames, updateActiveSheet]
  );

  const handleAddTextSticker = useCallback(
    (preset?: { text: string; fontFamily: string; color: string; size: number }) => {
      const id = makeId('txt');
      const textValue = preset?.text || t.defaultNewText;
      updateActiveSheet((sheet) => {
        const center = getNewItemCenter(sheet);
        const newItem: TextStickerItem = {
          id,
          name: textValue.slice(0, 24),
          type: 'text',
          text: textValue,
          fontFamily: preset?.fontFamily || 'Fredoka',
          fontSize: preset?.size || 32,
          fontWeight: 600,
          textColor: preset?.color || '#6D4C96',
          letterSpacing: 0.5,
          textAlign: 'center',
          x: center.x,
          y: center.y,
          width: Math.max(180, Math.min(360, textValue.length * 20)),
          height: 68,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          flipX: false,
          flipY: false,
          borderEnabled: true,
          borderWidth: 10,
          borderColor: '#FFFFFF',
          borderStyle: 'solid',
          shadowEnabled: true,
          cutEnabled: true,
          cutShape: 'auto-contour',
          cutOffset: 4,
          cutLineColor: '#6D4C96',
        };
        return { ...sheet, items: [...sheet.items, newItem] };
      }, true);
      setSelectedIds([id]);
      setRightTab('inspector');
    },
    [getNewItemCenter, t.defaultNewText, updateActiveSheet]
  );

  const handleUploadFiles = useCallback(
    (files: FileList, autoRemoveBg: boolean) => {
      Array.from(files).forEach((file) => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result || '');
          const img = new Image();
          img.onload = () => {
            const cleanName = file.name.replace(/\.[^.]+$/, '') || 'Artwork';
            const newAsset: UploadedAsset = {
              id: makeId('asset'),
              name: cleanName,
              src: dataUrl,
              naturalWidth: img.naturalWidth || 512,
              naturalHeight: img.naturalHeight || 512,
              createdAt: Date.now(),
            };
            setUploadedAssets((prev) => [newAsset, ...prev]);
            handleAddImageSticker({
              name: cleanName,
              src: dataUrl,
              naturalWidth: newAsset.naturalWidth,
              naturalHeight: newAsset.naturalHeight,
              removeBgEnabled: autoRemoveBg && file.type !== 'image/png',
            });
            showToast(t.toastAdded(cleanName));
          };
          img.src = dataUrl;
        };
        reader.readAsDataURL(file);
      });
    },
    [handleAddImageSticker, showToast, t]
  );

  const handleDuplicateIds = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      const newIds: string[] = [];
      updateActiveSheet((sheet) => {
        const clones: StickerItem[] = [];
        sheet.items.forEach((item) => {
          if (ids.includes(item.id)) {
            const cloneId = makeId(item.type);
            newIds.push(cloneId);
            clones.push({
              ...item,
              id: cloneId,
              name: `${item.name} (2)`,
              x: item.x + 26,
              y: item.y + 26,
              locked: false,
            });
          }
        });
        return { ...sheet, items: [...sheet.items, ...clones] };
      }, true);
      setSelectedIds(newIds);
    },
    [updateActiveSheet]
  );

  const handleDeleteIds = useCallback(
    (ids: string[]) => {
      if (ids.length === 0) return;
      updateActiveSheet(
        (sheet) => ({
          ...sheet,
          items: sheet.items.filter((i) => !ids.includes(i.id) || i.locked),
        }),
        true
      );
      setSelectedIds([]);
    },
    [updateActiveSheet]
  );

  const handleReorderLayer = useCallback(
    (fromIndex: number, toIndex: number) => {
      updateActiveSheet((sheet) => {
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= sheet.items.length ||
          toIndex >= sheet.items.length
        ) {
          return sheet;
        }
        const next = [...sheet.items];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return { ...sheet, items: next };
      }, true);
    },
    [updateActiveSheet]
  );

  const handleApplyStyleToAll = useCallback(
    (source: StickerItem) => {
      updateActiveSheet(
        (sheet) => ({
          ...sheet,
          items: sheet.items.map((item) => ({
            ...item,
            borderEnabled: source.borderEnabled,
            borderWidth: source.borderWidth,
            borderColor: source.borderColor,
            borderStyle: source.borderStyle,
            shadowEnabled: source.shadowEnabled,
            cutEnabled: source.cutEnabled,
            cutShape: source.cutShape,
            cutOffset: source.cutOffset,
            cutLineColor: source.cutLineColor,
          })),
        }),
        true
      );
      showToast(t.toastStyleApplied);
    },
    [updateActiveSheet, showToast, t.toastStyleApplied]
  );

  const handleArrangePreset = useCallback(
    (presetId: ArrangePresetId, autoFitSizes: boolean) => {
      updateActiveSheet(
        (sheet) => ({
          ...sheet,
          items: arrangeSheetItems(sheet, presetId, autoFitSizes),
        }),
        true
      );
      setLastArrangePreset(presetId);
      showToast(t.toastArrangedPreset(t.arrangePresets[presetId].name));
    },
    [updateActiveSheet, showToast, t]
  );

  const avgStickerSizePx = (() => {
    const eligible = activeSheet.items.filter(
      (i) => i.visible && !i.locked && (batchIncludeText || i.type !== 'text')
    );
    if (eligible.length === 0) return 170;
    const sum = eligible.reduce((acc, i) => acc + Math.max(i.width, i.height), 0);
    return Math.round(sum / eligible.length);
  })();

  const notifyStandardizedSize = useCallback(
    (sizePx: number) => {
      const preset = SHEET_PRESETS[activeSheet.presetId];
      const cm = ((sizePx * (preset.widthMm / preset.widthPx)) / 10).toFixed(1);
      showToast(t.toastStandardizedSize(Math.round(sizePx), cm));
    },
    [activeSheet.presetId, showToast, t]
  );

  const handleStandardizeAllSize = useCallback(
    (sizePx: number, commitHistory = true, notify = true) => {
      updateActiveSheet(
        (sheet) => ({
          ...sheet,
          items: standardizeAllStickersSize(sheet, sizePx, batchIncludeText),
        }),
        commitHistory
      );
      if (notify) {
        notifyStandardizedSize(sizePx);
      }
    },
    [updateActiveSheet, batchIncludeText, notifyStandardizedSize]
  );

  const handleScaleAllStickers = useCallback(
    (factor: number) => {
      updateActiveSheet(
        (sheet) => ({
          ...sheet,
          items: scaleAllStickersByFactor(sheet, factor, batchIncludeText),
        }),
        true
      );
      const pct = factor >= 1 ? `+${Math.round((factor - 1) * 100)}%` : `-${Math.round((1 - factor) * 100)}%`;
      showToast(t.toastScaledAll(pct));
    },
    [updateActiveSheet, batchIncludeText, showToast, t]
  );

  const handleMatchAllToItemSize = useCallback(
    (source: StickerItem) => {
      const targetSize = Math.round(Math.max(source.width, source.height));
      updateActiveSheet(
        (sheet) => ({
          ...sheet,
          items: standardizeAllStickersSize(
            sheet,
            targetSize,
            batchIncludeText || source.type === 'text'
          ),
        }),
        true
      );
      notifyStandardizedSize(targetSize);
    },
    [updateActiveSheet, batchIncludeText, notifyStandardizedSize]
  );

  const handleCreateFromTemplate = useCallback((template: SheetTemplate) => {
    const now = Date.now();
    const newSheet: StickerSheet = {
      id: makeId('sheet'),
      title: template.name,
      createdAt: now,
      updatedAt: now,
      presetId: template.presetId,
      background: { ...template.background },
      showCutLines: true,
      showCropMarks: true,
      showMargins: true,
      items: [],
    };
    setSheets((prev) => [newSheet, ...prev]);
    setActiveSheetId(newSheet.id);
    setSelectedIds([]);
    setHistoryPast([]);
    setHistoryFuture([]);
  }, []);

  const handleDuplicateSheet = useCallback(
    (id: string) => {
      const target = sheets.find((s) => s.id === id);
      if (!target) return;
      const now = Date.now();
      const copy: StickerSheet = {
        ...target,
        id: makeId('sheet'),
        title: `${target.title} (2)`,
        createdAt: now,
        updatedAt: now,
        items: target.items.map((i) => ({ ...i, id: makeId(i.type) })),
      };
      setSheets((prev) => [copy, ...prev]);
      setActiveSheetId(copy.id);
      setSelectedIds([]);
      setHistoryPast([]);
      setHistoryFuture([]);
    },
    [sheets]
  );

  const handleDeleteSheet = useCallback(
    (id: string) => {
      if (sheets.length <= 1) return;
      const remaining = sheets.filter((s) => s.id !== id);
      setSheets(remaining);
      if (activeSheetId === id) {
        setActiveSheetId(remaining[0].id);
        setSelectedIds([]);
        setHistoryPast([]);
        setHistoryFuture([]);
      }
    },
    [sheets, activeSheetId]
  );

  // Global Customizable Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        !accessRole ||
        showShortcutsModal ||
        showUnlockModal
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (showExportModal) setShowExportModal(false);
        else if (showSheetsDrawer) setShowSheetsDrawer(false);
        else setSelectedIds([]);
        return;
      }

      if (
        selectedIds.length > 0 &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        updateActiveSheet(
          (sheet) => ({
            ...sheet,
            items: sheet.items.map((it) =>
              selectedIds.includes(it.id) && !it.locked
                ? { ...it, x: it.x + dx, y: it.y + dy }
                : it
            ),
          }),
          true
        );
        return;
      }

      const orderedActions: ShortcutActionId[] = [
        'redo',
        'undo',
        'duplicate',
        'delete',
        'selectAll',
        'centerItem',
        'bringForward',
        'sendBackward',
        'toggleLock',
        'toggleCutLines',
        'zoomIn',
        'zoomOut',
        'zoomReset',
        'openExport',
      ];

      for (const actionId of orderedActions) {
        if (matchesShortcut(e, shortcuts[actionId])) {
          e.preventDefault();
          switch (actionId) {
            case 'undo':
              handleUndo();
              break;
            case 'redo':
              handleRedo();
              break;
            case 'duplicate':
              handleDuplicateIds(selectedIds);
              break;
            case 'delete':
              handleDeleteIds(selectedIds);
              break;
            case 'selectAll':
              setSelectedIds(activeSheet.items.filter((i) => i.visible).map((i) => i.id));
              break;
            case 'centerItem':
              if (selectedIds.length > 0) {
                const p = SHEET_PRESETS[activeSheet.presetId];
                updateActiveSheet(
                  (sheet) => ({
                    ...sheet,
                    items: sheet.items.map((it) =>
                      selectedIds.includes(it.id) && !it.locked
                        ? { ...it, x: Math.round(p.widthPx / 2), y: Math.round(p.heightPx / 2) }
                        : it
                    ),
                  }),
                  true
                );
              }
              break;
            case 'bringForward':
              if (selectedIds.length === 1) {
                const idx = activeSheet.items.findIndex((i) => i.id === selectedIds[0]);
                if (idx >= 0 && idx < activeSheet.items.length - 1) {
                  handleReorderLayer(idx, idx + 1);
                }
              }
              break;
            case 'sendBackward':
              if (selectedIds.length === 1) {
                const idx = activeSheet.items.findIndex((i) => i.id === selectedIds[0]);
                if (idx > 0) {
                  handleReorderLayer(idx, idx - 1);
                }
              }
              break;
            case 'toggleLock':
              if (selectedIds.length === 1) {
                const targetItem = activeSheet.items.find((i) => i.id === selectedIds[0]);
                if (targetItem) {
                  handleUpdateItem(targetItem.id, { locked: !targetItem.locked }, true);
                }
              }
              break;
            case 'toggleCutLines':
              updateActiveSheet((s) => ({ ...s, showCutLines: !s.showCutLines }), false);
              break;
            case 'zoomIn':
              setZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)));
              break;
            case 'zoomOut':
              setZoom((z) => Math.max(0.35, +(z - 0.1).toFixed(2)));
              break;
            case 'zoomReset':
              fitSheetToScreen();
              break;
            case 'openExport':
              setShowExportModal(true);
              break;
          }
          break;
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    accessRole,
    shortcuts,
    selectedIds,
    activeSheet,
    showShortcutsModal,
    showUnlockModal,
    showExportModal,
    showSheetsDrawer,
    handleUndo,
    handleRedo,
    handleDuplicateIds,
    handleDeleteIds,
    handleReorderLayer,
    handleUpdateItem,
    updateActiveSheet,
    fitSheetToScreen,
  ]);

  if (!accessRole) {
    return (
      <AccessGate
        language={language}
        onLanguageChange={handleLanguageChange}
        t={t}
        needsPasswordSetup={needsPasswordSetup}
        etsyShopUrl={etsyShopUrl}
        onPasswordConfigured={() => setNeedsPasswordSetup(false)}
        onAuthenticated={(role, wasFirstSetup) => {
          setAccessRole(role);
          if (wasFirstSetup) {
            showToast(t.toastPasswordCreated);
          } else if (role === 'pro') {
            showToast(t.toastUnlockedFull);
          }
        }}
      />
    );
  }

  const isDemo = accessRole === 'demo';

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F6F2FA] text-[#2B2338] overflow-hidden">
      <TopBar
        language={language}
        onLanguageChange={handleLanguageChange}
        t={t}
        sheetTitle={activeSheet.title}
        presetId={activeSheet.presetId}
        onRenameSheet={(title) => updateActiveSheet((s) => ({ ...s, title }), false)}
        zoom={zoom}
        onZoomChange={setZoom}
        onFitToScreen={fitSheetToScreen}
        showCutLines={activeSheet.showCutLines}
        onToggleCutLines={() =>
          updateActiveSheet((s) => ({ ...s, showCutLines: !s.showCutLines }), false)
        }
        lastArrangePreset={lastArrangePreset}
        onArrangePreset={handleArrangePreset}
        avgStickerSizePx={avgStickerSizePx}
        batchIncludeText={batchIncludeText}
        onBatchIncludeTextChange={setBatchIncludeText}
        onStandardizeAllSize={handleStandardizeAllSize}
        onStandardizeNotify={notifyStandardizedSize}
        onScaleAllStickers={handleScaleAllStickers}
        leftCollapsed={leftCollapsed}
        rightCollapsed={rightCollapsed}
        onToggleLeftPanel={() => setLeftCollapsed((c) => !c)}
        onToggleRightPanel={() => setRightCollapsed((c) => !c)}
        onOpenSheets={() => setShowSheetsDrawer(true)}
        onOpenShortcuts={() => setShowShortcutsModal(true)}
        onOpenExport={() => setShowExportModal(true)}
        saveStatus={saveStatus}
        sheetsCount={sheets.length}
        accessRole={accessRole}
        onExitToGate={handleExitToGate}
      />

      {isDemo && (
        <div className="bg-[#EFE6FA] border-b border-[#DACDF0] px-4 py-1.5 flex items-center justify-center gap-3 text-[11.5px] text-[#4C3B69] shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-[#6D4C96] shrink-0" />
            <span className="font-semibold shrink-0">{t.demoBadgeLabel}</span>
            <span className="hidden sm:inline text-[#6A5A87] truncate">
              · {t.gateDemoHint}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowUnlockModal(true)}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#6D4C96] hover:bg-[#5B3E80] text-[#FBF9FD] text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <KeyRound className="w-3 h-3" />
            <span>{t.demoUnlockBtn}</span>
          </button>
        </div>
      )}

      <div className="flex-1 flex min-h-0 overflow-hidden">
        <LeftSidebar
          t={t}
          collapsed={leftCollapsed}
          onToggleCollapse={() => setLeftCollapsed((c) => !c)}
          activeTab={leftTab}
          onTabChange={setLeftTab}
          sheet={activeSheet}
          uploadedAssets={uploadedAssets}
          onAddImageSticker={handleAddImageSticker}
          onAddIconSticker={handleAddIconSticker}
          onAddTextSticker={handleAddTextSticker}
          onUpdateBackground={(patch: Partial<SheetBackground>) =>
            updateActiveSheet(
              (s) => ({ ...s, background: { ...s.background, ...patch } }),
              true
            )
          }
          onChangePreset={(presetId: SheetPresetId) =>
            updateActiveSheet((s) => ({ ...s, presetId }), true)
          }
          onUpdateSheetFlags={(patch) =>
            updateActiveSheet((s) => ({ ...s, ...patch }), false)
          }
          lastArrangePreset={lastArrangePreset}
          onArrangePreset={handleArrangePreset}
          avgStickerSizePx={avgStickerSizePx}
          batchIncludeText={batchIncludeText}
          onBatchIncludeTextChange={setBatchIncludeText}
          onStandardizeAllSize={handleStandardizeAllSize}
          onStandardizeNotify={notifyStandardizedSize}
          onScaleAllStickers={handleScaleAllStickers}
          onUploadFiles={handleUploadFiles}
          onDeleteUploadedAsset={(id) =>
            setUploadedAssets((prev) => prev.filter((a) => a.id !== id))
          }
        />

        <StickerCanvas
          language={language}
          t={t}
          sheet={activeSheet}
          selectedIds={selectedIds}
          zoom={zoom}
          onSelectIds={setSelectedIds}
          onUpdateItem={handleUpdateItem}
          onDuplicateSelected={() => handleDuplicateIds(selectedIds)}
          onDeleteSelected={() => handleDeleteIds(selectedIds)}
          onZoomChange={setZoom}
          canUndo={historyPast.length > 0}
          canRedo={historyFuture.length > 0}
          onUndo={handleUndo}
          onRedo={handleRedo}
          isDemo={isDemo}
          onDemoBlockedExport={() => {
            showToast(t.demoSinglePngToast);
            setShowUnlockModal(true);
          }}
        />

        <RightSidebar
          language={language}
          t={t}
          collapsed={rightCollapsed}
          onToggleCollapse={() => setRightCollapsed((c) => !c)}
          activeTab={rightTab}
          onTabChange={setRightTab}
          sheet={activeSheet}
          selectedIds={selectedIds}
          onSelectIds={setSelectedIds}
          onUpdateItem={handleUpdateItem}
          onApplyStyleToAll={handleApplyStyleToAll}
          onMatchAllToItemSize={handleMatchAllToItemSize}
          onReorderLayer={handleReorderLayer}
          onDuplicateItem={(id) => handleDuplicateIds([id])}
          onDeleteItem={(id) => handleDeleteIds([id])}
        />
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-8 z-50 px-4 py-2.5 rounded-full bg-[#51406E] text-[#FBF9FD] text-xs font-semibold shadow-lg pointer-events-none border border-[#695689]">
          {toast}
        </div>
      )}

      {/* Modals & Drawers */}
      {showExportModal && (
        <ExportModal
          language={language}
          t={t}
          sheet={activeSheet}
          isDemo={isDemo}
          onRequestUnlock={() => {
            setShowExportModal(false);
            setShowUnlockModal(true);
          }}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {showUnlockModal && (
        <UnlockPasswordModal
          t={t}
          needsPasswordSetup={needsPasswordSetup}
          etsyShopUrl={etsyShopUrl}
          onPasswordConfigured={() => setNeedsPasswordSetup(false)}
          onUnlocked={(role, wasFirstSetup) => {
            setAccessRole(role);
            setShowUnlockModal(false);
            showToast(wasFirstSetup ? t.toastPasswordCreated : t.toastUnlockedFull);
          }}
          onClose={() => setShowUnlockModal(false)}
        />
      )}

      {showShortcutsModal && (
        <ShortcutsModal
          t={t}
          shortcuts={shortcuts}
          onUpdateShortcut={(id: ShortcutActionId, binding: ShortcutBinding) =>
            setShortcuts((prev) => ({ ...prev, [id]: binding }))
          }
          onResetShortcuts={() => setShortcuts({ ...DEFAULT_SHORTCUTS })}
          onClose={() => setShowShortcutsModal(false)}
        />
      )}

      {showSheetsDrawer && (
        <SheetsDrawer
          language={language}
          t={t}
          sheets={sheets}
          activeSheetId={activeSheet.id}
          onSelectSheet={(id) => {
            setActiveSheetId(id);
            setSelectedIds([]);
            setHistoryPast([]);
            setHistoryFuture([]);
          }}
          onCreateFromTemplate={handleCreateFromTemplate}
          onDuplicateSheet={handleDuplicateSheet}
          onDeleteSheet={handleDeleteSheet}
          onImportSheetBackup={(imported) => {
            setSheets((prev) => [imported, ...prev]);
            setActiveSheetId(imported.id);
            setSelectedIds([]);
            setShowSheetsDrawer(false);
            showToast(t.toastImported(imported.title));
          }}
          onClose={() => setShowSheetsDrawer(false)}
        />
      )}
    </div>
  );
}
