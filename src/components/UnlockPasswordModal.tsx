import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, X } from 'lucide-react';
import { Translations } from '../i18n/translations';
import {
  AccessRole,
  setupSingleAccessPassword,
  verifySingleAccessPassword,
} from '../utils/accessApi';

interface UnlockPasswordModalProps {
  t: Translations;
  needsPasswordSetup: boolean;
  etsyShopUrl: string | null;
  onPasswordConfigured: () => void;
  onUnlocked: (role: AccessRole, wasFirstSetup?: boolean) => void;
  onClose: () => void;
}

export const UnlockPasswordModal: React.FC<UnlockPasswordModalProps> = ({
  t,
  needsPasswordSetup,
  etsyShopUrl,
  onPasswordConfigured,
  onUnlocked,
  onClose,
}) => {
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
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
      setBusy(true);
      setErrorMsg(null);
      try {
        const session = await setupSingleAccessPassword(trimmed);
        onPasswordConfigured();
        onUnlocked(session.role, true);
      } catch (err) {
        const code = err instanceof Error ? err.message : '';
        if (code === 'already_configured') {
          onPasswordConfigured();
        } else {
          setErrorMsg(t.gateErrorGeneric);
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!trimmed) {
      setErrorMsg(t.gateErrorRequired);
      return;
    }

    setBusy(true);
    setErrorMsg(null);
    try {
      const session = await verifySingleAccessPassword(trimmed);
      onUnlocked(session.role, false);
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
      setBusy(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#2B2338]/45 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#FBF9FD] rounded-[28px] border border-[#DDD4EC] shadow-2xl overflow-hidden"
      >
        <div className="relative bg-[#6D4C96] text-[#FBF9FD] px-6 pt-5 pb-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-t-full rounded-b-xl bg-[#FBF9FD]/15 flex items-center justify-center shrink-0">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold">
                  {needsPasswordSetup ? t.gateSetupTitle : t.unlockModalTitle}
                </h2>
                <p className="text-[11.5px] text-[#E6DAF6]">{t.unlockModalSubtitle}</p>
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

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs text-[#6B5E82] leading-relaxed">
            {needsPasswordSetup ? t.gateSetupSubtitle : t.gateKeySubtitle}
          </p>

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
              autoFocus
              autoComplete={needsPasswordSetup ? 'new-password' : 'current-password'}
              maxLength={128}
              className="w-full pl-4 pr-11 py-3 rounded-2xl bg-[#F4EFFA] border border-[#DCD1EE] focus:border-[#6D4C96] focus:bg-white outline-none text-sm font-medium text-[#2B2338] placeholder:text-[#9E92B5]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              tabIndex={-1}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-[#766A8C] hover:text-[#51406E] hover:bg-[#ECE5F8] transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {needsPasswordSetup && (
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
              className="w-full px-4 py-3 rounded-2xl bg-[#F4EFFA] border border-[#DCD1EE] focus:border-[#6D4C96] focus:bg-white outline-none text-sm font-medium text-[#2B2338] placeholder:text-[#9E92B5]"
            />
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
            disabled={busy}
            className="w-full py-3 px-4 rounded-full bg-[#6D4C96] hover:bg-[#5B3E80] disabled:opacity-60 text-[#FBF9FD] text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {busy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <KeyRound className="w-4 h-4" />
            )}
            <span>
              {busy
                ? t.gateUnlocking
                : needsPasswordSetup
                ? t.gateSetupBtn
                : t.gateUnlockBtn}
            </span>
          </button>

          {etsyShopUrl && (
            <a
              href={etsyShopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-xs font-semibold text-[#6D4C96] hover:underline pt-1"
            >
              {t.gateBuyOnEtsy}
            </a>
          )}
        </form>
      </div>
    </div>
  );
};
