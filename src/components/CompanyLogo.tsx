import { useApp } from '../context/AppContext'
import { useLogoPng } from '../lib/logo'
import { logoInner } from './brandMarkup'

interface Props {
  /** fixed pixel size; omit to size with className (e.g. "h-14 md:h-16 w-auto") */
  size?: number
  /** "dark" = for navy backgrounds (white fin) */
  tone?: 'light' | 'dark'
  className?: string
}

/**
 * Logo resolution order: logo uploaded in admin settings, then /assets/logo.png,
 * then the geometric SVG mark (shark fin inside a steel arch), so no broken image ever renders.
 */
export function CompanyLogo({ size, tone = 'light', className }: Props) {
  const { company, lang, theme } = useApp()
  const png = useLogoPng()
  const alt = lang === 'ar' ? company.nameAr : company.nameEn
  const src = company.logo || png
  const box = size ? { width: size, height: size } : undefined
  if (src) {
    // The supplied artwork is navy + gold on a transparent background: on navy surfaces
    // (dark tone, or dark theme) it sits on a white plate so it never disappears.
    const plate = tone === 'dark' || theme === 'dark' ? ' rounded-lg bg-white p-1' : ''
    return <img src={src} alt={alt} decoding="async" className={`${className ?? ''}${plate}`} style={{ objectFit: 'contain', ...box }} {...box} />
  }
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox="0 0 64 64"
      className={className}
      style={{ aspectRatio: '1 / 1', ...box }}
      {...box}
      dangerouslySetInnerHTML={{ __html: logoInner(tone === 'dark' ? '#FFFFFF' : '#0B1D3A', '#C89D3C') }}
    />
  )
}
