import { useApp } from '../context/AppContext'
import { CompanyLogo } from './CompanyLogo'

/** Framed brand emblem: large logo, Arabic and English name. `dark` is for navy backgrounds. */
export function BrandEmblem({ dark = false, className = '' }: { dark?: boolean; className?: string }) {
  const { company, lang } = useApp()
  return (
    <div
      className={`flex items-center gap-5 rounded-lg border-2 p-4 sm:p-5 ${
        dark ? 'border-gold/70 bg-white/[.05]' : 'border-gold bg-surface'
      } ${className}`}
    >
      <CompanyLogo tone={dark ? 'dark' : 'light'} className="h-24 w-auto shrink-0 sm:h-28" />
      <div className="min-w-0 leading-snug">
        <p className={`m-0 font-display text-lg font-extrabold sm:text-xl ${dark ? 'text-white' : 'text-heading'}`}>{lang === 'ar' ? company.nameAr : company.nameEn}</p>
        <p dir={lang === 'ar' ? 'ltr' : 'rtl'} className="m-0 mt-1 text-start font-latin text-sm font-bold text-gold">{lang === 'ar' ? company.nameEn : company.nameAr}</p>
        <p className={`m-0 mt-2 text-sm ${dark ? 'text-white/70' : 'text-steel'}`}>{lang === 'ar' ? company.entityAr : company.entityEn}</p>
      </div>
    </div>
  )
}
