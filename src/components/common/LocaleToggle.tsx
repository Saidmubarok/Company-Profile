import { useLocale } from '../../context/LocaleContext';

interface LocaleToggleProps {
  variant?: 'light' | 'dark';
}

export function LocaleToggle({ variant = 'light' }: LocaleToggleProps) {
  const { locale, setLocale } = useLocale();

  const wrapperClass =
    variant === 'dark'
      ? 'inline-flex items-center rounded-full border border-white/15 bg-black/45 p-0.5 text-xs font-medium backdrop-blur-md'
      : 'inline-flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-stone)] p-0.5 text-xs font-medium';

  const activeClass =
    variant === 'dark'
      ? 'bg-[var(--brand-accent)] text-[#111517]'
      : 'bg-[var(--brand-teal)] text-white';

  const inactiveClass =
    variant === 'dark'
      ? 'text-[var(--glass-muted)] hover:text-white'
      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]';

  return (
    <div className={wrapperClass} role="group" aria-label="Language toggle">
      <button
        type="button"
        onClick={() => setLocale('id')}
        aria-pressed={locale === 'id'}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          locale === 'id' ? activeClass : inactiveClass
        }`}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`rounded-full px-2.5 py-1 transition-colors cursor-pointer ${
          locale === 'en' ? activeClass : inactiveClass
        }`}
      >
        EN
      </button>
    </div>
  );
}
