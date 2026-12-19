import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import { todayISO } from '../../lib/format'
import { A4Sheet, AreaIn, DocLayout, MetaGrid, SignBlock, TextIn } from './DocParts'
import { Ed, EdDate } from './Inline'

export function Completion() {
  const { t, company: c } = useApp()
  const checks = c.certChecks.split('\n').filter((l) => l.trim())
  const [no, setNo] = useState('CC-2026-001')
  const [date, setDate] = useState(todayISO())
  const [client, setClient] = useState('شركة العبيكان للاستثمار العقاري')
  const [project, setProject] = useState('توريد وتركيب أعمدة إنارة 8 متر')
  const [location, setLocation] = useState('الرياض، المملكة العربية السعودية')
  const [ref, setRef] = useState('')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState(todayISO())
  const [scope, setScope] = useState(
    'توريد وتركيب 30 عمود إنارة مضلع مجلفن بطول 8 متر مع فانوس 150 وات، قواعد خرسانية 50×50×100 سم، قطب تأريض، علبة فيوز، وكابلات مسلحة 4×25 مم، بالإضافة إلى تركيب 5 أعمدة بالموقع.',
  )
  const [off, setOff] = useState<number[]>([]) // unchecked items by index; everything starts checked
  const done = checks.map((_, i) => !off.includes(i))
  const [remarks, setRemarks] = useState('تم تسليم الموقع بحالة جيدة ومطابقة للمواصفات.')
  const [rep, setRep] = useState('')

  return (
    <DocLayout
      editor={
        <>
          <div className="grid grid-cols-2 gap-3">
            <TextIn label={t('docNo')} value={no} onChange={setNo} ltr />
            <TextIn label={t('date')} type="date" value={date} onChange={setDate} ltr />
            <TextIn label={t('client')} value={client} onChange={setClient} className="col-span-2" />
            <TextIn label={t('projectName')} value={project} onChange={setProject} className="col-span-2" />
            <TextIn label={t('fLocation')} value={location} onChange={setLocation} />
            <TextIn label={t('contractRef')} value={ref} onChange={setRef} ltr />
            <TextIn label={t('startDate')} type="date" value={start} onChange={setStart} ltr />
            <TextIn label={t('endDate')} type="date" value={end} onChange={setEnd} ltr />
          </div>
          <AreaIn label={t('scope')} rows={5} value={scope} onChange={setScope} />
          <fieldset className="m-0 border-0 p-0">
            <legend className="field-label">{t('testsDone')}</legend>
            {checks.map((l, i) => (
              <label key={l} className="flex items-start gap-2 py-1 text-sm">
                <input type="checkbox" className="mt-1 size-4 accent-navy" checked={done[i]} onChange={(e) => setOff((s) => (e.target.checked ? s.filter((k) => k !== i) : [...s, i]))} />
                {l}
              </label>
            ))}
          </fieldset>
          <AreaIn label={t('remarks')} rows={3} value={remarks} onChange={setRemarks} />
          <TextIn label={t('clientRep')} value={rep} onChange={setRep} />
        </>
      }
    >
      <A4Sheet title={{ ar: 'شهادة إنجاز أعمال ومحضر استلام', en: 'Certificate of Completion & Handover' }}>
        <MetaGrid
          rows={[
            { a: 'رقم الشهادة', e: 'Certificate No.', v: <Ed plain dir="ltr" className="num" value={no} onChange={setNo} placeholder="CC-…" /> },
            { a: 'التاريخ', e: 'Date', v: <EdDate value={date} onChange={setDate} /> },
            { a: 'العميل / المالك', e: 'Client', v: <Ed value={client} onChange={setClient} placeholder="اسم العميل" /> },
            { a: 'الموقع', e: 'Location', v: <Ed value={location} onChange={setLocation} placeholder="الموقع" /> },
            { a: 'المشروع', e: 'Project', v: <Ed value={project} onChange={setProject} placeholder="اسم المشروع" /> },
            { a: 'رقم العقد / أمر الشراء', e: 'Contract / PO', v: <Ed plain dir="ltr" className="num" value={ref} onChange={setRef} placeholder="رقم العقد" /> },
            { a: 'تاريخ البدء', e: 'Start date', v: <EdDate value={start} onChange={setStart} /> },
            { a: 'تاريخ الإنجاز', e: 'Completion date', v: <EdDate value={end} onChange={setEnd} /> },
          ]}
        />
        <p className="keep" style={{ marginTop: '12pt', fontSize: '10.5pt', textAlign: 'justify' }}>
          تشهد {c.nameAr} (س.ت <span className="num">{c.cr}</span>) بأنها قد أنجزت الأعمال الموضحة أدناه بحسب المواصفات المتفق عليها، وأن الموقع جرى فحصه وتسليمه إلى الجهة المستلمة.
        </p>
        <section className="keep" style={{ marginTop: '8pt' }}>
          <h3 className="m-0" style={{ fontSize: '11pt', color: '#0b1d3a', borderBottom: '1pt solid #c89d3c', paddingBottom: '2pt' }}>
            نطاق الأعمال <small dir="ltr" className="ltr-lat" style={{ fontWeight: 500, color: '#566580' }}>Scope of works</small>
          </h3>
          <div style={{ margin: '4pt 0 0' }}><Ed multiline block value={scope} onChange={setScope} placeholder="اكتب نطاق الأعمال المنجزة…" /></div>
        </section>
        <section className="keep" style={{ marginTop: '10pt' }}>
          <h3 className="m-0" style={{ fontSize: '11pt', color: '#0b1d3a', borderBottom: '1pt solid #c89d3c', paddingBottom: '2pt' }}>
            الاختبارات والفحوصات <small dir="ltr" className="ltr-lat" style={{ fontWeight: 500, color: '#566580' }}>Tests &amp; inspection</small>
          </h3>
          <ul className="m-0 list-none p-0" style={{ paddingTop: '4pt' }}>
            {checks.map((l, i) => (
              <li key={l} className="flex items-center gap-2" style={{ padding: '1.5pt 0' }}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done[i]}
                  aria-label={l}
                  onClick={() => setOff((s) => (done[i] ? [...s, i] : s.filter((k) => k !== i)))}
                  className="m-0 cursor-pointer bg-transparent p-0 text-inherit hover:bg-[#fff6dc]"
                  style={{ display: 'inline-grid', placeItems: 'center', width: '4mm', height: '4mm', border: '0.9pt solid #0b1d3a', fontSize: '9pt', lineHeight: 1 }}
                >
                  {done[i] ? '✓' : ''}
                </button>
                <span>{l}</span>
              </li>
            ))}
          </ul>
        </section>
        <p className={`keep ${remarks.trim() ? '' : 'print:hidden'}`} style={{ marginTop: '10pt' }}>
          <b>ملاحظات الاستلام / Remarks:</b> <Ed multiline className="ed-optional" value={remarks} onChange={setRemarks} placeholder="أضف ملاحظات الاستلام…" />
        </p>
        <div className="flex-1" />
        <SignBlock left={{ a: 'المستلم (العميل)', e: 'Received by (Client)', name: <Ed value={rep} onChange={setRep} placeholder="الاسم والتوقيع" /> }} />
      </A4Sheet>
    </DocLayout>
  )
}
