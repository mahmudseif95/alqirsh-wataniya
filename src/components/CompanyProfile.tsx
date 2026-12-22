import { useEffect, useState, type ReactNode } from 'react'
import { useApp } from '../context/AppContext'
import { categories } from '../data/projects'
import { services } from '../data/services'
import { contactEmails, contactPhones, effectiveSiteUrl, nationalAddress } from '../lib/format'
import { qrDataUrl } from '../lib/qr'
import { CompanyLogo } from './CompanyLogo'
import { Iso } from './Iso'

const navy = '#0b1d3a'
const gold = '#c89d3c'

function H({ children }: { children: ReactNode }) {
  return (
    <h2 style={{ margin: '0 0 3mm', fontSize: '15pt', fontWeight: 800, color: navy, borderBottom: `1.2pt solid ${gold}`, paddingBottom: '1.5mm' }}>
      {children}
    </h2>
  )
}

/**
 * Print-only corporate profile (2 x A4). Hidden on screen; shown by `body[data-print="profile"]` in index.css.
 * Content follows the current UI language.
 */
export function CompanyProfile() {
  const { t, L, lang, company: c, projects, partners } = useApp()
  const ar = lang === 'ar'
  const [qr, setQr] = useState('')
  const site = effectiveSiteUrl(c)

  useEffect(() => {
    let live = true
    qrDataUrl(site, 420).then((u) => live && setQr(u))
    return () => {
      live = false
    }
  }, [site])

  const creds: { label: string; value: string; rows: [string, string][] }[] = [
    { label: t('credCr'), value: c.cr, rows: [[t('credIssued'), c.crIssued], [t('credStatus'), ar ? c.crStatusAr : c.crStatusEn]] },
    { label: t('credVat'), value: c.vat, rows: [['TIN', c.tin], [t('credCert'), c.vatCert], [t('credEffective'), c.vatEffective]] },
    {
      label: t('credAddress'),
      value: c.shortAddress,
      rows: [
        [t('credProof'), c.proofNo],
        [t('credBuilding'), `${c.buildingNo} / ${c.secondaryNo}`],
        [t('credCity'), `${ar ? c.cityAr : c.cityEn} ${c.postal}`],
      ],
    },
  ]
  const accs: { label: string; value: string; rows: [string, string][] }[] = [
    { label: t('accChamber'), value: '1144986', rows: [[t('accChamberClass'), t('accChamberClassVal')], [t('accValidUntil'), '16/06/2027']] },
    { label: t('accNitaqat'), value: '40.0%', rows: [[t('accNitaqatBand'), t('accNitaqatBandVal')]] },
    { label: t('accGosi'), value: '655493123', rows: [[t('accGosiSafety'), t('accGosiSafetyVal')], [t('accPeriod'), '2025/08/15 – 2026/08/15']] },
  ]
  const featured = [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, 2)
  const named = partners.filter((p) => !p.placeholder)
  const addr = nationalAddress(c, lang)
  const phones = contactPhones(c)
  const emails = contactEmails(c)

  const bar = (
    <div style={{ position: 'absolute', insetInline: 0, bottom: 0, background: navy, color: '#fff', padding: '4mm 14mm', fontSize: '9pt', display: 'flex', justifyContent: 'space-between', gap: '6mm', borderTop: `1.5mm solid ${gold}` }}>
      <span><bdi>{ar ? c.nameAr : c.nameEn}</bdi></span>
      <span className="ltr-num">{[...emails.slice(0, 1), ...phones.map((p) => p.phone)].join('  |  ')}</span>
    </div>
  )

  return (
    <div className="profile-doc" aria-hidden>
      {/* ---------- page 1: cover, overview, credentials ---------- */}
      <section className="profile-page">
        <div style={{ background: navy, color: '#fff', padding: '10mm 14mm 9mm', borderBottom: `3mm solid ${gold}`, height: '80mm', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8mm' }}>
            <CompanyLogo tone="dark" className="h-[30mm] w-auto shrink-0" />
            <div>
              <div style={{ fontFamily: 'Cairo, Plus Jakarta Sans, sans-serif', fontSize: '24pt', fontWeight: 900, lineHeight: 1.25 }}>{ar ? c.nameAr : c.nameEn}</div>
              <div dir="ltr" style={{ fontFamily: 'Plus Jakarta Sans', fontSize: '12pt', fontWeight: 700, color: gold, textAlign: ar ? 'right' : 'left' }}>{ar ? c.nameEn : c.nameAr}</div>
              <div style={{ fontSize: '10pt', opacity: 0.8, marginTop: '1.5mm' }}>{ar ? c.entityAr : c.entityEn}</div>
            </div>
          </div>
          <div>
            <div style={{ fontFamily: 'Cairo, Plus Jakarta Sans, sans-serif', fontSize: '22pt', fontWeight: 800, lineHeight: 1.3, maxWidth: '160mm' }}>{t('heroTitle')}</div>
            <div style={{ fontSize: '10pt', opacity: 0.85, marginTop: '2mm', maxWidth: '160mm' }}>{t('heroSub')}</div>
          </div>
        </div>

        <div style={{ padding: '7mm 14mm 0' }}>
          <H>{t('aboutTitle')}</H>
          <p style={{ margin: 0, fontSize: '11.5pt', lineHeight: 1.75 }}>{t('aboutText')}</p>
          <div style={{ marginTop: '5mm', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '3mm' }}>
            {(['hl1t', 'hl2t', 'hl3t', 'hl4t'] as const).map((k, i) => (
              <div key={k} style={{ borderInlineStart: `1.2mm solid ${gold}`, paddingInlineStart: '2.5mm' }}>
                <div style={{ fontWeight: 800, color: navy, fontSize: '10pt', lineHeight: 1.3 }}><Iso>{t(k)}</Iso></div>
                <div style={{ fontSize: '8.5pt', color: '#566580', lineHeight: 1.4 }}>{t((['hl1', 'hl2', 'hl3', 'hl4'] as const)[i])}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '6mm' }}>
            <H>{t('credTitle')}</H>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4mm' }}>
              {creds.map((cr) => (
                <div key={cr.label} style={{ border: `0.8pt solid #cfd6e2`, borderTop: `1.2mm solid ${navy}`, padding: '3.5mm', borderRadius: '1mm' }}>
                  <div style={{ fontSize: '8.5pt', fontWeight: 700, color: '#8a6618' }}>{cr.label}</div>
                  <div className="ltr-num" style={{ fontSize: '15pt', fontWeight: 800, color: navy, margin: '1mm 0 2mm' }}>{cr.value}</div>
                  {cr.rows.map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '2mm', fontSize: '8.5pt', borderTop: '0.5pt solid #e3e8f0', padding: '1mm 0' }}>
                      <span style={{ color: '#566580' }}>{k}</span>
                      <b><bdi>{v}</bdi></b>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p style={{ margin: '4mm 0 0', fontSize: '9.5pt' }}>
              <b>{t('credEntity')}:</b> {ar ? c.entityAr : c.entityEn} &nbsp;|&nbsp; <b>{t('credFiling')}:</b> {c.vatFiling[lang]} &nbsp;|&nbsp; <b>{t('credEmail')}:</b> <bdi className="ltr-num">{emails.join(' | ')}</bdi>
            </p>
          </div>

          <div style={{ marginTop: '5mm' }}>
            <H>{t('accTitle')}</H>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4mm' }}>
              {accs.map((cr) => (
                <div key={cr.label} style={{ border: `0.8pt solid #cfd6e2`, borderTop: `1.2mm solid ${gold}`, padding: '3mm', borderRadius: '1mm', breakInside: 'avoid' }}>
                  <div style={{ fontSize: '8.5pt', fontWeight: 700, color: '#8a6618' }}>{cr.label}</div>
                  <div className="ltr-num" style={{ fontSize: '14pt', fontWeight: 800, color: navy, margin: '0.5mm 0 1.5mm' }}>{cr.value}</div>
                  {cr.rows.map(([k, v]) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: '2mm', fontSize: '8.5pt', borderTop: '0.5pt solid #e3e8f0', padding: '0.8mm 0' }}>
                      <span style={{ color: '#566580' }}>{k}</span>
                      <b><bdi>{v}</bdi></b>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        {bar}
      </section>

      {/* ---------- page 2: services, projects, partners, contact ---------- */}
      <section className="profile-page">
        <div style={{ display: 'flex', alignItems: 'center', gap: '5mm', padding: '8mm 14mm 4mm', borderBottom: `1.2mm solid ${navy}` }}>
          <CompanyLogo className="h-[16mm] w-auto shrink-0" />
          <div style={{ fontFamily: 'Cairo, Plus Jakarta Sans, sans-serif', fontWeight: 800, color: navy, fontSize: '13pt' }}>{ar ? c.nameAr : c.nameEn}</div>
        </div>

        <div style={{ padding: '7mm 14mm 0' }}>
          <H>{t('servicesTitle')}</H>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4mm 7mm' }}>
            {services.map((sv) => (
              <div key={sv.id} style={{ breakInside: 'avoid' }}>
                <div style={{ fontWeight: 800, color: navy, fontSize: '10pt' }}>{L(categories.find((x) => x.id === sv.id)!.label)}</div>
                <div style={{ fontSize: '8.4pt', lineHeight: 1.45, color: '#2a3a55' }}><Iso>{sv.scope.map((b) => L(b)).join(ar ? '، ' : ', ')}</Iso></div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '7mm' }}>
            <H>{t('projectsTitle')}</H>
            {featured.map((p) => (
              <div key={p.id} style={{ display: 'flex', gap: '4mm', padding: '2mm 0', borderBottom: '0.5pt solid #e3e8f0', breakInside: 'avoid' }}>
                {p.images[0] && <img src={p.images[0]} alt="" style={{ width: '24mm', height: '17mm', objectFit: 'cover', borderRadius: '1mm' }} />}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, color: navy, fontSize: '9.8pt', lineHeight: 1.4 }}><Iso>{L(p.title)}</Iso></div>
                  <div style={{ fontSize: '8.2pt', color: '#8a6618', fontWeight: 700 }}>
                    {L(categories.find((x) => x.id === p.category)!.short)}{L(p.city) ? ` - ${L(p.city)}` : ''}
                  </div>
                  <div style={{ fontSize: '8.6pt', lineHeight: 1.5, color: '#2a3a55' }}><Iso>{L(p.details)}</Iso></div>
                </div>
              </div>
            ))}
          </div>

          {named.length > 0 && (
            <div style={{ marginTop: '6mm' }}>
              <H>{t('partnersTitle')}</H>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2mm' }}>
                {named.map((p) => (
                  <span key={p.id} style={{ border: `0.8pt solid ${gold}`, borderRadius: '1mm', padding: '1.5mm 4mm', fontWeight: 700, color: navy, fontSize: '9.5pt' }}>{L(p.name)}</span>
                ))}
              </div>
            </div>
          )}

          <div style={{ marginTop: '7mm', display: 'flex', alignItems: 'center', gap: '8mm', background: '#f3f5f8', border: '0.8pt solid #cfd6e2', borderInlineStart: `2mm solid ${gold}`, padding: '5mm', breakInside: 'avoid' }}>
            <div style={{ flex: 1, fontSize: '9.5pt', lineHeight: 1.8 }}>
              <div style={{ fontWeight: 800, color: navy, fontSize: '12pt', marginBottom: '1mm' }}>{t('contactDetails')}</div>
              <div><b>{t('labelAddress')}:</b> <bdi>{addr}</bdi></div>
              {phones.map((p) => (
                <div key={p.phone}><b>{t('labelPhone')}:</b> <bdi className="ltr-num">{p.phone}</bdi> <span style={{ color: '#566580' }}>({ar ? p.nameAr : p.nameEn})</span></div>
              ))}
              <div><b>{t('labelEmail')}:</b> <bdi className="ltr-num">{emails.join(' | ')}</bdi></div>
              <div><b>{ar ? 'الموقع' : 'Web'}:</b> <bdi className="ltr-num">{site}</bdi></div>
            </div>
            <div style={{ textAlign: 'center' }}>
              {qr && <img src={qr} alt="" style={{ width: '34mm', height: '34mm' }} />}
              <div style={{ fontSize: '8pt', color: '#566580' }}>{t('profileScan')}</div>
            </div>
          </div>
        </div>
        {bar}
      </section>
    </div>
  )
}
