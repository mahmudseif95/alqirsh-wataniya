import { Cable, HardHat, Lamp, MessageSquareQuote, Shovel } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import type { DictKey } from '../../data/i18n'
import { Iso } from '../Iso'

const items: { id: string; icon: typeof Lamp; title: DictKey; body: DictKey; bullets: DictKey[] }[] = [
  { id: 's1', icon: Lamp, title: 'sv1t', body: 'sv1', bullets: ['sv1b1', 'sv1b2', 'sv1b3'] },
  { id: 's2', icon: Cable, title: 'sv2t', body: 'sv2', bullets: ['sv2b1', 'sv2b2', 'sv2b3'] },
  { id: 's3', icon: Shovel, title: 'sv3t', body: 'sv3', bullets: ['sv3b1', 'sv3b2', 'sv3b3'] },
  { id: 's4', icon: HardHat, title: 'sv4t', body: 'sv4', bullets: ['sv4b1', 'sv4b2', 'sv4b3'] },
]

export function ServicesView({ go }: { go: (id: string) => void }) {
  const { t } = useApp()
  const [active, setActive] = useState('s1')
  const cur = items.find((i) => i.id === active)!
  const Icon = cur.icon
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-extrabold text-heading sm:text-4xl">{t('servicesTitle')}</h1>
      <p className="mt-2 max-w-2xl text-steel">{t('servicesSub')}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div role="tablist" aria-orientation="vertical" aria-label={t('servicesTitle')} className="grid grid-cols-1 content-start gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {items.map(({ id, icon: I, title }) => (
            <button
              key={id}
              role="tab"
              id={`svt-${id}`}
              aria-selected={active === id}
              aria-controls="sv-panel"
              onClick={() => setActive(id)}
              className={`flex items-center gap-3 rounded-md border px-4 py-3.5 text-start font-display text-[16px] font-bold transition-colors ${
                active === id ? 'border-heading bg-navy text-white' : 'border-line bg-surface text-ink hover:border-heading'
              }`}
            >
              <I size={22} className={active === id ? 'text-gold' : 'text-heading'} aria-hidden />
              {t(title)}
            </button>
          ))}
        </div>

        <div key={cur.id} id="sv-panel" role="tabpanel" aria-labelledby={`svt-${cur.id}`} className="view-in rounded-lg border border-line bg-surface p-6 sm:p-8">
          <span className="grid size-14 place-items-center rounded-md bg-navy text-gold">
            <Icon size={28} aria-hidden />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold text-heading">{t(cur.title)}</h2>
          <p className="mt-3 max-w-2xl text-[1.05rem] leading-relaxed text-ink/90"><Iso>{t(cur.body)}</Iso></p>
          <h3 className="mt-7 text-base font-extrabold text-gold-ink">{t('svScope')}</h3>
          <ul className="m-0 mt-2 list-none divide-y divide-line border-y border-line p-0">
            {cur.bullets.map((b) => (
              <li key={b} className="flex gap-3 py-3 text-[1.02rem]">
                <span aria-hidden className="mt-[0.7em] h-0.5 w-4 shrink-0 bg-gold" />
                <span><Iso>{t(b)}</Iso></span>
              </li>
            ))}
          </ul>
          <button onClick={() => go('contact')} className="mt-7 inline-flex items-center gap-2 rounded-md bg-gold px-5 py-3 font-display text-[15px] font-extrabold text-navy hover:bg-gold-hover">
            <MessageSquareQuote size={18} aria-hidden /> {t('svAsk')}
          </button>
        </div>
      </div>
    </section>
  )
}
