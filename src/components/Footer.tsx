import { Lock } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export function Footer() {
  const { t } = useApp()
  return (
    <footer className="bg-deep py-8 text-center text-sm text-on-deep/80 print:hidden">
      <p className="m-0 flex flex-wrap items-center justify-center gap-x-2 px-4">
        <span dir="rtl">شركة القرش الوطنية للمقاولات العامة</span>
        <bdi dir="ltr">© 2026 | Powered by Zolfa Tech Est.</bdi>
        <Link to="/admin" aria-label={t('adminLock')} title={t('adminLock')} className="ms-1 inline-grid size-6 place-items-center rounded text-on-deep/50 hover:text-on-deep">
          <Lock size={13} aria-hidden />
        </Link>
      </p>
    </footer>
  )
}
