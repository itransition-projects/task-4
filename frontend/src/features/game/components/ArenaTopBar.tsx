import { useState } from 'react';
import { ArrowLeft, Check, Copy, Settings, ShieldCheck } from 'lucide-react';
import { useTranslation } from '../../../shared/i18n';
import { LanguageSwitcher } from '../../../shared/ui/LanguageSwitcher';

interface ArenaTopBarProps {
  hmac: string;
  isBusy: boolean;
  onBackToMenu: () => void;
  onOpenSettings: () => void;
}

export function ArenaTopBar({
  hmac,
  isBusy,
  onBackToMenu,
  onOpenSettings,
}: ArenaTopBarProps) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const shortHmac = `${hmac.slice(0, 10)}...${hmac.slice(-8)}`;
  const mobileHmac = `${hmac.slice(0, 6)}...${hmac.slice(-4)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hmac);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {

    }
  };

  return (
    <header className="relative z-20 flex items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-5 sm:py-4 md:px-8">
      <div className="flex items-center gap-1.5 sm:gap-2.5">
        <button
          type="button"
          disabled={isBusy}
          onClick={onBackToMenu}
          aria-label={t('common.backToMenu')}
          title={t('common.backToMenu')}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 bg-[#0b0812]/80 px-2.5 py-2 text-xs font-bold uppercase tracking-wider text-zinc-200 backdrop-blur-md transition hover:border-rose-400/60 hover:text-white disabled:opacity-50 sm:px-3.5"
        >
          <ArrowLeft className="h-4 w-4 text-rose-400" />
          <span className="hidden sm:inline">{t('common.backToMenu')}</span>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={onOpenSettings}
          aria-label={t('menu.settings')}
          title={t('menu.settings')}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/30 bg-[#0b0812]/80 px-2.5 py-2 text-xs font-bold uppercase tracking-wider text-emerald-200 backdrop-blur-md transition hover:border-emerald-400/70 hover:text-white disabled:opacity-50 sm:px-3.5"
        >
          <Settings className="h-4 w-4 text-emerald-400" />
          <span className="hidden sm:inline">{t('menu.settings')}</span>
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={handleCopy}
          title={hmac}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-[#0b0812]/85 px-2.5 py-1.5 font-mono text-[11px] text-emerald-200 backdrop-blur-md transition hover:border-emerald-400 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-xs"
        >
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="hidden text-zinc-400 md:inline">
            {t('game.hmacLabel')}:
          </span>
          <span className="font-bold tracking-tight sm:hidden">{mobileHmac}</span>
          <span className="hidden font-bold tracking-tight sm:inline">{shortHmac}</span>
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-zinc-400" />
          )}
        </button>

        <LanguageSwitcher />
      </div>
    </header>
  );
}
