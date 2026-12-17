export type Lang = 'ar' | 'en'

export interface Localized {
  ar: string
  en: string
}

export interface Company {
  nameAr: string
  nameEn: string
  entityAr: string
  entityEn: string
  cr: string
  crIssued: string
  crStatusAr: string
  crStatusEn: string
  vat: string
  tin: string
  vatCert: string
  vatEffective: string
  vatFiling: Localized
  shortAddress: string
  proofNo: string
  buildingNo: string
  secondaryNo: string
  streetAr: string
  streetEn: string
  districtAr: string
  districtEn: string
  cityAr: string
  cityEn: string
  postal: string
  countryAr: string
  countryEn: string
  email: string
  phone: string
  /** WhatsApp number in international format, digits only (e.g. 9665XXXXXXXX) */
  whatsapp: string
  /** optional; printed on documents only when filled */
  iban: string
  /** override for the QR code link; empty = use window.location.origin */
  siteUrl: string
  logo: string
  stampOn: boolean
  /** default quotation texts (editable in admin settings) */
  quoteValidDays: string
  quotePayment: string
  quoteExecution: string
  quoteExtra: string
  /** completion certificate checklist, one item per line */
  certChecks: string
}

export interface Partner {
  id: string
  name: Localized
  sector: Localized
  /** data URL (resized), empty = show initials/icon */
  logo: string
  /** true = an open slot rather than a named client */
  placeholder: boolean
}

export type CategoryId = 'lighting' | 'cables' | 'civil' | 'maintenance'

export interface Project {
  id: string
  title: Localized
  client: Localized
  city: Localized
  district: Localized
  category: CategoryId
  details: Localized
  images: string[]
  videos: string[]
  /** stored in Supabase and editable from /admin (static seed projects are not) */
  managed?: boolean
  featured?: boolean
  /** ISO date (YYYY-MM-DD) or empty */
  completionDate?: string
  sortOrder?: number
}

export interface LineItem {
  id: string
  desc: string
  qty: number
  price: number
}
