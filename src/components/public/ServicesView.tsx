import { MessageSquareQuote } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { categories } from '../../data/projects'
import { services } from '../../data/services'
import { Iso } from '../Iso'

export function ServicesView({ go }: { go: (id: string) => void }) {
  const { t, L } = useApp()
  const [active, setActive] = useState(services[0].id)
  const cur = services.find((s) => s.id === active)!
  const title = (id: string) => L(categories.find((c) => c.id === id)!.label)
  const Icon = cur.icon
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-extrabold text-heading sm:text-4xl">{t('servicesTitle')}</h1>
      <p className="mt-2 max-w-2xl text-steel">{t('servicesSub')}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div role="tablist" aria-orientation="vertical" aria-label={t('servicesTitle')} className="grid grid-cols-1 content-start gap-2 sm:grid-cols-2 lg:grid-cols-1">
          {services.map(({ id, icon: I }) => (
            <button
              key={id}
              role="tab"
              id={`svt-${id}`}
              aria-selected={active === id}
              aria-controls="sv-panel"
              onClick={() => setActive(id)}
              className={`flex items-center gap-3 rounded-md border px-4 py-3.5 text-start font-display text-[16px] font-bold leading-snug transition-colors ${
                active === id ? 'border-heading bg-navy text-white' : 'border-line bg-surface text-ink hover:border-heading'
              }`}
            >
              <I size={22} className={`shrink-0 ${active === id ? 'text-gold' : 'text-heading'}`} aria-hidden />
              {title(id)}
            </button>
          ))}
        </div>

        <div key={cur.id} id="sv-panel" role="tabpanel" aria-labelledby={`svt-${cur.id}`} className="view-in rounded-lg border border-line bg-surface p-6 sm:p-8">
          <span className="grid size-14 place-items-center rounded-md bg-navy text-gold">
            <Icon size={28} aria-hidden />
          </span>
          <h2 className="mt-5 text-2xl font-extrabold text-heading">{title(cur.id)}</h2>
          <p className="mt-3 max-w-2xl text-[1.05rem] leading-relaxed text-ink/90"><Iso>{L(cur.body)}</Iso></p>
          <h3 className="mt-7 text-base font-extrabold text-gold-ink">{t('svScope')}</h3>
          <ul className="m-0 mt-2 list-none divide-y divide-line border-y border-line p-0">
            {cur.scope.map((b) => (
              <li key={b.en} className="flex gap-3 py-3 text-[1.02rem]">
                <span aria-hidden className="mt-[0.7em] h-0.5 w-4 shrink-0 bg-gold" />
                <span><Iso>{L(b)}</Iso></span>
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
