import React, { useRef, useState } from 'react';
import {
  Copy,
  Download,
  FolderHeart,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { SHEET_TEMPLATES, SheetTemplate } from '../data/presets';
import {
  Language,
  Translations,
  localizeBuiltInSheetTitle,
} from '../i18n/translations';
import { StickerSheet } from '../types/sticker';
import { exportSheetBackupJson, parseSheetBackupJson } from '../utils/storage';

interface SheetsDrawerProps {
  language: Language;
  t: Translations;
  sheets: StickerSheet[];
  activeSheetId: string;
  onSelectSheet: (id: string) => void;
  onCreateFromTemplate: (template: SheetTemplate) => void;
  onDuplicateSheet: (id: string) => void;
  onDeleteSheet: (id: string) => void;
  onImportSheetBackup: (sheet: StickerSheet) => void;
  onClose: () => void;
}

export const SheetsDrawer: React.FC<SheetsDrawerProps> = ({
  language,
  t,
  sheets,
  activeSheetId,
  onSelectSheet,
  onCreateFromTemplate,
  onDuplicateSheet,
  onDeleteSheet,
  onImportSheetBackup,
  onClose,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    const text = await file.text();
    const parsed = parseSheetBackupJson(text);
    if (parsed) {
      onImportSheetBackup(parsed);
    } else {
      setImportError(t.invalidBackupError);
    }
    e.target.value = '';
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#2B2338]/40 backdrop-blur-[2px] flex justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FBF9FD] h-full border-l border-[#DDD4EC] shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Scalloped Lilac-Plum Header */}
        <div className="relative bg-[#6D4C96] text-[#FBF9FD] px-6 pt-5 pb-7 shrink-0">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#FBF9FD]/15 text-[#FBF9FD] flex items-center justify-center shrink-0">
                <FolderHeart className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold">
                  {t.mySheetsTitle}
                </h2>
                <p className="text-[11px] text-[#E6DAF6]">{t.mySheetsSubtitle}</p>
              </div>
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
            viewBox="0 0 440 18"
            preserveAspectRatio="none"
            className="absolute left-0 right-0 bottom-0 w-full h-[13px] text-[#FBF9FD]"
            aria-hidden="true"
          >
            <path
              d="M0,18 L0,6 Q14,18 28,6 Q42,18 56,6 Q70,18 84,6 Q98,18 112,6 Q126,18 140,6 Q154,18 168,6 Q182,18 196,6 Q210,18 224,6 Q238,18 252,6 Q266,18 280,6 Q294,18 308,6 Q322,18 336,6 Q350,18 364,6 Q378,18 392,6 Q406,18 420,6 Q430,18 440,6 L440,18 Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-display text-xs font-semibold text-[#3C3152]">
                {t.savedSheetsTitle(sheets.length)}
              </h3>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1 text-[11px] font-semibold text-[#51406E] hover:underline"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t.importBackup}</span>
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>

            {importError && (
              <div className="mb-2.5 px-3 py-2 rounded-2xl bg-[#EFE4FA] border border-[#D3BCEE] text-xs text-[#6D4C96]">
                {importError}
              </div>
            )}

            <div className="space-y-2">
              {sheets.map((s) => {
                const isActive = s.id === activeSheetId;
                const presetInfo = t.presetLabels[s.presetId];
                return (
                  <div
                    key={s.id}
                    onClick={() => {
                      onSelectSheet(s.id);
                      onClose();
                    }}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isActive
                        ? 'bg-[#ECE5F8] border-[#6D4C96]'
                        : 'bg-[#F4EFFA] border-[#E5DDF2] hover:border-[#C8B9E2] hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        style={{
                          backgroundColor:
                            s.background.pattern === 'transparent'
                              ? '#FFFFFF'
                              : s.background.baseColor,
                        }}
                        className={`w-10 h-12 rounded-t-full rounded-b-xl border border-[#D8CEEA] shrink-0 flex items-center justify-center text-[10px] font-mono-nums text-[#5B4F70] ${
                          s.background.pattern === 'transparent' ? 'checkerboard-bg' : ''
                        }`}
                      >
                        {s.items.length}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#2B2338] truncate">
                          {localizeBuiltInSheetTitle(s.title, language)}
                        </div>
                        <div className="text-[11px] text-[#766A8C] font-mono-nums">
                          {presetInfo.name} · {t.stickersCount(s.items.length)}
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => exportSheetBackupJson(s)}
                        title={t.downloadBackupTooltip}
                        className="p-1.5 rounded-full text-[#6A5D82] hover:bg-[#FBF9FD] hover:text-[#51406E]"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateSheet(s.id)}
                        title={t.duplicateSheetTooltip}
                        className="p-1.5 rounded-full text-[#6A5D82] hover:bg-[#FBF9FD] hover:text-[#2B2338]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      {sheets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onDeleteSheet(s.id)}
                          title={t.deleteSheetTooltip}
                          className="p-1.5 rounded-full text-[#766A8C] hover:bg-[#EFE4FA] hover:text-[#6D4C96]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8E1F2]">
            <h3 className="font-display text-xs font-semibold text-[#3C3152] mb-2.5">
              {t.createNewSheetTitle}
            </h3>
            <div className="grid grid-cols-1 gap-2">
              {SHEET_TEMPLATES.map((tpl) => {
                const tplText = t.templateInfo[tpl.id] || {
                  name: tpl.name,
                  description: tpl.description,
                };
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      onCreateFromTemplate({ ...tpl, name: tplText.name });
                      onClose();
                    }}
                    className="flex items-center justify-between p-3 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2] hover:border-[#6D4C96] hover:bg-white transition-all text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        style={{ backgroundColor: tpl.background.baseColor }}
                        className={`w-9 h-10 rounded-t-full rounded-b-xl border border-[#D8CEEA] shrink-0 flex items-center justify-center ${
                          tpl.background.pattern === 'transparent' ? 'checkerboard-bg' : ''
                        }`}
                      >
                        <Plus className="w-4 h-4 text-[#6D4C96]" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#2B2338]">
                          {tplText.name}
                        </div>
                        <div className="text-[11px] text-[#766A8C] truncate">
                          {tplText.description}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
