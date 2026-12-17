import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { sar, todayISO, totals, uid } from '../../lib/format'
import type { LineItem } from '../../types'
import { Iso } from '../Iso'
import { A4Sheet, AreaIn, Bi, DocLayout, MetaGrid, SignBlock, TextIn, fmtDate } from './DocParts'
import { ItemsEditor } from './ItemsEditor'

const seedItems = (): LineItem[] => [
  {
    id: uid(),
    desc: 'توريد وتركيب عمود إنارة مضلع مجلفن بطول 8 متر مع فانوس LED 150 وات، شاملاً القاعدة الخرسانية 50×50×100 سم، قطب التأريض، علبة الفيوز، وكابل مسلح 4×25 مم.',
    qty: 30,
    price: 4350,
  },
  { id: uid(), desc: 'تركيب عمود إنارة بالموقع (أعمدة مورّدة من العميل).', qty: 5, price: 2400 },
]

export function Quotation() {
  const { t, company } = useApp()
  const [no, setNo] = useState('QT-2026-001')
  const [date, setDate] = useState(todayISO())
  const [client, setClient] = useState('شركة العبيكان')
  const [attn, setAttn] = useState('')
  const [subject, setSubject] = useState('توريد وتركيب أعمدة إنارة 8 متر — الرياض')
  const [valid, setValid] = useState(company.quoteValidDays)
  const [items, setItems] = useState<LineItem[]>(seedItems)
  const [terms, setTerms] = useState(() =>
    [
      ...company.quoteExtra.split('\n'),
      `مدة سريان هذا العرض ${company.quoteValidDays} يوماً من تاريخه.`,
      company.quotePayment,
      company.quoteExecution,
    ]
      .filter((l) => l.trim())
      .join('\n'),
  )
  const tt = totals(items)

  return (
    <DocLayout
      editor={
        <>
          <div className="grid grid-cols-2 gap-3">
            <TextIn label={t('docNo')} value={no} onChange={setNo} ltr />
            <TextIn label={t('date')} type="date" value={date} onChange={setDate} ltr />
            <TextIn label={t('client')} value={client} onChange={setClient} className="col-span-2" />
            <TextIn label={t('attn')} value={attn} onChange={setAttn} />
            <TextIn label={t('validDays')} type="number" value={valid} onChange={setValid} ltr />
            <TextIn label={t('subject')} value={subject} onChange={setSubject} className="col-span-2" />
          </div>
          <ItemsEditor items={items} onChange={setItems} />
          <AreaIn label={t('terms')} rows={6} value={terms} onChange={setTerms} />
        </>
      }
    >
      <A4Sheet title={{ ar: 'عرض سعر', en: 'Official Quotation' }}>
        <MetaGrid
          rows={[
            { a: 'رقم العرض', e: 'Quotation No.', v: <span className="num">{no}</span> },
            { a: 'التاريخ', e: 'Date', v: <span className="num">{fmtDate(date)}</span> },
            { a: 'السادة', e: 'To', v: client },
            { a: 'عناية', e: 'Attn.', v: attn },
            { a: 'الموضوع', e: 'Subject', v: <Iso>{subject}</Iso> },
            { a: 'صلاحية العرض', e: 'Valid for', v: <span>{valid} يوم</span> },
          ]}
        />
        <table style={{ marginTop: '12pt' }}>
          <thead>
            <tr>
              <th style={{ width: '7mm' }}>#</th>
              <th style={{ textAlign: 'start' }}><Bi a="البيان" e="Description" /></th>
              <th style={{ width: '14mm' }}><Bi a="الكمية" e="Qty" /></th>
              <th style={{ width: '27mm' }}><Bi a="سعر الوحدة" e="Unit (SAR)" /></th>
              <th style={{ width: '29mm' }}><Bi a="الإجمالي" e="Total (SAR)" /></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, n) => (
              <tr key={it.id}>
                <td className="num" style={{ textAlign: 'center' }}>{n + 1}</td>
                <td style={{ whiteSpace: 'pre-wrap' }}><Iso>{it.desc}</Iso></td>
                <td className="num" style={{ textAlign: 'center' }}>{it.qty}</td>
                <td className="num">{sar(it.price)}</td>
                <td className="num"><b>{sar(it.qty * it.price)}</b></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="keep" style={{ marginTop: '10pt', marginInlineStart: 'auto', width: '84mm', fontSize: '10pt' }}>
          <div className="flex justify-between" style={{ padding: '3pt 6pt' }}><Bi a="المجموع قبل الضريبة" e="Subtotal" /><span className="num">{sar(tt.subtotal)}</span></div>
          <div className="flex justify-between" style={{ padding: '3pt 6pt' }}><Bi a="ضريبة القيمة المضافة 15%" e="VAT 15%" /><span className="num">{sar(tt.vat)}</span></div>
          <div className="flex items-center justify-between" style={{ padding: '5pt 6pt', background: '#0b1d3a', color: '#fff', fontWeight: 800, fontSize: '11pt' }}>
            <span>الإجمالي <small dir="ltr" className="ltr-lat" style={{ fontWeight: 500 }}>Total SAR</small></span>
            <span className="num">{sar(tt.total)}</span>
          </div>
        </div>

        <section className="keep" style={{ marginTop: '12pt' }}>
          <h3 className="m-0" style={{ fontSize: '11pt', color: '#0b1d3a', borderBottom: '1pt solid #c89d3c', paddingBottom: '2pt' }}>
            الشروط والأحكام <small dir="ltr" className="ltr-lat" style={{ fontWeight: 500, color: '#566580' }}>Terms &amp; conditions</small>
          </h3>
          <ol className="m-0" style={{ paddingInlineStart: '16pt', paddingTop: '4pt', fontSize: '9.8pt' }}>
            {terms.split('\n').filter((l) => l.trim()).map((l, i) => <li key={i}><Iso>{l}</Iso></li>)}
          </ol>
        </section>
        <div className="flex-1" />
        <SignBlock />
      </A4Sheet>
    </DocLayout>
  )
}
