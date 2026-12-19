import { Download, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApp } from '../../context/AppContext'
import { categories } from '../../data/projects'
import { contactEmails, contactPhones, nationalAddress } from '../../lib/format'
import { buildVCard, renderQrCard } from '../../lib/qr'

export function ContactView() {
  const { t, L, lang, company: c, toast } = useApp()
  const [name, setName] = useState('')
  const [org, setOrg] = useState('')
  const [phone, setPhone] = useState('')
  const [type, setType] = useState('roads')
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [card, setCard] = useState('')

  const typeLabel = type === 'other' ? t('typeOther') : L(categories.find((x) => x.id === type)!.label)

  const body = () => {
    const lines: string[] = [t('msgGreeting'), '', `${t('fName')}: ${name}`]
    if (org) lines.push(`${t('fCompany')}: ${org}`)
    if (phone) lines.push(`${t('fPhone')}: ${phone}`)
    lines.push(`${t('fType')}: ${typeLabel}`, '', msg)
    return lines.join('\n')
  }

  const valid = () => {
    if (!name.trim() || !msg.trim()) {
      setErr(t('needFields'))
      return false
    }
    setErr('')
    return true
  }

  const whatsapp = () => {
    if (!valid()) return
    window.open(`https://wa.me/${c.whatsapp}?text=${encodeURIComponent(body())}`, '_blank', 'noopener')
  }
  const email = () => {
    if (!valid()) return
    window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(`${t('ctaQuote')} - ${typeLabel}`)}&body=${encodeURIComponent(body())}`
    toast(t('sendEmail'))
  }

  useEffect(() => {
    let live = true
    renderQrCard(c, buildVCard(c), { scan: lang === 'ar' ? 'امسح لحفظ بيانات الشركة' : 'Scan to save our details', sub: c.email })
      .then((u) => live && setCard(u))
      .catch(() => live && setCard(''))
    return () => {
      live = false
    }
  }, [c, lang])

  const phones = contactPhones(c)
  const rows: { icon: typeof Phone; label: string; value: string; href?: string }[] = [
    ...(phones.length > 0
      ? phones.map((p) => ({ icon: Phone, label: `${t('labelPhone')} - ${lang === 'ar' ? p.nameAr : p.nameEn}`, value: p.phone, href: `tel:${p.phone.replace(/\s/g, '')}` }))
      : [{ icon: Phone, label: t('labelPhone'), value: '' }]),
    { icon: MessageCircle, label: t('labelWhatsapp'), value: c.whatsapp ? `+${c.whatsapp}` : '', href: c.whatsapp ? `https://wa.me/${c.whatsapp}` : undefined },
    ...contactEmails(c).map((e) => ({ icon: Mail, label: t('labelEmail'), value: e, href: `mailto:${e}` })),
    { icon: MapPin, label: t('labelAddress'), value: nationalAddress(c, lang) },
  ]

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
      <h1 className="text-3xl font-extrabold text-heading sm:text-4xl">{t('contactTitle')}</h1>
      <p className="mt-2 max-w-2xl text-steel">{t('contactSub')}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <form onSubmit={(e) => e.preventDefault()} noValidate className="rounded-lg border border-line bg-surface p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="c-name">{t('fName')}</label>
              <input id="c-name" className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="c-org">{t('fCompany')}</label>
              <input id="c-org" className="field" autoComplete="organization" value={org} onChange={(e) => setOrg(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="c-phone">{t('fPhone')}</label>
              <input id="c-phone" className="field" type="tel" dir="ltr" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="c-type">{t('fType')}</label>
              <select id="c-type" className="field" value={type} onChange={(e) => setType(e.target.value)}>
                {categories.map((x) => <option key={x.id} value={x.id}>{L(x.label)}</option>)}
                <option value="other">{t('typeOther')}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="c-msg">{t('fMessage')}</label>
              <textarea id="c-msg" rows={6} className="field" dir="auto" value={msg} onChange={(e) => setMsg(e.target.value)} />
            </div>
          </div>
          {err && <p role="alert" className="mt-4 font-bold text-red-700 dark:text-red-300">{err}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={whatsapp} disabled={!c.whatsapp} title={c.whatsapp ? undefined : t('notSet')} className="inline-flex items-center gap-2 rounded-md bg-gold px-5 py-3 font-display text-[15px] font-extrabold text-navy hover:bg-gold-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-steel">
              <MessageCircle size={18} aria-hidden /> {t('sendWhatsapp')}
            </button>
            <button type="button" onClick={email} className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-3 font-display text-[15px] font-extrabold text-white hover:bg-navy-2">
              <Mail size={18} aria-hidden /> {t('sendEmail')}
            </button>
          </div>
        </form>

        <div className="grid content-start gap-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-[minmax(0,1fr)_220px]">
          <div>
            <h2 className="text-xl font-extrabold text-heading">{t('contactDetails')}</h2>
            <ul className="m-0 mt-3 list-none divide-y divide-line border-y border-line p-0">
              {rows.map(({ icon: Icon, label, value, href }) => (
                <li key={label + value} className="flex gap-3 py-3">
                  <Icon size={20} className="mt-1 shrink-0 text-gold-ink" aria-hidden />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <p className="m-0 text-sm text-steel">{label}</p>
                    {value ? (
                      href ? <a href={href} className="break-words font-bold text-heading hover:underline"><bdi>{value}</bdi></a> : <p className="m-0 font-bold text-heading"><bdi>{value}</bdi></p>
                    ) : (
                      <p className="m-0 text-steel/80">{t('notSet')}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-heading">{t('profileQrTitle')}</h2>
            {card && <img src={card} alt={t('qrCardAlt')} className="mt-3 w-full max-w-[220px] rounded shadow-lg" />}
            <p className="mt-3 text-sm text-steel">{t('profileQrHint')}</p>
            {card && (
              <a href={card} download="alqirsh-company-card.png" className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-heading underline decoration-gold decoration-2 underline-offset-4">
                <Download size={16} aria-hidden /> {t('saveCard')}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
