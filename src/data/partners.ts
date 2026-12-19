import type { Partner } from '../types'

/** Real clients shown on Home and About. Editable in /admin > Settings > Clients & partners. */
export const defaultPartners: Partner[] = [
  {
    id: 'obeikan',
    name: { ar: 'شركة العبيكان للاستثمار العقاري', en: 'Obeikan Real Estate Investment' },
    sector: {
      ar: 'طرق، أعمدة إنارة 6 و8 م، قواعد خرسانية، سور 3000 م وكلادينج',
      en: 'Roads, 6 m & 8 m lighting poles, concrete foundations, 3000 m boundary wall and cladding',
    },
    logo: '',
    placeholder: false,
  },
  {
    id: 'meras',
    name: { ar: 'شركة مراس للمقاولات', en: 'Meras Contracting' },
    sector: {
      ar: 'تأهيل حديقة صقرة بالبجادية: أعمدة زخرفية وأرضيات رياضية أكريليك 10 مم',
      en: 'Saqrah Park rehabilitation, Al-Bijadiyah: decorative poles and 10 mm acrylic sports flooring',
    },
    logo: '',
    placeholder: false,
  },
  {
    id: 'madr',
    name: { ar: 'شركة مدر للمقاولات العامة', en: 'Madr Contracting' },
    sector: {
      ar: 'دوار لباب بحريملاء: أسفلت وبردورات وإنترلوك وسلامة مرورية وإنارة',
      en: 'Labab Roundabout, Huraymila: asphalt, curbstones, interlock, traffic safety and lighting',
    },
    logo: '',
    placeholder: false,
  },
  {
    id: 'himiras',
    name: { ar: 'شركة هيميراس', en: 'Himiras' },
    sector: { ar: 'أعمال كهربائية وبنية تحتية', en: 'Electrical and infrastructure works' },
    logo: '',
    placeholder: false,
  },
]
