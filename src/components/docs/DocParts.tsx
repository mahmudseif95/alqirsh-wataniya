import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { useApp } from '../../context/AppContext'
import { contactEmails, contactPhones, nationalAddress } from '../../lib/format'
import { CompanyLogo } from '../CompanyLogo'
import { CompanyStamp } from '../CompanyStamp'

/* ---------- options shared by all four templates ---------- */
export interface DocOpts {
  stamp: boolean
  sign: boolean
  signerName: string
  signerTitle: string
  sigImg: string
}
const OptsCtx = createContext<DocOpts | null>(null)
export const DocOptsProvider = OptsCtx.Provider
export const useDocOpts = () => {
  const v = useContext(OptsCtx)
  if (!v) throw new Error('DocOptsProvider missing')
  return v
}

/* ---------- editor controls ---------- */
export function Field({ label, children, className = '' }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="field-label">{label}</span>
      {children}
    </label>
  )
}

export function TextIn({ label, value, onChange, type = 'text', ltr, className }: { label: string; value: string; onChange: (v: string) => void; type?: string; ltr?: boolean; className?: string }) {
  return (
    <Field label={label} className={className}>
      <input className="field" type={type} value={value} dir={ltr ? 'ltr' : 'auto'} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

export function AreaIn({ label, value, onChange, rows = 4, className }: { label: string; value: string; onChange: (v: string) => void; rows?: number; className?: string }) {
  return (
    <Field label={label} className={className}>
      <textarea className="field" rows={rows} dir="auto" value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  )
}

/* ---------- editor + A4 preview layout ---------- */
export function DocLayout({ editor, children }: { editor: ReactNode; children: ReactNode }) {
  return (
    <div className="print-host grid items-start gap-6 xl:grid-cols-[380px_1fr]">
      <div className="space-y-4 rounded-lg border border-line bg-surface p-4 print:hidden">{editor}</div>
      <Preview>{children}</Preview>
    </div>
  )
}

/** Scales the fixed 210mm sheet down to fit narrow screens (print resets the zoom). */
function Preview({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(1)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const A4_PX = 793.7
    const fit = () => setZoom(Math.min(1, Math.max(0.3, (el.clientWidth - 2) / A4_PX)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div ref={ref} className="print-host min-w-0 overflow-hidden">
      <div className="print-host mx-auto w-fit" style={{ zoom }}>
        {children}
      </div>
    </div>
  )
}

/* ---------- sheet pieces ---------- */
const ar = (s: string) => <span>{s}</span>

export function A4Sheet({ title, aside, banks, children }: { title?: { ar: string; en: string }; aside?: ReactNode; /** compact bank strip in the footer (letterhead) */ banks?: boolean; children: ReactNode }) {
  const { company: c } = useApp()
  const phones = contactPhones(c)
  const bankList = c.banks.filter((b) => b.iban.trim())
  return (
    <article className="a4-sheet" dir="rtl" lang="ar">
      <header className="keep">
        <div className="flex items-center justify-between gap-4 pb-2.5" style={{ borderBottom: '2.4pt solid #0b1d3a' }}>
          <div className="flex items-center gap-3">
            <CompanyLogo className="h-[24mm] w-auto shrink-0" />
            <div style={{ lineHeight: 1.3 }}>
              <h2 className="m-0" style={{ fontSize: '15.5pt', fontWeight: 900, color: '#0b1d3a', whiteSpace: 'nowrap' }}>{c.nameAr}</h2>
              <div dir="ltr" className="text-end" style={{ fontFamily: 'Plus Jakarta Sans', fontSize: '10pt', fontWeight: 700, color: '#8a6618' }}>{c.nameEn}</div>
              <div style={{ fontSize: '8pt', color: '#566580' }}>{c.entityAr}</div>
              <div dir="ltr" className="text-end" style={{ fontFamily: 'Plus Jakarta Sans', fontSize: '7.5pt', color: '#566580' }}>{c.entityEn}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div style={{ fontSize: '8.8pt', lineHeight: 1.7 }}>
              <div>س.ت <small dir="ltr" className="ltr-lat">CR</small> <b className="num">{c.cr}</b></div>
              <div>الرقم الضريبي <small dir="ltr" className="ltr-lat">VAT</small> <b className="num">{c.vat}</b></div>
              {contactEmails(c).map((e) => <div key={e} className="num" style={{ textAlign: 'right' }}>{e}</div>)}
            </div>
            {aside}
          </div>
        </div>
        <div style={{ height: '1.6pt', background: '#c89d3c', marginTop: '1.5pt' }} />
        {title && (
          <div className="text-center" style={{ margin: '9pt 0 8pt' }}>
            <h1 className="m-0" style={{ fontSize: '19pt', fontWeight: 900, color: '#0b1d3a', lineHeight: 1.25 }}>{title.ar}</h1>
            <div dir="ltr" style={{ fontFamily: 'Plus Jakarta Sans', fontSize: '10.5pt', fontWeight: 600, letterSpacing: '.04em', color: '#8a6618' }}>{title.en}</div>
          </div>
        )}
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
      <footer className="keep" style={{ marginTop: '10pt', paddingTop: '6pt', borderTop: '1.4pt solid #c89d3c', fontSize: '8.6pt', color: '#33425c', lineHeight: 1.5 }}>
        <div className="flex justify-between gap-6">
          <div style={{ flex: 1 }}>
            <b>العنوان الوطني:</b> {nationalAddress(c, 'ar').replace(/\(.*\)/, '').trim()} (العنوان المختصر: <b className="num">{c.shortAddress}</b>)
          </div>
          <div dir="ltr" style={{ flex: 1, fontFamily: 'Plus Jakarta Sans' }}>
            <b>National Address:</b> {nationalAddress(c, 'en').replace(/\(.*\)/, '').trim()} (Short Address: <b>{c.shortAddress}</b>)
          </div>
        </div>
        <div className="num" style={{ textAlign: 'center', marginTop: '2pt', whiteSpace: 'normal' }}>
          {phones.map((p, i) => (
            <span key={p.phone}>{i > 0 && ' | '}{p.phone} <span style={{ fontFamily: 'Tajawal', color: '#566580' }}>({p.nameAr})</span></span>
          ))}
          {phones.length > 0 && ' | '}
          {contactEmails(c).join(' | ')}
        </div>
        {banks && bankList.length > 0 && (
          <div dir="ltr" className="num" style={{ textAlign: 'center', marginTop: '2pt', fontSize: '7.6pt', whiteSpace: 'normal' }}>
            {bankList.map((b, i) => <span key={b.id}>{i > 0 && ' | '}<b>{b.nameEn}</b> {b.iban}</span>)}
          </div>
        )}
      </footer>
    </article>
  )
}

/** Label with Arabic first and English beneath, used on the A4 pages. */
export function Bi({ a, e }: { a: string; e: string }) {
  return (
    <span className="bi">
      <b>{a}</b>
      <small dir="ltr">{e}</small>
    </span>
  )
}

export function MetaGrid({ rows }: { rows: { a: string; e: string; v: ReactNode }[] }) {
  return (
    <div className="keep grid grid-cols-2 gap-x-6" style={{ fontSize: '9.8pt' }}>
      {rows.map((r) => (
        <div key={r.e} className="flex items-baseline justify-between gap-3" style={{ borderBottom: '0.6pt solid #cfd6e2', padding: '3.5pt 0' }}>
          <span className="shrink-0" style={{ color: '#566580' }}>{r.a} <small dir="ltr" className="ltr-lat">{r.e}</small></span>
          <b className="min-w-0 text-end" style={{ overflowWrap: 'anywhere' }}>{r.v || '—'}</b>
        </div>
      ))}
    </div>
  )
}

export const fmtDate = (d: string) => (d ? d.replaceAll('-', '/') : '')

/** Signature line(s) with the optional stamp overlapping the company side. */
export function SignBlock({ left }: { left?: { a: string; e: string; name?: string } }) {
  const o = useDocOpts()
  const { company } = useApp()
  if (!o.sign && !o.stamp) return null
  return (
    <div className="keep flex items-end justify-between gap-10" style={{ marginTop: '14pt', minHeight: '34mm' }}>
      <div className="relative flex-1">
        {o.sign && (
          <>
            <div style={{ fontSize: '9.5pt', fontWeight: 700 }}>
              عن {company.nameAr}
              <small dir="ltr" className="ltr-lat block text-end" style={{ color: '#566580', fontSize: '7.6pt' }}>For {company.nameEn}</small>
            </div>
            <div className="relative" style={{ height: '17mm', borderBottom: '0.8pt solid #0b1d3a' }}>
              {o.sigImg && <img src={o.sigImg} alt="" className="absolute bottom-1 start-2 max-h-[15mm] max-w-[55mm] object-contain" />}
            </div>
            <div style={{ fontSize: '9.5pt', marginTop: '2pt' }}>
              <b>{o.signerName}</b> <span style={{ color: '#566580' }}>{o.signerTitle}</span>
              <small className="block text-end" dir="ltr" style={{ fontFamily: 'Plus Jakarta Sans', color: '#566580' }}>Authorized signatory</small>
            </div>
          </>
        )}
        {o.stamp && (
          <div
            className="absolute"
            style={{ insetInlineStart: o.sign ? '40mm' : 'auto', insetInlineEnd: o.sign ? 'auto' : '6mm', top: o.sign ? '5mm' : '0' }}
          >
            <CompanyStamp size={100} />
          </div>
        )}
      </div>
      {left && (
        <div className="flex-1">
          <div style={{ fontSize: '9.5pt', fontWeight: 700 }}>{left.a} <small dir="ltr" className="ltr-lat" style={{ color: '#566580' }}>{left.e}</small></div>
          <div style={{ height: '17mm', borderBottom: '0.8pt solid #0b1d3a' }} />
          <div style={{ fontSize: '9.5pt', marginTop: '2pt' }}>{left.name || ar('الاسم والتوقيع')}</div>
        </div>
      )}
    </div>
  )
}
