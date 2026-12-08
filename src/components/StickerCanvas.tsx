import React, { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FlipHorizontal2,
  Lock,
  Redo2,
  RotateCw,
  Trash2,
  Undo2,
} from 'lucide-react';
import { SHEET_PRESETS } from '../data/presets';
import {
  Language,
  Translations,
  localizeBuiltInName,
} from '../i18n/translations';
import {
  ProcessedStickerVisual,
  StickerItem,
  StickerSheet,
} from '../types/sticker';
import { verifyExportEntitlement } from '../utils/accessApi';
import {
  exportSingleStickerPNG,
  getProcessedStickerVisual,
} from '../utils/stickerEngine';
import { SheetBackgroundSvg } from './SheetBackgroundSvg';

interface StickerCanvasProps {
  language: Language;
  t: Translations;
  sheet: StickerSheet;
  selectedIds: string[];
  zoom: number;
  onSelectIds: (ids: string[]) => void;
  onUpdateItem: (id: string, patch: Partial<StickerItem>, commitHistory?: boolean) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onZoomChange: (zoom: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  isDemo: boolean;
  onDemoBlockedExport: () => void;
}

interface RenderedStickerProps {
  language: Language;
  t: Translations;
  item: StickerItem;
  isSelected: boolean;
  showCutLines: boolean;
  zoom: number;
  onPointerDownMove: (e: React.PointerEvent, item: StickerItem) => void;
  onPointerDownResize: (
    e: React.PointerEvent,
    item: StickerItem,
    corner: 'nw' | 'ne' | 'sw' | 'se'
  ) => void;
  onPointerDownRotate: (e: React.PointerEvent, item: StickerItem) => void;
  onDoubleClickText: (item: StickerItem) => void;
}

const RenderedSticker: React.FC<RenderedStickerProps> = React.memo(
  ({
    language,
    t,
    item,
    isSelected,
    showCutLines,
    zoom,
    onPointerDownMove,
    onPointerDownResize,
    onPointerDownRotate,
    onDoubleClickText,
  }) => {
    const [visual, setVisual] = useState<ProcessedStickerVisual | null>(null);

    useEffect(() => {
      let alive = true;
      getProcessedStickerVisual(item).then((res) => {
        if (alive) setVisual(res);
      });
      return () => {
        alive = false;
      };
    }, [item]);

    if (!item.visible) return null;

    const pad = visual?.padPx ?? 24;
    const totalW = item.width + pad * 2;
    const totalH = item.height + pad * 2;
    const invZoom = 1 / Math.max(0.35, zoom);

    return (
      <div
        style={{
          left: item.x,
          top: item.y,
          width: item.width,
          height: item.height,
          transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
          opacity: item.opacity,
        }}
        onPointerDown={(e) => onPointerDownMove(e, item)}
        onDoubleClick={(e) => {
          e.stopPropagation();
          if (item.type === 'text' && !item.locked) {
            onDoubleClickText(item);
          }
        }}
        className={`absolute select-none touch-none ${
          item.locked ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
        }`}
      >
        {visual ? (
          <img
            src={visual.dataUrl}
            alt={localizeBuiltInName(item.name, language)}
            draggable={false}
            style={{
              width: totalW,
              height: totalH,
              left: -pad,
              top: -pad,
            }}
            className="absolute max-w-none pointer-events-none select-none"
          />
        ) : (
          <div className="w-full h-full rounded-2xl bg-[#ECE5F8]/70 border border-[#D4C6EC] animate-pulse" />
        )}

        {showCutLines && item.cutEnabled && visual?.contourPath && (
          <svg
            viewBox={`0 0 ${visual.canvasWidth} ${visual.canvasHeight}`}
            style={{
              width: totalW,
              height: totalH,
              left: -pad,
              top: -pad,
            }}
            className="absolute max-w-none pointer-events-none overflow-visible"
          >
            <path
              d={visual.contourPath}
              fill="none"
              stroke={item.cutLineColor || '#6D4C96'}
              strokeWidth={1.5 * invZoom}
              strokeDasharray={`${5 * invZoom} ${3.5 * invZoom}`}
              vectorEffect="non-scaling-stroke"
              opacity={0.85}
            />
          </svg>
        )}

        {isSelected && (
          <div
            className="absolute inset-0 pointer-events-none rounded-md"
            style={{
              border: `${1.5 * invZoom}px solid ${item.locked ? '#8D80A4' : '#6D4C96'}`,
            }}
          >
            {item.locked ? (
              <div
                style={{
                  transform: `translate(-50%, -140%) scale(${invZoom})`,
                }}
                className="absolute left-1/2 top-0 bg-[#51406E] text-[#FBF9FD] text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 whitespace-nowrap"
              >
                <Lock className="w-2.5 h-2.5" />
                <span>{t.lockedBadge}</span>
              </div>
            ) : (
              <>
                {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
                  const posClass =
                    corner === 'nw'
                      ? 'top-0 left-0 -translate-x-1/2 -translate-y-1/2 cursor-nwse-resize'
                      : corner === 'ne'
                      ? 'top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize'
                      : corner === 'sw'
                      ? 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize'
                      : 'bottom-0 right-0 translate-x-1/2 translate-y-1/2 cursor-nwse-resize';

                  return (
                    <button
                      key={corner}
                      type="button"
                      aria-label="Resize"
                      onPointerDown={(e) => onPointerDownResize(e, item, corner)}
                      style={{
                        width: 10 * invZoom,
                        height: 10 * invZoom,
                        borderWidth: 1.8 * invZoom,
                      }}
                      className={`absolute pointer-events-auto rounded-full bg-[#FBF9FD] border-[#6D4C96] shadow-xs hover:scale-125 transition-transform ${posClass}`}
                    />
                  );
                })}

                <div
                  style={{
                    height: 20 * invZoom,
                    top: -20 * invZoom,
                    width: 1.4 * invZoom,
                  }}
                  className="absolute left-1/2 -translate-x-1/2 bg-[#6D4C96]"
                />
                <button
                  type="button"
                  aria-label="Rotate"
                  onPointerDown={(e) => onPointerDownRotate(e, item)}
                  style={{
                    top: -30 * invZoom,
                    width: 19 * invZoom,
                    height: 19 * invZoom,
                  }}
                  className="absolute left-1/2 -translate-x-1/2 pointer-events-auto rounded-full bg-[#FBF9FD] border border-[#6D4C96] text-[#6D4C96] shadow-xs flex items-center justify-center cursor-grab active:cursor-grabbing hover:bg-[#EFE6FA]"
                >
                  <RotateCw style={{ width: 10.5 * invZoom, height: 10.5 * invZoom }} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }
);

export const StickerCanvas: React.FC<StickerCanvasProps> = ({
  language,
  t,
  sheet,
  selectedIds,
  zoom,
  onSelectIds,
  onUpdateItem,
  onDuplicateSelected,
  onDeleteSelected,
  onZoomChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  isDemo,
  onDemoBlockedExport,
}) => {
  const preset = SHEET_PRESETS[sheet.presetId];
  const presetInfo = t.presetLabels[sheet.presetId];
  const sheetRef = useRef<HTMLDivElement>(null);
  const [snapGuides, setSnapGuides] = useState<{ x?: number; y?: number }>({});
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [activeRotationBadge, setActiveRotationBadge] = useState<number | null>(null);

  const primarySelected =
    selectedIds.length === 1
      ? sheet.items.find((i) => i.id === selectedIds[0]) || null
      : null;

  const editingTextItem = editingTextId
    ? sheet.items.find((i) => i.id === editingTextId && i.type === 'text')
    : null;

  const visibleCount = sheet.items.filter((i) => i.visible).length;

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      onZoomChange(Math.max(0.35, Math.min(2, +(zoom + delta).toFixed(2))));
    }
  };

  const handlePointerDownMove = (e: React.PointerEvent, item: StickerItem) => {
    e.stopPropagation();
    if (editingTextId && editingTextId !== item.id) {
      setEditingTextId(null);
    }

    if (e.shiftKey) {
      const next = selectedIds.includes(item.id)
        ? selectedIds.filter((id) => id !== item.id)
        : [...selectedIds, item.id];
      onSelectIds(next);
      return;
    }

    if (!selectedIds.includes(item.id)) {
      onSelectIds([item.id]);
    }

    if (item.locked) return;

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = item.x;
    const startY = item.y;
    let moved = false;

    const otherItems = sheet.items.filter((other) => other.id !== item.id && other.visible);
    const snapThreshold = 7;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / zoom;
      const dy = (ev.clientY - startClientY) / zoom;
      if (!moved && Math.hypot(dx, dy) < 2) return;
      moved = true;

      let nextX = startX + dx;
      let nextY = startY + dy;

      const guides: { x?: number; y?: number } = {};
      const centerX = preset.widthPx / 2;
      const centerY = preset.heightPx / 2;

      if (!ev.altKey) {
        if (Math.abs(nextX - centerX) < snapThreshold) {
          nextX = centerX;
          guides.x = centerX;
        }
        if (Math.abs(nextY - centerY) < snapThreshold) {
          nextY = centerY;
          guides.y = centerY;
        }

        for (const other of otherItems) {
          if (guides.x === undefined && Math.abs(nextX - other.x) < snapThreshold) {
            nextX = other.x;
            guides.x = other.x;
          }
          if (guides.y === undefined && Math.abs(nextY - other.y) < snapThreshold) {
            nextY = other.y;
            guides.y = other.y;
          }
        }
      }

      setSnapGuides(guides);
      onUpdateItem(
        item.id,
        { x: Math.round(nextX), y: Math.round(nextY) },
        false
      );
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setSnapGuides({});
      if (moved) {
        onUpdateItem(item.id, {}, true);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handlePointerDownResize = (
    e: React.PointerEvent,
    item: StickerItem,
    corner: 'nw' | 'ne' | 'sw' | 'se'
  ) => {
    e.stopPropagation();
    if (item.locked) return;

    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startW = item.width;
    const startH = item.height;
    const aspect = startW / Math.max(1, startH);
    const rad = (-item.rotation * Math.PI) / 180;

    const dirX = corner.includes('e') ? 1 : -1;
    const dirY = corner.includes('s') ? 1 : -1;

    const onMove = (ev: PointerEvent) => {
      const rawDx = (ev.clientX - startClientX) / zoom;
      const rawDy = (ev.clientY - startClientY) / zoom;

      const localDx = rawDx * Math.cos(rad) - rawDy * Math.sin(rad);
      const localDy = rawDx * Math.sin(rad) + rawDy * Math.cos(rad);

      const deltaW = localDx * dirX * 2;
      const deltaH = localDy * dirY * 2;

      let nextW: number;
      let nextH: number;

      if (ev.altKey) {
        nextW = Math.max(28, Math.round(startW + deltaW));
        nextH = Math.max(28, Math.round(startH + deltaH));
      } else {
        const dominant = Math.abs(deltaW) > Math.abs(deltaH) ? deltaW : deltaH * aspect;
        nextW = Math.max(32, Math.round(startW + dominant));
        nextH = Math.max(24, Math.round(nextW / aspect));
      }

      const patch: Partial<StickerItem> = { width: nextW, height: nextH };
      if (item.type === 'text') {
        const scaleRatio = nextH / Math.max(1, startH);
        (patch as Partial<typeof item>).fontSize = Math.max(
          12,
          Math.min(120, Math.round(item.fontSize * scaleRatio))
        );
      }

      onUpdateItem(item.id, patch, false);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      onUpdateItem(item.id, {}, true);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handlePointerDownRotate = (e: React.PointerEvent, item: StickerItem) => {
    e.stopPropagation();
    if (item.locked || !sheetRef.current) return;

    const rect = sheetRef.current.getBoundingClientRect();
    const centerScreenX = rect.left + item.x * zoom;
    const centerScreenY = rect.top + item.y * zoom;

    const onMove = (ev: PointerEvent) => {
      const angleRad = Math.atan2(
        ev.clientY - centerScreenY,
        ev.clientX - centerScreenX
      );
      let deg = Math.round((angleRad * 180) / Math.PI + 90);
      if (deg > 180) deg -= 360;
      if (deg < -180) deg += 360;

      if (ev.shiftKey) {
        deg = Math.round(deg / 15) * 15;
      } else {
        for (const snap of [0, 45, -45, 90, -90, 180, -180]) {
          if (Math.abs(deg - snap) <= 3) {
            deg = snap;
            break;
          }
        }
      }

      setActiveRotationBadge(deg);
      onUpdateItem(item.id, { rotation: deg }, false);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      setActiveRotationBadge(null);
      onUpdateItem(item.id, {}, true);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="flex-1 relative flex min-w-0 min-h-0 overflow-hidden">
      {/* Floating Undo / Redo Controls (Bottom-Left of Canvas Desk) */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className="absolute bottom-4 left-4 z-20 flex items-center gap-0.5 p-1 bg-[#FBF9FD]/95 backdrop-blur-xs border border-[#DCD2EC] rounded-full shadow-[0_8px_22px_rgba(43,35,56,0.10)]"
      >
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title={t.undo}
          aria-label={t.undo}
          className="p-2 rounded-full text-[#4E4266] hover:bg-[#EFEAF8] hover:text-[#2B2338] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <span className="w-px h-4 bg-[#E5DDF2]" aria-hidden="true" />
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title={t.redo}
          aria-label={t.redo}
          className="p-2 rounded-full text-[#4E4266] hover:bg-[#EFEAF8] hover:text-[#2B2338] disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Quick Toolbar for Selected Sticker */}
      {primarySelected && !editingTextId && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 px-2.5 py-1.5 bg-[#FBF9FD]/95 backdrop-blur-xs border border-[#DCD2EC] rounded-full shadow-[0_10px_28px_rgba(43,35,56,0.14)]"
        >
          <span className="text-xs font-semibold text-[#3C3152] px-2.5 max-w-[150px] truncate">
            {localizeBuiltInName(primarySelected.name, language)}
          </span>
          <span className="w-px h-4 bg-[#E2D9F0]" aria-hidden="true" />
          <button
            type="button"
            onClick={onDuplicateSelected}
            title={t.duplicateSticker}
            className="p-1.5 rounded-full text-[#4E4266] hover:bg-[#EFEAF8] hover:text-[#51406E] transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              onUpdateItem(primarySelected.id, { flipX: !primarySelected.flipX }, true)
            }
            title={t.flipHorizontal}
            className="p-1.5 rounded-full text-[#4E4266] hover:bg-[#EFEAF8] hover:text-[#51406E] transition-colors"
          >
            <FlipHorizontal2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={async () => {
              if (isDemo) {
                onDemoBlockedExport();
                return;
              }
              const allowed = await verifyExportEntitlement();
              if (!allowed) {
                onDemoBlockedExport();
                return;
              }
              await exportSingleStickerPNG(primarySelected, false);
            }}
            title={t.downloadSinglePngTooltip}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#51406E] bg-[#ECE5F8] hover:bg-[#E1D6F4] transition-colors whitespace-nowrap"
          >
            {isDemo ? <Lock className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
            <span>{t.downloadSinglePng}</span>
          </button>
          <button
            type="button"
            onClick={onDeleteSelected}
            title={t.deleteSticker}
            className="p-1.5 rounded-full text-[#766A8C] hover:bg-[#EFE4FA] hover:text-[#6D4C96] transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Rotation live readout */}
      {activeRotationBadge !== null && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-[#51406E] text-[#FBF9FD] text-xs font-mono-nums shadow-md pointer-events-none">
          {activeRotationBadge}°
        </div>
      )}

      <main
        onWheel={handleWheel}
        onPointerDown={() => {
          onSelectIds([]);
          setEditingTextId(null);
        }}
        className="flex-1 studio-desk-bg relative overflow-auto flex flex-col items-center justify-start p-9 pb-20 min-w-0"
      >

      {/* Centered Sheet + Editorial Dimension Caption */}
      <div className="my-auto flex flex-col items-center gap-3.5">
        <div
          style={{
            width: preset.widthPx * zoom,
            height: preset.heightPx * zoom,
          }}
          className="relative shrink-0"
        >
          <div
            ref={sheetRef}
            style={{
              width: preset.widthPx,
              height: preset.heightPx,
              transform: `scale(${zoom})`,
              transformOrigin: 'top left',
            }}
            className={`relative rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(43,35,56,0.12)] ring-1 ring-[#D9CEE9] ${
              sheet.background.pattern === 'transparent' ? 'checkerboard-bg' : 'bg-white'
            }`}
          >
            <SheetBackgroundSvg
              background={sheet.background}
              width={preset.widthPx}
              height={preset.heightPx}
            />

            {sheet.showMargins && (
              <div
                className="absolute inset-7 border border-dashed border-[#B7A7D2]/75 rounded-lg pointer-events-none"
                aria-hidden="true"
              />
            )}

            {sheet.showCropMarks && (
              <svg
                width={preset.widthPx}
                height={preset.heightPx}
                className="absolute inset-0 pointer-events-none"
                aria-hidden="true"
              >
                <rect x="18" y="18" width="7" height="7" fill="#56434D" opacity="0.65" />
                <path
                  d={`M ${preset.widthPx - 32} 18 H ${preset.widthPx - 18} V 32`}
                  fill="none"
                  stroke="#66505A"
                  strokeWidth="1.2"
                  opacity="0.65"
                />
                <path
                  d={`M 18 ${preset.heightPx - 32} V ${preset.heightPx - 18} H 32`}
                  fill="none"
                  stroke="#66505A"
                  strokeWidth="1.2"
                  opacity="0.65"
                />
                <path
                  d={`M ${preset.widthPx - 32} ${preset.heightPx - 18} H ${preset.widthPx - 18} V ${preset.heightPx - 32}`}
                  fill="none"
                  stroke="#66505A"
                  strokeWidth="1.2"
                  opacity="0.65"
                />
              </svg>
            )}

            {sheet.items.map((item) => (
              <RenderedSticker
                key={item.id}
                language={language}
                t={t}
                item={item}
                isSelected={selectedIds.includes(item.id)}
                showCutLines={sheet.showCutLines}
                zoom={zoom}
                onPointerDownMove={handlePointerDownMove}
                onPointerDownResize={handlePointerDownResize}
                onPointerDownRotate={handlePointerDownRotate}
                onDoubleClickText={(it) => setEditingTextId(it.id)}
              />
            ))}

            {snapGuides.x !== undefined && (
              <div
                style={{ left: snapGuides.x }}
                className="absolute top-0 bottom-0 w-px bg-[#6D4C96] pointer-events-none z-40"
              />
            )}
            {snapGuides.y !== undefined && (
              <div
                style={{ top: snapGuides.y }}
                className="absolute left-0 right-0 h-px bg-[#6D4C96] pointer-events-none z-40"
              />
            )}

            {editingTextItem && editingTextItem.type === 'text' && (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                style={{
                  left: editingTextItem.x,
                  top: editingTextItem.y,
                  width: Math.max(200, editingTextItem.width + 24),
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute z-50 bg-[#FBF9FD]/95 border-2 border-[#6D4C96] rounded-2xl p-2 shadow-lg"
              >
                <textarea
                  value={editingTextItem.text}
                  autoFocus
                  rows={2}
                  onChange={(e) =>
                    onUpdateItem(editingTextItem.id, { text: e.target.value }, false)
                  }
                  onBlur={() => {
                    onUpdateItem(editingTextItem.id, {}, true);
                    setEditingTextId(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      onUpdateItem(editingTextItem.id, {}, true);
                      setEditingTextId(null);
                    }
                  }}
                  style={{
                    fontFamily: `"${editingTextItem.fontFamily}", sans-serif`,
                    color: editingTextItem.textColor,
                    fontSize: Math.min(34, Math.max(16, editingTextItem.fontSize * 0.75)),
                  }}
                  className="w-full bg-transparent outline-none resize-none text-center"
                />
                <div className="text-[10px] text-[#766A8C] text-center">
                  {t.inlineTextHint}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Clean Unboxed Studio Spec Caption beneath Sheet */}
        <div className="text-[11px] text-[#706487] font-mono-nums flex items-center gap-2 select-none">
          <span>{presetInfo.name}</span>
          <span aria-hidden="true">·</span>
          <span>
            {preset.widthMm} × {preset.heightMm} mm
          </span>
          <span aria-hidden="true">·</span>
          <span>300 DPI</span>
          <span aria-hidden="true">·</span>
          <span>{t.stickersCount(visibleCount)}</span>
        </div>
      </div>
      </main>
    </div>
  );
};
