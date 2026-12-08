import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Minus, Plus } from 'lucide-react';
import { SHEET_PRESETS } from '../data/presets';
import { Translations } from '../i18n/translations';
import { SheetPresetId } from '../types/sticker';

interface BatchSizeControlsProps {
  t: Translations;
  presetId: SheetPresetId;
  currentAvgSizePx: number;
  includeText: boolean;
  onIncludeTextChange: (val: boolean) => void;
  onStandardizeSize: (sizePx: number, commitHistory: boolean, notify?: boolean) => void;
  onStandardizeNotify: (sizePx: number) => void;
  onScaleAll: (factor: number) => void;
  compact?: boolean;
}

const SIZE_PRESETS = [
  { key: 's' as const, px: 110 },
  { key: 'm' as const, px: 160 },
  { key: 'l' as const, px: 210 },
  { key: 'xl' as const, px: 260 },
];

export const BatchSizeControls: React.FC<BatchSizeControlsProps> = ({
  t,
  presetId,
  currentAvgSizePx,
  includeText,
  onIncludeTextChange,
  onStandardizeSize,
  onStandardizeNotify,
  onScaleAll,
  compact = false,
}) => {
  const clampedAvg = Math.max(60, Math.min(320, Math.round(currentAvgSizePx)));
  const [sliderValue, setSliderValue] = useState<number>(clampedAvg);
  const hasCommittedDragRef = useRef(false);

  useEffect(() => {
    if (!hasCommittedDragRef.current) {
      setSliderValue(clampedAvg);
    }
  }, [clampedAvg]);

  const preset = SHEET_PRESETS[presetId];
  const cmValue = ((sliderValue * (preset.widthMm / preset.widthPx)) / 10).toFixed(1);

  const handleSliderChange = (nextVal: number) => {
    setSliderValue(nextVal);
    const shouldPushHistory = !hasCommittedDragRef.current;
    hasCommittedDragRef.current = true;
    onStandardizeSize(nextVal, shouldPushHistory, false);
  };

  const handleSliderRelease = () => {
    if (hasCommittedDragRef.current) {
      hasCommittedDragRef.current = false;
      onStandardizeNotify(sliderValue);
    }
  };

  return (
    <div className={compact ? 'space-y-2.5' : 'space-y-3'}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Maximize2 className="w-3.5 h-3.5 text-[#6D4C96] shrink-0" />
            <h3 className="font-display text-[13px] font-semibold text-[#2B2338] leading-tight">
              {t.batchSizeTitle}
            </h3>
          </div>
          {!compact && (
            <p className="text-[11px] text-[#766A8C] mt-0.5 leading-snug">
              {t.batchSizeSubtitle}
            </p>
          )}
        </div>
        <span className="text-[11px] font-mono-nums font-semibold text-[#6D4C96] whitespace-nowrap shrink-0">
          {sliderValue}px · ~{cmValue}cm
        </span>
      </div>

      {/* Uniform Size Slider */}
      <div>
        <div className="flex items-center justify-between text-[10.5px] text-[#766A8C] mb-1">
          <span>{t.batchSizeUniformLabel}</span>
          <span className="font-mono-nums">60 – 320px</span>
        </div>
        <input
          type="range"
          min={60}
          max={320}
          step={5}
          value={sliderValue}
          onChange={(e) => handleSliderChange(Number(e.target.value))}
          onPointerUp={handleSliderRelease}
          onKeyUp={handleSliderRelease}
          onBlur={handleSliderRelease}
          aria-label={t.batchSizeUniformLabel}
          className="w-full"
        />
      </div>

      {/* Quick Uniform Size Presets (P / M / G / GG) + Proportional -10% / +10% */}
      <div className="flex items-center gap-1.5">
        <div className="grid grid-cols-4 gap-1 flex-1">
          {SIZE_PRESETS.map((sp) => {
            const active = Math.abs(sliderValue - sp.px) <= 6;
            const cm = ((sp.px * (preset.widthMm / preset.widthPx)) / 10).toFixed(1);
            return (
              <button
                key={sp.key}
                type="button"
                title={`${t.batchSizePresets[sp.key]} · ${sp.px}px (~${cm} cm)`}
                onClick={() => {
                  setSliderValue(sp.px);
                  onStandardizeSize(sp.px, true, true);
                }}
                className={`py-1.5 px-1 rounded-full border text-[11px] font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#6D4C96] border-[#6D4C96] text-[#FBF9FD]'
                    : 'bg-[#F3EEF9] border-[#E2D9F0] text-[#4A3F5E] hover:border-[#6D4C96] hover:bg-white'
                }`}
              >
                {t.batchSizePresets[sp.key]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            title={t.batchScaleDown}
            onClick={() => onScaleAll(0.9)}
            className="flex items-center gap-0.5 px-2 py-1.5 rounded-full bg-[#ECE5F8] hover:bg-[#E1D6F5] border border-[#D3C4EC] text-[#51406E] text-[11px] font-mono-nums font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Minus className="w-3 h-3" />
            <span>10%</span>
          </button>
          <button
            type="button"
            title={t.batchScaleUp}
            onClick={() => onScaleAll(1.1)}
            className="flex items-center gap-0.5 px-2 py-1.5 rounded-full bg-[#ECE5F8] hover:bg-[#E1D6F5] border border-[#D3C4EC] text-[#51406E] text-[11px] font-mono-nums font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3 h-3" />
            <span>10%</span>
          </button>
        </div>
      </div>

      {/* Include Text Option */}
      <label className="flex items-center gap-2 text-[11px] text-[#5B4F70] cursor-pointer select-none">
        <input
          type="checkbox"
          checked={includeText}
          onChange={(e) => onIncludeTextChange(e.target.checked)}
          className="w-3.5 h-3.5 accent-[#6D4C96] rounded shrink-0"
        />
        <span>{t.batchSizeIncludeText}</span>
      </label>
    </div>
  );
};
