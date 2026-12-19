import { useMemo, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { A4Sheet, DocLayout, SignBlock, useDocOpts } from './DocParts'

function Check({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 font-bold text-heading">
      <input type="checkbox" className="size-5 accent-navy" checked={on} onChange={(e) => set(e.target.checked)} />
      {label}
    </label>
  )
}

/** Company stationery. The ruled area is directly editable on the page, or prints blank. */
export function Letterhead() {
  const { t } = useApp()
  const o = useDocOpts()
  const [lines, setLines] = useState(true)
  const [prefill, setPrefill] = useState(true)
  const [bump, setBump] = useState(0)

  const initial = useMemo(() => {
    if (!prefill) return ''
    const d = new Date().toLocaleDateString('en-GB')
    return `<div>التاريخ: ${d}</div><div>السادة / </div><div>الموضوع: </div><div>السلام عليكم ورحمة الله وبركاته،</div><div><br></div>`
  }, [prefill, bump])

  return (
    <DocLayout
      editor={
        <>
          <p className="m-0 text-sm text-steel">{t('letterHint')}</p>
          <Check label={t('ruledLines')} on={lines} set={setLines} />
          <Check label={t('prefillLetter')} on={prefill} set={(v) => { setPrefill(v); setBump((b) => b + 1) }} />
          <button onClick={() => setBump((b) => b + 1)} className="rounded-md border border-heading px-3 py-2 text-sm font-bold text-heading hover:bg-navy hover:text-white">
            {t('clearText')}
          </button>
        </>
      }
    >
      <A4Sheet banks>
        <div
          key={bump}
          className={`${lines ? 'ruled' : ''} flex-1`}
          style={{ minHeight: o.sign || o.stamp ? '110mm' : '140mm', lineHeight: '9mm', fontSize: '11.5pt', marginTop: '4mm', outline: 'none' }}
          contentEditable
          suppressContentEditableWarning
          spellCheck={false}
          dir="rtl"
          role="textbox"
          aria-multiline="true"
          aria-label={t('letterBody')}
          dangerouslySetInnerHTML={{ __html: initial }}
        />
        <SignBlock />
      </A4Sheet>
    </DocLayout>
  )
}
