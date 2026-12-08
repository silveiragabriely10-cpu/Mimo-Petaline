import React, { useState } from 'react';
import {
  ArrowRight,
  ExternalLink,
  Eye,
  EyeOff,
  FolderArchive,
  KeyRound,
  Loader2,
  Printer,
  Scissors,
  Sparkles,
} from 'lucide-react';
import { STARTER_ILLUSTRATIONS } from '../data/presets';
import { Language, Translations } from '../i18n/translations';
import {
  AccessRole,
  setupSingleAccessPassword,
  startFreeDemoSession,
  verifySingleAccessPassword,
} from '../utils/accessApi';

interface AccessGateProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: Translations;
  needsPasswordSetup: boolean;
  etsyShopUrl: string | null;
  onPasswordConfigured: () => void;
  onAuthenticated: (role: AccessRole, wasFirstSetup?: boolean) => void;
}

const PREVIEW_ARCHES = [
  { art: STARTER_ILLUSTRATIONS[0], bg: '#E9DDF8' },
  { art: STARTER_ILLUSTRATIONS[1], bg: '#E0E4FA' },
  { art: STARTER_ILLUSTRATIONS[2], bg: '#F2DEF2' },
];

export const AccessGate: React.FC<AccessGateProps> = ({
  language,
  onLanguageChange,
  t,
  needsPasswordSetup,
  etsyShopUrl,
  onPasswordConfigured,
  onAuthenticated,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busyMode, setBusyMode] = useState<'password' | 'demo' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = passwordInput.trim();

    if (needsPasswordSetup) {
      if (trimmed.length < 4) {
        setErrorMsg(t.gateErrorWeak);
        return;
      }
      if (trimmed !== confirmInput.trim()) {
        setErrorMsg(t.gateErrorMismatch);
        return;
      }

      setBusyMode('password');
      setErrorMsg(null);
      try {
        const session = await setupSingleAccessPassword(trimmed);
        onPasswordConfigured();
        onAuthenticated(session.role, true);
      } catch (err) {
        const code = err instanceof Error ? err.message : '';
        if (code === 'already_configured') {
          onPasswordConfigured();
        } else {
          setErrorMsg(t.gateErrorGeneric);
        }
      } finally {
        setBusyMode(null);
      }
      return;
    }

    if (!trimmed) {
      setErrorMsg(t.gateErrorRequired);
      return;
    }

    setBusyMode('password');
    setErrorMsg(null);
    try {
      const session = await verifySingleAccessPassword(trimmed);
      onAuthenticated(session.role, false);
    } catch (err) {
      const code = err instanceof Error ? err.message : '';
      if (code === 'invalid_password') {
        setErrorMsg(t.gateErrorInvalid);
      } else if (code === 'rate_limited') {
        setErrorMsg(t.gateErrorRateLimit);
      } else {
        setErrorMsg(t.gateErrorGeneric);
      }
    } finally {
      setBusyMode(null);
    }
  };

  const handleEnterDemo = async () => {
    setBusyMode('demo');
    setErrorMsg(null);
    try {
      const session = await startFreeDemoSession();
      onAuthenticated(session.role, false);
    } catch {
      setErrorMsg(t.gateErrorGeneric);
    } finally {
      setBusyMode(null);
    }
  };

  return (
    <div className="min-h-screen w-screen studio-desk-bg text-[#2B2338] flex flex-col overflow-y-auto">
      {/* Top Lilac Header */}
      <header className="w-full max-w-5xl mx-auto px-6 pt-6 pb-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FBF9FD] border border-[#DDD4EC] flex items-center justify-center shadow-xs shrink-0">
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
          </div>
          <span className="font-display text-xl font-bold tracking-tight text-[#6D4C96]">
            MimoStickers
          </span>
        </div>

        <div
          role="group"
          aria-label="Language"
          className="flex items-center p-0.5 bg-[#FBF9FD] border border-[#DFD5EE] rounded-full shadow-xs"
        >
          <button
            type="button"
            onClick={() => onLanguageChange('pt')}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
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
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
              language === 'en'
                ? 'bg-[#51406E] text-[#FBF9FD]'
                : 'text-[#766A8C] hover:text-[#2B2338]'
            }`}
          >
            EN
          </button>
        </div>
      </header>

      {/* Main Centered Split Card */}
      <main className="flex-1 flex items-center justify-center px-6 py-6">
        <div className="w-full max-w-5xl bg-[#FBF9FD] rounded-[32px] border border-[#DDD4EC] shadow-[0_24px_60px_rgba(43,35,56,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Showcase Panel */}
          <div className="lg:col-span-6 bg-[#51406E] text-[#FBF9FD] p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div>
              <h1 className="font-display text-3xl sm:text-[34px] font-bold leading-[1.15] tracking-tight">
                {t.gateHeadline}
              </h1>
              <p className="text-sm text-[#E4DCF5] mt-3 leading-relaxed">
                {t.gateSubtitle}
              </p>

              {/* Arched Craft Sticker Preview Trio */}
              <div className="grid grid-cols-3 gap-3 mt-7">
                {PREVIEW_ARCHES.map(({ art, bg }) => {
                  const name = t.illustrationNames[art.id] || art.name;
                  return (
                    <div key={art.id} className="flex flex-col items-center">
                      <div
                        style={{ backgroundColor: bg }}
                        className="w-full aspect-[4/4.5] rounded-t-[80px] rounded-b-2xl p-2 flex items-end justify-center border border-white/20 shadow-sm"
                      >
                        <div className="w-full h-[88%] rounded-t-[66px] rounded-b-xl bg-white/95 p-1.5 flex items-center justify-center overflow-hidden">
                          <img
                            src={art.src}
                            alt={name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </div>
                      <span className="text-[10.5px] font-medium text-[#E8E0F8] mt-1.5 truncate w-full text-center">
                        {name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 pt-6 border-t border-white/15 space-y-2.5 text-xs text-[#EAE2F8]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center shrink-0">
                  <Printer className="w-3.5 h-3.5 text-[#EBDDFD]" />
                </div>
                <span>{t.gateFeaturePrint}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center shrink-0">
                  <FolderArchive className="w-3.5 h-3.5 text-[#EBDDFD]" />
                </div>
                <span>{t.gateFeatureDigital}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center shrink-0">
                  <Scissors className="w-3.5 h-3.5 text-[#EBDDFD]" />
                </div>
                <span>{t.gateFeatureCut}</span>
              </div>
            </div>
          </div>

          {/* Right Single-Password & Free Demo Column */}
          <div className="lg:col-span-6 p-8 sm:p-10 flex flex-col justify-between bg-[#FBF9FD]">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#EFE6FA] border border-[#D7C6F0] text-[#6D4C96] flex items-center justify-center shrink-0">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#2B2338]">
                    {needsPasswordSetup ? t.gateSetupTitle : t.gateKeyTitle}
                  </h2>
                  <p className="text-xs text-[#766A8C] mt-0.5">
                    {needsPasswordSetup ? t.gateSetupSubtitle : t.gateKeySubtitle}
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-3">
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder={
                      needsPasswordSetup
                        ? t.gateSetupPasswordPlaceholder
                        : t.gateKeyPlaceholder
                    }
                    autoComplete={needsPasswordSetup ? 'new-password' : 'current-password'}
                    maxLength={128}
                    className="w-full pl-4 pr-11 py-3.5 rounded-2xl bg-[#F4EFFA] border border-[#DCD1EE] focus:border-[#6D4C96] focus:bg-white outline-none text-sm font-medium text-[#2B2338] placeholder:text-[#9E92B5] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#766A8C] hover:text-[#51406E] hover:bg-[#ECE5F8] transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>

                {needsPasswordSetup && (
                  <>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmInput}
                      onChange={(e) => {
                        setConfirmInput(e.target.value);
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder={t.gateSetupConfirmPlaceholder}
                      autoComplete="new-password"
                      maxLength={128}
                      className="w-full px-4 py-3.5 rounded-2xl bg-[#F4EFFA] border border-[#DCD1EE] focus:border-[#6D4C96] focus:bg-white outline-none text-sm font-medium text-[#2B2338] placeholder:text-[#9E92B5] transition-colors"
                    />
                    <p className="text-[11px] text-[#766A8C] leading-snug px-1">
                      {t.gateSetupHint}
                    </p>
                  </>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="px-3.5 py-2.5 rounded-2xl bg-[#F5E6F6] border border-[#DFB9E2] text-xs font-medium text-[#7D3A79]"
                  >
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={busyMode !== null}
                  className="w-full py-3.5 px-5 rounded-full bg-[#6D4C96] hover:bg-[#5B3E80] disabled:opacity-60 text-[#FBF9FD] text-sm font-semibold transition-all flex items-center justify-center gap-2 shadow-xs active:scale-[0.99]"
                >
                  {busyMode === 'password' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.gateUnlocking}</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {needsPasswordSetup ? t.gateSetupBtn : t.gateUnlockBtn}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Divider */}
              <div className="my-6 flex items-center gap-3">
                <div className="flex-1 h-px bg-[#E5DDF2]" />
                <span className="text-[11px] font-semibold text-[#8A7DA3] uppercase tracking-wider">
                  {t.gateOrDivider}
                </span>
                <div className="flex-1 h-px bg-[#E5DDF2]" />
              </div>

              {/* Free Demo Card */}
              <div className="p-4 rounded-3xl bg-[#F4EFFA] border border-[#E2D9F0] space-y-3">
                <button
                  type="button"
                  onClick={handleEnterDemo}
                  disabled={busyMode !== null}
                  className="w-full py-3 px-5 rounded-full bg-[#ECE5F8] hover:bg-[#E0D4F4] border border-[#CEBEEB] text-[#51406E] text-sm font-semibold transition-colors flex items-center justify-center gap-2"
                >
                  {busyMode === 'demo' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#6D4C96]" />
                  )}
                  <span>{t.gateDemoBtn}</span>
                </button>
                <p className="text-[11.5px] text-[#6B5E82] leading-relaxed text-center px-1">
                  {t.gateDemoHint}
                </p>
              </div>

              {etsyShopUrl && (
                <a
                  href={etsyShopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 w-full py-2.5 px-4 rounded-full border border-[#DFD5EE] hover:border-[#6D4C96] text-xs font-semibold text-[#6D4C96] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{t.gateBuyOnEtsy}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="mt-7 pt-4 border-t border-[#E8E1F2] flex items-center justify-end">
              <span className="text-[11px] font-mono-nums text-[#9689AD]">
                300 DPI · PDF · ZIP · SVG
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
