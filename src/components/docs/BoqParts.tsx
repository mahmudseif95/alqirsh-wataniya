import { Plus, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useApp } from '../../context/AppContext'
import { round2, sar, uid } from '../../lib/format'
import type { LineItem } from '../../types'
import { Iso } from '../Iso'
import { Bi } from './DocParts'
import { Ed, EdNum } from './Inline'

const NAVY = '#0b1d3a'
const GOLD = '#c89d3c'

/** Section heading used inside A4 documents: Arabic + English with a gold rule. `empty` sections stay editable on screen but are not printed. */
export function Sec({ a, e, children, keep = true, empty = false }: { a: string; e: string; children: ReactNode; keep?: boolean; empty?: boolean }) {
  return (
    <section className={`${keep ? 'keep' : ''} ${empty ? 'print:hidden' : ''}`} style={{ marginTop: '11pt' }}>
      <h3 className="m-0" style={{ fontSize: '11pt', color: NAVY, borderBottom: `1pt solid ${GOLD}`, paddingBottom: '2pt' }}>
        {a} <small dir="ltr" className="ltr-lat" style={{ fontWeight: 500, color: '#566580' }}>{e}</small>
      </h3>
      <div style={{ paddingTop: '4pt' }}>{children}</div>
    </section>
  )
}

/** Numbered list from one-item-per-line text. With `onChange` each item is edited in place (Enter adds an item, Backspace on an empty one removes it). */
export function NumList({ text, start = 1, onChange }: { text: string; start?: number; onChange?: (text: string) => void }) {
  const [sig, setSig] = useState({ idx: -1, n: 0 })
  if (!onChange) {
    const lines = text.split('\n').filter((l) => l.trim())
    if (lines.length === 0) return null
    return (
      <ol start={start} className="m-0" style={{ paddingInlineStart: '16pt', fontSize: '9.8pt' }}>
        {lines.map((l, i) => <li key={i}><Iso>{l}</Iso></li>)}
      </ol>
    )
  }
  const lines = text.split('\n')
  const set = (next: string[]) => onChange(next.join('\n'))
  const focus = (idx: number) => setSig((s) => ({ idx, n: s.n + 1 }))
  return (
    <ol start={start} className="m-0" style={{ paddingInlineStart: '16pt', fontSize: '9.8pt' }}>
      {lines.map((l, i) => (
        <li key={i}>
          <Ed
            value={l}
            onChange={(v) => set(lines.map((x, k) => (k === i ? v.replace(/\n/g, ' ') : x)))}
            placeholder="اكتب البند…"
            focusSignal={sig.idx === i ? sig.n : 0}
            onEnter={() => {
              set([...lines.slice(0, i + 1), '', ...lines.slice(i + 1)])
              focus(i + 1)
            }}
            onBackspaceEmpty={lines.length > 1 ? () => {
              set(lines.filter((_, k) => k !== i))
              focus(Math.max(0, i - 1))
            } : undefined}
          />
        </li>
      ))}
    </ol>
  )
}

/** Bill of quantities: # / description / unit / qty / unit price / total. With `onChange` every cell is editable and rows can be added / removed. */
export function BoqTable({ items, onChange }: { items: LineItem[]; onChange?: (items: LineItem[]) => void }) {
  const upd = (id: string, patch: Partial<LineItem>) => onChange?.(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  return (
    <>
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
              <td className="num relative" style={{ textAlign: 'center' }}>
                {n + 1}
                {onChange && items.length > 1 && <RowRemove onClick={() => onChange(items.filter((x) => x.id !== it.id))} />}
              </td>
              <td style={{ whiteSpace: 'pre-wrap' }}>{onChange ? <Ed multiline value={it.desc} onChange={(v) => upd(it.id, { desc: v })} placeholder="وصف البند…" /> : <Iso>{it.desc}</Iso>}</td>
              <td style={{ textAlign: 'center' }}>{onChange ? <Ed value={it.unit ?? ''} onChange={(v) => upd(it.id, { unit: v })} placeholder="الوحدة" /> : it.unit || '—'}</td>
              <td className="num" style={{ textAlign: 'center' }}>{onChange ? <EdNum value={it.qty} format={String} onChange={(v) => upd(it.id, { qty: v })} /> : it.qty}</td>
              <td className="num">{onChange ? <EdNum value={it.price} onChange={(v) => upd(it.id, { price: v })} /> : sar(it.price)}</td>
              <td className="num"><b>{sar(it.qty * it.price)}</b></td>
            </tr>
          ))}
        </tbody>
      </table>
      {onChange && <AddRowButton onClick={() => onChange([...items, { id: uid(), desc: '', unit: '', qty: 1, price: 0 }])} />}
    </>
  )
}

/** Small "x" beside a table row (screen only). */
export function RowRemove({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label="حذف السطر" className="row-tools grid size-5 place-items-center rounded-full border-0 bg-red-600 p-0 text-white print:hidden" style={{ fontSize: 0 }}>
      <X size={12} aria-hidden />
    </button>
  )
}

export function AddRowButton({ onClick, label = 'إضافة بند' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="mt-1.5 inline-flex items-center gap-1 rounded border border-dashed border-[#c89d3c] bg-transparent px-2 py-0.5 text-[9pt] font-bold text-[#8a6618] hover:bg-[#fff6dc] print:hidden">
      <Plus size={12} aria-hidden /> {label}
    </button>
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

export function MilestonesTable({ text, total, onChange }: { text: string; total: number; onChange?: (text: string) => void }) {
  const rows = parseMilestones(text)
  if (rows.length === 0 && !onChange) return null
  const sum = rows.reduce((s, r) => s + r.pct, 0)
  const rebuild = (next: { pct: number; label: string }[]) => onChange?.(next.map((r) => `${r.pct}|${r.label}`).join('\n'))
  const patch = (i: number, p: Partial<{ pct: number; label: string }>) => rebuild(rows.map((r, k) => (k === i ? { ...r, ...p } : r)))
  return (
    <>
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
              <td className="num relative" style={{ textAlign: 'center' }}>
                {i + 1}
                {onChange && <RowRemove onClick={() => rebuild(rows.filter((_, k) => k !== i))} />}
              </td>
              <td>{onChange ? <Ed multiline value={r.label} onChange={(v) => patch(i, { label: v })} placeholder="وصف الدفعة…" /> : <Iso>{r.label}</Iso>}</td>
              <td className="num" style={{ textAlign: 'center' }}>{onChange ? <><EdNum value={r.pct} format={String} onChange={(v) => patch(i, { pct: v })} />%</> : `${r.pct}%`}</td>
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
      {onChange && <AddRowButton label="إضافة دفعة" onClick={() => rebuild([...rows, { pct: 0, label: '' }])} />}
    </>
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
