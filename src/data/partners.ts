import type { Partner } from '../types'

/** Default showcase. Editable in /admin > Settings > Clients & partners (saved in the admin's browser). */
export const defaultPartners: Partner[] = [
  {
    id: 'obeikan',
    name: { ar: 'شركة العبيكان', en: 'Obeikan Company' },
    sector: { ar: 'مشروع إنارة 8 متر - الرياض', en: '8 m lighting project - Riyadh' },
    logo: '',
    placeholder: false,
  },
  {
    id: 'slot-industrial',
    name: { ar: 'القطاع الصناعي والتجاري', en: 'Industrial & commercial sector' },
    sector: { ar: 'مصانع ومجمعات ومنشآت تجارية', en: 'Factories, complexes and commercial sites' },
    logo: '',
    placeholder: true,
  },
  {
    id: 'slot-municipal',
    name: { ar: 'مشاريع البلديات والأرصفة', en: 'Municipal & pavement projects' },
    sector: { ar: 'طرق وأرصفة وإنارة عامة', en: 'Roads, pavements and public lighting' },
    logo: '',
    placeholder: true,
  },
  {
    id: 'slot-subcontract',
    name: { ar: 'المقاولات من الباطن', en: 'Subcontracting' },
    sector: { ar: 'شراكات مع مقاولين رئيسيين', en: 'Partnerships with main contractors' },
    logo: '',
    placeholder: true,
  },
]
