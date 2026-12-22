import type { SupabaseClient } from '@supabase/supabase-js'
import { defaultCompany } from '../data/company'
import type { CategoryId, Company, Localized, Partner, Project } from '../types'
import { cleanEmail, cleanIban } from './format'
import { BUCKET, supabase } from './supabase'

/* ───────────── helpers ───────────── */

function db(): SupabaseClient {
  if (!supabase) throw new Error('Supabase is not configured')
  return supabase
}

export function errMsg(e: unknown): string {
  if (e instanceof Error) return e.message
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: unknown }).message)
  return String(e)
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
export const newId = () => crypto.randomUUID()

const CATEGORY_IDS: CategoryId[] = ['roads', 'lighting', 'excavation', 'sports', 'parks', 'general']
/** category ids used before the six-scope split: rows saved with them keep working */
const LEGACY_CATEGORY: Record<string, CategoryId> = { cables: 'lighting', civil: 'excavation', maintenance: 'general' }

/* ───────────── storage ───────────── */

export const MAX_BYTES = 50 * 1024 * 1024
const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
}

export const MEDIA_ACCEPT = Object.keys(EXT).join(',')
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'

export function kindOf(f: { type: string }): 'image' | 'video' | null {
  if (!EXT[f.type]) return null
  return f.type.startsWith('image/') ? 'image' : 'video'
}

export async function uploadMedia(file: File, folder: string): Promise<string> {
  const ext = EXT[file.type]
  if (!ext) throw new Error('Unsupported file type')
  const path = `${folder}/${newId()}.${ext}`
  const { error } = await db().storage.from(BUCKET).upload(path, file, { cacheControl: '31536000', contentType: file.type })
  if (error) throw error
  return db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

const MARKER = `/storage/v1/object/public/${BUCKET}/`

/** Object path inside the bucket, or null for URLs that are not ours (seed files, data URLs). */
function storagePath(url: string): string | null {
  const i = url.indexOf(MARKER)
  return i < 0 ? null : decodeURIComponent(url.slice(i + MARKER.length).split('?')[0])
}

/** Best-effort cleanup: never throws, silently skips URLs outside the bucket. */
export async function removeMedia(urls: string[]): Promise<void> {
  const paths = urls.map(storagePath).filter((p): p is string => !!p)
  if (!supabase || paths.length === 0) return
  try {
    await supabase.storage.from(BUCKET).remove(paths)
  } catch {
    /* orphaned files are harmless */
  }
}

/** Logos saved in this browser before the cloud existed are data URLs: turn them into uploadable files. */
async function dataUrlToFile(url: string, name: string): Promise<File> {
  const blob = await (await fetch(url)).blob()
  return new File([blob], name, { type: blob.type || 'image/png' })
}

/** Resolves a logo field to a final public URL, uploading a new or legacy (data URL) image when needed. */
async function resolveLogo(logo: string, file: File | undefined, folder: string, uploaded: string[]): Promise<string> {
  const src = file ?? (logo.startsWith('data:') ? await dataUrlToFile(logo, 'logo.png') : null)
  if (!src) return logo.startsWith('blob:') ? '' : logo
  const url = await uploadMedia(src, folder)
  uploaded.push(url)
  return url
}

/* ───────────── projects ───────────── */

interface ProjectRow {
  id: string
  title_ar: string
  title_en: string
  client_ar: string
  client_en: string
  city_ar: string
  city_en: string
  district_ar: string
  district_en: string
  category: string
  description_ar: string
  description_en: string
  completion_date: string | null
  images: string[] | null
  videos: string[] | null
  featured: boolean
  sort_order: number
}

const toProject = (r: ProjectRow): Project => ({
  id: r.id,
  title: { ar: r.title_ar, en: r.title_en },
  client: { ar: r.client_ar, en: r.client_en },
  city: { ar: r.city_ar, en: r.city_en },
  district: { ar: r.district_ar, en: r.district_en },
  category: CATEGORY_IDS.includes(r.category as CategoryId) ? (r.category as CategoryId) : (LEGACY_CATEGORY[r.category] ?? 'general'),
  details: { ar: r.description_ar, en: r.description_en },
  images: r.images ?? [],
  videos: r.videos ?? [],
  managed: true,
  featured: r.featured,
  completionDate: r.completion_date ?? '',
  sortOrder: r.sort_order,
})

export async function fetchProjects(): Promise<Project[]> {
  const { data, error } = await db().from('projects').select('*').order('sort_order').order('created_at', { ascending: false })
  if (error) throw error
  return (data as ProjectRow[]).map(toProject)
}

export interface MediaDraft {
  /** stable key for React lists */
  key: string
  kind: 'image' | 'video'
  /** remote URL, or a blob: preview URL when `file` is set */
  url: string
  file?: File
}

export interface ProjectInput {
  id: string
  title: Localized
  client: Localized
  city: Localized
  district: Localized
  category: CategoryId
  details: Localized
  completionDate: string
  featured: boolean
  sortOrder: number
  media: MediaDraft[]
}

/** Uploads new files, upserts the row, then removes files the admin dropped. Rolls uploads back if the row fails. */
export async function saveProject(input: ProjectInput, previous: Project | undefined, onProgress?: (done: number, total: number) => void): Promise<void> {
  const uploaded: string[] = []
  try {
    const toUpload = input.media.filter((m) => m.file).length
    let done = 0
    const final: { kind: 'image' | 'video'; url: string }[] = []
    for (const m of input.media) {
      if (m.file) {
        onProgress?.(done, toUpload)
        const url = await uploadMedia(m.file, `projects/${input.id}`)
        uploaded.push(url)
        final.push({ kind: m.kind, url })
        done++
        onProgress?.(done, toUpload)
      } else {
        final.push({ kind: m.kind, url: m.url })
      }
    }
    const row = {
      id: input.id,
      title_ar: input.title.ar,
      title_en: input.title.en,
      client_ar: input.client.ar,
      client_en: input.client.en,
      city_ar: input.city.ar,
      city_en: input.city.en,
      district_ar: input.district.ar,
      district_en: input.district.en,
      category: input.category,
      description_ar: input.details.ar,
      description_en: input.details.en,
      completion_date: input.completionDate || null,
      images: final.filter((f) => f.kind === 'image').map((f) => f.url),
      videos: final.filter((f) => f.kind === 'video').map((f) => f.url),
      featured: input.featured,
      sort_order: input.sortOrder,
    }
    const { error } = await db().from('projects').upsert(row)
    if (error) throw error
    const keep = new Set(final.map((f) => f.url))
    await removeMedia([...(previous?.images ?? []), ...(previous?.videos ?? [])].filter((u) => !keep.has(u)))
  } catch (e) {
    await removeMedia(uploaded)
    throw e
  }
}

export async function deleteProject(p: Project): Promise<void> {
  const { error } = await db().from('projects').delete().eq('id', p.id)
  if (error) throw error
  await removeMedia([...p.images, ...p.videos])
}

/** Persists a new order: only rows whose position changed are updated. */
export async function reorderProjects(ordered: Project[]): Promise<void> {
  const changed = ordered.map((p, i) => ({ id: p.id, i, was: p.sortOrder })).filter((x) => x.was !== x.i)
  const results = await Promise.all(changed.map((x) => db().from('projects').update({ sort_order: x.i }).eq('id', x.id)))
  const failed = results.find((r) => r.error)
  if (failed?.error) throw failed.error
}

/* ───────────── partners ───────────── */

interface PartnerRow {
  id: string
  name_ar: string
  name_en: string
  logo_url: string
  sector_ar: string
  sector_en: string
  placeholder: boolean
  sort_order: number
}

const toPartner = (r: PartnerRow): Partner => ({
  id: r.id,
  name: { ar: r.name_ar, en: r.name_en },
  sector: { ar: r.sector_ar, en: r.sector_en },
  logo: r.logo_url,
  placeholder: r.placeholder,
})

export async function fetchPartners(): Promise<Partner[]> {
  const { data, error } = await db().from('partners').select('*').order('sort_order')
  if (error) throw error
  return (data as PartnerRow[]).map(toPartner)
}

export interface PartnerInput extends Partner {
  /** newly chosen logo, uploaded on save (`logo` then holds a blob: preview URL) */
  logoFile?: File
}

/** Replaces the whole partners list. Returns the saved list (with real uuids). */
export async function savePartners(list: PartnerInput[], previous: Partner[]): Promise<Partner[]> {
  const uploaded: string[] = []
  try {
    const saved: Partner[] = []
    for (const p of list) {
      const logo = await resolveLogo(p.logo, p.logoFile, 'partners', uploaded)
      saved.push({ id: UUID.test(p.id) ? p.id : newId(), name: p.name, sector: p.sector, logo, placeholder: p.placeholder })
    }
    if (saved.length > 0) {
      const rows: PartnerRow[] = saved.map((p, i) => ({
        id: p.id,
        name_ar: p.name.ar,
        name_en: p.name.en,
        logo_url: p.logo,
        sector_ar: p.sector.ar,
        sector_en: p.sector.en,
        placeholder: p.placeholder,
        sort_order: i,
      }))
      const { error } = await db().from('partners').upsert(rows)
      if (error) throw error
    }
    // drop every row that is no longer in the list (all rows when the list is empty)
    const del = db().from('partners').delete()
    const { error: delErr } = saved.length > 0 ? await del.not('id', 'in', `(${saved.map((p) => p.id).join(',')})`) : await del.not('id', 'is', null)
    if (delErr) throw delErr
    const keep = new Set(saved.map((p) => p.logo))
    await removeMedia(previous.map((p) => p.logo).filter((u) => u && !keep.has(u)))
    return saved
  } catch (e) {
    await removeMedia(uploaded)
    throw e
  }
}

/* ───────────── company settings ───────────── */

interface CompanyRow {
  phone: string
  whatsapp: string
  email: string
  site_url: string
  iban: string
  quote_valid_days: string
  quote_payment: string
  quote_execution: string
  quote_extra: string
  cert_checks: string
  logo_url: string
  stamp_on: boolean
  extra: Partial<Company> | null
}

const toCompany = (r: CompanyRow): Company => ({
  ...defaultCompany,
  ...(r.extra ?? {}),
  // empty contact columns fall back to the official numbers
  phone: r.phone || defaultCompany.phone,
  whatsapp: r.whatsapp || defaultCompany.whatsapp,
  email: r.email || defaultCompany.email,
  siteUrl: r.site_url,
  iban: r.iban,
  quoteValidDays: r.quote_valid_days,
  quotePayment: r.quote_payment || defaultCompany.quotePayment,
  quoteExecution: r.quote_execution || defaultCompany.quoteExecution,
  quoteExtra: r.quote_extra || defaultCompany.quoteExtra,
  certChecks: r.cert_checks,
  logo: r.logo_url,
  stampOn: r.stamp_on,
})

/** null when the settings row has not been created yet. */
export async function fetchCompany(): Promise<Company | null> {
  const { data, error } = await db().from('company_settings').select('*').eq('id', 1).maybeSingle()
  if (error) throw error
  return data ? toCompany(data as CompanyRow) : null
}

export async function saveCompany(c: Company, logoFile: File | undefined, previousLogo: string): Promise<Company> {
  const uploaded: string[] = []
  try {
    const logo = await resolveLogo(c.logo, logoFile, 'branding', uploaded)
    c = { ...c, email: cleanEmail(c.email), email2: cleanEmail(c.email2), iban: cleanIban(c.iban), banks: c.banks.map((b) => ({ ...b, iban: cleanIban(b.iban) })) }
    const { phone, whatsapp, email, siteUrl, iban, quoteValidDays, quotePayment, quoteExecution, quoteExtra, certChecks, stampOn, logo: _logo, ...extra } = c
    void _logo
    const row = {
      id: 1,
      phone,
      whatsapp,
      email,
      site_url: siteUrl,
      iban,
      quote_valid_days: quoteValidDays,
      quote_payment: quotePayment,
      quote_execution: quoteExecution,
      quote_extra: quoteExtra,
      cert_checks: certChecks,
      logo_url: logo,
      stamp_on: stampOn,
      extra,
      updated_at: new Date().toISOString(),
    }
    const { error } = await db().from('company_settings').upsert(row)
    if (error) throw error
    if (previousLogo && previousLogo !== logo) await removeMedia([previousLogo])
    return { ...c, logo }
  } catch (e) {
    await removeMedia(uploaded)
    throw e
  }
}

/* ───────────── public read ───────────── */

export interface CloudSnapshot {
  /** null = that request failed (keep the local seed data) */
  projects: Project[] | null
  partners: Partner[] | null
  /** undefined = request failed, null = no settings row yet */
  company: Company | null | undefined
}

export async function fetchSnapshot(): Promise<CloudSnapshot> {
  const [p, pa, c] = await Promise.allSettled([fetchProjects(), fetchPartners(), fetchCompany()])
  return {
    projects: p.status === 'fulfilled' ? p.value : null,
    partners: pa.status === 'fulfilled' ? pa.value : null,
    company: c.status === 'fulfilled' ? c.value : undefined,
  }
}
