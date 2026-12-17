import discovered from 'virtual:project-media'
import type { CategoryId, Localized, Project } from '../types'

export const categories: { id: CategoryId; label: Localized }[] = [
  { id: 'lighting', label: { ar: 'أعمدة الإنارة', en: 'Lighting poles' } },
  { id: 'cables', label: { ar: 'الكابلات والتأريض', en: 'Cables & earthing' } },
  { id: 'civil', label: { ar: 'الأعمال المدنية', en: 'Civil works' } },
  { id: 'maintenance', label: { ar: 'المقاولات والصيانة', en: 'Contracting & maintenance' } },
]

export const cities: Localized[] = [
  { ar: 'الرياض', en: 'Riyadh' },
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
 * Static projects. To add real photos/videos just copy them into public/projects/ with the
 * right prefix (see README.txt there). To add a new project, add an entry below.
 */
export const projects: Project[] = [
  {
    id: 'obeikan-8m-poles',
    title: {
      ar: 'مشروع توريد وتركيب أعمدة إنارة 8 متر — شركة العبيكان',
      en: 'Supply & installation of 8 m lighting poles — Obeikan Company',
    },
    client: { ar: 'شركة العبيكان', en: 'Obeikan Company' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    district: { ar: '', en: '' },
    category: 'lighting',
    details: {
      ar: 'توريد وتركيب 30 عمود إنارة مضلع مجلفن بطول 8 متر مع فانوس 150 وات، قواعد خرسانية 50×50×100 سم، قطب تأريض، علبة فيوز، وكابلات مسلحة 4×25 مم، بالإضافة إلى تركيب 5 أعمدة بالموقع.',
      en: 'Supply and installation of 30 galvanized polygonal 8 m lighting poles with 150 W luminaires, 50×50×100 cm reinforced concrete bases, earth rods, fuse boxes and 4×25 mm armoured cables, plus on-site installation of 5 additional poles.',
    },
    ...media('project', 'video'),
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
    category: 'civil',
    details: {
      ar: 'تنفيذ أعمال البردورات والإنترلوك وتمديد شبكات الإنارة الحديثة.',
      en: 'Kerbstones and interlock paving works, and laying of modern street-lighting networks.',
    },
    ...media('paving'),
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
    category: 'civil',
    details: {
      ar: 'تنفيذ الساحات الخارجية والإنارة المعمارية.',
      en: 'Exterior courtyards and architectural lighting.',
    },
    ...media('building'),
  },
]
