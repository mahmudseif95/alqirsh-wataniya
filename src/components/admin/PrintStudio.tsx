import { FileSignature, FileText, Handshake, Printer, Receipt, ScrollText, Upload } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../context/AppContext'
import type { DictKey } from '../../data/i18n'
import { Completion } from '../docs/Completion'
import { Contract } from '../docs/Contract'
import { DocOptsProvider, footerContacts, type ContactEdits, type DocOpts } from '../docs/DocParts'
import { Invoice } from '../docs/Invoice'
import { Letterhead } from '../docs/Letterhead'
import { Quotation } from '../docs/Quotation'

const tabs: { id: string; label: DictKey; icon: typeof FileText; View: () => React.JSX.Element }[] = [
  { id: 'quote', label: 'tabQuote', icon: FileText, View: Quotation },
  { id: 'contract', label: 'tabContract', icon: Handshake, View: Contract },
  { id: 'invoice', label: 'tabInvoice', icon: Receipt, View: Invoice },
  { id: 'letter', label: 'tabLetter', icon: ScrollText, View: Letterhead },
  { id: 'cert', label: 'tabCert', icon: FileSignature, View: Completion },
]

/** A4 documents. Everything except the active sheet is print:hidden, so printing outputs the sheet only. */
export function PrintStudio() {
  const { t, company, toast } = useApp()
  const [active, setActive] = useState('quote')
  const [stamp, setStamp] = useState(company.stampOn)
  const [sign, setSign] = useState(true)
  const [signerName, setSignerName] = useState('')
  const [signerTitle, setSignerTitle] = useState('المدير العام')
  const [sigImg, setSigImg] = useState('')
  const [edits, setEdits] = useState<ContactEdits>({})
  const contacts = footerContacts(company, edits)
  const editContact = (key: string, patch: ContactEdits[string]) => setEdits((s) => ({ ...s, [key]: { ...s[key], ...patch } }))

  const opts: DocOpts = { stamp, sign, signerName, signerTitle, sigImg, contacts }

  const onSig = (f?: File) => {
    if (!f) return
    if (!f.type.startsWith('image/')) return toast(t('badFile'))
    const r = new FileReader()
    r.onload = () => setSigImg(String(r.result))
    r.readAsDataURL(f)
  }

  return (
    <div className="print-host">
      <div className="print:hidden">
        <p className="m-0 max-w-2xl text-steel">{t('docsSub')}</p>
        <div role="tablist" aria-label={t('aTabDocs')} className="mt-5 flex flex-wrap gap-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              id={`tab-${id}`}
              aria-selected={active === id}
              aria-controls={`panel-${id}`}
              onClick={() => setActive(id)}
              className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 font-display text-[15px] font-bold ${active === id ? 'border-heading bg-navy text-white' : 'border-line bg-surface text-ink hover:border-heading'}`}
            >
              <Icon size={18} aria-hidden /> {t(label)}
            </button>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-4 rounded-lg border border-line bg-surface p-4">
          <label className="flex items-center gap-2 font-bold text-heading">
            <input type="checkbox" className="size-5 accent-navy" checked={stamp} onChange={(e) => setStamp(e.target.checked)} />
            {t('showStamp')}
          </label>
          <label className="flex items-center gap-2 font-bold text-heading">
            <input type="checkbox" className="size-5 accent-navy" checked={sign} onChange={(e) => setSign(e.target.checked)} />
            {t('showSign')}
          </label>
          <label className="min-w-40 flex-1">
            <span className="field-label">{t('signerName')}</span>
            <input className="field" dir="auto" value={signerName} onChange={(e) => setSignerName(e.target.value)} />
          </label>
          <label className="min-w-40 flex-1">
            <span className="field-label">{t('signerTitle')}</span>
            <input className="field" dir="auto" value={signerTitle} onChange={(e) => setSignerTitle(e.target.value)} />
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-heading px-3 py-2 text-sm font-bold text-heading hover:bg-navy hover:text-white focus-within:outline focus-within:outline-3 focus-within:outline-gold">
            <Upload size={16} aria-hidden /> {sigImg ? t('changeSig') : t('uploadSig')}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { onSig(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          <button onClick={() => window.print()} className="ms-auto inline-flex items-center gap-2 rounded-md bg-gold px-5 py-2.5 font-display text-[15px] font-extrabold text-navy hover:bg-gold-hover">
            <Printer size={18} aria-hidden /> {t('printSave')}
          </button>
        </div>
        <p className="mt-2 text-sm text-steel">{t('printHint')}</p>

        <fieldset className="mt-4 min-w-0 rounded-lg border border-line bg-surface p-4">
          <legend className="px-2 font-display text-base font-extrabold text-heading">{t('footerContacts')}</legend>
          <p className="m-0 mb-3 text-sm text-steel">{t('footerContactsHint')}</p>
          <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2">
            {contacts.map((c) => (
              <li key={c.key} className={`flex flex-wrap items-end gap-2 rounded-md border border-line bg-paper p-3 ${c.show ? '' : 'opacity-60'}`}>
                <label className="flex items-center gap-2 pb-2 text-sm font-bold text-heading">
                  <input type="checkbox" className="size-5 accent-navy" checked={c.show} onChange={(e) => editContact(c.key, { show: e.target.checked })} />
                  {c.kind === 'phone' ? t('contactPhone') : t('contactEmail')}
                </label>
                {c.kind === 'phone' && (
                  <label className="min-w-32 flex-1">
                    <span className="field-label">{t('contactName')}</span>
                    <input className="field" dir="auto" value={c.name} onChange={(e) => editContact(c.key, { name: e.target.value })} />
                  </label>
                )}
                <label className="min-w-32 flex-1">
                  <span className="field-label">{c.kind === 'phone' ? t('contactNumber') : t('contactEmail')}</span>
                  <input className="field" dir="ltr" value={c.value} onChange={(e) => editContact(c.key, { value: e.target.value })} />
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      </div>

      <DocOptsProvider value={opts}>
        <div className="print-host mt-6">
          {tabs.map(({ id, View }) => (
            <div key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} className={active === id ? 'print-host' : 'hidden'}>
              <View />
            </div>
          ))}
        </div>
      </DocOptsProvider>
    </div>
  )
}
