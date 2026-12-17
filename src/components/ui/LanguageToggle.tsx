import { useStore } from '../../store/useStore'
export function LanguageToggle() {
  const lang = useStore((s) => s.language)
  const choose = useStore((s) => s.setLanguage)
  return (
    <div className="choices" role="group" aria-label={lang === 'en' ? 'Language' : 'Idioma'}>
      {(['en', 'es'] as const).map((locale) => (
        <button
          key={locale}
          lang={locale}
          aria-label={locale === 'en' ? 'English' : 'Español'}
          aria-pressed={lang === locale}
          onClick={() => choose(locale)}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
