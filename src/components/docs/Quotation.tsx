import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { todayISO, totals, uid } from '../../lib/format'
import type { LineItem } from '../../types'
import { BankAccounts, BoqTable, MilestonesTable, NumList, Sec, TotalsBox } from './BoqParts'
import { A4Sheet, AreaIn, DocLayout, MetaGrid, SignBlock, TextIn } from './DocParts'
import { Ed, EdDate } from './Inline'
import { ItemsEditor } from './ItemsEditor'

const seedItems = (): LineItem[] => [
  {
    id: uid(),
    desc: 'توريد وتركيب عمود إنارة مضلع مجلفن بطول 8 متر مع فانوس LED 150 وات، شاملاً القاعدة الخرسانية 50×50×100 سم، قطب التأريض، علبة الفيوز، وكابل مسلح 4×25 مم.',
    unit: 'عدد',
    qty: 30,
    price: 4350,
  },
  { id: uid(), desc: 'تركيب عمود إنارة بالموقع (أعمدة مورّدة من العميل).', unit: 'عدد', qty: 5, price: 2400 },
]

export function Quotation() {
  const { t, company } = useApp()
  const [no, setNo] = useState('QT-2026-001')
  const [date, setDate] = useState(todayISO())
  const [client, setClient] = useState('شركة العبيكان للاستثمار العقاري')
  const [attn, setAttn] = useState('')
  const [subject, setSubject] = useState('توريد وتركيب أعمدة إنارة 8 متر — الرياض')
  const [valid, setValid] = useState(company.quoteValidDays)
  const [items, setItems] = useState<LineItem[]>(seedItems)
  const [execution, setExecution] = useState(company.quoteExecution)
  const [milestones, setMilestones] = useState(company.quoteMilestones)
  const [warranty, setWarranty] = useState(company.quoteWarranty)
  const [terms, setTerms] = useState(() =>
    [`مدة سريان هذا العرض ${company.quoteValidDays} يوماً من تاريخه.`, ...company.quoteExtra.split('\n'), company.quotePayment]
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
          <AreaIn label={t('fExecution')} rows={5} value={execution} onChange={setExecution} />
          <AreaIn label={t('fMilestones')} rows={4} value={milestones} onChange={setMilestones} />
          <AreaIn label={t('fWarranty')} rows={3} value={warranty} onChange={setWarranty} />
          <AreaIn label={t('terms')} rows={5} value={terms} onChange={setTerms} />
        </>
      }
    >
      <A4Sheet title={{ ar: 'عرض سعر', en: 'Official Quotation' }}>
        <MetaGrid
          rows={[
            { a: 'رقم العرض', e: 'Quotation No.', v: <Ed plain dir="ltr" className="num" value={no} onChange={setNo} placeholder="QT-…" /> },
            { a: 'التاريخ', e: 'Date', v: <EdDate value={date} onChange={setDate} /> },
            { a: 'السادة', e: 'To', v: <Ed value={client} onChange={setClient} placeholder="اسم العميل" /> },
            { a: 'عناية', e: 'Attn.', v: <Ed value={attn} onChange={setAttn} placeholder="اسم المسؤول" /> },
            { a: 'الموضوع', e: 'Subject', v: <Ed value={subject} onChange={setSubject} placeholder="موضوع العرض" /> },
            { a: 'صلاحية العرض', e: 'Valid for', v: <span><Ed plain dir="ltr" className="num" value={valid} onChange={setValid} placeholder="15" /> يوم</span> },
          ]}
        />

        <Sec a="جدول الكميات والأسعار" e="Bill of quantities" keep={false}>
          <BoqTable items={items} onChange={setItems} />
          <TotalsBox {...tt} />
        </Sec>

        <Sec a="شروط التنفيذ" e="Execution terms" empty={!execution.trim()}>
          <NumList text={execution} onChange={setExecution} />
        </Sec>

        <Sec a="جدول الدفعات" e="Payment milestones" empty={!milestones.trim()}>
          <MilestonesTable text={milestones} total={tt.total} onChange={setMilestones} />
        </Sec>

        <Sec a="الضمان" e="Warranty" empty={!warranty.trim()}>
          <div style={{ fontSize: '9.8pt' }}><Ed multiline value={warranty} onChange={setWarranty} placeholder="نص الضمان…" /></div>
        </Sec>

        <Sec a="الشروط والأحكام" e="Terms & conditions" empty={!terms.trim()}>
          <NumList text={terms} onChange={setTerms} />
        </Sec>

        <BankAccounts />
        <div className="flex-1" />
        <SignBlock />
      </A4Sheet>
    </DocLayout>
  )
}
