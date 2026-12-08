import React, { useEffect, useState } from 'react';
import { Keyboard, RotateCcw, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { ShortcutActionId, ShortcutBinding, ShortcutMap } from '../types/sticker';
import { DEFAULT_SHORTCUTS, formatShortcut } from '../utils/shortcuts';

interface ShortcutsModalProps {
  t: Translations;
  shortcuts: ShortcutMap;
  onUpdateShortcut: (id: ShortcutActionId, binding: ShortcutBinding) => void;
  onResetShortcuts: () => void;
  onClose: () => void;
}

const CATEGORIES: ShortcutBinding['category'][] = [
  'Edição',
  'Camadas',
  'Visualização',
  'Arquivo',
];

export const ShortcutsModal: React.FC<ShortcutsModalProps> = ({
  t,
  shortcuts,
  onUpdateShortcut,
  onResetShortcuts,
  onClose,
}) => {
  const [recordingId, setRecordingId] = useState<ShortcutActionId | null>(null);

  useEffect(() => {
    if (!recordingId) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) {
        return;
      }

      if (e.key === 'Escape') {
        setRecordingId(null);
        return;
      }

      const current = shortcuts[recordingId];
      onUpdateShortcut(recordingId, {
        ...current,
        key: e.key.length === 1 ? e.key.toLowerCase() : e.key,
        ctrl: e.ctrlKey || e.metaKey,
        shift: e.shiftKey,
        alt: e.altKey,
      });
      setRecordingId(null);
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [recordingId, shortcuts, onUpdateShortcut]);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#2B2338]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl bg-[#FBF9FD] rounded-[28px] border border-[#DDD4EC] shadow-2xl overflow-hidden"
      >
        {/* Scalloped Deep Lilac-Plum Header */}
        <div className="relative bg-[#51406E] text-[#FBF9FD] px-6 pt-5 pb-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#FBF9FD]/15 text-[#FBF9FD] flex items-center justify-center shrink-0">
                <Keyboard className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold">
                  {t.shortcutsTitle}
                </h2>
                <p className="text-[11.5px] text-[#DED5F2]">{t.shortcutsSubtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full text-[#DED5F2] hover:bg-white/15 hover:text-white transition-colors"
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

        <div className="p-6 max-h-[62vh] overflow-y-auto space-y-5">
          {CATEGORIES.map((category) => {
            const list = (Object.values(shortcuts) as ShortcutBinding[]).filter(
              (s) => s.category === category
            );
            return (
              <div key={category}>
                <h3 className="font-display text-xs font-semibold text-[#6D4C96] mb-2">
                  {t.shortcutCategories[category]}
                </h3>
                <div className="space-y-1.5">
                  {list.map((binding) => {
                    const isRecording = recordingId === binding.id;
                    return (
                      <div
                        key={binding.id}
                        className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-[#F4EFFA] border border-[#E5DDF2]"
                      >
                        <span className="text-xs font-semibold text-[#2B2338]">
                          {t.shortcutLabels[binding.id]}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRecordingId(isRecording ? null : binding.id)
                          }
                          className={`px-3 py-1 rounded-full text-xs font-mono-nums font-medium border transition-all whitespace-nowrap ${
                            isRecording
                              ? 'bg-[#6D4C96] border-[#6D4C96] text-[#FBF9FD]'
                              : 'bg-[#FBF9FD] border-[#D8CEEA] text-[#3C3152] hover:border-[#51406E]'
                          }`}
                        >
                          {isRecording
                            ? t.pressKey
                            : formatShortcut(binding, t.spaceKeyLabel)}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="p-3.5 rounded-2xl bg-[#EFE9F9] border border-[#DACDF0] text-[11px] text-[#453661]">
            {t.arrowNudgeTip}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-[#E8E1F2] flex items-center justify-between bg-[#F4EFFA]">
          <button
            type="button"
            onClick={() => {
              setRecordingId(null);
              onResetShortcuts();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[#5B4F70] hover:bg-[#FBF9FD] border border-transparent hover:border-[#D8CEEA] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>
              {t.resetDefaults} ({Object.keys(DEFAULT_SHORTCUTS).length})
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#6D4C96] hover:bg-[#5B3E80] text-[#FBF9FD] text-xs font-semibold transition-colors"
          >
            {t.done}
          </button>
        </div>
      </div>
    </div>
  );
};
