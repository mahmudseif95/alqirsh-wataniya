import { useApp } from '../context/AppContext'
import { logoInner } from './brandMarkup'

interface Props {
  size?: number
  ink?: string
  className?: string
  rotate?: number
}

/** Circular blue company stamp. Text runs on two arcs so Arabic and Latin both read upright. */
export function CompanyStamp({ size = 130, ink = '#1B3FA0', className, rotate = -9 }: Props) {
  const { company } = useApp()
  const id = `stamp-${size}`
  return (
    <svg
      role="img"
      aria-label={`${company.nameAr} — ${company.cr}`}
      width={size}
      height={size}
      viewBox="0 0 240 240"
      className={className}
      style={{ transform: `rotate(${rotate}deg)`, mixBlendMode: 'multiply' }}
    >
      <defs>
        {/* top arc: left → right over the top (clockwise) */}
        <path id={`${id}-top`} d="M 44.8 147.4 A 80 80 0 1 1 195.2 147.4" />
        {/* bottom arc: left → right under the bottom (counter-clockwise) */}
        <path id={`${id}-bot`} d="M 26 154.2 A 100 100 0 0 0 214 154.2" />
      </defs>
      <g fill="none" stroke={ink}>
        <circle cx="120" cy="120" r="114" strokeWidth="5" />
        <circle cx="120" cy="120" r="106" strokeWidth="1.5" />
        <circle cx="120" cy="120" r="64" strokeWidth="2" />
      </g>
      <g fill={ink}>
        <text fontFamily="Cairo, Tajawal, sans-serif" fontWeight={800} fontSize="14.5" textAnchor="middle" direction="rtl">
          <textPath href={`#${id}-top`} startOffset="50%">
            {`شركة القرش الوطنية - س.ت: ${company.cr}`}
          </textPath>
        </text>
        <text fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight={800} fontSize="14" letterSpacing="0.6" textAnchor="middle">
          <textPath href={`#${id}-bot`} startOffset="50%">
            ALQIRSH ALWATANIYA .CO
          </textPath>
        </text>
        <text x="33" y="158" fontSize="12" textAnchor="middle">★</text>
        <text x="207" y="158" fontSize="12" textAnchor="middle">★</text>
      </g>
      <g transform="translate(88 70) scale(1)" >
        <g transform="scale(1)" dangerouslySetInnerHTML={{ __html: logoInner(ink, ink) }} />
      </g>
      <text x="120" y="152" textAnchor="middle" fill={ink} fontFamily="Cairo, sans-serif" fontWeight={800} fontSize="15">
        {company.cityAr}
      </text>
      <text x="120" y="170" textAnchor="middle" fill={ink} fontFamily="'Plus Jakarta Sans', sans-serif" fontWeight={700} fontSize="10" letterSpacing="1.5">
        KSA
      </text>
    </svg>
  )
}
