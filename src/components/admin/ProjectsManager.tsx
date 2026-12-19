import { ArrowDown, ArrowUp, Check, Circle, Loader2, Pencil, Plus, Star, Trash2, Upload, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { categories, cities, discoveredMedia, expectedMedia } from '../../data/projects'
import { deleteProject, errMsg, kindOf, MAX_BYTES, MEDIA_ACCEPT, newId, reorderProjects, saveProject, type MediaDraft } from '../../lib/cloud'
import type { CategoryId, Localized, Project } from '../../types'
import { Modal } from '../Modal'

const sizeMb = (n: number) => `${Math.round(n / 1024 / 1024)} MB`

/** Existing remote media of a project as editable drafts. */
const toDrafts = (p?: Project): MediaDraft[] =>
  p
    ? [
        ...p.images.map((url) => ({ key: newId(), kind: 'image' as const, url })),
        ...p.videos.map((url) => ({ key: newId(), kind: 'video' as const, url })),
      ]
    : []

/** `fromSeed`: `initial` is a built-in project. Saving stores it as a normal (cloud) project and hides the built-in original. */
function ProjectForm({ initial, fromSeed, nextOrder, onClose }: { initial?: Project; fromSeed?: boolean; nextOrder: number; onClose: () => void }) {
  const { t, L, lang, reload, toast, hideSeeds } = useApp()
  const [titleAr, setTitleAr] = useState(initial?.title.ar ?? '')
  const [titleEn, setTitleEn] = useState(initial?.title.en ?? '')
  const [clientAr, setClientAr] = useState(initial?.client.ar ?? '')
  const [clientEn, setClientEn] = useState(initial?.client.en ?? '')
  // keep a city that is not in the list (e.g. typed directly in the database) instead of silently replacing it
  const noCity: Localized = { ar: '', en: '' }
  const cityOptions = initial && initial.city.ar && !cities.some((c) => c.ar === initial.city.ar) ? [noCity, ...cities, initial.city] : [noCity, ...cities]
  const [city, setCity] = useState(initial ? initial.city.ar : cities[0].ar)
  const [districtAr, setDistrictAr] = useState(initial?.district.ar ?? '')
  const [districtEn, setDistrictEn] = useState(initial?.district.en ?? '')
  const [category, setCategory] = useState<CategoryId>(initial?.category ?? 'roads')
  const [detAr, setDetAr] = useState(initial?.details.ar ?? '')
  const [detEn, setDetEn] = useState(initial?.details.en ?? '')
  const [completion, setCompletion] = useState(initial?.completionDate ?? '')
  const [featured, setFeatured] = useState(initial?.featured ?? false)
  const [files, setFiles] = useState<MediaDraft[]>(() => toDrafts(initial))
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const coverKey = files.find((f) => f.kind === 'image')?.key
  const id = useRef(fromSeed ? newId() : (initial?.id ?? newId())).current
  const filesRef = useRef(files)
  filesRef.current = files

  // release preview URLs of newly picked files
  useEffect(() => () => filesRef.current.forEach((f) => f.file && URL.revokeObjectURL(f.url)), [])

  const pick = (list: FileList | null) => {
    if (!list) return
    const next: MediaDraft[] = []
    const problems: string[] = []
    for (const f of Array.from(list)) {
      const kind = kindOf(f)
      if (!kind) problems.push(`${t('badFile')} (${f.name})`)
      else if (f.size > MAX_BYTES) problems.push(`${t('fileTooBig')} ${f.name} (${sizeMb(f.size)})`)
      else next.push({ key: newId(), kind, url: URL.createObjectURL(f), file: f })
    }
    setError(problems.join(' / '))
    setFiles((s) => [...s, ...next])
  }

  const makeCover = (key: string) =>
    setFiles((s) => {
      const f = s.find((x) => x.key === key)
      return f && f.kind === 'image' ? [f, ...s.filter((x) => x.key !== key)] : s
    })

  const drop = (key: string) =>
    setFiles((s) => {
      const f = s.find((x) => x.key === key)
      if (f?.file) URL.revokeObjectURL(f.url)
      return s.filter((x) => x.key !== key)
    })

  const save = async () => {
    if (!titleAr.trim()) return setError(t('titleRequired'))
    setBusy(true)
    setError('')
    const cityL = cityOptions.find((c) => c.ar === city) ?? noCity
    const both = (ar: string, en: string) => ({ ar: ar.trim(), en: en.trim() || ar.trim() })
    try {
      await saveProject(
        {
          id,
          title: both(titleAr, titleEn),
          client: both(clientAr, clientEn),
          city: cityL,
          district: both(districtAr, districtEn),
          category,
          details: both(detAr, detEn),
          completionDate: completion,
          featured,
          sortOrder: fromSeed ? nextOrder : (initial?.sortOrder ?? nextOrder),
          media: files,
        },
        fromSeed ? undefined : initial,
        (done, total) => setProgress(total > 0 ? `${t('uploadingN')} ${done}/${total}` : ''),
      )
      if (fromSeed && initial) await hideSeeds([initial.id]) // the edited copy replaces the built-in original
      await reload()
      toast(t('saved'))
      onClose()
    } catch (e) {
      setError(`${t('saveFailed')}: ${errMsg(e)}`)
      setBusy(false)
      setProgress('')
    }
  }

  return (
    <Modal
      title={initial ? t('pmEdit') : t('pmNew')}
      onClose={busy ? () => {} : onClose}
      wide
      footer={
        <>
          <button onClick={onClose} disabled={busy} className="rounded-md border border-line bg-surface px-5 py-2.5 font-bold hover:border-heading disabled:opacity-60">{t('cancel')}</button>
          <button onClick={save} disabled={busy} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-2.5 font-extrabold text-white hover:bg-navy-2 disabled:opacity-60">
            {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
            {busy ? progress || t('saving') : t('saveProject')}
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="p-tar">{t('fTitleAr')}</label>
          <input id="p-tar" dir="auto" className="field" value={titleAr} onChange={(e) => { setTitleAr(e.target.value); setError('') }} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-ten">{t('fTitleEn')}</label>
          <input id="p-ten" dir="auto" className="field" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-clar">{t('fClientAr')}</label>
          <input id="p-clar" dir="auto" className="field" value={clientAr} onChange={(e) => setClientAr(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-clen">{t('fClientEn')}</label>
          <input id="p-clen" dir="auto" className="field" value={clientEn} onChange={(e) => setClientEn(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-cat">{t('fCategory')}</label>
          <select id="p-cat" className="field" value={category} onChange={(e) => setCategory(e.target.value as CategoryId)}>
            {categories.map((c) => <option key={c.id} value={c.id}>{L(c.label)}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="p-city">{t('cityLabel')}</label>
          <select id="p-city" className="field" value={city} onChange={(e) => setCity(e.target.value)}>
            {cityOptions.map((c) => <option key={c.ar || 'none'} value={c.ar}>{c.ar ? (lang === 'ar' ? c.ar : c.en) : t('noCity')}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="p-dist">{t('fDistrict')}</label>
          <input id="p-dist" dir="auto" className="field" value={districtAr} onChange={(e) => setDistrictAr(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-diste">{t('fDistrictEn')}</label>
          <input id="p-diste" dir="auto" className="field" value={districtEn} onChange={(e) => setDistrictEn(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-date">{t('fCompletion')}</label>
          <input id="p-date" type="date" dir="ltr" className="field" value={completion} onChange={(e) => setCompletion(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 self-end pb-2 font-bold text-heading">
          <input type="checkbox" className="size-5 accent-navy" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          {t('fFeatured')}
        </label>
        <div>
          <label className="field-label" htmlFor="p-dar">{t('fDetailsAr')}</label>
          <textarea id="p-dar" rows={4} dir="auto" className="field" value={detAr} onChange={(e) => setDetAr(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="p-den">{t('fDetailsEn')}</label>
          <textarea id="p-den" rows={4} dir="auto" className="field" value={detEn} onChange={(e) => setDetEn(e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <p className="field-label">{t('fMedia')}</p>
          <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 border-dashed border-line bg-paper p-6 text-center hover:border-heading focus-within:border-heading">
            <Upload size={24} className="text-heading" aria-hidden />
            <span className="font-bold text-heading">{t('chooseFiles')}</span>
            <span className="text-sm text-steel">JPG, PNG, WebP, MP4, WebM (&le; 50 MB)</span>
            <input type="file" multiple accept={MEDIA_ACCEPT} disabled={busy} className="sr-only" onChange={(e) => { pick(e.target.files); e.target.value = '' }} />
          </label>
          {files.length > 0 && (
            <ul className="m-0 mt-3 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-5">
              {files.map((f, n) => (
                <li key={f.key} className={`relative aspect-square overflow-hidden rounded border bg-black ${f.key === coverKey ? 'border-gold border-2' : 'border-line'}`}>
                  {f.kind === 'image' ? <img src={f.url} alt="" className="size-full object-cover" /> : <video src={f.url} muted preload="metadata" className="size-full object-cover" />}
                  <button onClick={() => drop(f.key)} disabled={busy} className="absolute end-1 top-1 grid size-6 place-items-center rounded-full bg-navy/90 text-white" aria-label={`${t('remove')} ${n + 1}`}>
                    <X size={14} aria-hidden />
                  </button>
                  {f.file && <span className="absolute bottom-1 start-1 rounded bg-gold px-1.5 text-[10px] font-extrabold text-navy">NEW</span>}
                  {f.key === coverKey ? (
                    <span className="absolute start-1 top-1 inline-flex items-center gap-1 rounded bg-gold px-1.5 text-[10px] font-extrabold text-navy"><Star size={10} className="fill-navy" aria-hidden />{t('coverBadge')}</span>
                  ) : f.kind === 'image' ? (
                    <button type="button" onClick={() => makeCover(f.key)} disabled={busy} className="absolute start-1 top-1 rounded bg-navy/90 px-1.5 text-[10px] font-bold text-white hover:bg-navy" title={t('makeCover')}>{t('makeCover')}</button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {error && <p role="alert" className="mt-4 break-words font-bold text-red-700 dark:text-red-300">{error}</p>}
    </Modal>
  )
}

/** Checklist of the file names the static projects pick up from public/projects/. */
function MediaHelper() {
  const { t } = useApp()
  const have = discoveredMedia.map((u) => decodeURIComponent(u.split('/').pop() ?? '').toLowerCase())
  const extra = have.filter((f) => !expectedMedia.includes(f))
  return (
    <section className="mt-6 rounded-lg border border-line bg-surface p-5" aria-labelledby="mh-h">
      <h3 id="mh-h" className="m-0 font-display text-base font-extrabold text-heading">{t('mediaHelperTitle')}</h3>
      <p className="m-0 mt-1 text-sm text-steel">{t('mediaHelperText')}</p>
      <ul className="m-0 mt-3 grid list-none gap-2 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {expectedMedia.map((f) => {
          const ok = have.includes(f)
          return (
            <li key={f} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-bold ${ok ? 'border-green-700/30 bg-green-50 text-green-800 dark:border-green-400/30 dark:bg-green-900/30 dark:text-green-300' : 'border-line bg-paper text-steel'}`}>
              {ok ? <Check size={16} aria-hidden /> : <Circle size={16} aria-hidden />}
              <bdi dir="ltr" className="font-latin">{f}</bdi>
              <span className="ms-auto text-xs font-bold">{ok ? t('mediaFound') : t('mediaMissing')}</span>
            </li>
          )
        })}
      </ul>
      {extra.length > 0 && (
        <p className="m-0 mt-3 text-sm text-steel">
          {t('mediaExtra')}: <bdi dir="ltr" className="font-latin font-bold text-heading">{extra.join(', ')}</bdi>
        </p>
      )}
      <p className="m-0 mt-3 text-sm text-steel">{t('mediaPrefixes')}</p>
    </section>
  )
}

export function ProjectsManager() {
  const { t, L, cloudProjects, seedProjects, cloud, reload, toast, hideSeeds } = useApp()
  const [form, setForm] = useState<{ edit?: Project; seed?: boolean } | null>(null)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')

  const nextOrder = cloudProjects.length === 0 ? 0 : Math.min(...cloudProjects.map((p) => p.sortOrder ?? 0)) - 1

  const move = async (index: number, by: -1 | 1) => {
    const list = [...cloudProjects]
    const to = index + by
    if (to < 0 || to >= list.length) return
    ;[list[index], list[to]] = [list[to], list[index]]
    setBusyId(list[to].id)
    setError('')
    try {
      await reorderProjects(list)
      await reload()
    } catch (e) {
      setError(`${t('saveFailed')}: ${errMsg(e)}`)
    }
    setBusyId('')
  }

  const remove = async (p: Project, seed = false) => {
    if (!window.confirm(t('pmDeleteConfirm'))) return
    setBusyId(p.id)
    setError('')
    try {
      if (seed) await hideSeeds([p.id])
      else await deleteProject(p)
      await reload()
      toast(t('pmDelete'))
    } catch (e) {
      setError(`${t('deleteFailed')}: ${errMsg(e)}`)
    }
    setBusyId('')
  }

  const act = 'inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm font-bold text-heading hover:border-heading disabled:opacity-40'

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl rounded-md bg-gold/15 px-4 py-3 text-sm text-ink">
          <p className="m-0">{t('pmNote')}</p>
          <p className="m-0 mt-1 text-steel">{t('pmOrderHint')}</p>
        </div>
        <button onClick={() => setForm({})} disabled={cloud.loading} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-3 font-display text-[15px] font-extrabold text-white hover:bg-navy-2 disabled:opacity-60">
          <Plus size={18} aria-hidden /> {t('pmNew')}
        </button>
      </div>
      {cloud.failed && <p role="alert" className="mt-4 font-bold text-red-700 dark:text-red-300">{t('loadFailed')}</p>}
      {error && <p role="alert" className="mt-4 break-words font-bold text-red-700 dark:text-red-300">{error}</p>}

      <ul className="m-0 mt-6 list-none divide-y divide-line border-y border-line bg-surface p-0" aria-busy={cloud.loading}>
        {cloud.loading && [0, 1, 2].map((i) => <li key={i} className="px-4 py-4"><div className="h-5 w-1/2 animate-pulse rounded bg-line" /><div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-line" /></li>)}
        {!cloud.loading && cloudProjects.length === 0 && seedProjects.length === 0 && <li className="p-6 text-center text-steel">{t('pmEmpty')}</li>}
        {cloudProjects.map((p, i) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="flex flex-col">
              <button onClick={() => move(i, -1)} disabled={i === 0 || !!busyId} className="rounded p-1 text-heading hover:bg-paper disabled:opacity-30" aria-label={t('moveUp')}><ArrowUp size={16} aria-hidden /></button>
              <button onClick={() => move(i, 1)} disabled={i === cloudProjects.length - 1 || !!busyId} className="rounded p-1 text-heading hover:bg-paper disabled:opacity-30" aria-label={t('moveDown')}><ArrowDown size={16} aria-hidden /></button>
            </div>
            <div className="min-w-0 flex-1">
              <p className="m-0 flex items-center gap-2 truncate font-display font-extrabold text-heading" dir="auto">
                {p.featured && <Star size={15} className="shrink-0 fill-gold text-gold" aria-label={t('featuredBadge')} />}
                <span className="truncate">{L(p.title)}</span>
              </p>
              <p className="m-0 text-sm text-steel">
                {L(categories.find((c) => c.id === p.category)!.label)} - {L(p.city)} - {p.images.length} {t('photos')} / {p.videos.length} {t('videos')}
              </p>
            </div>
            {busyId === p.id && <Loader2 size={18} className="animate-spin text-steel" aria-label={t('loadingLabel')} />}
            <button onClick={() => setForm({ edit: p })} disabled={!!busyId} className={act}>
              <Pencil size={15} aria-hidden /> {t('pmEdit')}
            </button>
            <button
              onClick={() => remove(p)}
              disabled={!!busyId}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-40 dark:text-red-300 dark:hover:bg-red-950/50"
            >
              <Trash2 size={15} aria-hidden /> {t('pmDelete')}
            </button>
          </li>
        ))}
        {seedProjects.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
            <div className="w-[34px] shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="m-0 flex items-center gap-2 truncate font-display font-extrabold text-heading" dir="auto">
                <span className="truncate">{L(p.title)}</span>
                <span className="shrink-0 rounded bg-paper px-2 py-0.5 text-xs font-bold text-steel">{t('pmDefaultBadge')}</span>
              </p>
              <p className="m-0 text-sm text-steel">
                {L(categories.find((c) => c.id === p.category)!.label)}{L(p.city) ? ` - ${L(p.city)}` : ''} - {p.images.length} {t('photos')} / {p.videos.length} {t('videos')}
              </p>
            </div>
            {busyId === p.id && <Loader2 size={18} className="animate-spin text-steel" aria-label={t('loadingLabel')} />}
            <button onClick={() => setForm({ edit: p, seed: true })} disabled={!!busyId || cloud.loading} className={act}>
              <Pencil size={15} aria-hidden /> {t('pmEdit')}
            </button>
            <button
              onClick={() => remove(p, true)}
              disabled={!!busyId || cloud.loading}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 disabled:opacity-40 dark:text-red-300 dark:hover:bg-red-950/50"
            >
              <Trash2 size={15} aria-hidden /> {t('pmDelete')}
            </button>
          </li>
        ))}
      </ul>

      <MediaHelper />
      {form && <ProjectForm key={form.edit?.id ?? 'new'} initial={form.edit} fromSeed={form.seed} nextOrder={nextOrder} onClose={() => setForm(null)} />}
    </div>
  )
}
