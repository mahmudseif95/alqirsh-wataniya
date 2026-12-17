import type { DictKey } from '../data/i18n'
import { Iso } from './Iso'
import { useApp } from '../context/AppContext'

const legend: DictKey[] = ['dLuminaire', 'dPole', 'dFuse', 'dBase', 'dEarth', 'dCable', 'dTape', 'dSand']

function Callout({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="11" fill="#C89D3C" />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0B1D3A" fontFamily="Plus Jakarta Sans, sans-serif">
        {n}
      </text>
    </g>
  )
}

/** Engineering section drawing of the company's core job: an 8 m pole and what lies underground. */
export function PoleDrawing() {
  const { t } = useApp()
  const w = 'rgba(255,255,255,.88)'
  const dim = '#C89D3C'
  return (
    <figure className="m-0">
      <svg viewBox="0 0 640 610" role="img" aria-label={t('drawingAlt')} className="block h-auto w-full" style={{ direction: 'ltr' }}>
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="#fff" strokeOpacity=".06" />
          </pattern>
          <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="9" stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" />
          </pattern>
          <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fill="#C89D3C" fillOpacity=".7" />
          </pattern>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#C89D3C" stopOpacity=".38" />
            <stop offset="1" stopColor="#C89D3C" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="640" height="610" fill="url(#grid)" />

        {/* ===== elevation ===== */}
        <path d="M172 90 L120 500 L240 500 Z" fill="url(#beam)" />
        <line x1="40" y1="500" x2="250" y2="500" stroke={w} strokeWidth="2" />
        <g className="draw-line" fill="none" stroke={w} strokeWidth="2">
          <path d="M116 500 L118 112 L122 112 L124 500" />
          <path d="M120 112 C120 90 132 82 162 82" />
        </g>
        <rect x="150" y="76" width="44" height="12" rx="3" fill="#C89D3C" />
        <rect x="108" y="500" width="25" height="50" fill="url(#hatch)" stroke={w} strokeWidth="1.6" />
        {/* vertical dimension: 8 m */}
        <g stroke={dim} strokeWidth="1.4" fill={dim}>
          <line x1="64" y1="82" x2="64" y2="500" />
          <line x1="56" y1="82" x2="72" y2="82" />
          <line x1="56" y1="500" x2="72" y2="500" />
          <line x1="72" y1="82" x2="150" y2="82" strokeDasharray="3 4" strokeOpacity=".5" />
          <text x="52" y="296" fontSize="15" fontWeight="700" stroke="none" textAnchor="middle" transform="rotate(-90 52 296)" fontFamily="Plus Jakarta Sans, sans-serif">
            8.00 m
          </text>
        </g>
        <Callout x={178} y={62} n={1} />
        <Callout x={168} y={290} n={2} />
        <line x1="157" y1="290" x2="121" y2="290" stroke={w} strokeWidth="1" />

        {/* focus ring + leader to the detail */}
        <circle cx="120" cy="528" r="36" fill="none" stroke={dim} strokeWidth="1.4" strokeDasharray="5 4" />
        <path d="M153 512 L290 440" stroke={dim} strokeWidth="1.2" strokeDasharray="5 4" fill="none" />

        {/* ===== detail ===== */}
        <rect x="290" y="262" width="334" height="334" rx="4" fill="#fff" fillOpacity=".03" stroke={w} strokeOpacity=".5" strokeDasharray="6 5" />
        <text x="304" y="288" fontSize="14" fontWeight="700" fill={w} fontFamily="Cairo, Plus Jakarta Sans, sans-serif">
          {t('drawingDetail')}
        </text>
        <rect x="291" y="380" width="332" height="215" fill="#fff" fillOpacity=".05" />
        <line x1="291" y1="380" x2="623" y2="380" stroke={w} strokeWidth="2" />
        {/* pole above ground + fuse box */}
        <g className="draw-line" fill="none" stroke={w} strokeWidth="2">
          <rect x="385" y="300" width="20" height="80" />
          <rect x="360" y="380" width="70" height="140" />
        </g>
        <rect x="360" y="380" width="70" height="140" fill="url(#hatch)" />
        <rect x="407" y="322" width="18" height="28" rx="2" fill="#C89D3C" fillOpacity=".25" stroke="#C89D3C" strokeWidth="2" />
        {/* sand bed under base and around cable */}
        <rect x="350" y="520" width="90" height="16" fill="url(#dots)" stroke="#C89D3C" strokeOpacity=".6" />
        <rect x="430" y="456" width="193" height="28" fill="url(#dots)" stroke="#C89D3C" strokeOpacity=".6" />
        {/* cable + tape + earth rod */}
        <path d="M430 470 H623" stroke="#C89D3C" strokeWidth="4" fill="none" />
        <line x1="430" y1="428" x2="623" y2="428" stroke="#C89D3C" strokeWidth="5" strokeDasharray="10 6" />
        <line x1="528" y1="372" x2="528" y2="566" stroke={w} strokeWidth="3.5" />
        <rect x="522" y="372" width="12" height="7" fill="#C89D3C" />
        <text x="395" y="507" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff" fontFamily="Plus Jakarta Sans, sans-serif" stroke="#0B1D3A" strokeWidth="3" paintOrder="stroke">
          50×50×100 cm
        </text>
        <Callout x={446} y={336} n={3} />
        <Callout x={395} y={430} n={4} />
        <Callout x={552} y={540} n={5} />
        <Callout x={590} y={500} n={6} />
        <Callout x={590} y={408} n={7} />
        <Callout x={395} y={558} n={8} />
      </svg>
      <figcaption className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[13px] leading-snug text-white/85 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4">
        {legend.map((k, i) => (
          <div key={k} className="flex items-start gap-2">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold font-latin text-[11px] font-extrabold text-navy">{i + 1}</span>
            <span><Iso>{t(k)}</Iso></span>
          </div>
        ))}
      </figcaption>
    </figure>
  )
}
