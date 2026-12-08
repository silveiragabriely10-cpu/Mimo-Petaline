import React, { useState } from 'react';
import {
  CheckCircle2,
  FileImage,
  FileText,
  FolderArchive,
  KeyRound,
  Loader2,
  Lock,
  Scissors,
  X,
} from 'lucide-react';
import { SHEET_PRESETS } from '../data/presets';
import {
  Language,
  Translations,
  localizeBuiltInSheetTitle,
} from '../i18n/translations';
import { StickerSheet } from '../types/sticker';
import { verifyExportEntitlement } from '../utils/accessApi';
import {
  exportCutLinesSVG,
  exportDigitalZipPack,
  exportSheetPDF,
  exportSheetPNG,
} from '../utils/stickerEngine';

interface ExportModalProps {
  language: Language;
  t: Translations;
  sheet: StickerSheet;
  isDemo: boolean;
  onRequestUnlock: () => void;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  language,
  t,
  sheet,
  isDemo,
  onRequestUnlock,
  onClose,
}) => {
  const preset = SHEET_PRESETS[sheet.presetId];
  const presetInfo = t.presetLabels[sheet.presetId];
  const visibleCount = sheet.items.filter((i) => i.visible).length;

  const [includeCutLines, setIncludeCutLines] = useState(sheet.showCutLines);
  const [includeCropMarks, setIncludeCropMarks] = useState(sheet.showCropMarks);
  const [transparentPng, setTransparentPng] = useState(
    sheet.background.pattern === 'transparent'
  );
  const [digitalShadows, setDigitalShadows] = useState(false);
  const [busyFormat, setBusyFormat] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const runExport = async (format: string, action: () => Promise<void>, doneMsg: string) => {
    if (isDemo) {
      onRequestUnlock();
      return;
    }
    setBusyFormat(format);
    setFeedback(null);
    try {
      const allowed = await verifyExportEntitlement();
      if (!allowed) {
        onRequestUnlock();
        return;
      }
      await action();
      setFeedback(doneMsg);
    } catch {
      setFeedback(t.exportError);
    } finally {
      setBusyFormat(null);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#2B2338]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-[#FBF9FD] rounded-[28px] border border-[#DDD4EC] shadow-2xl overflow-hidden"
      >
        {/* Signature Scalloped Lilac-Plum Header */}
        <div className="relative bg-[#6D4C96] text-[#FBF9FD] px-6 pt-5 pb-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold tracking-tight">
                {t.exportTitle}
              </h2>
              <p className="text-[11.5px] text-[#E6DAF6] mt-0.5 font-mono-nums">
                {localizeBuiltInSheetTitle(sheet.title, language)} · {presetInfo.name} (
                {preset.widthMm}×{preset.heightMm} mm · 300 DPI) ·{' '}
                {t.stickersCount(visibleCount)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-[#E6DAF6] hover:bg-white/15 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <svg
            viewBox="0 0 600 18"
            preserveAspectRatio="none"
            className="absolute left-0 right-0 bottom-0 w-full h-[14px] text-[#FBF9FD]"
            aria-hidden="true"
          >
            <path
              d="M0,18 L0,6 Q15,18 30,6 Q45,18 60,6 Q75,18 90,6 Q105,18 120,6 Q135,18 150,6 Q165,18 180,6 Q195,18 210,6 Q225,18 240,6 Q255,18 270,6 Q285,18 300,6 Q315,18 330,6 Q345,18 360,6 Q375,18 390,6 Q405,18 420,6 Q435,18 450,6 Q465,18 480,6 Q495,18 510,6 Q525,18 540,6 Q555,18 570,6 Q585,18 600,6 L600,18 Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="p-6 space-y-4 max-h-[74vh] overflow-y-auto">
          {isDemo && (
            <div className="p-4 rounded-3xl bg-[#EFE6FA] border border-[#D4C0EE] flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#6D4C96] text-[#FBF9FD] flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-[#2B2338]">
                    {t.demoExportLockedTitle}
                  </h3>
                  <p className="text-xs text-[#5B4F70] mt-0.5 leading-relaxed">
                    {t.demoExportLockedDesc}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRequestUnlock}
                className="px-4 py-2.5 rounded-full bg-[#6D4C96] hover:bg-[#5B3E80] text-[#FBF9FD] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{t.demoExportUnlockCta}</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-2xl bg-[#F3EEF9] border border-[#E2D9F0] text-xs text-[#3C3152]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCutLines}
                onChange={(e) => setIncludeCutLines(e.target.checked)}
                className="w-4 h-4 accent-[#6D4C96] rounded"
              />
              <span>{t.exportIncludeCutLines}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeCropMarks}
                onChange={(e) => setIncludeCropMarks(e.target.checked)}
                className="w-4 h-4 accent-[#6D4C96] rounded"
              />
              <span>{t.exportIncludeCropMarks}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={transparentPng}
                onChange={(e) => setTransparentPng(e.target.checked)}
                className="w-4 h-4 accent-[#51406E] rounded"
              />
              <span>{t.exportTransparentPng}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={digitalShadows}
                onChange={(e) => setDigitalShadows(e.target.checked)}
                className="w-4 h-4 accent-[#51406E] rounded"
              />
              <span>{t.exportDigitalShadows}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* 1. Print PDF */}
            <div className="p-4 rounded-3xl border border-[#E2D9F0] bg-[#F4EFFA] flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#EADDF9] text-[#6D4C96] border border-[#D4C0EE] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#2B2338]">
                      {t.pdfTitle}
                    </h3>
                    <div className="text-[11px] text-[#766A8C] font-mono-nums">
                      {t.pdfMeta}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#5B4F70] mt-2.5 leading-relaxed">
                  {t.pdfDesc}
                </p>
              </div>
              <button
                type="button"
                disabled={busyFormat !== null || visibleCount === 0}
                onClick={() =>
                  runExport(
                    'pdf',
                    () =>
                      exportSheetPDF(sheet, {
                        includeBackground: true,
                        includeCutLines,
                        includeCropMarks,
                        includeShadows: false,
                        highDpi: true,
                      }),
                    t.pdfDone
                  )
                }
                className="w-full py-2.5 px-4 rounded-full bg-[#6D4C96] hover:bg-[#5B3E80] disabled:opacity-50 text-[#FBF9FD] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {busyFormat === 'pdf' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isDemo ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : null}
                <span>{t.pdfBtn}</span>
              </button>
            </div>

            {/* 2. Digital Individual ZIP Pack */}
            <div className="p-4 rounded-3xl border border-[#D4C6EC] bg-[#ECE5F8] flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#DDD0F4] text-[#51406E] border border-[#C6B3E8] flex items-center justify-center shrink-0">
                    <FolderArchive className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#2B2338]">
                      {t.zipTitle}
                    </h3>
                    <div className="text-[11px] text-[#5F4F7D]">{t.zipMeta}</div>
                  </div>
                </div>
                <p className="text-xs text-[#4C3E66] mt-2.5 leading-relaxed">
                  {t.zipDesc}
                </p>
              </div>
              <button
                type="button"
                disabled={busyFormat !== null || visibleCount === 0}
                onClick={() =>
                  runExport(
                    'zip',
                    async () => {
                      await exportDigitalZipPack(sheet, digitalShadows);
                    },
                    t.zipDone(visibleCount)
                  )
                }
                className="w-full py-2.5 px-4 rounded-full bg-[#51406E] hover:bg-[#41325A] disabled:opacity-50 text-[#FBF9FD] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {busyFormat === 'zip' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isDemo ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : null}
                <span>{t.zipBtn(visibleCount)}</span>
              </button>
            </div>

            {/* 3. Full Sheet PNG */}
            <div className="p-4 rounded-3xl border border-[#E2D9F0] bg-[#F4EFFA] flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#E1E4FA] text-[#555CA3] border border-[#C9CEF0] flex items-center justify-center shrink-0">
                    <FileImage className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#2B2338]">
                      {t.pngTitle}
                    </h3>
                    <div className="text-[11px] text-[#766A8C] font-mono-nums">
                      {preset.exportWidthPx} × {preset.exportHeightPx} px
                    </div>
                  </div>
                </div>
                <p className="text-xs text-[#5B4F70] mt-2.5 leading-relaxed">
                  {t.pngDesc}
                </p>
              </div>
              <button
                type="button"
                disabled={busyFormat !== null || visibleCount === 0}
                onClick={() =>
                  runExport(
                    'png',
                    () =>
                      exportSheetPNG(sheet, {
                        includeBackground: !transparentPng,
                        includeCutLines,
                        includeCropMarks,
                        includeShadows: true,
                        highDpi: true,
                      }),
                    t.pngDone
                  )
                }
                className="w-full py-2.5 px-4 rounded-full bg-[#FBF9FD] border border-[#D4C7E8] hover:border-[#51406E] text-[#2B2338] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {busyFormat === 'png' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isDemo ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : null}
                <span>{t.pngBtn}</span>
              </button>
            </div>

            {/* 4. Vector SVG Cut-Lines */}
            <div className="p-4 rounded-3xl border border-[#E2D9F0] bg-[#F4EFFA] flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#F3DEF0] text-[#8D4B82] border border-[#E3C1DE] flex items-center justify-center shrink-0">
                    <Scissors className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#2B2338]">
                      {t.svgTitle}
                    </h3>
                    <div className="text-[11px] text-[#766A8C]">{t.svgMeta}</div>
                  </div>
                </div>
                <p className="text-xs text-[#5B4F70] mt-2.5 leading-relaxed">
                  {t.svgDesc}
                </p>
              </div>
              <button
                type="button"
                disabled={busyFormat !== null || visibleCount === 0}
                onClick={() =>
                  runExport(
                    'svg',
                    () => exportCutLinesSVG(sheet),
                    t.svgDone
                  )
                }
                className="w-full py-2.5 px-4 rounded-full bg-[#FBF9FD] border border-[#D4C7E8] hover:border-[#8D4B82] text-[#2B2338] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
              >
                {busyFormat === 'svg' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isDemo ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : null}
                <span>{t.svgBtn}</span>
              </button>
            </div>
          </div>

          {feedback && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#ECE5F8] border border-[#D4C6EC] text-xs font-semibold text-[#51406E]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
