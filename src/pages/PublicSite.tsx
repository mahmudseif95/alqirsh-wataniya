import { useCallback, useEffect, useState } from 'react'
import { AboutView } from '../components/public/AboutView'
import { CompanyProfile } from '../components/CompanyProfile'
import { CompanyLogo } from '../components/CompanyLogo'
import { ContactView } from '../components/public/ContactView'
import { Footer } from '../components/Footer'
import { HeaderControls } from '../components/HeaderControls'
import { HomeView } from '../components/public/HomeView'
import { ProjectsView } from '../components/public/ProjectsView'
import { ServicesView } from '../components/public/ServicesView'
import { Toast } from '../components/Toast'
import { useApp } from '../context/AppContext'
import type { DictKey } from '../data/i18n'

const tabs: { id: string; label: DictKey }[] = [
  { id: 'home', label: 'tabHome' },
  { id: 'services', label: 'tabServices' },
  { id: 'projects', label: 'tabProjects' },
  { id: 'about', label: 'tabAbout' },
  { id: 'contact', label: 'tabContact' },
]

const fromHash = () => {
  const h = window.location.hash.replace('#', '')
  return tabs.some((t) => t.id === h) ? h : 'home'
}

export default function PublicSite() {
  const { t, lang, company } = useApp()
  const [tab, setTab] = useState(fromHash)

  const go = useCallback((id: string) => {
    setTab(id)
    history.replaceState(null, '', id === 'home' ? window.location.pathname : `#${id}`)
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onHash = () => setTab(fromHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const link = (id: string, label: DictKey, extra: string) => (
    <button
      key={id}
      onClick={() => go(id)}
      aria-current={tab === id ? 'page' : undefined}
      className={`shrink-0 border-b-[3px] px-3 py-2.5 font-display text-[15px] font-bold transition-colors ${extra} ${
        tab === id ? 'border-gold text-heading' : 'border-transparent text-ink/75 hover:text-heading'
      }`}
    >
      {t(label)}
    </button>
  )

  return (
    <>
      <div id="site">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6">
          <button onClick={() => go('home')} className="flex min-w-0 items-center gap-3 text-start" aria-label={company.nameEn}>
            <CompanyLogo className="h-14 w-auto shrink-0 md:h-16" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-[15px] font-extrabold text-heading sm:text-base">{lang === 'ar' ? company.nameAr : company.nameEn}</span>
              <span dir={lang === 'ar' ? 'ltr' : 'rtl'} className="block truncate text-start font-latin text-[11px] font-medium text-steel">
                {lang === 'ar' ? company.nameEn : company.nameAr}
              </span>
            </span>
          </button>
          <nav className="ms-auto hidden items-stretch gap-1 lg:flex" aria-label={t('mainNav')}>
            {tabs.map((x) => link(x.id, x.label, ''))}
          </nav>
          <div className="ms-auto lg:ms-2"><HeaderControls /></div>
        </div>
        <nav className="flex overflow-x-auto border-t border-line px-2 lg:hidden" aria-label={t('mainNav')}>
          {tabs.map((x) => link(x.id, x.label, ''))}
        </nav>
      </header>

      <main key={tab} className="view-in min-h-[70vh]">
        {tab === 'home' && <HomeView go={go} />}
        {tab === 'services' && <ServicesView go={go} />}
        {tab === 'projects' && <ProjectsView />}
        {tab === 'about' && <AboutView />}
        {tab === 'contact' && <ContactView />}
      </main>
      <Footer />
      <Toast />
      </div>
      <CompanyProfile />
    </>
  )
}
