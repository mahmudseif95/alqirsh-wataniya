import { ImagePlus, KeyRound, Loader2, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { defaultCompany } from '../../data/company'
import { changePassword } from '../../lib/auth'
import { errMsg, IMAGE_ACCEPT, kindOf, MAX_BYTES, saveCompany } from '../../lib/cloud'
import { cleanIban, normalizeSaPhone, toLocalSa, uid } from '../../lib/format'
import { PartnersManager } from './PartnersManager'
import type { BankAccount, Company } from '../../types'
import { CompanyLogo } from '../CompanyLogo'

type TextKey = {
  [K in keyof Company]: Company[K] extends string ? K : never
}[keyof Company]

type Group = { title: 'setDefaults' | 'setIdentity' | 'setRegistration' | 'setAddress' | 'setContact' | 'setBank'; fields: { k: TextKey; label: string; ltr?: boolean }[] }

const groups: Group[] = [
  {
    title: 'setContact',
    fields: [
      { k: 'phone', label: 'Phone 1 / الهاتف 1 (05xxxxxxxx)', ltr: true },
      { k: 'phoneNameAr', label: 'اسم صاحب الرقم 1' },
      { k: 'phoneNameEn', label: 'Contact name 1', ltr: true },
      { k: 'phone2', label: 'Phone 2 / الهاتف 2 (05xxxxxxxx)', ltr: true },
      { k: 'phone2NameAr', label: 'اسم صاحب الرقم 2' },
      { k: 'phone2NameEn', label: 'Contact name 2', ltr: true },
      { k: 'whatsapp', label: 'WhatsApp (05xxxxxxxx)', ltr: true },
      { k: 'email', label: 'Email', ltr: true },
      { k: 'email2', label: 'Email 2 (GM)', ltr: true },
      { k: 'siteUrl', label: 'Website URL (QR code)', ltr: true },
    ],
  },
  {
    title: 'setBank',
    fields: [
      { k: 'beneficiaryAr', label: 'اسم المستفيد' },
      { k: 'beneficiaryEn', label: 'Beneficiary name', ltr: true },
      { k: 'iban', label: 'IBAN', ltr: true },
    ],
  },
  {
    title: 'setDefaults',
    fields: [
      { k: 'quoteValidDays', label: 'Quotation validity (days)', ltr: true },
      { k: 'quotePayment', label: 'Quotation payment schedule' },
    ],
  },
  {
    title: 'setIdentity',
    fields: [
      { k: 'nameAr', label: 'الاسم بالعربية' },
      { k: 'nameEn', label: 'Name (English)', ltr: true },
      { k: 'entityAr', label: 'الكيان القانوني' },
      { k: 'entityEn', label: 'Legal entity (English)', ltr: true },
    ],
  },
  {
    title: 'setRegistration',
    fields: [
      { k: 'cr', label: 'CR / الرقم الوطني الموحد', ltr: true },
      { k: 'crIssued', label: 'CR issued / تاريخ الإصدار', ltr: true },
      { k: 'vat', label: 'VAT / الرقم الضريبي', ltr: true },
      { k: 'tin', label: 'TIN', ltr: true },
      { k: 'vatCert', label: 'VAT certificate no.', ltr: true },
      { k: 'vatEffective', label: 'VAT effective date', ltr: true },
    ],
  },
  {
    title: 'setAddress',
    fields: [
      { k: 'shortAddress', label: 'Short address / العنوان المختصر', ltr: true },
      { k: 'proofNo', label: 'Proof no. / رقم الإثبات', ltr: true },
      { k: 'buildingNo', label: 'Building no. / رقم المبنى', ltr: true },
      { k: 'secondaryNo', label: 'Secondary no. / الرقم الإضافي', ltr: true },
      { k: 'streetAr', label: 'الشارع' },
      { k: 'streetEn', label: 'Street', ltr: true },
      { k: 'districtAr', label: 'الحي' },
      { k: 'districtEn', label: 'District', ltr: true },
      { k: 'cityAr', label: 'المدينة' },
      { k: 'cityEn', label: 'City', ltr: true },
      { k: 'postal', label: 'Postal code / الرمز البريدي', ltr: true },
    ],
  },
]

function PasswordForm() {
  const { t, toast } = useApp()
  const [next, setNext] = useState('')
  const [conf, setConf] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    const r = await changePassword(next, conf)
    setBusy(false)
    if (r === 'ok') {
      setNext('')
      setConf('')
      setMsg('')
      toast(t('pinChanged'))
    } else {
      setMsg(r === 'short' ? t('pinShort') : r === 'mismatch' ? t('pinMismatch') : r.error)
    }
  }

  return (
    <fieldset className="mb-8 min-w-0 rounded-lg border border-line bg-surface p-5">
      <legend className="px-2 font-display text-base font-extrabold text-heading">{t('setSecurity')}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="pw-new">{t('pinNew')}</label>
          <input id="pw-new" type="password" autoComplete="new-password" dir="ltr" className="field" value={next} onChange={(e) => setNext(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="pw-conf">{t('pinConfirm')}</label>
          <input id="pw-conf" type="password" autoComplete="new-password" dir="ltr" className="field" value={conf} onChange={(e) => setConf(e.target.value)} />
        </div>
      </div>
      {msg && <p role="alert" className="mt-3 break-words font-bold text-red-700 dark:text-red-300">{msg}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button onClick={submit} disabled={busy || !next} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-2.5 font-display text-[15px] font-extrabold text-white hover:bg-navy-2 disabled:opacity-60">
          {busy ? <Loader2 size={16} className="animate-spin" aria-hidden /> : <KeyRound size={16} aria-hidden />} {t('pinChange')}
        </button>
        <p className="m-0 max-w-xl text-sm text-steel">{t('securityNote')}</p>
      </div>
    </fieldset>
  )
}

/** Waits for the first cloud load so the form starts from the saved settings, never from stale defaults. */
export function AdminSettings() {
  const { cloud, t } = useApp()
  if (cloud.loading) {
    return (
      <div className="max-w-4xl" role="status" aria-label={t('loadingLabel')}>
        {[0, 1, 2].map((i) => <div key={i} className="mb-4 h-28 animate-pulse rounded-lg bg-line" />)}
      </div>
    )
  }
  return <SettingsForm />
}

function SettingsForm() {
  const { company, reload, t, toast } = useApp()
  const [d, setD] = useState<Company>({ ...company, whatsapp: toLocalSa(company.whatsapp) })
  const [logoFile, setLogoFile] = useState<File | undefined>()
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k: TextKey, v: string) => setD((s) => ({ ...s, [k]: v }))
  const previewRef = useRef('')

  useEffect(() => () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
  }, [])

  const setLogo = (file: File | undefined) => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = file ? URL.createObjectURL(file) : ''
    setLogoFile(file)
    setD((s) => ({ ...s, logo: previewRef.current }))
  }

  const save = async () => {
    setBusy(true)
    setErr('')
    try {
      const saved = await saveCompany({ ...d, whatsapp: normalizeSaPhone(d.whatsapp) }, logoFile, company.logo)
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
      previewRef.current = ''
      setLogoFile(undefined)
      setD({ ...saved, whatsapp: toLocalSa(saved.whatsapp) })
      await reload()
      toast(t('saved'))
    } catch (e) {
      setErr(`${t('saveFailed')}: ${errMsg(e)}`)
    }
    setBusy(false)
  }

  return (
    <div className="max-w-4xl">
      <PasswordForm />
      <PartnersManager />

      <section className="mb-6 flex flex-wrap items-center gap-4 rounded-lg border border-line bg-surface p-4">
        <div className="grid size-20 place-items-center rounded-md border border-line bg-surface">
          {d.logo ? <img src={d.logo} alt="" className="size-16 object-contain" /> : <CompanyLogo size={64} />}
        </div>
        <div className="flex-1">
          <p className="m-0 font-bold text-heading">{t('logo')}</p>
          <p className="m-0 text-sm text-steel">{t('logoHint')}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-heading bg-surface px-3 py-2 text-sm font-bold text-heading hover:bg-navy hover:text-white focus-within:outline focus-within:outline-3 focus-within:outline-gold">
              <ImagePlus size={16} aria-hidden /> {t('uploadLogo')}
              <input
                type="file"
                accept={IMAGE_ACCEPT}
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (!f) return
                  if (kindOf(f) !== 'image') return setErr(t('badFile'))
                  if (f.size > MAX_BYTES) return setErr(`${t('fileTooBig')} ${f.name}`)
                  setErr('')
                  setLogo(f)
                }}
              />
            </label>
            {d.logo && (
              <button onClick={() => setLogo(undefined)} className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-bold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50">
                <Trash2 size={16} aria-hidden /> {t('removeLogo')}
              </button>
            )}
          </div>
        </div>
        <label className="flex items-center gap-2 font-bold text-heading">
          <input type="checkbox" className="size-5 accent-navy" checked={d.stampOn} onChange={(e) => setD((s) => ({ ...s, stampOn: e.target.checked }))} />
          {t('stampDefault')}
        </label>
      </section>

      {groups.map((g) => (
        <fieldset key={g.title} className="mb-5 min-w-0 border-0 p-0">
          <legend className="mb-2 font-display text-base font-extrabold text-heading">{t(g.title)}</legend>
          {g.title === 'setBank' && <p className="m-0 mb-2 text-sm text-steel">{t('ibanHint')}</p>}
          {g.title === 'setDefaults' && <p className="m-0 mb-2 text-sm text-steel">{t('defaultsHint')}</p>}
          {g.title === 'setBank' && (
            <div className="mb-4 grid gap-3">
              {d.banks.map((b, i) => {
                const upd = (patch: Partial<BankAccount>) => setD((s) => ({ ...s, banks: s.banks.map((x) => (x.id === b.id ? { ...x, ...patch } : x)) }))
                return (
                  <div key={b.id} className="grid items-end gap-2 rounded-md border border-line bg-surface p-3 sm:grid-cols-[1fr_1fr_1.6fr_auto]">
                    <div>
                      <label className="field-label" htmlFor={`bk-ar-${i}`}>{t('bankNameAr')}</label>
                      <input id={`bk-ar-${i}`} className="field" dir="rtl" value={b.nameAr} onChange={(e) => upd({ nameAr: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor={`bk-en-${i}`}>{t('bankNameEn')}</label>
                      <input id={`bk-en-${i}`} className="field" dir="ltr" value={b.nameEn} onChange={(e) => upd({ nameEn: e.target.value })} />
                    </div>
                    <div>
                      <label className="field-label" htmlFor={`bk-ib-${i}`}>{t('fIban')}</label>
                      <input id={`bk-ib-${i}`} className="field" dir="ltr" value={b.iban} onChange={(e) => upd({ iban: cleanIban(e.target.value) })} />
                    </div>
                    <button type="button" onClick={() => setD((s) => ({ ...s, banks: s.banks.filter((x) => x.id !== b.id) }))} aria-label={`${t('remove')} ${b.nameEn || i + 1}`} className="grid size-10 place-items-center rounded-md text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50">
                      <Trash2 size={18} aria-hidden />
                    </button>
                  </div>
                )
              })}
              <button type="button" onClick={() => setD((s) => ({ ...s, banks: [...s.banks, { id: uid(), nameAr: '', nameEn: '', iban: '' }] }))} className="inline-flex w-fit items-center gap-2 rounded-md border border-heading px-3 py-2 text-sm font-bold text-heading hover:bg-navy hover:text-white">
                <Plus size={16} aria-hidden /> {t('addBank')}
              </button>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.k}>
                <label className="field-label" htmlFor={`s-${f.k}`}>{f.k === 'whatsapp' ? t('fWhatsapp') : f.k === 'iban' ? t('fIban') : f.k === 'siteUrl' ? t('fSiteUrl') : f.label}</label>
                <input id={`s-${f.k}`} className="field" dir={f.ltr ? 'ltr' : 'rtl'} value={d[f.k]} placeholder={f.k === 'siteUrl' ? window.location.origin : undefined} onChange={(e) => set(f.k, f.k === 'iban' ? cleanIban(e.target.value) : e.target.value)} />
                {f.k === 'siteUrl' && <p className="m-0 mt-1 text-xs text-steel">{t('siteUrlHint')}</p>}
              </div>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="mb-5 grid gap-3">
        <div>
          <label className="field-label" htmlFor="s-quoteExtra">{t('fQuoteExtra')}</label>
          <textarea id="s-quoteExtra" rows={4} dir="auto" className="field" value={d.quoteExtra} onChange={(e) => set('quoteExtra', e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-quoteExecution">{t('fExecution')}</label>
          <textarea id="s-quoteExecution" rows={5} dir="auto" className="field" value={d.quoteExecution} onChange={(e) => set('quoteExecution', e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-quoteMilestones">{t('fMilestones')}</label>
          <textarea id="s-quoteMilestones" rows={4} dir="auto" className="field" value={d.quoteMilestones} onChange={(e) => set('quoteMilestones', e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-quoteWarranty">{t('fWarranty')}</label>
          <textarea id="s-quoteWarranty" rows={3} dir="auto" className="field" value={d.quoteWarranty} onChange={(e) => set('quoteWarranty', e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="s-certChecks">{t('fCertChecks')}</label>
          <textarea id="s-certChecks" rows={5} dir="auto" className="field" value={d.certChecks} onChange={(e) => set('certChecks', e.target.value)} />
        </div>
      </div>
      {err && <p role="alert" className="break-words font-bold text-red-700 dark:text-red-300">{err}</p>}
      <div className="sticky bottom-0 -mx-1 mt-6 flex flex-wrap items-center gap-3 border-t border-line bg-paper px-1 py-3">
        <button onClick={save} disabled={busy} className="inline-flex items-center gap-2 rounded-md bg-navy px-6 py-2.5 font-extrabold text-white hover:bg-navy-2 disabled:opacity-60">
          {busy && <Loader2 size={16} className="animate-spin" aria-hidden />}
          {busy ? t('saving') : t('save')}
        </button>
        <button
          disabled={busy}
          onClick={() => {
            if (window.confirm(t('resetConfirm'))) {
              setLogo(undefined)
              setD({ ...defaultCompany })
            }
          }}
          className="inline-flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-bold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/50"
        >
          <RotateCcw size={16} aria-hidden /> {t('resetDefaults')}
        </button>
      </div>
    </div>
  )
}
