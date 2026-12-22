import discovered from 'virtual:project-media'
import type { CategoryId, Localized, Project } from '../types'

export const categories: { id: CategoryId; label: Localized; short: Localized }[] = [
  { id: 'roads', label: { ar: 'الطرق والسفلتة والتعبيد', en: 'Roads, Asphalt & Paving' }, short: { ar: 'الطرق والسفلتة', en: 'Roads & Paving' } },
  { id: 'lighting', label: { ar: 'الإنارة والأعمال الكهربائية', en: 'Street Lighting & Electrical Infrastructure' }, short: { ar: 'الإنارة والكهرباء', en: 'Lighting & Electrical' } },
  { id: 'excavation', label: { ar: 'الحفريات والتأسيس والأعمال المدنية', en: 'Excavation, Civil Works & Foundations' }, short: { ar: 'الحفريات والمدنية', en: 'Excavation & Civil' } },
  { id: 'sports', label: { ar: 'الملاعب والأرضيات الرياضية', en: 'Sports Courts & Athletic Flooring' }, short: { ar: 'الملاعب الرياضية', en: 'Sports Courts' } },
  { id: 'parks', label: { ar: 'الحدائق العامة والتشجير', en: 'Public Parks & Landscaping' }, short: { ar: 'الحدائق والتشجير', en: 'Parks & Landscaping' } },
  { id: 'general', label: { ar: 'المقاولات العامة والتشطيبات والكلادينج', en: 'General Contracting, Buildings & Cladding' }, short: { ar: 'المقاولات والكلادينج', en: 'Contracting & Cladding' } },
]

export const cities: Localized[] = [
  { ar: 'الرياض', en: 'Riyadh' },
  { ar: 'حريملاء', en: 'Huraymila' },
  { ar: 'البجادية', en: 'Al-Bijadiyah' },
  { ar: 'الدرعية', en: 'Diriyah' },
  { ar: 'شقراء', en: 'Shaqra' },
  { ar: 'الخرج', en: 'Al-Kharj' },
  { ar: 'جدة', en: 'Jeddah' },
  { ar: 'مكة المكرمة', en: 'Makkah' },
  { ar: 'المدينة المنورة', en: 'Madinah' },
  { ar: 'الدمام', en: 'Dammam' },
  { ar: 'الخبر', en: 'Khobar' },
  { ar: 'الظهران', en: 'Dhahran' },
  { ar: 'القصيم', en: 'Qassim' },
  { ar: 'أبها', en: 'Abha' },
  { ar: 'تبوك', en: 'Tabuk' },
  { ar: 'حائل', en: 'Hail' },
  { ar: 'جازان', en: 'Jazan' },
  { ar: 'نجران', en: 'Najran' },
]

/** Files the owner is expected to copy into public/projects/ (shown as a checklist in /admin). */
export const expectedMedia = ['project-1.jpg', 'paving-1.jpg', 'building-1.jpg', 'video-1.mp4']

/** Every media file currently present in public/projects/ (generated at build time). */
export const discoveredMedia: string[] = discovered

const IMG = /\.(jpe?g|png|webp)$/i
const VID = /\.(mp4|webm)$/i
const baseName = (url: string) => decodeURIComponent(url.split('/').pop() ?? '').replace(/\.[^.]+$/, '').toLowerCase()

/**
 * Maps files in public/projects/ to a project by file-name prefix:
 * media('paving') picks paving.jpg, paving-1.jpg, paving-2.webp, paving-video-1.mp4 ...
 * Missing files simply produce empty lists, so the card shows its fallback visual.
 */
function media(...prefixes: string[]) {
  const mine = discovered.filter((u) => {
    const n = baseName(u)
    return prefixes.some((p) => n === p || n.startsWith(p + '-') || n.startsWith(p + '_'))
  })
  return { images: mine.filter((u) => IMG.test(u)), videos: mine.filter((u) => VID.test(u)) }
}

/**
 * Real uploads in public/projects/ (matched by prefix) come first; the curated photos below them are the fallback.
 * `illustrative` marks projects whose photos are not confirmed to be from that job (stock or reused images):
 * the badge disappears as soon as real files with the project's prefix are added.
 */
function withMedia(prefixes: string[], fallback: string[], illustrative: boolean) {
  const real = media(...prefixes)
  return {
    images: [...real.images, ...photo(...fallback)],
    videos: real.videos,
    illustrative: illustrative && real.images.length === 0,
  }
}

/** Curated site photos in public/images/projects/ (served as /images/projects/<name>.jpg). */
const photo = (...names: string[]) => names.map((n) => `/images/projects/${n}.jpg`)

/**
 * Static projects. To add real photos/videos just copy them into public/projects/ with the
 * right prefix (see README.txt there). To add a new project, add an entry below.
 */
export const projects: Project[] = [
  {
    id: 'asphalt-paving-compaction',
    title: { ar: 'سفلتة ودمك الطرق بالخلطات الأسفلتية الساخنة', en: 'Hot-mix asphalt paving and compaction' },
    client: { ar: '', en: '' },
    city: { ar: 'الخرج', en: 'Al-Kharj' },
    district: { ar: '', en: '' },
    category: 'roads',
    details: {
      ar: 'فرش الخلطة الأسفلتية الساخنة بفينشر VÖGELE، ودمكها بدرافيل SAKAI الهوائية ودرافيل Ingersoll Rand، ثم الدمك النهائي وتنعيم السطح.',
      en: 'Hot-mix asphalt laid with a VÖGELE paver and compacted with SAKAI pneumatic and Ingersoll Rand drum rollers, followed by final compaction and surface smoothing.',
    },
    images: photo('asphalt-paver-vogele', 'asphalt-rollers-sakai', 'asphalt-compaction-roller'),
    videos: [],
  },
  {
    id: 'road-milling-tack-coat',
    title: { ar: 'كشط الأسفلت وتجهيز السطح لإعادة الرصف', en: 'Asphalt milling and surface preparation for repaving' },
    client: { ar: '', en: '' },
    city: { ar: 'الدرعية', en: 'Diriyah' },
    district: { ar: '', en: '' },
    category: 'roads',
    details: {
      ar: 'سطح أسفلتي بعد الكشط (Milling) جاهز لرش طبقة الربط (Tack coat) وإعادة الرصف.',
      en: 'Milled asphalt surface ready for the tack coat and repaving.',
    },
    images: photo('road-milling-prep'),
    videos: [],
  },
  {
    id: 'curbstones-sidewalks',
    title: { ar: 'تركيب البردورات الخرسانية والأرصفة', en: 'Concrete curbstone and sidewalk installation' },
    client: { ar: '', en: '' },
    city: { ar: 'شقراء', en: 'Shaqra' },
    district: { ar: '', en: '' },
    category: 'roads',
    details: {
      ar: 'تركيب بردورات خرسانية سابقة الصب حمراء وأخرى منحنية بالمونة، مع صب الأساس على امتداد الطريق.',
      en: 'Installation of red precast concrete curbstones and curved curbstones with mortar, with base pouring along the roadway.',
    },
    images: photo('red-curbstones-roadway', 'curved-curbstone-install'),
    videos: [],
  },
  {
    id: 'traffic-safety-works',
    title: { ar: 'أعمال السلامة المرورية', en: 'Traffic safety works' },
    client: { ar: '', en: '' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'roads',
    details: {
      ar: 'تفريغ حواجز السلامة المرورية الصفراء وتجميع لوحات السلامة على الطريق بأيدي فريق القرش الوطنية.',
      en: 'Our team unloading yellow traffic safety barriers and assembling road safety signs on site.',
    },
    images: photo('traffic-barriers-alqirsh', 'traffic-signs-assembly'),
    videos: [],
  },
  {
    id: 'site-leveling-compaction',
    title: { ar: 'المسح والتسوية ودمك التربة', en: 'Site leveling survey and soil compaction' },
    client: { ar: '', en: '' },
    city: { ar: 'الخرج', en: 'Al-Kharj' },
    district: { ar: '', en: '' },
    category: 'excavation',
    details: {
      ar: 'مسح تسوية الموقع بالميزان البصري مع درفلة ودمك طبقة ما تحت الأساس بدرفيل اهتزازي ثقيل.',
      en: 'Site leveling survey with an optical level and compaction of the subbase with a heavy vibratory roller.',
    },
    images: photo('surveyor-level-roller', 'soil-compaction-roller'),
    videos: [],
  },
  {
    id: 'earthworks-heavy-equipment',
    title: { ar: 'الحفريات وتجهيز المواقع بالمعدات الثقيلة', en: 'Earthworks and site preparation with heavy equipment' },
    client: { ar: '', en: '' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'excavation',
    details: {
      ar: 'حفارة Komatsu زاحفة للحفر والتنظيف، ولودر حفار لتسوية جانب الطريق، وبوب كات لفرد مواد الأساس، وأسطول قلابات ISUZU بالموقع.',
      en: 'Komatsu crawler excavator for trenching and clearing, backhoe loader grading the roadside, Bobcat skid steer spreading base material, and an ISUZU dump truck fleet on site.',
    },
    images: photo('excavator-komatsu', 'backhoe-site-prep', 'skid-steer-grading', 'isuzu-dump-trucks'),
    videos: [],
  },
  {
    id: 'rock-breaking-site-prep',
    title: { ar: 'تكسير صخور وتجهيز مواقع بحفارة Volvo EC210B ومطرقة هيدروليكية', en: 'Rock breaking and site preparation with a Volvo EC210B excavator and hydraulic breaker' },
    client: { ar: '', en: '' },
    city: { ar: '', en: '' },
    district: { ar: '', en: '' },
    category: 'excavation',
    details: {
      ar: 'حفارة Volvo EC210B زاحفة مجهزة بمطرقة هيدروليكية لتكسير الصخور وتجهيز الموقع، مع حفارة ثانية تعمل في الخلفية وركام الصخور المكسّرة جاهز للترحيل.',
      en: 'A Volvo EC210B crawler excavator fitted with a hydraulic rock breaker clearing rock and preparing the site, with a second excavator working in the background and broken rock stacked for haul-away.',
    },
    images: photo('excavator-volvo-breaker'),
    videos: [],
  },
  {
    id: 'foundation-rebar',
    title: { ar: 'أعمال حديد التسليح للقواعد الخرسانية', en: 'Rebar works for reinforced concrete foundations' },
    client: { ar: '', en: '' },
    city: { ar: 'الدرعية', en: 'Diriyah' },
    district: { ar: '', en: '' },
    category: 'excavation',
    details: {
      ar: 'قفص حديد تسليح لقاعدة خرسانية مسلحة، وفريق يقوم بتجميع حديد التسليح الإنشائي.',
      en: 'Rebar cage for a reinforced concrete footing and a crew assembling structural steel rebar.',
    },
    images: photo('foundation-rebar-cage', 'workers-rebar-assembly'),
    videos: [],
  },
  {
    id: 'lighting-pole-cabling',
    title: { ar: 'سحب الكابلات الكهربائية داخل قاعدة عمود الإنارة', en: 'Cable pulling through a lighting pole base' },
    client: { ar: '', en: '' },
    city: { ar: 'شقراء', en: 'Shaqra' },
    district: { ar: '', en: '' },
    category: 'lighting',
    details: {
      ar: 'فني يسحب الكابلات الكهربائية داخل القاعدة الخرسانية لعمود الإنارة.',
      en: 'A technician pulling electrical cables through the concrete base of a lighting pole.',
    },
    images: photo('lighting-pole-cables'),
    videos: [],
  },
  {
    id: 'obeikan-8m-poles',
    title: {
      ar: 'توريد وتركيب أعمدة إنارة 8 متر — شركة العبيكان للاستثمار العقاري',
      en: 'Supply & installation of 8 m lighting poles — Obeikan Real Estate Investment',
    },
    client: { ar: 'شركة العبيكان للاستثمار العقاري', en: 'Obeikan Real Estate Investment' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'lighting',
    details: {
      ar: 'توريد وتركيب 30 عمود إنارة مضلع مجلفن بطول 8 متر مع فانوس 150 وات، قواعد خرسانية 50×50×100 سم، قطب تأريض، علبة فيوز، وكابلات مسلحة 4×25 مم، بالإضافة إلى تركيب 5 أعمدة بالموقع.',
      en: 'Supply and installation of 30 galvanized polygonal 8 m lighting poles with 150 W luminaires, 50×50×100 cm reinforced concrete bases, earth rods, fuse boxes and 4×25 mm armoured cables, plus on-site installation of 5 additional poles.',
    },
    featured: true,
    ...withMedia(['project', 'video'], ['lighting-pole-8m-street', 'street-lights-dusk', 'lighting-pole-tall-palm', 'lighting-pole-cables'], true),
  },
  {
    id: 'obeikan-foundations',
    title: {
      ar: 'قواعد خرسانية مسلحة وأعمال تأسيس — شركة العبيكان للاستثمار العقاري',
      en: 'Reinforced concrete foundations — Obeikan Real Estate Investment',
    },
    client: { ar: 'شركة العبيكان للاستثمار العقاري', en: 'Obeikan Real Estate Investment' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'excavation',
    details: {
      ar: 'حفر وتنفيذ قواعد خرسانية مسلحة لأعمدة الإنارة 6 و8 أمتار ضمن أعمال الطرق والبنية التحتية.',
      en: 'Excavation and reinforced concrete foundations for 6 m and 8 m lighting poles within road and infrastructure works.',
    },
    ...withMedia(['foundation'], ['foundation-rebar-cage', 'workers-rebar-assembly'], false),
  },
  {
    id: 'obeikan-boundary-wall',
    title: {
      ar: 'سور حدودي بطول 3000 متر وواجهات كلادينج — شركة العبيكان للاستثمار العقاري',
      en: '3000 m boundary wall and cladding — Obeikan Real Estate Investment',
    },
    client: { ar: 'شركة العبيكان للاستثمار العقاري', en: 'Obeikan Real Estate Investment' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'general',
    details: {
      ar: 'تنفيذ سور حدودي بطول 3000 متر وأعمال الكلادينج.',
      en: 'Construction of a 3000 m boundary wall and cladding works.',
    },
    ...withMedia(['wall', 'cladding'], ['boundary-block-wall', 'wall-construction-worker', 'cladding-metal-facade'], true),
  },
  {
    id: 'labab-roundabout',
    title: {
      ar: 'دوار لباب — حريملاء (شركة مدر للمقاولات العامة)',
      en: 'Labab Roundabout — Huraymila (Madr Contracting)',
    },
    client: { ar: 'شركة مدر للمقاولات العامة', en: 'Madr Contracting' },
    city: { ar: 'حريملاء', en: 'Huraymila' },
    district: { ar: '', en: '' },
    category: 'roads',
    details: {
      ar: 'أعمال الأسفلت والبردورات الخرسانية والإنترلوك والسلامة المرورية والإنارة لدوار لباب في حريملاء.',
      en: 'Asphalt, concrete curbstones, interlock, traffic safety and lighting works for Labab Roundabout in Huraymila.',
    },
    ...withMedia(['labab'], ['asphalt-paver-vogele', 'red-curbstones-roadway', 'traffic-barriers-alqirsh'], false),
  },
  {
    id: 'saqrah-park',
    title: {
      ar: 'تأهيل حديقة صقرة — البجادية (شركة مراس للمقاولات)',
      en: 'Saqrah Park rehabilitation — Al-Bijadiyah (Meras Contracting)',
    },
    client: { ar: 'شركة مراس للمقاولات', en: 'Meras Contracting' },
    city: { ar: 'البجادية', en: 'Al-Bijadiyah' },
    district: { ar: '', en: '' },
    category: 'parks',
    details: {
      ar: 'تأهيل حديقة صقرة في البجادية، وتشمل تركيب أعمدة الإنارة الزخرفية والأرضيات الرياضية.',
      en: 'Rehabilitation of Saqrah Park in Al-Bijadiyah, including decorative lighting poles and sports flooring.',
    },
    ...withMedia(['saqrah'], ['park-palm-walkway', 'park-palm-grove'], true),
  },
  {
    id: 'saqrah-sports-flooring',
    title: {
      ar: 'أرضيات رياضية أكريليك 10 مم — حديقة صقرة (شركة مراس للمقاولات)',
      en: '10 mm acrylic sports flooring — Saqrah Park (Meras Contracting)',
    },
    client: { ar: 'شركة مراس للمقاولات', en: 'Meras Contracting' },
    city: { ar: 'البجادية', en: 'Al-Bijadiyah' },
    district: { ar: '', en: '' },
    category: 'sports',
    details: {
      ar: 'تنفيذ أرضيات رياضية أكريليك بسماكة 10 مم مقاومة للعوامل الجوية ضمن مشروع تأهيل حديقة صقرة.',
      en: '10 mm weather-resistant acrylic sports flooring as part of the Saqrah Park rehabilitation project.',
    },
    ...withMedia(['sports'], ['sports-court-blue-aerial', 'tartan-running-track', 'golf-turf-green'], true),
  },
  {
    id: 'diriyah-8m-poles',
    title: {
      ar: 'تركيب أعمدة إنارة مجلفنة 8 متر — الدرعية',
      en: 'Installation of galvanized 8 m street lighting poles — Diriyah',
    },
    client: { ar: '', en: '' },
    city: { ar: 'الدرعية', en: 'Diriyah' },
    district: { ar: '', en: '' },
    category: 'lighting',
    details: {
      ar: 'تركيب أعمدة إنارة مضلعة مجلفنة بارتفاع 8 أمتار على قواعد خرسانية، مع فوانيس LED وتمديد الكابلات المسلحة وربط التأريض على امتداد الطريق.',
      en: 'Erection of galvanized polygonal 8 m street lighting poles on concrete bases, with LED luminaires, armoured cabling and earthing along the road.',
    },
    ...withMedia(['diriyah'], ['lighting-pole-8m-street', 'lighting-pole-tall-palm'], true),
  },
  {
    id: 'shaqra-road-lighting',
    title: {
      ar: 'إنارة طرق وأعمدة مجلفنة — شقراء',
      en: 'Road lighting with galvanized poles — Shaqra',
    },
    client: { ar: '', en: '' },
    city: { ar: 'شقراء', en: 'Shaqra' },
    district: { ar: '', en: '' },
    category: 'lighting',
    details: {
      ar: 'توريد وفرد وتركيب أعمدة إنارة مجلفنة وتمديد الكابلات وتشغيل شبكة إنارة الطريق.',
      en: 'Supply, laying-out and erection of galvanized lighting poles, cable laying and commissioning of the road lighting network.',
    },
    ...withMedia(['shaqra'], ['lighting-pole-tall-palm', 'street-lights-dusk', 'lighting-pole-cables'], true),
  },
  {
    id: 'kharj-five-a-side-pitch',
    title: {
      ar: 'ملعب كرة قدم خماسي / عشب صناعي — الخرج',
      en: '5-a-side artificial turf football pitch — Al-Kharj',
    },
    client: { ar: '', en: '' },
    city: { ar: 'الخرج', en: 'Al-Kharj' },
    district: { ar: '', en: '' },
    category: 'sports',
    details: {
      ar: 'تنفيذ ملعب كرة قدم خماسي بعشب صناعي، يشمل تجهيز الأساس والتسوية، وتركيب العشب والتخطيط، والأسوار والمرمى، وكشافات الإنارة الليلية.',
      en: 'Construction of a 5-a-side artificial turf football pitch: base preparation and leveling, turf laying and line marking, perimeter fencing and goals, and floodlighting for night play.',
    },
    ...withMedia(['pitch', 'football'], ['five-a-side-night-pitch', 'five-a-side-goal-floodlight', 'artificial-turf-pitch'], true),
  },
  {
    id: 'himiras-electrical',
    title: {
      ar: 'أعمال كهربائية وبنية تحتية — شركة هيميراس',
      en: 'Electrical and infrastructure works — Himiras',
    },
    client: { ar: 'شركة هيميراس', en: 'Himiras' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'lighting',
    details: {
      ar: 'تنفيذ أعمال كهربائية وأعمال بنية تحتية.',
      en: 'Electrical and infrastructure works.',
    },
    ...withMedia(['himiras'], ['electrical-substation-work'], true),
  },
  {
    id: 'riyadh-paving-lighting',
    title: {
      ar: 'مشروع سفلتة وأرصفة وإنارة طرق (الرياض)',
      en: 'Road paving, pavements and street lighting (Riyadh)',
    },
    client: { ar: '', en: '' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'roads',
    details: {
      ar: 'تنفيذ أعمال البردورات والإنترلوك وتمديد شبكات الإنارة الحديثة.',
      en: 'Kerbstones and interlock paving works, and laying of modern street-lighting networks.',
    },
    ...withMedia(['paving'], ['curved-curbstone-install', 'asphalt-rollers-sakai'], false),
  },
  {
    id: 'riyadh-commercial-exterior',
    title: {
      ar: 'مشروع أعمال مدنية وتشطيبات خارجية لمبنى تجاري (الرياض)',
      en: 'Civil works and exterior finishes for a commercial building (Riyadh)',
    },
    client: { ar: '', en: '' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'general',
    details: {
      ar: 'تنفيذ الساحات الخارجية والإنارة المعمارية.',
      en: 'Exterior courtyards and architectural lighting.',
    },
    ...withMedia(['building'], ['modern-building-facade', 'cladding-metal-facade'], true),
  },
]
