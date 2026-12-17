import { Building2, Handshake, HardHat, Landmark } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Partner } from '../types'

const slotIcons = [Building2, Landmark, HardHat, Handshake]

function Monogram({ name }: { name: string }) {
  const letters = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('')
  return (
    <span className="grid size-16 shrink-0 place-items-center rounded-md bg-navy font-display text-xl font-extrabold text-gold" aria-hidden>
      {letters}
    </span>
  )
}

export function PartnerCard({ p, i }: { p: Partner; i: number }) {
  const { L } = useApp()
  const Icon = slotIcons[i % slotIcons.length]
  const name = L(p.name)
  if (p.placeholder) {
    return (
      <li className="flex items-center gap-4 rounded-lg border-2 border-dashed border-gold/60 bg-surface/60 p-5">
        <span className="grid size-16 shrink-0 place-items-center rounded-md border border-gold/60 text-gold-ink">
          <Icon size={28} aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block font-display text-[17px] font-extrabold leading-snug text-heading">{name}</span>
          <span className="mt-0.5 block text-sm text-steel">{L(p.sector)}</span>
        </span>
      </li>
    )
  }
  return (
    <li className="flex items-center gap-4 rounded-lg border border-line border-s-4 border-s-gold bg-surface p-5 shadow-sm">
      {p.logo ? <img src={p.logo} alt="" className="size-16 shrink-0 rounded-md border border-line bg-surface object-contain p-1" /> : <Monogram name={name} />}
      <span className="min-w-0">
        <span className="block font-display text-[17px] font-extrabold leading-snug text-heading">{name}</span>
        <span className="mt-0.5 block text-sm text-steel">{L(p.sector)}</span>
      </span>
    </li>
  )
}

/** Clients & success partners, edited in /admin > Settings. */
export function PartnersShowcase({ className = '' }: { className?: string }) {
  const { t, partners, cloud } = useApp()
  if (cloud.loading) {
    return (
      <section className={className} aria-busy="true" aria-label={t('loadingLabel')}>
        <div className="h-8 w-64 animate-pulse rounded bg-line" />
        <ul className="m-0 mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => <li key={i} className="h-[104px] animate-pulse rounded-lg bg-line" />)}
        </ul>
      </section>
    )
  }
  if (partners.length === 0) return null
  return (
    <section className={className} aria-labelledby="partners-h">
      <h2 id="partners-h" className="text-2xl font-extrabold text-heading sm:text-3xl">{t('partnersTitle')}</h2>
      <p className="mt-1 max-w-2xl text-steel">{t('partnersSub')}</p>
      <ul className="m-0 mt-6 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {partners.map((p, i) => (
          <PartnerCard key={p.id} p={p} i={i} />
        ))}
      </ul>
    </section>
  )
}
