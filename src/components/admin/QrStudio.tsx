import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { effectiveSiteUrl } from '../../lib/format'
import { buildVCard, renderQrCard } from '../../lib/qr'

type Mode = 'url' | 'vcard'

export function QrStudio() {
  const { t, company, lang } = useApp()
  const [mode, setMode] = useState<Mode>('url')
  const [url, setUrl] = useState(() => effectiveSiteUrl(company))
  const [card, setCard] = useState('')
  const [busy, setBusy] = useState(false)

  const payload = mode === 'url' ? url.trim() : buildVCard(company)

  useEffect(() => {
    if (!payload) {
      setCard('')
      return
    }
    let live = true
    setBusy(true)
    const id = setTimeout(() => {
      renderQrCard(company, payload, { scan: lang === 'ar' ? 'امسح للتواصل مع الشركة' : 'Scan to contact the company', sub: company.email })
        .then((u) => live && setCard(u))
        .catch(() => live && setCard(''))
        .finally(() => live && setBusy(false))
    }, 250)
    return () => {
      live = false
      clearTimeout(id)
    }
  }, [payload, company, lang])

  const seg = (on: boolean) => `px-4 py-2 text-sm font-bold ${on ? 'bg-navy text-white' : 'bg-surface text-ink hover:bg-paper'}`

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
      <div>
        <p className="m-0 max-w-xl text-steel">{t('qrSub')}</p>
        <div className="mt-6 inline-flex overflow-hidden rounded-md border border-heading" role="group" aria-label={t('aTabQr')}>
          <button className={seg(mode === 'url')} onClick={() => setMode('url')} aria-pressed={mode === 'url'}>{t('qrUrl')}</button>
          <button className={seg(mode === 'vcard')} onClick={() => setMode('vcard')} aria-pressed={mode === 'vcard'}>{t('qrVcard')}</button>
        </div>

        {mode === 'url' ? (
          <div className="mt-5 max-w-lg">
            <label className="field-label" htmlFor="qr-url">{t('qrUrlLabel')}</label>
            <input id="qr-url" dir="ltr" className="field" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
            <p className="mt-2 text-sm text-steel">{t('qrUrlHint')}</p>
          </div>
        ) : (
          <div className="mt-5 max-w-lg">
            <p className="field-label">{t('qrVcardLabel')}</p>
            <pre dir="ltr" className="m-0 overflow-x-auto rounded-md border border-line bg-surface p-3 font-mono text-xs leading-relaxed text-ink">{payload}</pre>
            <p className="mt-2 text-sm text-steel">{t('qrVcardHint')}</p>
          </div>
        )}

        <a
          href={card || undefined}
          download={`alqirsh-qr-card-${mode}.png`}
          aria-disabled={!card}
          className={`mt-6 inline-flex items-center gap-2 rounded-md px-5 py-3 font-display text-[15px] font-extrabold ${card ? 'bg-gold text-navy hover:bg-gold-hover' : 'pointer-events-none bg-line text-steel'}`}
        >
          <Download size={18} aria-hidden /> {t('downloadCard')}
        </a>
      </div>

      <div className="grid place-items-center rounded-lg bg-sheet p-5">
        {card ? (
          <img src={card} alt={t('qrCardAlt')} className="w-full max-w-[320px] rounded shadow-xl" style={{ opacity: busy ? 0.6 : 1 }} />
        ) : (
          <p className="p-10 text-center text-steel">{t('qrEmpty')}</p>
        )}
      </div>
    </div>
  )
}
