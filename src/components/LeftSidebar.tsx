import React, { useRef, useState } from 'react';
import {
  Check,
  ImagePlus,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  EDITABLE_ICONS,
  ICON_CATEGORIES,
  IconCategory,
  buildIconSvgString,
} from '../data/editableIcons';
import {
  BACKGROUND_PATTERNS,
  FONT_LIBRARY,
  PASTEL_SWATCHES,
  QUICK_TEXT_PRESETS,
  SHEET_PRESETS,
  STARTER_ILLUSTRATIONS,
} from '../data/presets';
import { Translations } from '../i18n/translations';
import {
  ArrangePresetId,
  SheetBackground,
  SheetPresetId,
  StickerSheet,
  UploadedAsset,
} from '../types/sticker';
import { ArrangePresetPreview } from './ArrangePresetPreview';
import { BatchSizeControls } from './BatchSizeControls';

const ARRANGE_PRESET_IDS: ArrangePresetId[] = [
  'grid-uniform',
  'title-grid',
  'compact-pack',
  'scrapbook-playful',
  'showcase-hero',
  'columns-planner',
];

// Alternating soft lilac & pastel lavender arch backdrops
const ARCH_BACKDROPS = [
  '#E9DDF8',
  '#E0E4FA',
  '#F2DEF2',
  '#ECE2F9',
  '#E5D7F6',
];

export type LeftTab = 'illustrations' | 'icons' | 'text' | 'background' | 'upload';

interface LeftSidebarProps {
  t: Translations;
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: LeftTab;
  onTabChange: (tab: LeftTab) => void;
  sheet: StickerSheet;
  uploadedAssets: UploadedAsset[];
  onAddImageSticker: (asset: {
    name: string;
    src: string;
    naturalWidth: number;
    naturalHeight: number;
    removeBgEnabled: boolean;
  }) => void;
  onAddIconSticker: (iconId: string) => void;
  onAddTextSticker: (preset?: {
    text: string;
    fontFamily: string;
    color: string;
    size: number;
  }) => void;
  onUpdateBackground: (patch: Partial<SheetBackground>) => void;
  onChangePreset: (presetId: SheetPresetId) => void;
  onUpdateSheetFlags: (
    patch: Partial<Pick<StickerSheet, 'showCutLines' | 'showCropMarks' | 'showMargins'>>
  ) => void;
  lastArrangePreset: ArrangePresetId | null;
  onArrangePreset: (presetId: ArrangePresetId, autoFitSizes: boolean) => void;
  avgStickerSizePx: number;
  batchIncludeText: boolean;
  onBatchIncludeTextChange: (val: boolean) => void;
  onStandardizeAllSize: (sizePx: number, commitHistory: boolean, notify?: boolean) => void;
  onStandardizeNotify: (sizePx: number) => void;
  onScaleAllStickers: (factor: number) => void;
  onUploadFiles: (files: FileList, autoRemoveBg: boolean) => void;
  onDeleteUploadedAsset: (id: string) => void;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  t,
  collapsed,
  onToggleCollapse,
  activeTab,
  onTabChange,
  sheet,
  uploadedAssets,
  onAddImageSticker,
  onAddIconSticker,
  onAddTextSticker,
  onUpdateBackground,
  onChangePreset,
  onUpdateSheetFlags,
  lastArrangePreset,
  onArrangePreset,
  avgStickerSizePx,
  batchIncludeText,
  onBatchIncludeTextChange,
  onStandardizeAllSize,
  onStandardizeNotify,
  onScaleAllStickers,
  onUploadFiles,
  onDeleteUploadedAsset,
}) => {
  const [iconQuery, setIconQuery] = useState('');
  const [iconCategory, setIconCategory] = useState<IconCategory | 'Todos'>('Todos');
  const [autoRemoveOnUpload, setAutoRemoveOnUpload] = useState(true);
  const [autoFitLayout, setAutoFitLayout] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabs: { id: LeftTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'illustrations', label: t.tabArt, icon: Sparkles },
    { id: 'icons', label: t.tabIcons, icon: Shapes },
    { id: 'text', label: t.tabText, icon: Type },
    { id: 'background', label: t.tabSheet, icon: Palette },
    { id: 'upload', label: t.tabUpload, icon: Upload },
  ];

  const filteredIcons = EDITABLE_ICONS.filter((icon) => {
    const matchCategory = iconCategory === 'Todos' || icon.category === iconCategory;
    const localizedName = t.iconNames[icon.id] || icon.name;
    const q = iconQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      localizedName.toLowerCase().includes(q) ||
      icon.name.toLowerCase().includes(q) ||
      t.iconCategories[icon.category].toLowerCase().includes(q);
    return matchCategory && matchQuery;
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadFiles(e.dataTransfer.files, autoRemoveOnUpload);
    }
  };

  const activeTabMeta = tabs.find((x) => x.id === activeTab) || tabs[0];

  const handleRailTabClick = (tabId: LeftTab) => {
    if (collapsed) {
      onTabChange(tabId);
      onToggleCollapse();
    } else if (activeTab === tabId) {
      onToggleCollapse();
    } else {
      onTabChange(tabId);
    }
  };

  return (
    <div className="flex shrink-0 h-full overflow-hidden">
      {/* Velvety Deep Lilac-Plum Navigation Rail */}
      <nav
        aria-label="Studio tools"
        className="w-[72px] bg-[#51406E] text-[#F2ECFA] flex flex-col items-center py-3 gap-2 shrink-0 h-full relative select-none"
      >
        {/* Handcrafted Lilac Studio Crest */}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? t.expandPanel : t.collapsePanel}
          className="w-11 h-11 rounded-2xl bg-[#FBF9FD] border-2 border-[#D4C4EC]/50 flex items-center justify-center shrink-0 mb-1 hover:scale-105 transition-transform shadow-xs"
        >
          <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <path
              d="M14 3.5C8.2 3.5 3.5 8.2 3.5 14C3.5 19.8 8.2 24.5 14 24.5C15.4 24.5 16.5 23.8 17.5 22.8L22.8 17.5C23.8 16.5 24.5 15.4 24.5 14C24.5 8.2 19.8 3.5 14 3.5Z"
              fill="#FFFFFF"
              stroke="#6D4C96"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path
              d="M16.5 23.6V18.5C16.5 17.4 17.4 16.5 18.5 16.5H23.6"
              fill="#DFCEFA"
              stroke="#6D4C96"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="10.8" cy="12.2" r="1.2" fill="#51406E" />
            <circle cx="16.2" cy="12.2" r="1.2" fill="#51406E" />
            <path
              d="M12.2 14.8C12.8 15.7 14.2 15.7 14.8 14.8"
              stroke="#51406E"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="w-8 h-px bg-[#695689] mb-1" />

        {/* Vertical Navigation Items with Active Porcelain Lilac Pill */}
        <div className="flex flex-col items-center gap-1.5 w-full px-2 flex-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id && !collapsed;
            const isSelectedCollapsed = activeTab === tab.id && collapsed;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleRailTabClick(tab.id)}
                title={tab.label}
                className={`w-full py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all ${
                  isActive
                    ? 'bg-[#FBF9FD] text-[#51406E] shadow-xs'
                    : isSelectedCollapsed
                    ? 'bg-[#645086] text-[#FBF9FD]'
                    : 'text-[#DDD3F2] hover:bg-[#604D80] hover:text-[#FBF9FD]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Collapse / Expand Control */}
        <div className="pt-2 border-t border-[#695689] w-10 flex flex-col items-center">
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? t.expandPanel : t.collapsePanel}
            aria-label={collapsed ? t.expandPanel : t.collapsePanel}
            className="w-10 h-9 rounded-xl flex items-center justify-center text-[#DDD3F2] hover:bg-[#604D80] hover:text-[#FBF9FD] transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>
      </nav>

      {/* Collapsible Soft Porcelain-Lilac Craft Drawer */}
      {!collapsed && (
        <aside className="w-[292px] bg-[#FBF9FD] border-r border-[#E5DDF2] flex flex-col shrink-0 h-full overflow-hidden">
          {/* Editorial Drawer Header */}
          <div className="px-4 pt-3.5 pb-3 border-b border-[#E8E1F2] flex items-center justify-between gap-2">
            <div>
              <span className="font-display text-[15px] font-semibold text-[#6D4C96] leading-tight block">
                {activeTabMeta.label}
              </span>
              <svg
                width="34"
                height="5"
                viewBox="0 0 34 5"
                fill="none"
                className="mt-1 text-[#A585D4]"
                aria-hidden="true"
              >
                <path
                  d="M1 2.8C4.5 0.6 7.5 4.6 11 2.8C14.5 1 17.5 4.6 21 2.8C24.5 1 28.5 4.4 33 2.3"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <button
              type="button"
              onClick={onToggleCollapse}
              title={t.collapsePanel}
              aria-label={t.collapsePanel}
              className="p-1.5 rounded-full text-[#766A8C] hover:bg-[#EFEAF8] hover:text-[#2B2338] transition-colors"
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {activeTab === 'illustrations' && (
              <>
                <div>
                  <h2 className="font-display text-[14px] font-semibold text-[#2B2338]">
                    {t.starterArtTitle}
                  </h2>
                  <p className="text-[11.5px] text-[#766A8C] mt-0.5 leading-snug">
                    {t.starterArtDesc}
                  </p>

                  {/* Signature Arched Showcase Frames in Soft Lilac Hues */}
                  <div className="grid grid-cols-2 gap-3 mt-3.5">
                    {STARTER_ILLUSTRATIONS.map((art, idx) => {
                      const artName = t.illustrationNames[art.id] || art.name;
                      return (
                        <button
                          key={art.id}
                          type="button"
                          onClick={() =>
                            onAddImageSticker({
                              name: artName,
                              src: art.src,
                              naturalWidth: 1024,
                              naturalHeight: 1024,
                              removeBgEnabled: true,
                            })
                          }
                          className="group flex flex-col items-center text-center transition-transform active:scale-[0.98]"
                        >
                          <div
                            style={{
                              backgroundColor: ARCH_BACKDROPS[idx % ARCH_BACKDROPS.length],
                            }}
                            className="w-full aspect-[4/4.3] rounded-t-[84px] rounded-b-2xl p-2.5 flex items-end justify-center overflow-hidden border border-[#DFD5EE] group-hover:border-[#6D4C96] transition-colors"
                          >
                            <div className="w-full h-[88%] rounded-t-[68px] rounded-b-xl bg-white/88 p-1.5 flex items-center justify-center overflow-hidden">
                              <img
                                src={art.src}
                                alt={artName}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-200"
                              />
                            </div>
                          </div>
                          <span className="text-[11.5px] font-semibold text-[#3C3152] group-hover:text-[#6D4C96] mt-1.5 truncate w-full transition-colors">
                            {artName}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {uploadedAssets.length > 0 && (
                  <div className="pt-3.5 border-t border-[#E8E1F2]">
                    <h3 className="font-display text-[13.5px] font-semibold text-[#2B2338]">
                      {t.yourArtTitle} ({uploadedAssets.length})
                    </h3>
                    <div className="grid grid-cols-2 gap-3 mt-2.5">
                      {uploadedAssets.map((asset, idx) => (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() =>
                            onAddImageSticker({
                              name: asset.name,
                              src: asset.src,
                              naturalWidth: asset.naturalWidth,
                              naturalHeight: asset.naturalHeight,
                              removeBgEnabled: true,
                            })
                          }
                          className="group flex flex-col items-center text-center"
                        >
                          <div
                            style={{
                              backgroundColor:
                                ARCH_BACKDROPS[(idx + 2) % ARCH_BACKDROPS.length],
                            }}
                            className="w-full aspect-square rounded-t-[72px] rounded-b-2xl p-2 border border-[#DFD5EE] group-hover:border-[#6D4C96] transition-colors overflow-hidden"
                          >
                            <div className="w-full h-full rounded-t-[60px] rounded-b-xl checkerboard-bg overflow-hidden flex items-center justify-center p-1">
                              <img
                                src={asset.src}
                                alt={asset.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                              />
                            </div>
                          </div>
                          <span className="text-[11px] font-semibold text-[#4A3F5E] mt-1.5 truncate w-full">
                            {asset.name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onTabChange('upload')}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#ECE5F8] hover:bg-[#E1D6F4] border border-[#D4C6EC] text-[#51406E] text-xs font-semibold transition-colors"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>{t.uploadOwnArtBtn}</span>
                </button>
              </>
            )}

            {activeTab === 'icons' && (
              <>
                <div>
                  <h2 className="font-display text-[14px] font-semibold text-[#2B2338]">
                    {t.editableIconsTitle}
                  </h2>
                  <p className="text-[11.5px] text-[#766A8C] mt-0.5 leading-snug">
                    {t.editableIconsDesc}
                  </p>

                  <div className="relative mt-2.5">
                    <Search className="w-3.5 h-3.5 text-[#8D80A4] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={iconQuery}
                      onChange={(e) => setIconQuery(e.target.value)}
                      placeholder={t.searchIconsPlaceholder}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-full bg-[#F3EEF9] border border-[#E2D9F0] focus:border-[#6D4C96] focus:bg-white outline-none text-[#2B2338] placeholder:text-[#9A8EB0]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {(['Todos', ...ICON_CATEGORIES] as const).map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setIconCategory(cat)}
                        className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold transition-colors whitespace-nowrap ${
                          iconCategory === cat
                            ? 'bg-[#51406E] text-[#FBF9FD]'
                            : 'bg-[#F3EEF9] text-[#5B4F70] hover:bg-[#E8DFF6]'
                        }`}
                      >
                        {cat === 'Todos' ? t.allCategories : t.iconCategories[cat]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {filteredIcons.map((icon) => {
                    const iconName = t.iconNames[icon.id] || icon.name;
                    const svgData = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
                      buildIconSvgString(icon.id, {
                        primaryColor: icon.defaultPrimary,
                        secondaryColor: icon.defaultSecondary,
                        strokeColor: icon.defaultStroke,
                        strokeWidth: icon.defaultStrokeWidth,
                      })
                    )}`;
                    return (
                      <button
                        key={icon.id}
                        type="button"
                        onClick={() => onAddIconSticker(icon.id)}
                        title={iconName}
                        className="group flex flex-col items-center p-2 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] hover:border-[#6D4C96] hover:bg-white transition-all"
                      >
                        <img
                          src={svgData}
                          alt={iconName}
                          className="w-11 h-11 object-contain group-hover:scale-110 transition-transform duration-150"
                        />
                        <span className="text-[10px] font-semibold text-[#4A3F5E] mt-1 truncate w-full text-center">
                          {iconName}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {filteredIcons.length === 0 && (
                  <div className="text-center py-6 text-xs text-[#766A8C]">
                    {t.noIconsFound(iconQuery)}
                  </div>
                )}
              </>
            )}

            {activeTab === 'text' && (
              <>
                <div>
                  <h2 className="font-display text-[14px] font-semibold text-[#2B2338]">
                    {t.textStickersTitle}
                  </h2>
                  <p className="text-[11.5px] text-[#766A8C] mt-0.5 leading-snug">
                    {t.textStickersDesc}
                  </p>

                  <button
                    type="button"
                    onClick={() => onAddTextSticker()}
                    className="mt-3 w-full py-2.5 px-4 rounded-full bg-[#6D4C96] hover:bg-[#5B3E80] text-[#FBF9FD] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    <Type className="w-3.5 h-3.5" />
                    <span>{t.addNewTextBtn}</span>
                  </button>
                </div>

                <div>
                  <h3 className="text-[11.5px] font-semibold text-[#5B4F70] mb-2">
                    {t.quickPhrasesTitle}
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {QUICK_TEXT_PRESETS.map((preset) => {
                      const localizedText = t.quickTextLabels[preset.text] || preset.text;
                      return (
                        <button
                          key={preset.text}
                          type="button"
                          onClick={() =>
                            onAddTextSticker({ ...preset, text: localizedText })
                          }
                          className="p-2.5 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] hover:border-[#6D4C96] hover:bg-white transition-all text-center overflow-hidden"
                        >
                          <span
                            style={{
                              fontFamily: `"${preset.fontFamily}", sans-serif`,
                              color: preset.color,
                            }}
                            className="text-[15px] block truncate"
                          >
                            {localizedText}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E8E1F2]">
                  <h3 className="text-[11.5px] font-semibold text-[#5B4F70] mb-2">
                    {t.fontLibraryTitle} ({FONT_LIBRARY.length})
                  </h3>
                  <div className="space-y-1.5">
                    {FONT_LIBRARY.map((font) => {
                      const sampleText = t.fontSamples[font.family] || font.sample;
                      return (
                        <button
                          key={font.family}
                          type="button"
                          onClick={() =>
                            onAddTextSticker({
                              text: sampleText,
                              fontFamily: font.family,
                              color: '#6D4C96',
                              size: 32,
                            })
                          }
                          className="w-full flex items-center justify-between px-3 py-2 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] hover:border-[#6D4C96] hover:bg-white transition-all text-left"
                        >
                          <span
                            style={{ fontFamily: `"${font.family}", sans-serif` }}
                            className="text-[15px] text-[#2B2338] truncate"
                          >
                            {sampleText}
                          </span>
                          <span className="text-[10.5px] text-[#766A8C] shrink-0 ml-2">
                            {font.label} · {t.fontCategories[font.category]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'background' && (
              <>
                <div>
                  <h2 className="font-display text-[13.5px] font-semibold text-[#2B2338]">
                    {t.paperSizeTitle}
                  </h2>
                  <div className="space-y-1.5 mt-2">
                    {(Object.keys(SHEET_PRESETS) as SheetPresetId[]).map((id) => {
                      const info = t.presetLabels[id];
                      const active = sheet.presetId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => onChangePreset(id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl border text-left transition-all ${
                            active
                              ? 'bg-[#ECE5F8] border-[#6D4C96] text-[#2B2338]'
                              : 'bg-[#F4EFFA] border-[#E5DDF2] text-[#4A3F5E] hover:border-[#C8B9E2] hover:bg-white'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold">{info.name}</div>
                            <div className="text-[10.5px] text-[#766A8C] font-mono-nums truncate">
                              {info.label}
                            </div>
                          </div>
                          {active && <Check className="w-3.5 h-3.5 text-[#51406E] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E8E1F2]">
                  <h3 className="font-display text-[13.5px] font-semibold text-[#2B2338]">
                    {t.sheetPatternTitle}
                  </h3>
                  <div className="grid grid-cols-3 gap-1.5 mt-2">
                    {BACKGROUND_PATTERNS.map((pat) => {
                      const active = sheet.background.pattern === pat.id;
                      return (
                        <button
                          key={pat.id}
                          type="button"
                          onClick={() => onUpdateBackground({ pattern: pat.id })}
                          className={`px-1.5 py-1.5 rounded-xl border text-[10.5px] font-semibold transition-all text-center truncate ${
                            active
                              ? 'bg-[#6D4C96] border-[#6D4C96] text-[#FBF9FD]'
                              : 'bg-[#F4EFFA] border-[#E5DDF2] text-[#4A3F5E] hover:bg-white'
                          }`}
                        >
                          {t.patterns[pat.id]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {sheet.background.pattern !== 'transparent' && (
                  <div className="space-y-3 pt-3 border-t border-[#E8E1F2]">
                    <div>
                      <div className="flex items-center justify-between text-xs font-semibold text-[#4A3F5E] mb-1.5">
                        <span>{t.baseColor}</span>
                        <input
                          type="color"
                          value={sheet.background.baseColor}
                          onChange={(e) => onUpdateBackground({ baseColor: e.target.value })}
                          className="w-6 h-6 rounded-lg border border-[#D8CEEA] cursor-pointer bg-transparent"
                        />
                      </div>
                      <div className="grid grid-cols-7 gap-1.5">
                        {PASTEL_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            title={t.swatchNames[sw.hex] || sw.name}
                            onClick={() => onUpdateBackground({ baseColor: sw.hex })}
                            style={{ backgroundColor: sw.hex }}
                            className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 ${
                              sheet.background.baseColor.toLowerCase() === sw.hex.toLowerCase()
                                ? 'ring-2 ring-[#6D4C96] ring-offset-1 border-[#6D4C96]'
                                : 'border-[#D8CEEA]'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {sheet.background.pattern !== 'solid' && (
                      <>
                        <div>
                          <div className="flex items-center justify-between text-xs font-semibold text-[#4A3F5E] mb-1.5">
                            <span>{t.patternColor}</span>
                            <input
                              type="color"
                              value={sheet.background.patternColor}
                              onChange={(e) =>
                                onUpdateBackground({ patternColor: e.target.value })
                              }
                              className="w-6 h-6 rounded-lg border border-[#D8CEEA] cursor-pointer bg-transparent"
                            />
                          </div>
                          <div className="grid grid-cols-7 gap-1.5">
                            {PASTEL_SWATCHES.map((sw) => (
                              <button
                                key={sw.hex}
                                type="button"
                                title={t.swatchNames[sw.hex] || sw.name}
                                onClick={() => onUpdateBackground({ patternColor: sw.hex })}
                                style={{ backgroundColor: sw.hex }}
                                className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 ${
                                  sheet.background.patternColor.toLowerCase() ===
                                  sw.hex.toLowerCase()
                                    ? 'ring-2 ring-[#51406E] ring-offset-1 border-[#51406E]'
                                    : 'border-[#D8CEEA]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div>
                            <div className="flex justify-between text-[11px] text-[#5B4F70] mb-1">
                              <span>{t.patternScale}</span>
                              <span className="font-mono-nums">
                                {Math.round(sheet.background.patternScale * 100)}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.5}
                              max={2.2}
                              step={0.1}
                              value={sheet.background.patternScale}
                              onChange={(e) =>
                                onUpdateBackground({ patternScale: parseFloat(e.target.value) })
                              }
                              className="w-full"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between text-[11px] text-[#5B4F70] mb-1">
                              <span>{t.patternOpacity}</span>
                              <span className="font-mono-nums">
                                {Math.round(sheet.background.patternOpacity * 100)}%
                              </span>
                            </div>
                            <input
                              type="range"
                              min={0.1}
                              max={1}
                              step={0.05}
                              value={sheet.background.patternOpacity}
                              onChange={(e) =>
                                onUpdateBackground({
                                  patternOpacity: parseFloat(e.target.value),
                                })
                              }
                              className="w-full"
                            />
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-[#E8E1F2] space-y-2.5">
                  <div>
                    <h3 className="font-display text-[13.5px] font-semibold text-[#2B2338]">
                      {t.arrangeMenuTitle}
                    </h3>
                    <p className="text-[11px] text-[#766A8C] mt-0.5 leading-snug">
                      {t.arrangeMenuSubtitle}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {ARRANGE_PRESET_IDS.map((pid) => {
                      const meta = t.arrangePresets[pid];
                      const isActive = lastArrangePreset === pid;
                      return (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => onArrangePreset(pid, autoFitLayout)}
                          title={meta.desc}
                          className={`flex flex-col items-center p-2 rounded-2xl border text-center transition-all ${
                            isActive
                              ? 'bg-[#EFE6FA] border-[#6D4C96]'
                              : 'bg-[#F4EFFA] border-[#E5DDF2] hover:border-[#6D4C96] hover:bg-white'
                          }`}
                        >
                          <ArrangePresetPreview presetId={pid} active={isActive} />
                          <span className="text-[10.5px] font-semibold text-[#2B2338] mt-1.5 leading-tight">
                            {meta.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <label className="flex items-center gap-2 text-[11px] text-[#5B4F70] cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={autoFitLayout}
                      onChange={(e) => setAutoFitLayout(e.target.checked)}
                      className="w-3.5 h-3.5 accent-[#6D4C96] rounded shrink-0"
                    />
                    <span>{t.arrangeAutoFitLabel}</span>
                  </label>
                </div>

                <div className="pt-3 border-t border-[#E8E1F2]">
                  <BatchSizeControls
                    t={t}
                    presetId={sheet.presetId}
                    currentAvgSizePx={avgStickerSizePx}
                    includeText={batchIncludeText}
                    onIncludeTextChange={onBatchIncludeTextChange}
                    onStandardizeSize={onStandardizeAllSize}
                    onStandardizeNotify={onStandardizeNotify}
                    onScaleAll={onScaleAllStickers}
                  />
                </div>

                <div className="pt-3 border-t border-[#E8E1F2] space-y-1.5">
                  <h3 className="font-display text-[13.5px] font-semibold text-[#2B2338]">
                    {t.printGuidesTitle}
                  </h3>
                  <label className="flex items-center justify-between text-xs text-[#4A3F5E] cursor-pointer py-1">
                    <span>{t.showCutLines}</span>
                    <input
                      type="checkbox"
                      checked={sheet.showCutLines}
                      onChange={(e) => onUpdateSheetFlags({ showCutLines: e.target.checked })}
                      className="w-4 h-4 accent-[#6D4C96] rounded"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-[#4A3F5E] cursor-pointer py-1">
                    <span>{t.showCropMarks}</span>
                    <input
                      type="checkbox"
                      checked={sheet.showCropMarks}
                      onChange={(e) => onUpdateSheetFlags({ showCropMarks: e.target.checked })}
                      className="w-4 h-4 accent-[#6D4C96] rounded"
                    />
                  </label>
                  <label className="flex items-center justify-between text-xs text-[#4A3F5E] cursor-pointer py-1">
                    <span>{t.showMargins}</span>
                    <input
                      type="checkbox"
                      checked={sheet.showMargins}
                      onChange={(e) => onUpdateSheetFlags({ showMargins: e.target.checked })}
                      className="w-4 h-4 accent-[#6D4C96] rounded"
                    />
                  </label>
                </div>
              </>
            )}

            {activeTab === 'upload' && (
              <>
                <div>
                  <h2 className="font-display text-[14px] font-semibold text-[#2B2338]">
                    {t.uploadTitle}
                  </h2>
                  <p className="text-[11.5px] text-[#766A8C] mt-0.5 leading-snug">
                    {t.uploadDesc}
                  </p>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragOver(true);
                    }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`mt-3 p-5 rounded-3xl border-2 border-dashed transition-all cursor-pointer text-center ${
                      isDragOver
                        ? 'border-[#6D4C96] bg-[#EFE4FA]'
                        : 'border-[#D4C7E8] bg-[#F4EFFA] hover:border-[#6D4C96] hover:bg-white'
                    }`}
                  >
                    <div className="w-11 h-11 rounded-full bg-[#E8DEF8] text-[#51406E] mx-auto flex items-center justify-center mb-2.5">
                      <Upload className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-semibold text-[#2B2338]">
                      {t.dropzoneTitle}
                    </div>
                    <div className="text-[11px] text-[#766A8C] mt-1">
                      {t.dropzoneSubtitle}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files.length > 0) {
                          onUploadFiles(e.target.files, autoRemoveOnUpload);
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>

                  <label className="mt-3 flex items-start gap-2.5 p-3 rounded-2xl bg-[#EFE9F9] border border-[#DACDF0] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoRemoveOnUpload}
                      onChange={(e) => setAutoRemoveOnUpload(e.target.checked)}
                      className="w-4 h-4 mt-0.5 accent-[#51406E] rounded shrink-0"
                    />
                    <span className="text-[11.5px] text-[#453661] leading-snug">
                      <strong>{t.autoRemoveBgLabel}</strong> {t.autoRemoveBgDesc}
                    </span>
                  </label>
                </div>

                <div className="pt-3 border-t border-[#E8E1F2]">
                  <h3 className="text-xs font-semibold text-[#4A3F5E] mb-2.5">
                    {t.uploadsLibraryTitle} ({uploadedAssets.length})
                  </h3>
                  {uploadedAssets.length === 0 ? (
                    <div className="p-4 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] text-center text-[11.5px] text-[#766A8C]">
                      {t.uploadsEmpty}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {uploadedAssets.map((asset, idx) => (
                        <div
                          key={asset.id}
                          className="relative group flex flex-col items-center"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              onAddImageSticker({
                                name: asset.name,
                                src: asset.src,
                                naturalWidth: asset.naturalWidth,
                                naturalHeight: asset.naturalHeight,
                                removeBgEnabled: autoRemoveOnUpload,
                              })
                            }
                            className="w-full text-center"
                          >
                            <div
                              style={{
                                backgroundColor:
                                  ARCH_BACKDROPS[idx % ARCH_BACKDROPS.length],
                              }}
                              className="w-full aspect-square rounded-t-[72px] rounded-b-2xl p-2 border border-[#DFD5EE] group-hover:border-[#6D4C96] transition-colors overflow-hidden"
                            >
                              <div className="w-full h-full rounded-t-[60px] rounded-b-xl checkerboard-bg overflow-hidden flex items-center justify-center p-1">
                                <img
                                  src={asset.src}
                                  alt={asset.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            </div>
                            <span className="block text-[11px] font-semibold text-[#3C3152] mt-1.5 truncate">
                              {asset.name}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteUploadedAsset(asset.id)}
                            title={t.removeFromLibrary}
                            className="absolute top-2 right-2 p-1 rounded-full bg-[#FBF9FD]/95 text-[#766A8C] hover:text-[#6D4C96] opacity-0 group-hover:opacity-100 transition-opacity shadow-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </aside>
      )}
    </div>
  );
};
