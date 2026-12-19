import { Building2, Lamp, Route, Shovel, Trees, Trophy, type LucideIcon } from 'lucide-react'
import type { CategoryId, Localized } from '../types'

export interface Service {
  id: CategoryId
  icon: LucideIcon
  body: Localized
  scope: Localized[]
}

/** The company's six contracting scopes. Titles come from `categories` (data/projects.ts) so both stay in sync. */
export const services: Service[] = [
  {
    id: 'roads',
    icon: Route,
    body: {
      ar: 'أعمال الطرق والسفلتة والتعبيد من الحفر والتجهيز حتى الرصف والتشطيب والسلامة المرورية.',
      en: 'Road, asphalt and paving works from preparation and milling through paving, finishing and traffic safety.',
    },
    scope: [
      { ar: 'كشط الأسفلت القديم (Milling)', en: 'Milling of existing asphalt' },
      { ar: 'رش طبقات التأسيس والربط MC1 / RC2 (Prime / Tack coat)', en: 'MC1 / RC2 prime and tack coats' },
      { ar: 'فرش ودمك الخلطات الأسفلتية الساخنة', en: 'Hot-mix asphalt paving and compaction' },
      { ar: 'طبقات الأساس وما تحت الأساس (Basecourse / Subbase)', en: 'Basecourse and subbase layers' },
      { ar: 'بردورات خرسانية وأعمال الإنترلوك', en: 'Concrete curbstones and interlock paving' },
      { ar: 'الدوارات وأعمال السلامة المرورية', en: 'Roundabouts and traffic safety works' },
    ],
  },
  {
    id: 'lighting',
    icon: Lamp,
    body: {
      ar: 'توريد وتركيب منظومات الإنارة والأعمال الكهربائية للطرق والمواقع، من الحفر حتى الاختبار والتشغيل.',
      en: 'Supply and installation of street-lighting and electrical systems for roads and sites, from trenching to testing and commissioning.',
    },
    scope: [
      { ar: 'أعمدة إنارة مجلفنة وزخرفية بارتفاع 6 م و8 م', en: '6 m and 8 m galvanized and decorative lighting poles' },
      { ar: 'قواعد خرسانية لأعمدة الإنارة', en: 'Concrete foundations for lighting poles' },
      { ar: 'أقطاب التأريض (Earth Rods) وعلب الفيوز', en: 'Earthing rods and fuse boxes' },
      { ar: 'كابلات مسلحة وحفر الخنادق (Trenching)', en: 'Armoured cables and trenching' },
      { ar: 'الاختبار والتشغيل (Testing & Commissioning)', en: 'Testing and commissioning' },
    ],
  },
  {
    id: 'excavation',
    icon: Shovel,
    body: {
      ar: 'تجهيز المواقع والحفريات والتأسيس والأعمال المدنية بالمعدات الثقيلة.',
      en: 'Site preparation, excavation, foundations and civil works using heavy equipment.',
    },
    scope: [
      { ar: 'تجهيز الموقع والتسوية (Grading)', en: 'Site preparation and grading' },
      { ar: 'قواعد خرسانية مسلحة (قواعد المظلات والأعمدة)', en: 'Reinforced concrete foundations (shade and pole footings)' },
      { ar: 'حديد التسليح والأعمال الإنشائية الحديدية', en: 'Rebar and structural steel' },
      { ar: 'أعمال التصريف والصرف', en: 'Drainage works' },
      { ar: 'أعمال المعدات الثقيلة', en: 'Heavy equipment works' },
    ],
  },
  {
    id: 'sports',
    icon: Trophy,
    body: {
      ar: 'تنفيذ الملاعب والأرضيات الرياضية المقاومة للعوامل الجوية.',
      en: 'Construction of sports courts and weather-resistant athletic flooring.',
    },
    scope: [
      { ar: 'ملاعب كرة السلة', en: 'Basketball courts' },
      { ar: 'مضمار جري تارتان', en: 'Tartan running tracks' },
      { ar: 'مناطق الجولف والعشب الصناعي', en: 'Golf and turf areas' },
      { ar: 'أرضيات رياضية أكريليك ومطاط بسماكة 10 مم مقاومة للعوامل الجوية', en: '10 mm weather-resistant acrylic and rubber sports flooring' },
    ],
  },
  {
    id: 'parks',
    icon: Trees,
    body: {
      ar: 'تأهيل الحدائق العامة وتجهيز مرافقها الخارجية والتشجير.',
      en: 'Rehabilitation of public parks, their outdoor facilities and landscaping.',
    },
    scope: [
      { ar: 'تأهيل الحدائق العامة', en: 'Park rehabilitation' },
      { ar: 'ممرات المشاة', en: 'Walkways' },
      { ar: 'الإنارة الزخرفية', en: 'Decorative lighting' },
      { ar: 'المظلات وأعمال التظليل', en: 'Shading structures' },
      { ar: 'المرافق الخارجية والتشجير', en: 'Outdoor facilities and landscaping' },
    ],
  },
  {
    id: 'general',
    icon: Building2,
    body: {
      ar: 'مقاولات عامة وتنفيذ المباني بنظام تسليم المفتاح مع التشطيبات وواجهات الكلادينج.',
      en: 'General contracting and turnkey building works with finishing and cladding facades.',
    },
    scope: [
      { ar: 'أعمال المباني والتشطيبات بنظام تسليم المفتاح', en: 'Turnkey building works and finishing' },
      { ar: 'أسوار حدودية من الخرسانة سابقة الصب والبلوك', en: 'Precast and block boundary walls' },
      { ar: 'الأعمال الحديدية', en: 'Steel works' },
      { ar: 'واجهات كلادينج ألمنيوم ACP', en: 'ACP aluminium cladding facades' },
    ],
  },
]
