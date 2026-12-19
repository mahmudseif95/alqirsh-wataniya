import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { todayISO, totals, uid } from '../../lib/format'
import type { LineItem } from '../../types'
import { Iso } from '../Iso'
import { BankAccounts, BoqTable, MilestonesTable, NumList, Sec, TotalsBox } from './BoqParts'
import { A4Sheet, AreaIn, DocLayout, MetaGrid, SignBlock, TextIn, fmtDate } from './DocParts'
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
            { a: 'رقم العرض', e: 'Quotation No.', v: <span className="num">{no}</span> },
            { a: 'التاريخ', e: 'Date', v: <span className="num">{fmtDate(date)}</span> },
            { a: 'السادة', e: 'To', v: client },
            { a: 'عناية', e: 'Attn.', v: attn },
            { a: 'الموضوع', e: 'Subject', v: <Iso>{subject}</Iso> },
            { a: 'صلاحية العرض', e: 'Valid for', v: <span>{valid} يوم</span> },
          ]}
        />

        <Sec a="جدول الكميات والأسعار" e="Bill of quantities" keep={false}>
          <BoqTable items={items} />
          <TotalsBox {...tt} />
        </Sec>

        {execution.trim() && (
          <Sec a="شروط التنفيذ" e="Execution terms">
            <NumList text={execution} />
          </Sec>
        )}

        {milestones.trim() && (
          <Sec a="جدول الدفعات" e="Payment milestones">
            <MilestonesTable text={milestones} total={tt.total} />
          </Sec>
        )}

        {warranty.trim() && (
          <Sec a="الضمان" e="Warranty">
            <p className="m-0" style={{ fontSize: '9.8pt' }}><Iso>{warranty}</Iso></p>
          </Sec>
        )}

        {terms.trim() && (
          <Sec a="الشروط والأحكام" e="Terms & conditions">
            <NumList text={terms} />
          </Sec>
        )}

        <BankAccounts />
        <div className="flex-1" />
        <SignBlock />
      </A4Sheet>
    </DocLayout>
  )
}
