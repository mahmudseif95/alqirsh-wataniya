import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { defaultCompany } from '../data/company'
import { defaultPartners } from '../data/partners'
import { dict, type DictKey } from '../data/i18n'
import { projects as seedProjects } from '../data/projects'
import { fetchSnapshot, saveCompany } from '../lib/cloud'
import { normalizeCompany } from '../lib/format'
import { existingOnly } from '../lib/media'
import { supabaseEnabled } from '../lib/supabase'
import type { Company, Lang, Localized, Partner, Project } from '../types'

interface Ctx {
  lang: Lang
  dir: 'rtl' | 'ltr'
  toggleLang: () => void
  theme: 'light' | 'dark'
  toggleTheme: () => void
  t: (k: DictKey) => string
  L: (v: Localized) => string
  company: Company
  /** projects stored in Supabase (editable in /admin), in display order */
  cloudProjects: Project[]
  /** cloud projects followed by the built-in seed projects (minus the ones the admin deleted or replaced) */
  projects: Project[]
  /** built-in seed projects still shown on the site (editable / deletable in /admin) */
  seedProjects: Project[]
  /** hides built-in projects site-wide (stored in the company settings) */
  hideSeeds: (ids: string[]) => Promise<void>
  partners: Partner[]
  cloud: { enabled: boolean; loading: boolean; failed: boolean }
  /** re-fetches projects, partners and company settings (after an admin save) */
  reload: () => Promise<void>
  toast: (msg: string) => void
  toastMsg: string
}

const AppCtx = createContext<Ctx | null>(null)
const COMPANY_KEY = 'alqirsh.company.v1'
const LANG_KEY = 'alqirsh.lang.v1'
const THEME_KEY = 'alqirsh.theme.v1'
const PARTNERS_KEY = 'alqirsh.partners.v1'
const OLD_PLACEHOLDER_URL = 'https://alqirsh-national.vercel.app'

function loadPartners(): Partner[] {
  try {
    const raw = localStorage.getItem(PARTNERS_KEY)
    if (raw) {
      const v = JSON.parse(raw)
      if (Array.isArray(v)) return v
    }
  } catch {
    /* ignore corrupt storage */
  }
  return defaultPartners
}

function loadCompany(): Company {
  try {
    const raw = localStorage.getItem(COMPANY_KEY)
    if (raw) {
      const c = { ...defaultCompany, ...JSON.parse(raw) }
      if (c.siteUrl === OLD_PLACEHOLDER_URL) c.siteUrl = '' // earlier placeholder, not a real address
      return normalizeCompany(c)
    }
  } catch {
    /* ignore corrupt storage */
  }
  return defaultCompany
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ar'))
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') return saved
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [company, setCompany] = useState<Company>(loadCompany)
  const [partners, setPartners] = useState<Partner[]>(loadPartners)
  const [cloudProjects, setCloudProjects] = useState<Project[]>([])
  const [cloudState, setCloudState] = useState({ loading: supabaseEnabled, failed: false })
  const [seeds, setSeeds] = useState<Project[]>(() => seedProjects.map((p) => ({ ...p, images: [], videos: [] })))
  const [toastMsg, setToastMsg] = useState('')
  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    localStorage.setItem(LANG_KEY, lang)
  }, [lang, dir])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    localStorage.setItem(THEME_KEY, theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#060E1C' : '#F4F6F9')
  }, [theme])

  useEffect(() => {
    if (!toastMsg) return
    const id = setTimeout(() => setToastMsg(''), 2400)
    return () => clearTimeout(id)
  }, [toastMsg])

  // static projects: keep only the media files that really exist in /public/projects
  useEffect(() => {
    let live = true
    Promise.all(
      seedProjects.map(async (p) => ({ ...p, images: await existingOnly(p.images), videos: await existingOnly(p.videos) })),
    ).then((v) => live && setSeeds(v))
    return () => {
      live = false
    }
  }, [])

  // Supabase: projects, partners and company settings. Local seed data stays in place until (and unless) it answers.
  const reload = useCallback(async () => {
    if (!supabaseEnabled) return
    try {
      // a hung connection must not keep the skeletons up forever: give up after 10 s and keep the seed data
      const snap = await Promise.race([
        fetchSnapshot(),
        new Promise<null>((r) => setTimeout(() => r(null), 10_000)),
      ])
      if (!snap) return setCloudState({ loading: false, failed: true })
      if (snap.projects) setCloudProjects(snap.projects)
      // an empty partners table means "not set up yet": keep the defaults / this browser's old list
      if (snap.partners && snap.partners.length > 0) setPartners(snap.partners)
      if (snap.company) setCompany(normalizeCompany(snap.company))
      setCloudState({ loading: false, failed: snap.projects === null || snap.partners === null || snap.company === undefined })
    } catch {
      setCloudState({ loading: false, failed: true })
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload])

  const hidden = company.hiddenSeeds
  const shownSeeds = useMemo(() => seeds.filter((p) => !hidden.includes(p.id)), [seeds, hidden])

  const hideSeeds = useCallback(
    async (ids: string[]) => {
      // never write a stand-in company over the real one when the first load failed
      if (cloudState.failed) throw new Error(dict[lang].loadFailed)
      await saveCompany({ ...company, hiddenSeeds: [...new Set([...company.hiddenSeeds, ...ids])] }, undefined, company.logo)
      await reload()
    },
    [cloudState.failed, company, lang, reload],
  )

  const value = useMemo<Ctx>(
    () => ({
      lang,
      dir,
      toggleLang: () => setLang((l) => (l === 'ar' ? 'en' : 'ar')),
      theme,
      toggleTheme: () => setTheme((m) => (m === 'dark' ? 'light' : 'dark')),
      t: (k) => dict[lang][k],
      L: (v) => v[lang] || v.ar || v.en,
      company,
      cloudProjects,
      projects: [...cloudProjects, ...shownSeeds],
      seedProjects: shownSeeds,
      hideSeeds,
      partners,
      cloud: { enabled: supabaseEnabled, loading: cloudState.loading, failed: cloudState.failed },
      reload,
      toast: setToastMsg,
      toastMsg,
    }),
    [lang, dir, theme, company, cloudProjects, shownSeeds, hideSeeds, partners, cloudState, reload, toastMsg],
  )

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const v = useContext(AppCtx)
  if (!v) throw new Error('useApp outside AppProvider')
  return v
}
