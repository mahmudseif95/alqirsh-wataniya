import { Lock, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import { signIn } from '../../lib/auth'
import { CompanyLogo } from '../CompanyLogo'
import { HeaderControls } from '../HeaderControls'

export function Login() {
  const { t, lang, company } = useApp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    const r = await signIn(email, password)
    // on success the session listener in AdminPortal swaps this screen out
    if (!r.ok) {
      setErr(r.invalid ? t('pinWrong') : `${t('signInError')}: ${r.message}`)
      setPassword('')
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-deep p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-lg bg-surface p-7 shadow-2xl" aria-labelledby="login-h">
        <div className="flex items-center gap-3">
          <CompanyLogo className="h-16 w-auto shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="m-0 truncate font-display font-extrabold text-heading">{lang === 'ar' ? company.nameAr : company.nameEn}</p>
            <p id="login-h" className="m-0 text-sm text-steel">{t('adminLogin')}</p>
          </div>
        </div>
        <p className="m-0 mt-4 text-sm text-steel">{t('adminLoginHint')}</p>

        <label className="field-label mt-4" htmlFor="adm-email">{t('emailLabel')}</label>
        <div className="relative">
          <Mail size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-steel" aria-hidden />
          <input id="adm-email" type="email" autoComplete="username" autoFocus required dir="ltr" className="field !ps-9" value={email} onChange={(e) => { setEmail(e.target.value); setErr('') }} />
        </div>

        <label className="field-label mt-4" htmlFor="adm-pass">{t('passwordLabel')}</label>
        <div className="relative">
          <Lock size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-steel" aria-hidden />
          <input
            id="adm-pass"
            type="password"
            autoComplete="current-password"
            required
            dir="ltr"
            className="field !ps-9"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setErr('') }}
            aria-invalid={!!err}
            aria-describedby={err ? 'adm-err' : undefined}
          />
        </div>
        {err && <p id="adm-err" role="alert" className="mt-2 font-bold text-red-700 dark:text-red-300">{err}</p>}
        <button type="submit" disabled={busy || !email || !password} className="mt-5 w-full rounded-md bg-gold px-5 py-3 font-display text-[15px] font-extrabold text-navy hover:bg-gold-hover disabled:opacity-60">
          {busy ? t('signingIn') : t('enter')}
        </button>
        <div className="mt-5 flex justify-between text-sm font-bold">
          <Link to="/" className="text-heading underline decoration-gold decoration-2 underline-offset-4">{t('viewSite')}</Link>
          <HeaderControls />
        </div>
      </form>
    </div>
  )
}
