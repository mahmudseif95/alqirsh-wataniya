import { BadgeCheck, Download, FolderOpen, MessageSquareQuote, Wrench } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { categories } from '../../data/projects'
import { services } from '../../data/services'
import { printProfile } from '../../lib/printProfile'
import type { DictKey } from '../../data/i18n'
import { BrandEmblem } from '../BrandEmblem'
import { Iso } from '../Iso'
import { PartnersShowcase } from '../PartnersShowcase'
import { PoleDrawing } from '../PoleDrawing'

const highlights: [DictKey, DictKey][] = [
  ['hl1t', 'hl1'],
  ['hl2t', 'hl2'],
  ['hl3t', 'hl3'],
  ['hl4t', 'hl4'],
]

export function HomeView({ go }: { go: (id: string) => void }) {
  const { t, L, lang, company } = useApp()
  const badges = [t('badgeCr'), t('badgeVat'), t('badgeAddress')]
  const btn = 'inline-flex items-center gap-2 rounded-md px-5 py-3 font-display text-[15px]'
  return (
    <>
      <section className="bg-deep text-on-deep">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-16">
          <div>
            <p className="font-display text-base font-bold text-gold-ink">{lang === 'ar' ? company.nameAr : company.nameEn}</p>
            <h1 className="mt-3 text-4xl font-extrabold leading-[1.25] sm:text-5xl lg:text-[3.4rem]">{t('heroTitle')}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-on-deep/80">{t('heroSub')}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => go('projects')} className={`${btn} bg-gold font-extrabold text-navy hover:bg-gold-hover`}>
                <FolderOpen size={18} aria-hidden /> {t('ctaProjects')}
              </button>
              <button onClick={() => go('services')} className={`${btn} border border-on-deep/40 font-bold hover:border-on-deep hover:bg-on-deep/10`}>
                <Wrench size={18} aria-hidden /> {t('ctaServices')}
              </button>
              <button onClick={() => go('contact')} className={`${btn} font-bold text-on-deep/90 underline decoration-gold decoration-2 underline-offset-8 hover:text-on-deep`}>
                <MessageSquareQuote size={18} aria-hidden /> {t('ctaQuote')}
              </button>
              <button onClick={printProfile} className={`${btn} font-bold text-on-deep/90 underline decoration-gold decoration-2 underline-offset-8 hover:text-on-deep`}>
                <Download size={18} aria-hidden /> {t('profileDownloadShort')}
              </button>
            </div>
            <ul className="m-0 mt-10 flex list-none flex-wrap gap-x-6 gap-y-3 border-t border-on-deep/15 p-0 pt-6 text-sm font-bold text-on-deep/90">
              {badges.map((b) => (
                <li key={b} className="flex items-center gap-2">
                  <BadgeCheck size={18} className="text-gold-ink" aria-hidden /> {b}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-4 rounded-lg border border-on-deep/15 bg-deep-panel p-3 shadow-sm sm:p-5">
            <BrandEmblem deep />
            <PoleDrawing />
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface" aria-label={t('introTitle')}>
        <ul className="m-0 mx-auto grid max-w-7xl list-none divide-line p-0 sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
          {highlights.map(([h, b]) => (
            <li key={h} className="px-6 py-7">
              <p className="font-display text-xl font-extrabold text-heading"><Iso>{t(h)}</Iso></p>
              <p className="mt-1 text-[15px] text-steel">{t(b)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6" aria-labelledby="scopes-h">
        <h2 id="scopes-h" className="text-2xl font-extrabold text-heading sm:text-3xl">{t('introTitle')}</h2>
        <p className="mt-1 max-w-3xl text-steel">{t('introText')}</p>
        <ul className="m-0 mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {services.map(({ id, icon: Icon, body }) => (
            <li key={id}>
              <button onClick={() => go('services')} className="group flex h-full w-full items-start gap-4 rounded-lg border border-line border-s-4 border-s-gold bg-surface p-5 text-start transition-shadow hover:shadow-lg">
                <span className="grid size-12 shrink-0 place-items-center rounded-md bg-navy text-gold"><Icon size={24} aria-hidden /></span>
                <span className="min-w-0">
                  <span className="block font-display text-[17px] font-extrabold leading-snug text-heading">{L(categories.find((c) => c.id === id)!.label)}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-steel"><Iso>{L(body)}</Iso></span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <PartnersShowcase className="mx-auto max-w-7xl px-4 py-14 sm:px-6" />
    </>
  )
}
