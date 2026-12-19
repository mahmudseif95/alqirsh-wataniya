export type Lang = 'ar' | 'en'

export interface Localized {
  ar: string
  en: string
}

export interface BankAccount {
  id: string
  nameAr: string
  nameEn: string
  iban: string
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
  /** second (general manager) email */
  email2: string
  phone: string
  phoneNameAr: string
  phoneNameEn: string
  phone2: string
  phone2NameAr: string
  phone2NameEn: string
  /** WhatsApp number in international format, digits only (e.g. 9665XXXXXXXX) */
  whatsapp: string
  /** optional single IBAN; printed on documents only when no bank accounts are listed */
  iban: string
  /** official bank accounts printed on quotations, contracts, invoices and letterheads */
  banks: BankAccount[]
  beneficiaryAr: string
  beneficiaryEn: string
  /** override for the QR code link; empty = use window.location.origin */
  siteUrl: string
  logo: string
  stampOn: boolean
  /** default quotation texts (editable in admin settings) */
  quoteValidDays: string
  quotePayment: string
  quoteExecution: string
  quoteExtra: string
  /** payment milestones, one per line: "30|label" (percent of the contract value, then the text) */
  quoteMilestones: string
  quoteWarranty: string
  /** completion certificate checklist, one item per line */
  certChecks: string
  /** ids of built-in (seed) projects the admin deleted or replaced with an edited copy */
  hiddenSeeds: string[]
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

export type CategoryId = 'roads' | 'lighting' | 'excavation' | 'sports' | 'parks' | 'general'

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
  /** photos are stock or reused images, not confirmed to be from this job: shown with an "illustrative" badge */
  illustrative?: boolean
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
  /** unit of measure shown in the BOQ (e.g. عدد، م.ط) */
  unit?: string
}
