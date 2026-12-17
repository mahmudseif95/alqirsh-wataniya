import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { defaultPartners } from '../../data/partners'
import { errMsg, IMAGE_ACCEPT, kindOf, MAX_BYTES, newId, savePartners, type PartnerInput } from '../../lib/cloud'

export function PartnersManager() {
  const { t, partners, reload, toast } = useApp()
  const [list, setList] = useState<PartnerInput[]>(partners)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const listRef = useRef(list)
  listRef.current = list

  // release preview URLs of logos picked but never saved
  useEffect(() => () => listRef.current.forEach((p) => p.logoFile && URL.revokeObjectURL(p.logo)), [])

  const upd = (id: string, patch: Partial<PartnerInput>) => setList((s) => s.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const loc = (id: string, key: 'name' | 'sector', lang: 'ar' | 'en', v: string) =>
    setList((s) => s.map((p) => (p.id === id ? { ...p, [key]: { ...p[key], [lang]: v } } : p)))

  const swap = (i: number, by: -1 | 1) =>
    setList((s) => {
      const j = i + by
      if (j < 0 || j >= s.length) return s
      const n = [...s]
      ;[n[i], n[j]] = [n[j], n[i]]
      return n
    })

  const pickLogo = (id: string, f: File | undefined) => {
    if (!f) return
    if (kindOf(f) !== 'image') return setErr(t('badFile'))
    if (f.size > MAX_BYTES) return setErr(`${t('fileTooBig')} ${f.name}`)
    setErr('')
    setList((s) =>
      s.map((p) => {
        if (p.id !== id) return p
        if (p.logoFile) URL.revokeObjectURL(p.logo)
        return { ...p, logo: URL.createObjectURL(f), logoFile: f }
      }),
    )
  }

  const clearLogo = (id: string) =>
    setList((s) =>
      s.map((p) => {
        if (p.id !== id) return p
        if (p.logoFile) URL.revokeObjectURL(p.logo)
        return { ...p, logo: '', logoFile: undefined }
      }),
    )

  const save = async () => {
    setBusy(true)
    setErr('')
    try {
      const saved = await savePartners(list.filter((p) => p.name.ar.trim() || p.name.en.trim()), partners)
      list.forEach((p) => p.logoFile && URL.revokeObjectURL(p.logo))
      setList(saved)
      await reload()
      toast(t('saved'))
    } catch (e) {
      setErr(`${t('saveFailed')}: ${errMsg(e)}`)
    }
    setBusy(false)
  }

  return (
    <fieldset className="mb-8 min-w-0 rounded-lg border border-line bg-surface p-5" disabled={busy}>
      <legend className="px-2 font-display text-base font-extrabold text-heading">{t('partnersAdmin')}</legend>
      <p className="m-0 mb-4 max-w-3xl text-sm text-steel">{t('partnersAdminHint')}</p>

      <ul className="m-0 grid list-none gap-4 p-0">
        {list.map((p, n) => (
          <li key={p.id} className="rounded-md border border-line bg-paper p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label" htmlFor={`pn-ar-${p.id}`}>{t('partnerNameAr')}</label>
                <input id={`pn-ar-${p.id}`} dir="auto" className="field" value={p.name.ar} onChange={(e) => loc(p.id, 'name', 'ar', e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor={`pn-en-${p.id}`}>{t('partnerNameEn')}</label>
                <input id={`pn-en-${p.id}`} dir="auto" className="field" value={p.name.en} onChange={(e) => loc(p.id, 'name', 'en', e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor={`ps-ar-${p.id}`}>{t('partnerSectorAr')}</label>
                <input id={`ps-ar-${p.id}`} dir="auto" className="field" value={p.sector.ar} onChange={(e) => loc(p.id, 'sector', 'ar', e.target.value)} />
              </div>
              <div>
                <label className="field-label" htmlFor={`ps-en-${p.id}`}>{t('partnerSectorEn')}</label>
                <input id={`ps-en-${p.id}`} dir="auto" className="field" value={p.sector.en} onChange={(e) => loc(p.id, 'sector', 'en', e.target.value)} />
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {p.logo && <img src={p.logo} alt="" className="size-12 rounded border border-line bg-surface object-contain p-0.5" />}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-heading bg-surface px-3 py-2 text-sm font-bold text-heading hover:bg-navy hover:text-white focus-within:outline focus-within:outline-3 focus-within:outline-gold">
                <ImagePlus size={16} aria-hidden /> {t('partnerLogo')}
                <input type="file" accept={IMAGE_ACCEPT} className="sr-only" onChange={(e) => { pickLogo(p.id, e.target.files?.[0]); e.target.value = '' }} />
              </label>
              {p.logo && (
                <button onClick={() => clearLogo(p.id)} className="rounded-md px-3 py-2 text-sm font-bold text-steel hover:bg-surface">{t('removeLogo')}</button>
              )}
              <label className="flex items-center gap-2 text-sm font-bold text-heading">
                <input type="checkbox" className="size-4 accent-[#0B1D3A]" checked={p.placeholder} onChange={(e) => upd(p.id, { placeholder: e.target.checked })} />
                {t('partnerSlot')}
              </label>
              <span className="ms-auto flex items-center gap-1">
                <button onClick={() => swap(n, -1)} disabled={n === 0} className="rounded p-1.5 text-heading hover:bg-surface disabled:opacity-30" aria-label={t('moveUp')}><ArrowUp size={16} aria-hidden /></button>
                <button onClick={() => swap(n, 1)} disabled={n === list.length - 1} className="rounded p-1.5 text-heading hover:bg-surface disabled:opacity-30" aria-label={t('moveDown')}><ArrowDown size={16} aria-hidden /></button>
                <button
                  onClick={() => {
                    if (p.logoFile) URL.revokeObjectURL(p.logo)
                    setList((s) => s.filter((x) => x.id !== p.id))
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/50"
                  aria-label={`${t('remove')} ${n + 1}`}
                >
                  <Trash2 size={15} aria-hidden /> {t('remove')}
                </button>
              </span>
            </div>
          </li>
        ))}
      </ul>
      {err && <p role="alert" className="mt-3 break-words font-bold text-red-700 dark:text-red-300">{err}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={() => setList((s) => [...s, { id: newId(), name: { ar: '', en: '' }, sector: { ar: '', en: '' }, logo: '', placeholder: false }])}
          className="inline-flex items-center gap-2 rounded-md border border-heading px-4 py-2.5 text-sm font-bold text-heading hover:bg-navy hover:text-white"
        >
          <Plus size={16} aria-hidden /> {t('addPartner')}
        </button>
        <button onClick={save} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-2.5 font-extrabold text-white hover:bg-navy-2">
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
          {busy ? t('saving') : t('savePartners')}
        </button>
        <button
          onClick={() => {
            if (window.confirm(t('resetConfirm'))) {
              list.forEach((p) => p.logoFile && URL.revokeObjectURL(p.logo))
              setList(defaultPartners.map((p) => ({ ...p })))
            }
          }}
          className="inline-flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/50"
        >
          <RotateCcw size={16} aria-hidden /> {t('resetDefaults')}
        </button>
      </div>
    </fieldset>
  )
}
