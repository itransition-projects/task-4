import { RuFlagSvg, UsFlagSvg } from '../assets/icons/FlagIcons';
import { useTranslation, type Locale } from '../i18n';

const FLAG_OPTIONS: { locale: Locale; label: string }[] = [
  { locale: 'en', label: 'English' },
  { locale: 'ru', label: 'Русский' },
];

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslation();

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-[#0b0812]/80 p-1 backdrop-blur-md sm:gap-2 sm:rounded-2xl sm:p-1.5"
      role="group"
      aria-label={t('common.language')}
    >
      {FLAG_OPTIONS.map((item) => {
        const active = locale === item.locale;
        return (
          <button
            key={item.locale}
            type="button"
            title={item.label}
            aria-label={item.label}
            aria-pressed={active}
            onClick={() => setLocale(item.locale)}
            className={`cursor-pointer overflow-hidden rounded-lg transition-all duration-150 ${
              active
                ? 'scale-105 opacity-100 ring-2 ring-emerald-400 shadow-[0_0_14px_rgba(0,255,136,0.55)]'
                : 'opacity-50 hover:scale-105 hover:opacity-95'
            }`}
          >
            {item.locale === 'en' ? (
              <UsFlagSvg className="block h-6 w-9 sm:h-7 sm:w-11 md:h-8 md:w-12" />
            ) : (
              <RuFlagSvg className="block h-6 w-9 sm:h-7 sm:w-11 md:h-8 md:w-12" />
            )}
          </button>
        );
      })}
    </div>
  );
}
