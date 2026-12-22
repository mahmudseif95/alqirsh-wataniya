import { Download } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { contactEmails, nationalAddress } from '../../lib/format'
import { printProfile } from '../../lib/printProfile'
import { BrandEmblem } from '../BrandEmblem'
import { AccreditationCells, CredentialCells } from '../Credentials'
import { PartnersShowcase } from '../PartnersShowcase'

export function AboutView() {
  const { t, lang, company: c } = useApp()
  const full = nationalAddress(c, lang)
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <h1 className="text-3xl font-extrabold text-heading sm:text-4xl">{t('aboutTitle')}</h1>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-ink/90">{t('aboutText')}</p>
          <button onClick={printProfile} className="mt-6 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-3 font-display text-[15px] font-extrabold text-navy hover:bg-gold-hover">
            <Download size={18} aria-hidden /> {t('profileDownload')}
          </button>
          <p className="mt-2 max-w-md text-sm text-steel">{t('profileHint')}</p>
        </div>
        <BrandEmblem className="self-start" />
      </div>

      <h2 className="mt-14 text-2xl font-extrabold text-heading">{t('credTitle')}</h2>
      <p className="mt-1 text-steel">{t('aboutCredIntro')}</p>
      <div className="mt-6"><CredentialCells /></div>

      <h2 className="mt-12 text-2xl font-extrabold text-heading">{t('accTitle')}</h2>
      <p className="mt-1 text-steel">{t('accIntro')}</p>
      <div className="mt-6"><AccreditationCells /></div>

      <dl className="m-0 mt-8 grid gap-y-3 sm:grid-cols-[auto_1fr] sm:gap-x-8">
        <dt className="font-bold text-steel">{t('aboutAddressFull')}</dt>
        <dd className="m-0 font-bold text-heading"><bdi>{full}</bdi></dd>
        <dt className="font-bold text-steel">{t('credEmail')}</dt>
        <dd className="m-0 font-bold text-heading"><bdi className="ltr-num">{contactEmails(c).join(' | ')}</bdi></dd>
      </dl>

      <PartnersShowcase className="mt-14" />
    </section>
  )
}
