import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { sar, todayISO, totals, uid } from '../../lib/format'
import type { LineItem } from '../../types'
import { BankAccounts, BoqTable, MilestonesTable, NumList, Sec, TotalsBox } from './BoqParts'
import { A4Sheet, AreaIn, DocLayout, MetaGrid, SignBlock, TextIn, useDocOpts } from './DocParts'
import { Ed, EdDate } from './Inline'
import { ItemsEditor } from './ItemsEditor'

const DEFAULT_TERMS = [
  'تُعدّ مقدمة هذا العقد وجدول الكميات والأسعار جزءاً لا يتجزأ منه.',
  'يخضع هذا العقد لأنظمة المملكة العربية السعودية.',
  'يُسعى لحل أي خلاف ينشأ عن هذا العقد بالطرق الودية، وإلا فيُحال إلى الجهة القضائية المختصة في مدينة الرياض.',
  'لا يجوز تعديل هذا العقد إلا بملحق كتابي موقّع من الطرفين.',
].join('\n')

function Party({ no, a, e, rows }: { no: string; a: string; e: string; rows: [string, ReactNodeLike][] }) {
  return (
    <div className="keep" style={{ border: '0.8pt solid #cfd6e2', borderTop: '2pt solid #0b1d3a', padding: '5pt 7pt', fontSize: '9.4pt' }}>
      <div style={{ fontWeight: 800, color: '#0b1d3a' }}>{no} <small dir="ltr" className="ltr-lat" style={{ color: '#8a6618', fontWeight: 600 }}>{e}</small> — {a}</div>
      {rows.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} style={{ display: 'flex', gap: '4pt' }}>
          <span style={{ color: '#566580' }}>{k}:</span> <b className="min-w-0" style={{ overflowWrap: 'anywhere' }}>{v}</b>
        </div>
      ))}
    </div>
  )
}
type ReactNodeLike = React.ReactNode

export function Contract() {
  const { t, company: c } = useApp()
  const o = useDocOpts()
  const [no, setNo] = useState('CT-2026-001')
  const [date, setDate] = useState(todayISO())
  const [client, setClient] = useState('')
  const [clientCr, setClientCr] = useState('')
  const [clientRep, setClientRep] = useState('')
  const [project, setProject] = useState('')
  const [location, setLocation] = useState('الرياض، المملكة العربية السعودية')
  const [days, setDays] = useState('60')
  const [items, setItems] = useState<LineItem[]>(() => [{ id: uid(), desc: '', unit: 'عدد', qty: 1, price: 0 }])
  const [execution, setExecution] = useState(c.quoteExecution)
  const [milestones, setMilestones] = useState(c.quoteMilestones)
  const [warranty, setWarranty] = useState(c.quoteWarranty)
  const [terms, setTerms] = useState(DEFAULT_TERMS)
  const tt = totals(items)

  return (
    <DocLayout
      editor={
        <>
          <div className="grid grid-cols-2 gap-3">
            <TextIn label={t('docNo')} value={no} onChange={setNo} ltr />
            <TextIn label={t('date')} type="date" value={date} onChange={setDate} ltr />
            <TextIn label={t('client')} value={client} onChange={setClient} className="col-span-2" />
            <TextIn label="CR / السجل التجاري" value={clientCr} onChange={setClientCr} ltr />
            <TextIn label={t('party2Rep')} value={clientRep} onChange={setClientRep} />
            <TextIn label={t('projectName')} value={project} onChange={setProject} className="col-span-2" />
            <TextIn label={t('fLocation')} value={location} onChange={setLocation} />
            <TextIn label={t('durationDays')} type="number" value={days} onChange={setDays} ltr />
          </div>
          <ItemsEditor items={items} onChange={setItems} />
          <p className="m-0 text-xs text-steel">{t('fContractValueNote')}</p>
          <AreaIn label={t('fExecution')} rows={5} value={execution} onChange={setExecution} />
          <AreaIn label={t('fMilestones')} rows={4} value={milestones} onChange={setMilestones} />
          <AreaIn label={t('fWarranty')} rows={3} value={warranty} onChange={setWarranty} />
          <AreaIn label={t('terms')} rows={5} value={terms} onChange={setTerms} />
        </>
      }
    >
      <A4Sheet title={{ ar: 'عقد مقاولة', en: 'Construction Contract' }}>
        <MetaGrid
          rows={[
            { a: 'رقم العقد', e: 'Contract No.', v: <Ed plain dir="ltr" className="num" value={no} onChange={setNo} placeholder="CT-…" /> },
            { a: 'التاريخ', e: 'Date', v: <EdDate value={date} onChange={setDate} /> },
            { a: 'المشروع', e: 'Project', v: <Ed value={project} onChange={setProject} placeholder="اسم المشروع" /> },
            { a: 'الموقع', e: 'Location', v: <Ed value={location} onChange={setLocation} placeholder="الموقع" /> },
            { a: 'مدة التنفيذ', e: 'Duration', v: <span><Ed plain dir="ltr" className="num" value={days} onChange={setDays} placeholder="60" /> يوم</span> },
            { a: 'قيمة العقد شامل الضريبة', e: 'Contract value incl. VAT', v: <span className="num">{sar(tt.total)} SAR</span> },
          ]}
        />

        <div className="grid grid-cols-2 gap-3" style={{ marginTop: '10pt' }}>
          <Party
            no="الطرف الأول"
            e="First party (Contractor)"
            a="المقاول"
            rows={[
              ['الاسم', c.nameAr],
              ['السجل التجاري', <span key="cr" className="num">{c.cr}</span>],
              ['الرقم الضريبي', <span key="vat" className="num">{c.vat}</span>],
              ['العنوان الوطني', <span key="ad" className="num">{c.shortAddress}</span>],
              ['يمثلها', o.signerName ? `${o.signerName}${o.signerTitle ? ` — ${o.signerTitle}` : ''}` : ''],
            ]}
          />
          <Party
            no="الطرف الثاني"
            e="Second party (Client)"
            a="العميل"
            rows={[
              ['الاسم', <Ed key="n" value={client} onChange={setClient} placeholder="اسم العميل" />],
              ['السجل التجاري', <Ed key="cr" plain dir="ltr" className="num" value={clientCr} onChange={setClientCr} placeholder="رقم السجل" />],
              ['يمثلها', <Ed key="rep" value={clientRep} onChange={setClientRep} placeholder="الممثل" />],
            ]}
          />
        </div>

        <Sec a="المادة 1: موضوع العقد وقيمته" e="Article 1 — Scope & value" keep={false}>
          <p className="m-0" style={{ fontSize: '9.8pt', marginBottom: '5pt' }}>
            اتفق الطرفان على أن ينفّذ الطرف الأول الأعمال المبيّنة في جدول الكميات والأسعار التالي للمشروع الموضّح أعلاه.
          </p>
          <BoqTable items={items} onChange={setItems} />
          <TotalsBox {...tt} />
        </Sec>

        <Sec a="المادة 2: شروط التنفيذ" e="Article 2 — Execution terms" empty={!execution.trim()}>
          <NumList text={execution} onChange={setExecution} />
        </Sec>
        <Sec a="المادة 3: جدول الدفعات" e="Article 3 — Payment milestones">
          <MilestonesTable text={milestones} total={tt.total} onChange={setMilestones} />
        </Sec>
        <Sec a="المادة 4: الضمان" e="Article 4 — Warranty" empty={!warranty.trim()}>
          <div style={{ fontSize: '9.8pt' }}><Ed multiline value={warranty} onChange={setWarranty} placeholder="نص الضمان…" /></div>
        </Sec>
        <Sec a="المادة 5: أحكام عامة" e="Article 5 — General provisions" empty={!terms.trim()}>
          <NumList text={terms} onChange={setTerms} />
        </Sec>

        <BankAccounts />
        <div className="flex-1" />
        <SignBlock left={{ a: 'الطرف الثاني', e: 'Second party', name: <Ed value={clientRep} onChange={setClientRep} placeholder={client || 'الاسم والتوقيع'} /> }} />
      </A4Sheet>
    </DocLayout>
  )
}
