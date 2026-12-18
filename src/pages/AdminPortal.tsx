import { FileText, FolderKanban, LogOut, QrCode, Settings } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdminSettings } from '../components/admin/AdminSettings'
import { Login } from '../components/admin/Login'
import { PrintStudio } from '../components/admin/PrintStudio'
import { ProjectsManager } from '../components/admin/ProjectsManager'
import { QrStudio } from '../components/admin/QrStudio'
import { CompanyLogo } from '../components/CompanyLogo'
import { HeaderControls } from '../components/HeaderControls'
import { Toast } from '../components/Toast'
import { useApp } from '../context/AppContext'
import type { DictKey } from '../data/i18n'
import { signOut, useAdminSession } from '../lib/auth'
import { supabaseEnabled } from '../lib/supabase'

const tabs: { id: string; label: DictKey; icon: typeof FileText }[] = [
  { id: 'projects', label: 'aTabProjects', icon: FolderKanban },
  { id: 'docs', label: 'aTabDocs', icon: FileText },
  { id: 'qr', label: 'aTabQr', icon: QrCode },
  { id: 'settings', label: 'aTabSettings', icon: Settings },
]

function SetupNeeded() {
  const { t } = useApp()
  return (
    <div className="grid min-h-screen place-items-center bg-deep p-4">
      <div className="w-full max-w-md rounded-lg bg-surface p-7 shadow-2xl" role="alert">
        <h1 className="m-0 font-display text-xl font-extrabold text-heading">{t('sbMissingTitle')}</h1>
        <p className="mt-3 leading-relaxed text-ink">{t('sbMissingText')}</p>
        <Link to="/" className="mt-5 inline-block font-bold text-heading underline decoration-gold decoration-2 underline-offset-4">{t('viewSite')}</Link>
      </div>
    </div>
  )
}

export default function AdminPortal() {
  const { t, lang, company } = useApp()
  const { loading, session } = useAdminSession()
  const [tab, setTab] = useState('projects')

  // keep the portal out of search results
  useEffect(() => {
    const m = document.createElement('meta')
    m.name = 'robots'
    m.content = 'noindex,nofollow'
    document.head.appendChild(m)
    return () => m.remove()
  }, [])

  if (!supabaseEnabled) return <SetupNeeded />
  if (loading) return <div className="grid min-h-screen place-items-center bg-deep text-on-deep/80" role="status">{t('loadingLabel')}</div>
  if (!session) return <Login />

  return (
    <div className="print-host min-h-screen bg-paper">
      <header className="border-b border-line bg-deep text-on-deep print:hidden">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <CompanyLogo className="h-12 w-auto shrink-0" tone="deep" />
          <div className="min-w-0 leading-tight">
            <p className="m-0 truncate font-display font-extrabold">{t('adminTitle')}</p>
            <p className="m-0 truncate text-xs text-on-deep/70">{lang === 'ar' ? company.nameAr : company.nameEn}</p>
          </div>
          <div className="ms-auto flex items-center gap-2 text-sm font-bold">
            <Link to="/" className="rounded-md px-3 py-2 hover:bg-on-deep/10">{t('viewSite')}</Link>
            <HeaderControls onDark />
            <button
              onClick={() => void signOut()}
              className="flex items-center gap-2 rounded-md bg-on-deep/10 px-3 py-2 hover:bg-on-deep/20"
            >
              <LogOut size={16} aria-hidden /> {t('logout')}
            </button>
          </div>
        </div>
        <nav role="tablist" aria-label={t('adminTitle')} className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-3 sm:px-5">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              id={`adm-${id}`}
              aria-selected={tab === id}
              aria-controls="adm-panel"
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-2 border-b-[3px] px-4 py-3 font-display text-[15px] font-bold ${tab === id ? 'border-gold text-on-deep' : 'border-transparent text-on-deep/65 hover:text-on-deep'}`}
            >
              <Icon size={18} aria-hidden /> {t(label)}
            </button>
          ))}
        </nav>
      </header>

      <main id="adm-panel" role="tabpanel" aria-labelledby={`adm-${tab}`} className="print-host mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {tab === 'projects' && <ProjectsManager />}
        {tab === 'docs' && <PrintStudio />}
        {tab === 'qr' && <QrStudio />}
        {tab === 'settings' && <AdminSettings />}
      </main>
      <Toast />
    </div>
  )
}
