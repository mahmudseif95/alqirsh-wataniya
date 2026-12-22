import type { Company } from '../types'

export const sar = (n: number, lang: 'ar' | 'en' = 'en') =>
  new Intl.NumberFormat(lang === 'ar' ? 'en-US' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(n) ? n : 0)

export const uid = () => Math.random().toString(36).slice(2, 10)

export const todayISO = () => new Date().toISOString().slice(0, 10)

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100

export function totals(items: { qty: number; price: number }[], vatRate = 0.15) {
  const subtotal = round2(items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0))
  const vat = round2(subtotal * vatRate)
  return { subtotal, vat, total: round2(subtotal + vat) }
}

/** IBANs are stored and printed as one unbroken string so they can be pasted straight into a banking app. */
export const cleanIban = (s: string) => s.replace(/[\s-]/g, '').toUpperCase()

/** E-mail addresses are stored and printed in lowercase. */
export const cleanEmail = (s: string) => (s ?? '').trim().toLowerCase()

/** Normalises values that may come from older saved data (localStorage / cloud). */
export function normalizeCompany(c: Company): Company {
  // The national address was corrected (SPL proof): replace the superseded values still saved in localStorage / the cloud row.
  const legacy = c.shortAddress === 'RFJD7537' || c.buildingNo === '7537' || c.secondaryNo === '2662' || c.proofNo === '1072964407'
  return {
    ...c,
    ...(legacy ? { shortAddress: 'RFJA7573', buildingNo: '7573', secondaryNo: '2645', proofNo: '1080046112' } : {}),
    email: cleanEmail(c.email),
    email2: cleanEmail(c.email2),
    iban: cleanIban(c.iban ?? ''),
    banks: (c.banks ?? []).map((b) => ({ ...b, iban: cleanIban(b.iban) })),
    hiddenSeeds: Array.isArray(c.hiddenSeeds) ? c.hiddenSeeds : [],
  }
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/** QR / vCard link: the admin override, otherwise the address the site is served from. */
export const effectiveSiteUrl = (c: { siteUrl: string }) => c.siteUrl.trim() || window.location.origin

/** "05xxxxxxxx", "5xxxxxxxx", "+9665xxxxxxxx" -> "9665xxxxxxxx" (digits only, as wa.me expects). */
export function normalizeSaPhone(input: string): string {
  const d = input.replace(/\D/g, '')
  if (!d) return ''
  if (d.startsWith('00966')) return d.slice(2)
  if (d.startsWith('966')) return d
  if (d.startsWith('05')) return '966' + d.slice(1)
  if (d.startsWith('5') && d.length === 9) return '966' + d
  return d
}

/** "9665xxxxxxxx" -> "05xxxxxxxx" for editing. */
export const toLocalSa = (n: string) => (/^9665\d{8}$/.test(n) ? '0' + n.slice(3) : n)

type AddressFields = Pick<Company, 'countryAr' | 'countryEn' | 'cityAr' | 'cityEn' | 'districtAr' | 'districtEn' | 'streetAr' | 'streetEn' | 'buildingNo' | 'secondaryNo' | 'shortAddress' | 'postal'>

/** Full national address in one line, in the official order (country - city - district - street - building - secondary - postal code). */
export function nationalAddress(c: AddressFields, lang: 'ar' | 'en'): string {
  return lang === 'ar'
    ? `${c.countryAr} - ${c.cityAr} - ${c.districtAr} - ${c.streetAr} - مبنى ${c.buildingNo} - فرعي ${c.secondaryNo} - الرمز البريدي ${c.postal} (العنوان المختصر: ${c.shortAddress})`
    : `${c.countryEn} - ${c.cityEn} - ${c.districtEn} - ${c.streetEn} - Building ${c.buildingNo} - Secondary ${c.secondaryNo} - Postal Code ${c.postal} (Short Address: ${c.shortAddress})`
}

/** The company's phone numbers (those that are filled in) with the contact person's name. */
export function contactPhones(c: Company): { phone: string; nameAr: string; nameEn: string }[] {
  return [
    { phone: c.phone, nameAr: c.phoneNameAr, nameEn: c.phoneNameEn },
    { phone: c.phone2, nameAr: c.phone2NameAr, nameEn: c.phone2NameEn },
  ].filter((p) => p.phone.trim())
}

export const contactEmails = (c: Company): string[] => [c.email, c.email2].filter((e) => e.trim())
