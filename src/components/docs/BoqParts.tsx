import type { ReactNode } from 'react'
import { useApp } from '../../context/AppContext'
import { round2, sar } from '../../lib/format'
import type { LineItem } from '../../types'
import { Iso } from '../Iso'
import { Bi } from './DocParts'

const NAVY = '#0b1d3a'
const GOLD = '#c89d3c'

/** Section heading used inside A4 documents: Arabic + English with a gold rule. */
export function Sec({ a, e, children, keep = true }: { a: string; e: string; children: ReactNode; keep?: boolean }) {
  return (
    <section className={keep ? 'keep' : undefined} style={{ marginTop: '11pt' }}>
      <h3 className="m-0" style={{ fontSize: '11pt', color: NAVY, borderBottom: `1pt solid ${GOLD}`, paddingBottom: '2pt' }}>
        {a} <small dir="ltr" className="ltr-lat" style={{ fontWeight: 500, color: '#566580' }}>{e}</small>
      </h3>
      <div style={{ paddingTop: '4pt' }}>{children}</div>
    </section>
  )
}

export function NumList({ text, start = 1 }: { text: string; start?: number }) {
  const lines = text.split('\n').filter((l) => l.trim())
  if (lines.length === 0) return null
  return (
    <ol start={start} className="m-0" style={{ paddingInlineStart: '16pt', fontSize: '9.8pt' }}>
      {lines.map((l, i) => <li key={i}><Iso>{l}</Iso></li>)}
    </ol>
  )
}

/** Bill of quantities: # / description / unit / qty / unit price / total. */
export function BoqTable({ items }: { items: LineItem[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th style={{ width: '7mm' }}>#</th>
          <th style={{ textAlign: 'start' }}><Bi a="البيان" e="Description" /></th>
          <th style={{ width: '14mm' }}><Bi a="الوحدة" e="Unit" /></th>
          <th style={{ width: '14mm' }}><Bi a="الكمية" e="Qty" /></th>
          <th style={{ width: '26mm' }}><Bi a="سعر الوحدة" e="Unit (SAR)" /></th>
          <th style={{ width: '28mm' }}><Bi a="الإجمالي" e="Total (SAR)" /></th>
        </tr>
      </thead>
      <tbody>
        {items.map((it, n) => (
          <tr key={it.id}>
            <td className="num" style={{ textAlign: 'center' }}>{n + 1}</td>
            <td style={{ whiteSpace: 'pre-wrap' }}><Iso>{it.desc}</Iso></td>
            <td style={{ textAlign: 'center' }}>{it.unit || '—'}</td>
            <td className="num" style={{ textAlign: 'center' }}>{it.qty}</td>
            <td className="num">{sar(it.price)}</td>
            <td className="num"><b>{sar(it.qty * it.price)}</b></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Subtotal before VAT, 15% VAT, grand total including VAT. */
export function TotalsBox({ subtotal, vat, total }: { subtotal: number; vat: number; total: number }) {
  return (
    <div className="keep" style={{ marginTop: '8pt', marginInlineStart: 'auto', width: '90mm', fontSize: '10pt' }}>
      <div className="flex justify-between" style={{ padding: '3pt 6pt', borderBottom: '0.6pt solid #cfd6e2' }}>
        <Bi a="المجموع قبل الضريبة" e="Subtotal (excl. VAT)" /><span className="num">{sar(subtotal)}</span>
      </div>
      <div className="flex justify-between" style={{ padding: '3pt 6pt', borderBottom: '0.6pt solid #cfd6e2' }}>
        <Bi a="ضريبة القيمة المضافة 15%" e="VAT 15%" /><span className="num">{sar(vat)}</span>
      </div>
      <div className="flex items-center justify-between" style={{ padding: '5pt 6pt', background: NAVY, color: '#fff', fontWeight: 800, fontSize: '11pt', borderBottom: `2pt solid ${GOLD}` }}>
        <span>الإجمالي شامل الضريبة <small dir="ltr" className="ltr-lat" style={{ fontWeight: 500 }}>Total incl. VAT (SAR)</small></span>
        <span className="num">{sar(total)}</span>
      </div>
    </div>
  )
}

/** "30|text" lines -> milestones. A line without a percentage keeps 0%. */
export function parseMilestones(text: string): { pct: number; label: string }[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(\d+(?:\.\d+)?)\s*[|%]\s*(.*)$/)
      return m ? { pct: Number(m[1]), label: m[2] } : { pct: 0, label: l }
    })
}

export function MilestonesTable({ text, total }: { text: string; total: number }) {
  const rows = parseMilestones(text)
  if (rows.length === 0) return null
  const sum = rows.reduce((s, r) => s + r.pct, 0)
  return (
    <table style={{ fontSize: '9.6pt' }}>
      <thead>
        <tr>
          <th style={{ width: '7mm' }}>#</th>
          <th style={{ textAlign: 'start' }}><Bi a="البيان" e="Milestone" /></th>
          <th style={{ width: '16mm' }}><Bi a="النسبة" e="%" /></th>
          <th style={{ width: '34mm' }}><Bi a="المبلغ شامل الضريبة" e="Amount incl. VAT" /></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            <td className="num" style={{ textAlign: 'center' }}>{i + 1}</td>
            <td><Iso>{r.label}</Iso></td>
            <td className="num" style={{ textAlign: 'center' }}>{r.pct}%</td>
            <td className="num">{sar(round2((total * r.pct) / 100))}</td>
          </tr>
        ))}
        <tr style={{ background: '#f3f5f8', fontWeight: 800 }}>
          <td />
          <td><Bi a="الإجمالي" e="Total" /></td>
          <td className="num" style={{ textAlign: 'center', color: sum === 100 ? undefined : '#b42318' }}>{sum}%</td>
          <td className="num">{sar(round2((total * sum) / 100))}</td>
        </tr>
      </tbody>
    </table>
  )
}

/** The official bank accounts (beneficiary + one row per bank). */
export function BankAccounts() {
  const { company: c } = useApp()
  const banks = c.banks.filter((b) => b.iban.trim())
  if (banks.length === 0 && !c.iban) return null
  return (
    <Sec a="الحسابات البنكية" e="Bank accounts">
      <div className="flex justify-between gap-4" style={{ fontSize: '9.6pt', marginBottom: '3pt' }}>
        <span><b>اسم المستفيد:</b> {c.beneficiaryAr || c.nameAr}</span>
        <span dir="ltr" className="ltr-lat" style={{ color: '#566580' }}><b>Beneficiary:</b> {c.beneficiaryEn || c.nameEn}</span>
      </div>
      <table style={{ fontSize: '9.4pt' }}>
        <thead>
          <tr>
            <th style={{ textAlign: 'start', width: '58mm' }}><Bi a="البنك" e="Bank" /></th>
            <th style={{ textAlign: 'start' }}><Bi a="رقم الآيبان" e="IBAN" /></th>
          </tr>
        </thead>
        <tbody>
          {banks.map((b) => (
            <tr key={b.id}>
              <td><b>{b.nameAr}</b> <small dir="ltr" className="ltr-lat" style={{ color: '#566580' }}>{b.nameEn}</small></td>
              <td dir="ltr" className="ltr-lat" style={{ fontWeight: 700, letterSpacing: '.03em', textAlign: 'left' }}>{b.iban}</td>
            </tr>
          ))}
          {banks.length === 0 && (
            <tr><td>IBAN</td><td dir="ltr" className="ltr-lat" style={{ fontWeight: 700, textAlign: 'left' }}>{c.iban}</td></tr>
          )}
        </tbody>
      </table>
    </Sec>
  )
}
