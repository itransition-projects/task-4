import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Copy,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useTranslation } from '../../../shared/i18n';
import type { PlayRoundResponse } from '../../game/types/game.types';
import { verifyHmacSha3_256 } from '../utils/verifyHmac';

interface FairPlayModalProps {
  result: PlayRoundResponse;
  onClose: () => void;
}

export function FairPlayModal({ result, onClose }: FairPlayModalProps) {
  const { t } = useTranslation();

  const [moveInput, setMoveInput] = useState(result.computerMove);
  const [keyInput, setKeyInput] = useState(result.secretKey);
  const [copiedField, setCopiedField] = useState<'key' | 'hmac' | null>(null);

  const verification = useMemo(
    () => verifyHmacSha3_256(keyInput, moveInput, result.hmac),
    [keyInput, moveInput, result.hmac],
  );

  const isEdited =
    moveInput !== result.computerMove || keyInput !== result.secretKey;

  const handleCopy = async (value: string, field: 'key' | 'hmac') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1500);
    } catch {

    }
  };

  const handleReset = () => {
    setMoveInput(result.computerMove);
    setKeyInput(result.secretKey);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-2.5 backdrop-blur-sm sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="fair-play-title"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="cyber-scroll max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-emerald-400/35 bg-[#0e0a17] p-4 text-zinc-100 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-6"
      >

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="fair-play-title"
              className="font-display text-xl uppercase tracking-wider text-white sm:text-2xl"
            >
              {t('fairPlay.title')}
            </h2>
            <p className="mt-1 font-mono text-xs text-zinc-400">
              {t('fairPlay.subtitle')}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.close')}
            className="cursor-pointer rounded-lg border border-white/10 p-1.5 text-zinc-400 transition hover:border-rose-400/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className={`mt-5 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
            verification.isMatch
              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
              : 'border-rose-500/55 bg-rose-500/15 text-rose-200'
          }`}
        >
          {verification.isMatch ? (
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-400" />
          ) : (
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-400" />
          )}
          <span>
            {verification.isMatch
              ? t('fairPlay.verified')
              : verification.isValidHexKey
                ? t('fairPlay.mismatch')
                : t('fairPlay.invalidKey')}
          </span>
        </div>

        <div className="mt-5 space-y-4">

          <div>
            <label
              htmlFor="fp-move"
              className="block font-mono text-xs font-bold uppercase tracking-wider text-zinc-400"
            >
              {t('fairPlay.computerMove')}
            </label>
            <input
              id="fp-move"
              type="text"
              value={moveInput}
              onChange={(e) => setMoveInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 font-mono text-xs text-white outline-none transition focus:border-emerald-400 sm:px-3.5 sm:py-2.5 sm:text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="fp-key"
                className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-400"
              >
                {t('fairPlay.secretKey')}
              </label>
              <button
                type="button"
                onClick={() => {
                  void handleCopy(keyInput, 'key');
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-emerald-300 hover:text-emerald-200"
              >
                {copiedField === 'key' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>Copy</span>
              </button>
            </div>
            <input
              id="fp-key"
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2 font-mono text-[11px] text-zinc-200 outline-none transition focus:border-emerald-400 sm:px-3.5 sm:py-2.5 sm:text-xs"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-zinc-400">
                {t('fairPlay.originalHmac')}
              </span>
              <button
                type="button"
                onClick={() => {
                  void handleCopy(result.hmac, 'hmac');
                }}
                className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-emerald-300 hover:text-emerald-200"
              >
                {copiedField === 'hmac' ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>Copy</span>
              </button>
            </div>
            <div className="mt-1.5 break-all rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-[11px] text-zinc-300 sm:px-3.5 sm:py-2.5 sm:text-xs">
              {result.hmac}
            </div>
          </div>

          <div>
            <span className="block font-mono text-xs font-bold uppercase tracking-wider text-zinc-400">
              {t('fairPlay.calculatedHmac')}
            </span>
            <div
              className={`mt-1.5 break-all rounded-xl border px-3 py-2 font-mono text-[11px] sm:px-3.5 sm:py-2.5 sm:text-xs ${
                verification.isMatch
                  ? 'border-emerald-400/45 bg-emerald-950/30 text-emerald-300'
                  : 'border-rose-500/45 bg-rose-950/30 text-rose-300'
              }`}
            >
              {verification.calculatedHmac ?? '—'}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
          <p className="text-xs text-zinc-400">{t('fairPlay.tryEditHint')}</p>

          <div className="flex items-center gap-2">
            {isEdited && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-bold text-zinc-200 transition hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t('fairPlay.resetValues')}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl bg-rose-600 px-4 py-2 font-display text-xs uppercase tracking-wider text-white transition hover:bg-rose-500"
            >
              {t('common.close')}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
