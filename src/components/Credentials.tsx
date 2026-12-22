import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { copyText } from '../lib/format'

function CopyBtn({ value }: { value: string }) {
  const { t, toast } = useApp()
  const [done, setDone] = useState(false)
  return (
    <button
      onClick={async () => {
        if (await copyText(value)) {
          setDone(true)
          toast(`${t('copied')}: ${value}`)
          setTimeout(() => setDone(false), 1600)
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-sm font-bold text-heading hover:border-heading"
      aria-label={`${t('copy')} ${value}`}
    >
      {done ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      {done ? t('copied') : t('copy')}
    </button>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-t border-line/70 py-1.5 text-[15px]">
      <dt className="text-steel">{k}</dt>
      <dd className="m-0 text-end font-bold text-ink"><bdi>{v}</bdi></dd>
    </div>
  )
}

type Cell = { label: string; value: string; rows: string[][]; copy?: boolean }

/** Three official registration cells (CR, VAT, national address) with one-click copy. */
export function CredentialCells() {
  const { t, lang, company: c } = useApp()
  const ar = lang === 'ar'
  const cells: Cell[] = [
    {
      label: t('credCr'),
      value: c.cr,
      rows: [
        [t('credIssued'), c.crIssued],
        [t('credStatus'), ar ? c.crStatusAr : c.crStatusEn],
        [t('credEntity'), ar ? c.entityAr : c.entityEn],
      ],
    },
    {
      label: t('credVat'),
      value: c.vat,
      rows: [
        ['TIN', c.tin],
        [t('credCert'), c.vatCert],
        [t('credEffective'), c.vatEffective],
        [t('credFiling'), c.vatFiling[lang]],
      ],
    },
    {
      label: t('credAddress'),
      value: c.shortAddress,
      rows: [
        [t('credProof'), c.proofNo],
        [t('credBuilding'), `${c.buildingNo} / ${c.secondaryNo}`],
        [t('credStreet'), `${ar ? c.streetAr : c.streetEn}${ar ? '،' : ','} ${ar ? c.districtAr : c.districtEn}`],
        [t('credCity'), `${ar ? c.cityAr : c.cityEn} ${c.postal}`],
      ],
    },
  ]
  return <CellGrid cells={cells} />
}

/** Verified accreditations: Riyadh Chamber, Qiwa / Nitaqat and GOSI (static, from the official certificates). */
export function AccreditationCells() {
  const { t } = useApp()
  const cells: Cell[] = [
    {
      label: t('accChamber'),
      value: '1144986',
      rows: [
        [t('accChamberClass'), t('accChamberClassVal')],
        [t('accValidUntil'), '16/06/2027'],
      ],
    },
    {
      label: t('accNitaqat'),
      value: '40.0%',
      copy: false,
      rows: [
        [t('accNitaqatBand'), t('accNitaqatBandVal')],
        [t('accNitaqatRate'), '40.0%'],
      ],
    },
    {
      label: t('accGosi'),
      value: '655493123',
      rows: [
        [t('accGosiSafety'), t('accGosiSafetyVal')],
        [t('accPeriod'), '2025/08/15 – 2026/08/15'],
      ],
    },
  ]
  return <CellGrid cells={cells} />
}

function CellGrid({ cells }: { cells: Cell[] }) {
  return (
    <div className="grid divide-line border-y-2 border-heading md:grid-cols-3 md:divide-x">
      {cells.map((cell, i) => (
        <div key={cell.label} className={`py-6 md:px-6 ${i === 0 ? 'md:ps-0' : ''} ${i === 2 ? 'md:pe-0' : ''} ${i > 0 ? 'max-md:border-t max-md:border-line' : ''}`}>
          <p className="font-display text-sm font-bold text-gold-ink">{cell.label}</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <p className="ltr-num text-2xl font-extrabold tracking-wide text-heading sm:text-[1.65rem]">{cell.value}</p>
            {cell.copy !== false && <CopyBtn value={cell.value} />}
          </div>
          <dl className="m-0 mt-4">
            {cell.rows.map(([k, v]) => (
              <Row key={k} k={k} v={v} />
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
