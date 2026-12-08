import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FlipHorizontal2,
  FlipVertical2,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Lock,
  Maximize2,
  PanelRightClose,
  PanelRightOpen,
  Pencil,
  Scissors,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  Wand2,
} from 'lucide-react';
import { CUT_SHAPES, FONT_LIBRARY, PASTEL_SWATCHES } from '../data/presets';
import {
  Language,
  Translations,
  localizeBuiltInName,
} from '../i18n/translations';
import {
  BorderStyle,
  CutShape,
  StickerItem,
  StickerSheet,
} from '../types/sticker';

export type RightTab = 'inspector' | 'layers';

interface RightSidebarProps {
  language: Language;
  t: Translations;
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: RightTab;
  onTabChange: (tab: RightTab) => void;
  sheet: StickerSheet;
  selectedIds: string[];
  onSelectIds: (ids: string[]) => void;
  onUpdateItem: (id: string, patch: Partial<StickerItem>, commitHistory?: boolean) => void;
  onApplyStyleToAll: (source: StickerItem) => void;
  onMatchAllToItemSize: (source: StickerItem) => void;
  onReorderLayer: (fromIndex: number, toIndex: number) => void;
  onDuplicateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

const BORDER_STYLES: BorderStyle[] = ['solid', 'dashed', 'double', 'pastel-rainbow'];

export const RightSidebar: React.FC<RightSidebarProps> = ({
  language,
  t,
  collapsed,
  onToggleCollapse,
  activeTab,
  onTabChange,
  sheet,
  selectedIds,
  onSelectIds,
  onUpdateItem,
  onApplyStyleToAll,
  onMatchAllToItemSize,
  onReorderLayer,
  onDuplicateItem,
  onDeleteItem,
}) => {
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [draggedLayerIdx, setDraggedLayerIdx] = useState<number | null>(null);

  const selectedItem =
    selectedIds.length === 1
      ? sheet.items.find((i) => i.id === selectedIds[0]) || null
      : null;

  const layersTopDown = [...sheet.items]
    .map((item, actualIndex) => ({ item, actualIndex }))
    .reverse();

  const commitRename = () => {
    if (renamingId && renameDraft.trim()) {
      onUpdateItem(renamingId, { name: renameDraft.trim() }, true);
    }
    setRenamingId(null);
  };

  // Minimized soft lilac studio rail
  if (collapsed) {
    return (
      <aside className="w-[54px] bg-[#F4EFFA] border-l border-[#E5DDF2] flex flex-col items-center py-3 gap-1.5 shrink-0 h-full">
        <button
          type="button"
          onClick={onToggleCollapse}
          title={t.expandPanel}
          aria-label={t.expandPanel}
          className="w-10 h-9 rounded-xl flex items-center justify-center text-[#6A5D82] hover:bg-[#FBF9FD] hover:text-[#2B2338] transition-colors mb-1"
        >
          <PanelRightOpen className="w-4 h-4" />
        </button>

        <div className="w-7 h-px bg-[#DFD6EE] mb-1" />

        <button
          type="button"
          onClick={() => {
            onTabChange('inspector');
            onToggleCollapse();
          }}
          title={t.tabInspector}
          className={`w-10 py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all ${
            activeTab === 'inspector'
              ? 'bg-[#6D4C96] text-[#FBF9FD]'
              : 'text-[#6A5D82] hover:bg-[#FBF9FD] hover:text-[#2B2338]'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="text-[9px] font-semibold leading-none">
            {t.tabInspector.split(' ')[0]}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onTabChange('layers');
            onToggleCollapse();
          }}
          title={`${t.tabLayers} (${sheet.items.length})`}
          className={`w-10 py-2 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all ${
            activeTab === 'layers'
              ? 'bg-[#51406E] text-[#FBF9FD]'
              : 'text-[#6A5D82] hover:bg-[#FBF9FD] hover:text-[#2B2338]'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span className="text-[9px] font-mono-nums font-semibold leading-none">
            {sheet.items.length}
          </span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-[308px] bg-[#FBF9FD] border-l border-[#E5DDF2] flex flex-col shrink-0 h-full overflow-hidden">
      {/* Studio Panel Header + Lilac Pill Segmented Tabs */}
      <div className="px-4 pt-3.5 pb-3 border-b border-[#E8E1F2] space-y-2.5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onToggleCollapse}
            title={t.collapsePanel}
            aria-label={t.collapsePanel}
            className="p-1.5 rounded-full text-[#766A8C] hover:bg-[#EFEAF8] hover:text-[#2B2338] transition-colors"
          >
            <PanelRightClose className="w-3.5 h-3.5" />
          </button>
          <span className="font-display text-[14px] font-semibold text-[#6D4C96]">
            {activeTab === 'inspector' ? t.tabInspector : t.tabLayers}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 bg-[#F2ECF9] rounded-full border border-[#E2D9F0]">
          <button
            type="button"
            onClick={() => onTabChange('inspector')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-[11.5px] font-semibold transition-all whitespace-nowrap ${
              activeTab === 'inspector'
                ? 'bg-[#6D4C96] text-[#FBF9FD]'
                : 'text-[#6A5D82] hover:text-[#2B2338]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t.tabInspector}</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange('layers')}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-full text-[11.5px] font-semibold transition-all whitespace-nowrap ${
              activeTab === 'layers'
                ? 'bg-[#51406E] text-[#FBF9FD]'
                : 'text-[#6A5D82] hover:text-[#2B2338]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              {t.tabLayers} ({sheet.items.length})
            </span>
          </button>
        </div>
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'inspector' ? (
          selectedItem ? (
            <div className="space-y-4">
              {/* Item Header Card */}
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8E1F2]">
                <div className="min-w-0">
                  <div className="font-display text-[14px] font-semibold text-[#2B2338] truncate">
                    {localizeBuiltInName(selectedItem.name, language)}
                  </div>
                  <div className="text-[11px] text-[#766A8C]">
                    {selectedItem.type === 'image'
                      ? t.typeImage
                      : selectedItem.type === 'icon'
                      ? t.typeIcon
                      : t.typeText}
                    {' · '}
                    <span className="font-mono-nums">
                      {Math.round(selectedItem.width)}×{Math.round(selectedItem.height)}px
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateItem(selectedItem.id, { locked: !selectedItem.locked }, true)
                  }
                  title={selectedItem.locked ? t.unlockLayer : t.lockLayer}
                  className={`p-2 rounded-full border transition-colors ${
                    selectedItem.locked
                      ? 'bg-[#EFE4FA] border-[#D3BCEE] text-[#6D4C96]'
                      : 'bg-[#F3EEF9] border-[#E2D9F0] text-[#5B4F70] hover:bg-white'
                  }`}
                >
                  {selectedItem.locked ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Unlock className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* TEXT CONTROLS */}
              {selectedItem.type === 'text' && (
                <section className="space-y-2.5 pb-4 border-b border-[#E8E1F2]">
                  <h3 className="font-display text-[12.5px] font-semibold text-[#3C3152]">
                    {t.textTypographyTitle}
                  </h3>
                  <textarea
                    rows={2}
                    value={selectedItem.text}
                    onChange={(e) =>
                      onUpdateItem(selectedItem.id, { text: e.target.value }, true)
                    }
                    className="w-full px-3 py-2 text-xs rounded-2xl bg-[#F4EFFA] border border-[#E2D9F0] focus:border-[#6D4C96] focus:bg-white outline-none text-[#2B2338] resize-none"
                  />

                  <div>
                    <label className="block text-[11px] text-[#766A8C] mb-1">
                      {t.fontLabel}
                    </label>
                    <select
                      value={selectedItem.fontFamily}
                      onChange={(e) =>
                        onUpdateItem(selectedItem.id, { fontFamily: e.target.value }, true)
                      }
                      className="w-full px-3 py-1.5 text-xs rounded-xl bg-[#F4EFFA] border border-[#E2D9F0] focus:border-[#6D4C96] focus:bg-white outline-none text-[#2B2338]"
                    >
                      {FONT_LIBRARY.map((f) => (
                        <option key={f.family} value={f.family}>
                          {f.label} ({t.fontCategories[f.category]})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                        <span>{t.sizeLabel}</span>
                        <span className="font-mono-nums">{selectedItem.fontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min={14}
                        max={84}
                        value={selectedItem.fontSize}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { fontSize: Number(e.target.value) },
                            true
                          )
                        }
                        className="w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                        <span>{t.spacingLabel}</span>
                        <span className="font-mono-nums">{selectedItem.letterSpacing}px</span>
                      </div>
                      <input
                        type="range"
                        min={-2}
                        max={10}
                        step={0.5}
                        value={selectedItem.letterSpacing}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { letterSpacing: parseFloat(e.target.value) },
                            true
                          )
                        }
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#766A8C]">{t.colorLabel}</span>
                      <input
                        type="color"
                        value={selectedItem.textColor}
                        onChange={(e) =>
                          onUpdateItem(selectedItem.id, { textColor: e.target.value }, true)
                        }
                        className="w-6 h-6 rounded-lg border border-[#D8CEEA] cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center gap-0.5 p-0.5 bg-[#F2ECF9] rounded-full border border-[#E2D9F0]">
                      {(
                        [
                          { id: 'left', icon: AlignLeft },
                          { id: 'center', icon: AlignCenter },
                          { id: 'right', icon: AlignRight },
                        ] as const
                      ).map(({ id, icon: AlignIcon }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() =>
                            onUpdateItem(selectedItem.id, { textAlign: id }, true)
                          }
                          className={`p-1.5 rounded-full transition-colors ${
                            selectedItem.textAlign === id
                              ? 'bg-[#6D4C96] text-[#FBF9FD]'
                              : 'text-[#6A5D82]'
                          }`}
                        >
                          <AlignIcon className="w-3.5 h-3.5" />
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* ICON COLOR CONTROLS */}
              {selectedItem.type === 'icon' && (
                <section className="space-y-2.5 pb-4 border-b border-[#E8E1F2]">
                  <h3 className="font-display text-[12.5px] font-semibold text-[#3C3152]">
                    {t.iconColorsTitle}
                  </h3>
                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex flex-col items-center gap-1 p-2 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] cursor-pointer">
                      <input
                        type="color"
                        value={selectedItem.primaryColor}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { primaryColor: e.target.value },
                            true
                          )
                        }
                        className="w-6 h-6 rounded-lg border-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-[10px] font-semibold text-[#5B4F70]">
                        {t.primaryColor}
                      </span>
                    </label>
                    <label className="flex flex-col items-center gap-1 p-2 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] cursor-pointer">
                      <input
                        type="color"
                        value={selectedItem.secondaryColor}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { secondaryColor: e.target.value },
                            true
                          )
                        }
                        className="w-6 h-6 rounded-lg border-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-[10px] font-semibold text-[#5B4F70]">
                        {t.secondaryColor}
                      </span>
                    </label>
                    <label className="flex flex-col items-center gap-1 p-2 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] cursor-pointer">
                      <input
                        type="color"
                        value={selectedItem.strokeColor}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { strokeColor: e.target.value },
                            true
                          )
                        }
                        className="w-6 h-6 rounded-lg border-0 bg-transparent cursor-pointer"
                      />
                      <span className="text-[10px] font-semibold text-[#5B4F70]">
                        {t.strokeColor}
                      </span>
                    </label>
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                      <span>{t.strokeWidth}</span>
                      <span className="font-mono-nums">{selectedItem.strokeWidth}px</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={5}
                      step={0.2}
                      value={selectedItem.strokeWidth}
                      onChange={(e) =>
                        onUpdateItem(
                          selectedItem.id,
                          { strokeWidth: parseFloat(e.target.value) },
                          true
                        )
                      }
                      className="w-full"
                    />
                  </div>
                </section>
              )}

              {/* IMAGE BG CUTOUT */}
              {selectedItem.type === 'image' && (
                <section className="space-y-2 pb-4 border-b border-[#E8E1F2]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-display text-[12.5px] font-semibold text-[#3C3152]">
                      <Wand2 className="w-3.5 h-3.5 text-[#6D4C96]" />
                      <span>{t.bgRemovalTitle}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedItem.removeBgEnabled}
                      onChange={(e) =>
                        onUpdateItem(
                          selectedItem.id,
                          { removeBgEnabled: e.target.checked },
                          true
                        )
                      }
                      className="w-4 h-4 accent-[#51406E] rounded cursor-pointer"
                    />
                  </div>
                  {selectedItem.removeBgEnabled && (
                    <div>
                      <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                        <span>{t.bgSensitivity}</span>
                        <span className="font-mono-nums">
                          {selectedItem.removeBgTolerance}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={6}
                        max={65}
                        value={selectedItem.removeBgTolerance}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { removeBgTolerance: Number(e.target.value) },
                            true
                          )
                        }
                        className="w-full"
                      />
                    </div>
                  )}
                </section>
              )}

              {/* BORDER */}
              <section className="space-y-2.5 pb-4 border-b border-[#E8E1F2]">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-[12.5px] font-semibold text-[#3C3152]">
                    {t.stickerBorderTitle}
                  </h3>
                  <input
                    type="checkbox"
                    checked={selectedItem.borderEnabled}
                    onChange={(e) =>
                      onUpdateItem(
                        selectedItem.id,
                        { borderEnabled: e.target.checked },
                        true
                      )
                    }
                    className="w-4 h-4 accent-[#6D4C96] rounded cursor-pointer"
                  />
                </div>

                {selectedItem.borderEnabled && (
                  <>
                    <div>
                      <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                        <span>{t.borderThickness}</span>
                        <span className="font-mono-nums">{selectedItem.borderWidth}px</span>
                      </div>
                      <input
                        type="range"
                        min={3}
                        max={26}
                        value={selectedItem.borderWidth}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { borderWidth: Number(e.target.value) },
                            true
                          )
                        }
                        className="w-full"
                      />
                    </div>

                    <div className="grid grid-cols-4 gap-1">
                      {BORDER_STYLES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() =>
                            onUpdateItem(selectedItem.id, { borderStyle: st }, true)
                          }
                          className={`py-1.5 px-1 rounded-full text-[10px] font-semibold border transition-colors ${
                            selectedItem.borderStyle === st
                              ? 'bg-[#6D4C96] border-[#6D4C96] text-[#FBF9FD]'
                              : 'bg-[#F4EFFA] border-[#E5DDF2] text-[#5B4F70] hover:bg-white'
                          }`}
                        >
                          {t.borderStyles[st]}
                        </button>
                      ))}
                    </div>

                    {selectedItem.borderStyle !== 'pastel-rainbow' && (
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-[#766A8C] mb-1.5">
                          <span>{t.borderColor}</span>
                          <input
                            type="color"
                            value={selectedItem.borderColor}
                            onChange={(e) =>
                              onUpdateItem(
                                selectedItem.id,
                                { borderColor: e.target.value },
                                true
                              )
                            }
                            className="w-6 h-6 rounded-lg border border-[#D8CEEA] cursor-pointer"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {PASTEL_SWATCHES.slice(0, 8).map((sw) => (
                            <button
                              key={sw.hex}
                              type="button"
                              title={t.swatchNames[sw.hex] || sw.name}
                              onClick={() =>
                                onUpdateItem(
                                  selectedItem.id,
                                  { borderColor: sw.hex },
                                  true
                                )
                              }
                              style={{ backgroundColor: sw.hex }}
                              className={`w-6 h-6 rounded-full border transition-transform hover:scale-110 ${
                                selectedItem.borderColor.toLowerCase() ===
                                sw.hex.toLowerCase()
                                  ? 'ring-2 ring-[#6D4C96] ring-offset-1 border-[#6D4C96]'
                                  : 'border-[#D8CEEA]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                <label className="flex items-center justify-between text-xs text-[#4A3F5E] cursor-pointer pt-0.5">
                  <span>{t.softShadow}</span>
                  <input
                    type="checkbox"
                    checked={selectedItem.shadowEnabled}
                    onChange={(e) =>
                      onUpdateItem(
                        selectedItem.id,
                        { shadowEnabled: e.target.checked },
                        true
                      )
                    }
                    className="w-4 h-4 accent-[#6D4C96] rounded"
                  />
                </label>
              </section>

              {/* AUTO CUT-LINE */}
              <section className="space-y-2.5 pb-4 border-b border-[#E8E1F2]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-display text-[12.5px] font-semibold text-[#3C3152]">
                    <Scissors className="w-3.5 h-3.5 text-[#6D4C96]" />
                    <span>{t.autoCutTitle}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={selectedItem.cutEnabled}
                    onChange={(e) =>
                      onUpdateItem(
                        selectedItem.id,
                        { cutEnabled: e.target.checked },
                        true
                      )
                    }
                    className="w-4 h-4 accent-[#6D4C96] rounded cursor-pointer"
                  />
                </div>

                {selectedItem.cutEnabled && (
                  <>
                    <div className="grid grid-cols-2 gap-1.5">
                      {CUT_SHAPES.map((shape) => (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() =>
                            onUpdateItem(
                              selectedItem.id,
                              { cutShape: shape.id as CutShape },
                              true
                            )
                          }
                          className={`px-2.5 py-1.5 rounded-xl border text-left transition-all ${
                            selectedItem.cutShape === shape.id
                              ? 'bg-[#EFE6FA] border-[#6D4C96] text-[#6D4C96]'
                              : 'bg-[#F4EFFA] border-[#E5DDF2] text-[#4A3F5E] hover:bg-white'
                          }`}
                        >
                          <div className="text-[11px] font-semibold leading-tight truncate">
                            {t.cutShapes[shape.id]}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                        <span>{t.cutOffset}</span>
                        <span className="font-mono-nums">{selectedItem.cutOffset}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={18}
                        value={selectedItem.cutOffset}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { cutOffset: Number(e.target.value) },
                            true
                          )
                        }
                        className="w-full"
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-[#766A8C]">
                      <span>{t.cutGuideColor}</span>
                      <input
                        type="color"
                        value={selectedItem.cutLineColor}
                        onChange={(e) =>
                          onUpdateItem(
                            selectedItem.id,
                            { cutLineColor: e.target.value },
                            true
                          )
                        }
                        className="w-6 h-6 rounded-lg border border-[#D8CEEA] cursor-pointer"
                      />
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => onApplyStyleToAll(selectedItem)}
                  className="w-full py-2 px-3 rounded-full bg-[#ECE5F8] hover:bg-[#E1D6F4] border border-[#D4C6EC] text-[#51406E] text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t.applyToAllBtn}</span>
                </button>
              </section>

              {/* PRECISION GEOMETRY */}
              <section className="space-y-2.5">
                <h3 className="font-display text-[12.5px] font-semibold text-[#3C3152]">
                  {t.transformTitle}
                </h3>
                <div className="grid grid-cols-2 gap-1.5">
                  <label className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F4EFFA] border border-[#E5DDF2] text-[11px]">
                    <span className="text-[#766A8C] font-medium">X</span>
                    <input
                      type="number"
                      value={Math.round(selectedItem.x)}
                      onChange={(e) =>
                        onUpdateItem(selectedItem.id, { x: Number(e.target.value) }, true)
                      }
                      className="w-16 text-right bg-transparent font-mono-nums text-[#2B2338] outline-none"
                    />
                  </label>
                  <label className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F4EFFA] border border-[#E5DDF2] text-[11px]">
                    <span className="text-[#766A8C] font-medium">Y</span>
                    <input
                      type="number"
                      value={Math.round(selectedItem.y)}
                      onChange={(e) =>
                        onUpdateItem(selectedItem.id, { y: Number(e.target.value) }, true)
                      }
                      className="w-16 text-right bg-transparent font-mono-nums text-[#2B2338] outline-none"
                    />
                  </label>
                  <label className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F4EFFA] border border-[#E5DDF2] text-[11px]">
                    <span className="text-[#766A8C] font-medium">{t.widthLabel}</span>
                    <input
                      type="number"
                      min={24}
                      value={Math.round(selectedItem.width)}
                      onChange={(e) =>
                        onUpdateItem(
                          selectedItem.id,
                          { width: Math.max(24, Number(e.target.value)) },
                          true
                        )
                      }
                      className="w-16 text-right bg-transparent font-mono-nums text-[#2B2338] outline-none"
                    />
                  </label>
                  <label className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F4EFFA] border border-[#E5DDF2] text-[11px]">
                    <span className="text-[#766A8C] font-medium">{t.heightLabel}</span>
                    <input
                      type="number"
                      min={24}
                      value={Math.round(selectedItem.height)}
                      onChange={(e) =>
                        onUpdateItem(
                          selectedItem.id,
                          { height: Math.max(24, Number(e.target.value)) },
                          true
                        )
                      }
                      className="w-16 text-right bg-transparent font-mono-nums text-[#2B2338] outline-none"
                    />
                  </label>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                    <span>{t.rotationLabel}</span>
                    <span className="font-mono-nums">{selectedItem.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={selectedItem.rotation}
                    onChange={(e) =>
                      onUpdateItem(
                        selectedItem.id,
                        { rotation: Number(e.target.value) },
                        true
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#766A8C] mb-1">
                    <span>{t.opacityLabel}</span>
                    <span className="font-mono-nums">
                      {Math.round(selectedItem.opacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={1}
                    step={0.05}
                    value={selectedItem.opacity}
                    onChange={(e) =>
                      onUpdateItem(
                        selectedItem.id,
                        { opacity: parseFloat(e.target.value) },
                        true
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateItem(
                        selectedItem.id,
                        { flipX: !selectedItem.flipX },
                        true
                      )
                    }
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full border text-[11px] font-semibold transition-colors ${
                      selectedItem.flipX
                        ? 'bg-[#6D4C96] border-[#6D4C96] text-[#FBF9FD]'
                        : 'bg-[#F4EFFA] border-[#E5DDF2] text-[#4A3F5E] hover:bg-white'
                    }`}
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                    <span>{t.flipH}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateItem(
                        selectedItem.id,
                        { flipY: !selectedItem.flipY },
                        true
                      )
                    }
                    className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full border text-[11px] font-semibold transition-colors ${
                      selectedItem.flipY
                        ? 'bg-[#6D4C96] border-[#6D4C96] text-[#FBF9FD]'
                        : 'bg-[#F4EFFA] border-[#E5DDF2] text-[#4A3F5E] hover:bg-white'
                    }`}
                  >
                    <FlipVertical2 className="w-3.5 h-3.5" />
                    <span>{t.flipV}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onMatchAllToItemSize(selectedItem)}
                  className="w-full py-2 px-3 rounded-full bg-[#EFE4FA] hover:bg-[#E4D3F6] border border-[#D3BCEE] text-[#6D4C96] text-[11px] font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Maximize2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.matchAllToThisSizeBtn}</span>
                </button>
              </section>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center px-4 py-10">
              {/* Soft Arched Lilac Craft Medallion */}
              <div className="w-14 h-16 rounded-t-full rounded-b-2xl bg-[#ECE5F8] border border-[#D4C6EC] text-[#51406E] flex items-center justify-center mb-3.5">
                <Scissors className="w-5 h-5" />
              </div>
              <h3 className="font-display text-[15px] font-semibold text-[#6D4C96]">
                {selectedIds.length > 1
                  ? t.multiSelectedTitle(selectedIds.length)
                  : t.selectStickerTitle}
              </h3>
              <p className="text-xs text-[#766A8C] mt-1.5 leading-relaxed">
                {selectedIds.length > 1 ? t.multiSelectedDesc : t.selectStickerDesc}
              </p>
              <button
                type="button"
                onClick={() => onTabChange('layers')}
                className="mt-4 px-4 py-2 rounded-full bg-[#F2ECF9] border border-[#DFD5EE] hover:border-[#51406E] hover:bg-[#ECE5F8] text-xs font-semibold text-[#51406E] transition-colors"
              >
                {t.viewAllLayersBtn(sheet.items.length)}
              </button>
            </div>
          )
        ) : (
          /* LAYERS MANAGER */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[13.5px] font-semibold text-[#2B2338]">
                {t.layersOrderTitle}
              </h2>
              <span className="text-[11px] text-[#766A8C]">{t.topToBottom}</span>
            </div>

            {layersTopDown.length === 0 ? (
              <div className="p-5 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] text-center text-xs text-[#766A8C]">
                {t.layersEmpty}
              </div>
            ) : (
              <div className="space-y-1.5">
                {layersTopDown.map(({ item, actualIndex }) => {
                  const isSelected = selectedIds.includes(item.id);
                  const TypeIcon =
                    item.type === 'image'
                      ? ImageIcon
                      : item.type === 'icon'
                      ? Shapes
                      : Type;

                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={() => setDraggedLayerIdx(actualIndex)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (
                          draggedLayerIdx !== null &&
                          draggedLayerIdx !== actualIndex
                        ) {
                          onReorderLayer(draggedLayerIdx, actualIndex);
                        }
                        setDraggedLayerIdx(null);
                      }}
                      onClick={() => onSelectIds([item.id])}
                      className={`group flex items-center gap-2 p-2 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#EFE6FA] border-[#6D4C96]'
                          : 'bg-[#F4EFFA] border-[#E5DDF2] hover:border-[#C8B9E2] hover:bg-white'
                      } ${!item.visible ? 'opacity-50' : ''}`}
                    >
                      <GripVertical className="w-3.5 h-3.5 text-[#A598BE] shrink-0 cursor-grab" />

                      <div className="w-7 h-7 rounded-xl bg-white border border-[#E2D9F0] flex items-center justify-center shrink-0 overflow-hidden">
                        {item.type === 'image' ? (
                          <img
                            src={item.src}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="w-6 h-6 object-contain"
                          />
                        ) : (
                          <TypeIcon className="w-3.5 h-3.5 text-[#6D4C96]" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        {renamingId === item.id ? (
                          <input
                            type="text"
                            value={renameDraft}
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename();
                              if (e.key === 'Escape') setRenamingId(null);
                            }}
                            className="w-full text-xs font-semibold bg-white border border-[#6D4C96] rounded-lg px-1.5 py-0.5 outline-none"
                          />
                        ) : (
                          <div
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              setRenamingId(item.id);
                              setRenameDraft(localizeBuiltInName(item.name, language));
                            }}
                            className="text-xs font-semibold text-[#2B2338] truncate"
                          >
                            {localizeBuiltInName(item.name, language)}
                          </div>
                        )}
                        <div className="text-[10px] text-[#766A8C] truncate font-mono-nums">
                          {item.cutEnabled ? t.cutActive : t.noCut}
                          {item.borderEnabled ? ` · ${t.borderShort} ${item.borderWidth}px` : ''}
                        </div>
                      </div>

                      <div
                        className="flex items-center gap-0.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          disabled={actualIndex === sheet.items.length - 1}
                          onClick={() => onReorderLayer(actualIndex, actualIndex + 1)}
                          title={t.moveUp}
                          className="p-1 rounded-lg text-[#6A5D82] hover:bg-white disabled:opacity-25"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={actualIndex === 0}
                          onClick={() => onReorderLayer(actualIndex, actualIndex - 1)}
                          title={t.moveDown}
                          className="p-1 rounded-lg text-[#6A5D82] hover:bg-white disabled:opacity-25"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(item.id);
                            setRenameDraft(localizeBuiltInName(item.name, language));
                          }}
                          title={t.rename}
                          className="p-1 rounded-lg text-[#6A5D82] hover:bg-white hidden group-hover:inline-flex"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(item.id, { visible: !item.visible }, true)
                          }
                          title={item.visible ? t.hideLayer : t.showLayer}
                          className="p-1 rounded-lg text-[#6A5D82] hover:bg-white"
                        >
                          {item.visible ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-[#6D4C96]" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem(item.id, { locked: !item.locked }, true)
                          }
                          title={item.locked ? t.unlockLayer : t.lockLayer}
                          className="p-1 rounded-lg text-[#6A5D82] hover:bg-white"
                        >
                          {item.locked ? (
                            <Lock className="w-3.5 h-3.5 text-[#6D4C96]" />
                          ) : (
                            <Unlock className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedItem && (
              <div className="pt-3 border-t border-[#E8E1F2] flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDuplicateItem(selectedItem.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#F4EFFA] border border-[#E2D9F0] hover:border-[#51406E] text-xs font-semibold text-[#3C3152]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.duplicate}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteItem(selectedItem.id)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#EFE4FA] border border-[#D3BCEE] hover:bg-[#E4D3F6] text-xs font-semibold text-[#6D4C96]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{t.delete}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
