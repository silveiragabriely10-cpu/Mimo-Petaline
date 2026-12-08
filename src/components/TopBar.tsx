import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Download,
  FolderHeart,
  Grid2x2,
  KeyRound,
  Keyboard,
  Lock,
  PanelLeft,
  PanelRight,
  Scissors,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  Language,
  Translations,
  localizeBuiltInSheetTitle,
} from '../i18n/translations';
import { SHEET_PRESETS } from '../data/presets';
import { ArrangePresetId, SheetPresetId } from '../types/sticker';
import { ArrangePresetPreview } from './ArrangePresetPreview';
import { BatchSizeControls } from './BatchSizeControls';
import { AccessRole } from '../utils/accessApi';

const ARRANGE_PRESET_IDS: ArrangePresetId[] = [
  'grid-uniform',
  'title-grid',
  'compact-pack',
  'scrapbook-playful',
  'showcase-hero',
  'columns-planner',
];

interface TopBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: Translations;
  sheetTitle: string;
  presetId: SheetPresetId;
  onRenameSheet: (title: string) => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onFitToScreen: () => void;
  showCutLines: boolean;
  onToggleCutLines: () => void;
  lastArrangePreset: ArrangePresetId | null;
  onArrangePreset: (presetId: ArrangePresetId, autoFitSizes: boolean) => void;
  avgStickerSizePx: number;
  batchIncludeText: boolean;
  onBatchIncludeTextChange: (val: boolean) => void;
  onStandardizeAllSize: (sizePx: number, commitHistory: boolean, notify?: boolean) => void;
  onStandardizeNotify: (sizePx: number) => void;
  onScaleAllStickers: (factor: number) => void;
  leftCollapsed: boolean;
  rightCollapsed: boolean;
  onToggleLeftPanel: () => void;
  onToggleRightPanel: () => void;
  onOpenSheets: () => void;
  onOpenShortcuts: () => void;
  onOpenExport: () => void;
  saveStatus: 'saved' | 'saving';
  sheetsCount: number;
  accessRole: AccessRole;
  onExitToGate: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  language,
  onLanguageChange,
  t,
  sheetTitle,
  presetId,
  onRenameSheet,
  zoom,
  onZoomChange,
  onFitToScreen,
  showCutLines,
  onToggleCutLines,
  lastArrangePreset,
  onArrangePreset,
  avgStickerSizePx,
  batchIncludeText,
  onBatchIncludeTextChange,
  onStandardizeAllSize,
  onStandardizeNotify,
  onScaleAllStickers,
  leftCollapsed,
  rightCollapsed,
  onToggleLeftPanel,
  onToggleRightPanel,
  onOpenSheets,
  onOpenShortcuts,
  onOpenExport,
  saveStatus,
  sheetsCount,
  accessRole,
  onExitToGate,
}) => {
  const displaySheetTitle = localizeBuiltInSheetTitle(sheetTitle, language);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(displaySheetTitle);
  const [arrangeOpen, setArrangeOpen] = useState(false);
  const [autoFitSizes, setAutoFitSizes] = useState(true);
  const arrangeMenuRef = useRef<HTMLDivElement>(null);
  const preset = SHEET_PRESETS[presetId];
  const presetInfo = t.presetLabels[presetId];

  useEffect(() => {
    if (!arrangeOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (arrangeMenuRef.current && !arrangeMenuRef.current.contains(e.target as Node)) {
        setArrangeOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setArrangeOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [arrangeOpen]);

  const commitTitle = () => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onRenameSheet(trimmed);
    } else {
      setDraftTitle(displaySheetTitle);
    }
    setIsEditingTitle(false);
  };

  return (
    <header className="h-[60px] bg-[#FBF9FD] border-b border-[#E5DDF2] px-4 flex items-center justify-between gap-3 shrink-0 z-30">
      {/* Zone 1: Drawer Toggle, Brand Wordmark & Document Title */}
      <div className="flex items-center gap-3 min-w-0 overflow-hidden">
        <button
          type="button"
          onClick={onToggleLeftPanel}
          title={t.toggleLeftPanel}
          aria-label={t.toggleLeftPanel}
          className={`p-2 rounded-full border transition-colors shrink-0 ${
            !leftCollapsed
              ? 'bg-[#EFEAF8] border-[#DBD0EE] text-[#51406E] hover:border-[#C2B0E2]'
              : 'bg-transparent border-transparent text-[#766A8C] hover:bg-[#F3EEF9] hover:text-[#2B2338]'
          }`}
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <span className="font-display text-[19px] font-bold tracking-tight text-[#6D4C96] whitespace-nowrap shrink-0">
          MimoStickers
        </span>

        <span className="h-4 w-px bg-[#DDD4EC] shrink-0" aria-hidden="true" />

        <div className="flex flex-col min-w-0">
          {isEditingTitle ? (
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setDraftTitle(displaySheetTitle);
                  setIsEditingTitle(false);
                }
              }}
              autoFocus
              maxLength={48}
              className="text-xs font-semibold text-[#2B2338] bg-white border border-[#6D4C96] rounded-lg px-2 py-0.5 outline-none w-48"
            />
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftTitle(displaySheetTitle);
                setIsEditingTitle(true);
              }}
              title={t.renameSheetTooltip}
              className="text-left text-[12.5px] font-semibold text-[#2B2338] hover:text-[#6D4C96] transition-colors truncate max-w-[185px]"
            >
              {displaySheetTitle}
            </button>
          )}
          <div className="flex items-center gap-1.5 text-[10.5px] text-[#766A8C] leading-tight min-w-0 overflow-hidden">
            <span className="font-mono-nums truncate">
              {presetInfo.name} · {preset.widthMm}×{preset.heightMm}mm
            </span>
            <span className="shrink-0" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
              {saveStatus === 'saving' ? (
                <span>{t.saving}</span>
              ) : (
                <>
                  <Check className="w-2.5 h-2.5 text-[#7A5BA6]" />
                  <span>{t.savedLocally}</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Zone 2: Lilac Studio Canvas Toolbar */}
      <div className="hidden lg:flex items-center gap-2 shrink-0">
        <div className="flex items-center gap-0.5 p-0.5 bg-[#F2ECF9] border border-[#E2D9F0] rounded-full">
          <button
            type="button"
            onClick={() => onZoomChange(Math.max(0.35, +(zoom - 0.1).toFixed(2)))}
            title={t.zoomOut}
            aria-label={t.zoomOut}
            className="p-1.5 rounded-full text-[#4E4266] hover:bg-[#FBF9FD] transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onFitToScreen}
            title={t.fitToScreen}
            className="px-2 py-1 text-[11px] font-mono-nums font-semibold text-[#3C3152] hover:bg-[#FBF9FD] rounded-full min-w-[48px] text-center transition-colors"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => onZoomChange(Math.min(2, +(zoom + 0.1).toFixed(2)))}
            title={t.zoomIn}
            aria-label={t.zoomIn}
            className="p-1.5 rounded-full text-[#4E4266] hover:bg-[#FBF9FD] transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleCutLines}
          title={t.cutLinesTooltip}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
            showCutLines
              ? 'bg-[#EFE4FA] border-[#D3BCEE] text-[#6D4C96]'
              : 'bg-[#F2ECF9] border-[#E2D9F0] text-[#5B4F70] hover:bg-white'
          }`}
        >
          <Scissors className="w-3.5 h-3.5" />
          <span>{t.cutLines}</span>
        </button>

        <div ref={arrangeMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setArrangeOpen((o) => !o)}
            title={t.arrangeTooltip}
            aria-expanded={arrangeOpen}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              arrangeOpen
                ? 'bg-[#E9E0F7] border-[#C6B2E6] text-[#51406E]'
                : 'bg-[#F2ECF9] border-[#E2D9F0] text-[#4A3F5E] hover:bg-white hover:border-[#C8B7E4]'
            }`}
          >
            <Grid2x2 className="w-3.5 h-3.5 text-[#6D4C96]" />
            <span>{t.arrange}</span>
            <ChevronDown
              className={`w-3 h-3 text-[#766A8C] transition-transform ${
                arrangeOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {arrangeOpen && (
            <div className="absolute left-1/2 -translate-x-1/2 top-[calc(100%+10px)] w-[412px] max-h-[calc(100vh-80px)] overflow-y-auto bg-[#FBF9FD] rounded-3xl border border-[#DDD4EC] shadow-[0_18px_44px_rgba(43,35,56,0.14)] p-4 z-50">
              <div className="pb-2.5 border-b border-[#E8E1F2]">
                <div className="font-display text-[13.5px] font-semibold text-[#6D4C96]">
                  {t.arrangeMenuTitle}
                </div>
                <div className="text-[11px] text-[#766A8C] mt-0.5">
                  {t.arrangeMenuSubtitle}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-3">
                {ARRANGE_PRESET_IDS.map((pid) => {
                  const meta = t.arrangePresets[pid];
                  const isActive = lastArrangePreset === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => {
                        onArrangePreset(pid, autoFitSizes);
                        setArrangeOpen(false);
                      }}
                      className={`flex items-center gap-2.5 p-2 rounded-2xl border text-left transition-all ${
                        isActive
                          ? 'bg-[#EFE6FA] border-[#6D4C96]'
                          : 'bg-[#F4EFFA] border-[#E5DDF2] hover:border-[#6D4C96] hover:bg-white'
                      }`}
                    >
                      <ArrangePresetPreview presetId={pid} active={isActive} />
                      <div className="min-w-0">
                        <div className="text-[11.5px] font-semibold text-[#2B2338] leading-tight">
                          {meta.name}
                        </div>
                        <div className="text-[10px] text-[#766A8C] leading-snug mt-0.5 line-clamp-2">
                          {meta.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <label className="mt-3 pt-2.5 border-t border-[#E8E1F2] flex items-center gap-2 text-[11px] text-[#5B4F70] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoFitSizes}
                  onChange={(e) => setAutoFitSizes(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#6D4C96] rounded"
                />
                <span>{t.arrangeAutoFitLabel}</span>
              </label>

              <div className="mt-3 pt-3 border-t border-[#E8E1F2]">
                <BatchSizeControls
                  t={t}
                  presetId={presetId}
                  currentAvgSizePx={avgStickerSizePx}
                  includeText={batchIncludeText}
                  onIncludeTextChange={onBatchIncludeTextChange}
                  onStandardizeSize={onStandardizeAllSize}
                  onStandardizeNotify={onStandardizeNotify}
                  onScaleAll={onScaleAllStickers}
                  compact
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Zone 3: Language Toggle (PT/EN), Sheets, Shortcuts & Primary Export CTA */}
      <div className="flex items-center gap-2 shrink-0">
        <div
          role="group"
          aria-label="Language"
          className="flex items-center p-0.5 bg-[#F2ECF9] border border-[#E2D9F0] rounded-full shrink-0"
        >
          <button
            type="button"
            onClick={() => onLanguageChange('pt')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap ${
              language === 'pt'
                ? 'bg-[#51406E] text-[#FBF9FD]'
                : 'text-[#766A8C] hover:text-[#2B2338]'
            }`}
          >
            PT
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange('en')}
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all whitespace-nowrap ${
              language === 'en'
                ? 'bg-[#51406E] text-[#FBF9FD]'
                : 'text-[#766A8C] hover:text-[#2B2338]'
            }`}
          >
            EN
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSheets}
          title={t.sheetsTooltip}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#51406E] bg-[#ECE5F8] hover:bg-[#E1D6F4] border border-[#D4C6EC] transition-colors whitespace-nowrap shrink-0"
        >
          <FolderHeart className="w-3.5 h-3.5 text-[#6D4C96]" />
          <span className="hidden md:inline">
            {t.sheets} ({sheetsCount})
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenShortcuts}
          title={t.shortcutsTooltip}
          aria-label={t.shortcutsTooltip}
          className="p-2 rounded-full text-[#5B4F70] hover:bg-[#F2ECF9] border border-transparent hover:border-[#E2D9F0] transition-colors shrink-0"
        >
          <Keyboard className="w-4 h-4 text-[#6D4C96]" />
        </button>

        <button
          type="button"
          onClick={onExitToGate}
          title={t.lockScreenTooltip}
          aria-label={t.lockScreenTooltip}
          className="p-2 rounded-full text-[#5B4F70] hover:bg-[#F2ECF9] border border-transparent hover:border-[#E2D9F0] transition-colors shrink-0"
        >
          <KeyRound className="w-4 h-4 text-[#6D4C96]" />
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold text-[#FBF9FD] bg-[#6D4C96] hover:bg-[#5B3E80] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
        >
          {accessRole === 'demo' ? (
            <Lock className="w-3.5 h-3.5" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>{t.exportHD}</span>
        </button>

        <button
          type="button"
          onClick={onToggleRightPanel}
          title={t.toggleRightPanel}
          aria-label={t.toggleRightPanel}
          className={`p-2 rounded-full border transition-colors shrink-0 ${
            !rightCollapsed
              ? 'bg-[#EFEAF8] border-[#DBD0EE] text-[#51406E] hover:border-[#C2B0E2]'
              : 'bg-transparent border-transparent text-[#766A8C] hover:bg-[#F3EEF9] hover:text-[#2B2338]'
          }`}
        >
          <PanelRight className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
