import { useEffect, useMemo, useState } from 'react'
import { Iso } from '../Iso'
import { useApp } from '../../context/AppContext'
import { round2, sar, totals, uid } from '../../lib/format'
import { qrDataUrl } from '../../lib/qr'
import { zatcaBase64 } from '../../lib/zatca'
import type { LineItem } from '../../types'
import { A4Sheet, AreaIn, Bi, DocLayout, MetaGrid, SignBlock, TextIn, fmtDate } from './DocParts'
import { BankAccounts } from './BoqParts'
import { ItemsEditor } from './ItemsEditor'

const nowLocal = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export function Invoice() {
  const { t, company: c } = useApp()
  const [no, setNo] = useState('INV-2026-001')
  const [stamp, setStamp] = useState(nowLocal)
  const [buyer, setBuyer] = useState('شركة العبيكان للاستثمار العقاري')
  const [buyerVat, setBuyerVat] = useState('')
  const [buyerAddr, setBuyerAddr] = useState('الرياض، المملكة العربية السعودية')
  const [items, setItems] = useState<LineItem[]>(() => [
    { id: uid(), desc: 'توريد وتركيب عمود إنارة مضلع مجلفن 8 متر مع فانوس LED 150 وات وقاعدة خرسانية وقطب تأريض', qty: 30, price: 4350 },
    { id: uid(), desc: 'تركيب عمود إنارة بالموقع', qty: 5, price: 2400 },
  ])
  const [notes, setNotes] = useState('الدفع خلال 30 يوماً من تاريخ الفاتورة.')
  const [qr, setQr] = useState('')
  const tt = totals(items)

  // ZATCA timestamp: ISO 8601 UTC without milliseconds
  const iso = useMemo(() => {
    const d = new Date(stamp)
    return (Number.isNaN(d.getTime()) ? new Date() : d).toISOString().replace(/\.\d{3}Z$/, 'Z')
  }, [stamp])

  const payload = useMemo(
    () => zatcaBase64({ seller: c.nameAr, vat: c.vat, timestamp: iso, total: tt.total.toFixed(2), vatAmount: tt.vat.toFixed(2) }),
    [c.nameAr, c.vat, iso, tt.total, tt.vat],
  )

  useEffect(() => {
    let live = true
    qrDataUrl(payload, 360, '#000000').then((u) => live && setQr(u))
    return () => {
      live = false
    }
  }, [payload])

  const date = stamp.slice(0, 10)
  return (
    <DocLayout
      editor={
        <>
          <div className="grid grid-cols-2 gap-3">
            <TextIn label={t('invNo')} value={no} onChange={setNo} ltr />
            <TextIn label={t('dateTime')} type="datetime-local" value={stamp} onChange={setStamp} ltr />
            <TextIn label={t('buyerName')} value={buyer} onChange={setBuyer} className="col-span-2" />
            <TextIn label={t('buyerVat')} value={buyerVat} onChange={setBuyerVat} ltr />
            <TextIn label={t('buyerAddr')} value={buyerAddr} onChange={setBuyerAddr} />
          </div>
          <ItemsEditor items={items} onChange={setItems} />
          <AreaIn label={t('notes')} rows={3} value={notes} onChange={setNotes} />
          <details className="rounded-md bg-paper p-3 text-xs text-steel">
            <summary className="cursor-pointer font-bold text-heading">{t('zatcaPayload')}</summary>
            <p className="ltr-num mt-2 break-all">{payload}</p>
          </details>
        </>
      }
    >
      <A4Sheet
        title={{ ar: 'فاتورة ضريبية', en: 'Tax Invoice' }}
        aside={qr ? <img src={qr} alt="ZATCA QR" style={{ width: '27mm', height: '27mm' }} /> : null}
      >
        <MetaGrid
          rows={[
            { a: 'رقم الفاتورة', e: 'Invoice No.', v: <span className="num">{no}</span> },
            { a: 'تاريخ الإصدار', e: 'Issue date', v: <span className="num">{fmtDate(date)} {stamp.slice(11, 16)}</span> },
            { a: 'البائع', e: 'Seller', v: c.nameAr },
            { a: 'الرقم الضريبي للبائع', e: 'Seller VAT', v: <span className="num">{c.vat}</span> },
            { a: 'المشتري', e: 'Buyer', v: buyer },
            { a: 'الرقم الضريبي للمشتري', e: 'Buyer VAT', v: buyerVat ? <span className="num">{buyerVat}</span> : '' },
            { a: 'عنوان المشتري', e: 'Buyer address', v: buyerAddr },
            { a: 'العملة', e: 'Currency', v: 'SAR / ريال سعودي' },
          ]}
        />
        <table style={{ marginTop: '12pt', fontSize: '9.4pt' }}>
          <thead>
            <tr>
              <th style={{ width: '6mm' }}>#</th>
              <th style={{ textAlign: 'start' }}><Bi a="البيان" e="Item" /></th>
              <th style={{ width: '12mm' }}><Bi a="الكمية" e="Qty" /></th>
              <th style={{ width: '22mm' }}><Bi a="سعر الوحدة" e="Unit price" /></th>
              <th style={{ width: '25mm' }}><Bi a="الخاضع للضريبة" e="Taxable" /></th>
              <th style={{ width: '22mm' }}><Bi a="الضريبة 15%" e="VAT 15%" /></th>
              <th style={{ width: '26mm' }}><Bi a="الإجمالي" e="Total" /></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, n) => {
              const base = round2(it.qty * it.price)
              const vat = round2(base * 0.15)
              return (
                <tr key={it.id}>
                  <td className="num" style={{ textAlign: 'center' }}>{n + 1}</td>
                  <td style={{ whiteSpace: 'pre-wrap' }}><Iso>{it.desc}</Iso></td>
                  <td className="num" style={{ textAlign: 'center' }}>{it.qty}</td>
                  <td className="num">{sar(it.price)}</td>
                  <td className="num">{sar(base)}</td>
                  <td className="num">{sar(vat)}</td>
                  <td className="num"><b>{sar(base + vat)}</b></td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="keep" style={{ marginTop: '10pt', marginInlineStart: 'auto', width: '88mm', fontSize: '10pt' }}>
          <div className="flex justify-between" style={{ padding: '3pt 6pt' }}><Bi a="المجموع الخاضع للضريبة" e="Subtotal" /><span className="num">{sar(tt.subtotal)}</span></div>
          <div className="flex justify-between" style={{ padding: '3pt 6pt' }}><Bi a="ضريبة القيمة المضافة 15%" e="VAT 15%" /><span className="num">{sar(tt.vat)}</span></div>
          <div className="flex items-center justify-between" style={{ padding: '5pt 6pt', background: '#0b1d3a', color: '#fff', fontWeight: 800, fontSize: '11pt' }}>
            <span>الإجمالي شامل الضريبة <small dir="ltr" style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 500 }}>Grand total SAR</small></span>
            <span className="num">{sar(tt.total)}</span>
          </div>
        </div>
        <BankAccounts />
        {notes && <p className="keep" style={{ marginTop: '10pt', fontSize: '9.6pt' }}><b>ملاحظات / Notes:</b> {notes}</p>}
        <div className="flex-1" />
        <SignBlock />
      </A4Sheet>
    </DocLayout>
  )
}
