import { useApp } from '../context/AppContext'
import { CompanyLogo } from './CompanyLogo'

/** Framed brand emblem: large logo, Arabic and English name. `deep` is for the hero's `bg-deep` surface (navy in dark mode, slate in light mode). */
export function BrandEmblem({ deep = false, className = '' }: { deep?: boolean; className?: string }) {
  const { company, lang } = useApp()
  return (
    <div
      className={`flex items-center gap-5 rounded-lg border-2 p-4 sm:p-5 ${
        deep ? 'border-gold/70 bg-on-deep/5' : 'border-gold bg-surface'
      } ${className}`}
    >
      <CompanyLogo tone={deep ? 'deep' : 'light'} className="h-24 w-auto shrink-0 sm:h-28" />
      <div className="min-w-0 leading-snug">
        <p className={`m-0 font-display text-lg font-extrabold sm:text-xl ${deep ? 'text-on-deep' : 'text-heading'}`}>{lang === 'ar' ? company.nameAr : company.nameEn}</p>
        <p dir={lang === 'ar' ? 'ltr' : 'rtl'} className="m-0 mt-1 text-start font-latin text-sm font-bold text-gold-ink">{lang === 'ar' ? company.nameEn : company.nameAr}</p>
        <p className={`m-0 mt-2 text-sm ${deep ? 'text-on-deep/70' : 'text-steel'}`}>{lang === 'ar' ? company.entityAr : company.entityEn}</p>
      </div>
    </div>
  )
}
