import { motion } from 'motion/react';
import {
  AlertTriangle,
  ChevronRight,
  Loader2,
  Play,
  Settings,
} from 'lucide-react';
import { MenuRoomBackground } from '../../../shared/assets/backgrounds/MenuRoomBackground';
import { useTranslation, type TranslationKey } from '../../../shared/i18n';
import { LanguageSwitcher } from '../../../shared/ui/LanguageSwitcher';

interface GameMenuProps {
  isStarting: boolean;
  errorCode: string | null;
  onStartGame: () => void;
  onOpenSettings: () => void;
}

export function GameMenu({
  isStarting,
  errorCode,
  onStartGame,
  onOpenSettings,
}: GameMenuProps) {
  const { t } = useTranslation();

  const errorMessage = errorCode
    ? t(`errors.${errorCode}` as TranslationKey)
    : null;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#09060d] select-none">

      <MenuRoomBackground className="pointer-events-none absolute inset-0 block h-full w-full" />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09060d]/80 via-[#09060d]/45 to-transparent sm:hidden" />

      <div className="absolute top-3 right-3 z-20 sm:top-5 sm:right-6 md:right-10">
        <LanguageSwitcher />
      </div>

      <main className="relative z-10 flex h-full items-center overflow-y-auto px-5 pt-20 pb-8 sm:px-8 sm:pt-12 md:px-14 lg:px-20">
        <motion.section
          initial={{ opacity: 0, x: -32 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex w-full max-w-2xl flex-col items-start"
        >

          <div className="mb-3.5 flex items-center gap-3.5 sm:mb-5">
            <span className="h-1.5 w-16 rounded-full bg-rose-500 shadow-[0_0_14px_#ff2a55]" />
            <span className="h-1.5 w-7 rounded-full bg-emerald-400 shadow-[0_0_14px_#00ff88]" />
          </div>

          <h1 className="font-display text-4xl leading-[1.04] uppercase tracking-wider text-white drop-shadow-[0_8px_28px_rgba(255,42,85,0.48)] sm:text-6xl md:text-7xl lg:text-8xl">
            <span className="bg-linear-to-r from-white via-rose-200 to-emerald-300 bg-clip-text text-transparent">
              {t('common.appName')}
            </span>
          </h1>

          <p className="mt-3.5 max-w-lg text-sm leading-relaxed text-zinc-200/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:mt-5 sm:text-lg">
            {t('menu.subtitle')}
          </p>

          {errorMessage && (
            <div
              role="alert"
              className="mt-6 flex items-center gap-2.5 border-l-4 border-rose-500 bg-rose-950/75 px-4 py-3 text-sm font-medium text-rose-100 backdrop-blur-sm"
            >
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <nav className="mt-7 flex w-full max-w-xs flex-col gap-3.5 sm:mt-11 sm:max-w-sm sm:gap-5">

            <motion.button
              type="button"
              disabled={isStarting}
              onClick={onStartGame}
              whileHover={isStarting ? undefined : { x: 8, scale: 1.02 }}
              whileTap={isStarting ? undefined : { scale: 0.98 }}
              className="clip-cyber group flex cursor-pointer items-center justify-between bg-gradient-to-r from-rose-600 via-rose-500 to-rose-600 px-6 py-4 font-display text-base uppercase tracking-widest text-white shadow-[0_0_36px_rgba(255,42,85,0.55)] transition hover:from-rose-500 hover:to-pink-500 disabled:cursor-not-allowed disabled:opacity-65 sm:px-8 sm:py-5 sm:text-xl"
            >
              <span className="flex items-center gap-3.5">
                {isStarting ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <Play className="h-6 w-6 fill-current" />
                )}
                <span>{isStarting ? t('menu.starting') : t('menu.start')}</span>
              </span>
              <ChevronRight className="h-6 w-6 opacity-75 transition-transform group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              type="button"
              disabled={isStarting}
              onClick={onOpenSettings}
              whileHover={isStarting ? undefined : { x: 10 }}
              whileTap={isStarting ? undefined : { scale: 0.98 }}
              className="group flex cursor-pointer items-center gap-4 border-l-3 border-emerald-400/45 bg-gradient-to-r from-emerald-400/14 to-transparent py-3 pl-5 pr-4 font-display text-base uppercase tracking-widest text-emerald-200 transition hover:border-emerald-400 hover:from-emerald-400/24 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:py-4 sm:pl-6 sm:pr-5 sm:text-lg"
            >
              <Settings className="h-5 w-5 text-emerald-400 transition-transform duration-300 group-hover:rotate-90" />
              <span>{t('menu.settings')}</span>
            </motion.button>
          </nav>
        </motion.section>
      </main>
    </div>
  );
}
