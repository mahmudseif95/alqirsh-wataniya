import { Film, ImageIcon, MapPin } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { categories } from '../../data/projects'
import type { CategoryId, Project } from '../../types'
import { CompanyLogo } from '../CompanyLogo'
import { Iso } from '../Iso'
import { Lightbox, type MediaItem } from '../Lightbox'
import { Modal } from '../Modal'

export const mediaOf = (p: Project): MediaItem[] => [
  ...p.images.map((src) => ({ type: 'image' as const, src })),
  ...p.videos.map((src) => ({ type: 'video' as const, src })),
]

export function Cover({ p, title }: { p: Project; title: string }) {
  const { t } = useApp()
  if (p.images[0]) return <img src={p.images[0]} alt={title} loading="lazy" className="size-full object-cover" />
  if (p.videos[0]) return <video src={p.videos[0]} muted preload="metadata" className="size-full object-cover" aria-label={title} />
  return (
    <div className="grid size-full place-items-center grid-bg bg-deep p-6 text-center text-on-deep/80">
      <div>
        <CompanyLogo size={56} tone="deep" className="mx-auto" />
        <p className="mt-3 text-sm">{t('noMedia')}</p>
      </div>
    </div>
  )
}

export function ProjectsView() {
  const { t, L, projects, cloud } = useApp()
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  const [city, setCity] = useState('all')
  const [open, setOpen] = useState<Project | null>(null)

  const cityList = useMemo(() => [...new Set(projects.map((p) => L(p.city)).filter(Boolean))], [projects, L])
  const list = projects.filter((p) => (cat === 'all' || p.category === cat) && (city === 'all' || L(p.city) === city))
  const chip = (on: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm font-bold transition-colors ${on ? 'border-heading bg-navy text-white' : 'border-line bg-surface text-ink hover:border-heading'}`

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-extrabold text-heading sm:text-4xl">{t('projectsTitle')}</h1>
      <p className="mt-2 max-w-2xl text-steel">{t('projectsSub')}</p>

      <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label={t('filterCategory')}>
        <button className={chip(cat === 'all')} onClick={() => setCat('all')} aria-pressed={cat === 'all'}>{t('all')}</button>
        {categories.map((c) => (
          <button key={c.id} className={chip(cat === c.id)} onClick={() => setCat(c.id)} aria-pressed={cat === c.id}>{L(c.short)} <span className="font-latin text-xs opacity-70">{projects.filter((p) => p.category === c.id).length}</span></button>
        ))}
        <label className="ms-auto flex items-center gap-2 text-sm font-bold text-steel">
          <MapPin size={16} aria-hidden /> {t('cityLabel')}
          <select className="field !w-auto" value={city} onChange={(e) => setCity(e.target.value)}>
            <option value="all">{t('allLocations')}</option>
            {cityList.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
      </div>

      {cloud.loading ? (
        <ul className="m-0 mt-8 grid list-none gap-6 p-0 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label={t('loadingLabel')}>
          {[0, 1, 2].map((i) => (
            <li key={i} className="overflow-hidden rounded-lg border border-line bg-surface">
              <div className="aspect-[16/10] w-full animate-pulse bg-line" />
              <div className="p-5">
                <div className="h-4 w-1/3 animate-pulse rounded bg-line" />
                <div className="mt-3 h-6 w-4/5 animate-pulse rounded bg-line" />
                <div className="mt-3 h-4 w-full animate-pulse rounded bg-line" />
                <div className="mt-2 h-4 w-2/3 animate-pulse rounded bg-line" />
              </div>
            </li>
          ))}
        </ul>
      ) : list.length === 0 ? (
        <p className="mt-10 rounded-lg border border-dashed border-line p-10 text-center text-steel">{t('noProjects')}</p>
      ) : (
        <ul className="m-0 mt-8 grid list-none gap-6 p-0 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const title = L(p.title)
            return (
              <li key={p.id} className="view-in">
                <button onClick={() => setOpen(p)} className="group flex h-full w-full flex-col overflow-hidden rounded-lg border border-line bg-surface text-start transition-shadow hover:shadow-lg" aria-label={`${t('viewDetails')}: ${title}`}>
                  <span className="relative block aspect-[16/10] w-full overflow-hidden">
                    <Cover p={p} title={title} />
                    {p.illustrative && <span className="absolute start-2 top-2 rounded bg-navy/85 px-2 py-1 text-xs font-bold text-white">{t('illustrative')}</span>}
                    {(p.images.length > 0 || p.videos.length > 0) && (
                      <span className="absolute bottom-2 end-2 flex gap-2 rounded bg-navy/85 px-2 py-1 font-latin text-xs font-bold text-white">
                        {p.images.length > 0 && <span className="flex items-center gap-1"><ImageIcon size={14} aria-hidden />{p.images.length}</span>}
                        {p.videos.length > 0 && <span className="flex items-center gap-1"><Film size={14} aria-hidden />{p.videos.length}</span>}
                      </span>
                    )}
                  </span>
                  <span className="flex flex-1 flex-col p-5">
                    <span className="flex items-center gap-3 text-sm font-bold text-gold-ink">
                      <span>{L(categories.find((c) => c.id === p.category)!.short)}</span>
                      {L(p.city) && <span className="flex items-center gap-1 text-steel"><MapPin size={14} aria-hidden />{L(p.city)}</span>}
                    </span>
                    <span className="mt-2 block font-display text-lg font-extrabold leading-snug text-heading"><Iso>{title}</Iso></span>
                    <span className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink/80"><Iso>{L(p.details)}</Iso></span>
                    <span className="mt-auto pt-4 text-sm font-bold text-heading underline decoration-gold decoration-2 underline-offset-4">{t('viewDetails')}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
      {open && <ProjectDetail p={open} onClose={() => setOpen(null)} />}
    </section>
  )
}

function ProjectDetail({ p, onClose }: { p: Project; onClose: () => void }) {
  const { t, L } = useApp()
  const [view, setView] = useState<number | null>(null)
  const media = mediaOf(p)
  const cat = categories.find((c) => c.id === p.category)!
  const where = [L(p.city), L(p.district)].filter(Boolean).join(' - ')
  const meta: [string, string][] = [
    [t('clientLabel'), L(p.client)],
    [t('cityLabel'), where],
    [t('typeLabel'), L(cat.label)],
    [t('fCompletion'), p.completionDate ?? ''],
  ]
  return (
    <Modal title={L(p.title)} onClose={onClose} wide>
      <dl className="m-0 grid gap-x-6 sm:grid-cols-3">
        {meta.filter(([, v]) => v).map(([k, v]) => (
          <div key={k} className="border-b border-line py-2">
            <dt className="text-sm text-steel">{k}</dt>
            <dd className="m-0 font-bold text-heading"><bdi dir={/^\d{4}-\d\d-\d\d$/.test(v) ? 'ltr' : 'auto'}>{v}</bdi></dd>
          </div>
        ))}
      </dl>
      <h3 className="mt-5 text-base font-extrabold text-gold-ink">{t('scopeLabel')}</h3>
      <p className="mt-1 leading-relaxed"><Iso>{L(p.details)}</Iso></p>

      {media.length === 0 ? (
        <p className="mt-6 rounded-md bg-paper p-4 text-center text-steel">{t('noMediaYet')}</p>
      ) : (
        <>
          {p.images.length > 0 && (
            <>
              <h3 className="mt-6 text-base font-extrabold text-gold-ink">{t('photos')}</h3>
              {p.illustrative && <p className="m-0 mt-1 text-sm text-steel">{t('illustrativeNote')}</p>}
              <ul className="m-0 mt-2 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3">
                {p.images.map((src, i) => (
                  <li key={src}>
                    <button onClick={() => setView(i)} className="block aspect-[4/3] w-full overflow-hidden rounded border border-line" aria-label={`${t('photos')} ${i + 1}`}>
                      <img src={src} alt="" loading="lazy" className="size-full object-cover transition-transform hover:scale-105" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          {p.videos.length > 0 && (
            <>
              <h3 className="mt-6 text-base font-extrabold text-gold-ink">{t('videos')}</h3>
              <div className="mt-2 grid gap-3">
                {p.videos.map((src) => (
                  <video key={src} src={src} controls preload="metadata" playsInline className="w-full rounded bg-black" />
                ))}
              </div>
            </>
          )}
        </>
      )}
      {view !== null && <Lightbox items={media} start={view} title={L(p.title)} onClose={() => setView(null)} />}
    </Modal>
  )
}
