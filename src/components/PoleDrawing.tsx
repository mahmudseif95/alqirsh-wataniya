import type { CSSProperties } from 'react'
import type { DictKey } from '../data/i18n'
import { Iso } from './Iso'
import { useApp } from '../context/AppContext'

const legend: DictKey[] = ['dLuminaire', 'dPole', 'dFuse', 'dBase', 'dEarth', 'dCable', 'dTape', 'dSand']

/* Every colour comes from the `--pd-*` variables declared on `.pole-svg` in index.css, so the drawing follows the theme. */
const accentFill: CSSProperties = { fill: 'var(--pd-accent)' }
const accentStroke: CSSProperties = { stroke: 'var(--pd-accent)' }
const dimStyle: CSSProperties = { stroke: 'var(--pd-dim)', fill: 'var(--pd-dim)' }
const dimStroke: CSSProperties = { stroke: 'var(--pd-dim)' }
const dash = (n: number): CSSProperties => ({ ['--pd-dash' as string]: `${n}px` })

function Callout({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="11" style={accentFill} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0B1D3A" fontFamily="Plus Jakarta Sans, sans-serif">
        {n}
      </text>
    </g>
  )
}

/** Hatched concrete block: the hatch lines drift one period and a soft band scans down the block (both clipped to it). */
function Foundation({ id, x, y, w, h }: { id: string; x: number; y: number; w: number; h: number }) {
  const band = Math.round(h * 0.35)
  const scan = { ['--pd-band' as string]: `${band}px`, ['--pd-travel' as string]: `${h}px` } as CSSProperties
  return (
    <>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g className="pd-hatch-shift">
          <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} fill="url(#hatch)" />
        </g>
        <rect className="pd-scan" x={x} y={y - band} width={w} height={band} fill="url(#scan)" style={scan} />
      </g>
    </>
  )
}

/** Engineering section drawing of the company's core job: an 8 m pole and what lies underground. */
export function PoleDrawing() {
  const { t } = useApp()
  return (
    <figure className="m-0">
      <svg viewBox="0 0 640 610" role="img" aria-label={t('drawingAlt')} className="pole-svg block h-auto w-full" style={{ direction: 'ltr' }}>
        <defs>
          <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" style={{ stroke: 'var(--pd-grid)' }} />
          </pattern>
          <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="9" strokeWidth="1.2" style={{ stroke: 'var(--pd-hatch)' }} />
          </pattern>
          <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1" fillOpacity=".7" style={accentFill} />
          </pattern>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--pd-accent)', stopOpacity: 'var(--pd-beam-op)' }} />
            <stop offset="1" style={{ stopColor: 'var(--pd-accent)', stopOpacity: 0 }} />
          </linearGradient>
          <radialGradient id="glow">
            <stop offset="0" style={{ stopColor: 'var(--pd-accent)', stopOpacity: 'var(--pd-glow-op)' }} />
            <stop offset="1" style={{ stopColor: 'var(--pd-accent)', stopOpacity: 0 }} />
          </radialGradient>
          <linearGradient id="scan" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--pd-accent)', stopOpacity: 0 }} />
            <stop offset="1" style={{ stopColor: 'var(--pd-accent)', stopOpacity: 0.4 }} />
          </linearGradient>
        </defs>
        <rect width="640" height="610" fill="url(#grid)" />

        {/* ===== elevation ===== */}
        <path className="pd-beam" d="M172 90 L120 500 L240 500 Z" fill="url(#beam)" />
        <line x1="40" y1="500" x2="250" y2="500" stroke="currentColor" strokeWidth="2" />
        <g className="draw-line" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M116 500 L118 112 L122 112 L124 500" />
          <path d="M120 112 C120 90 132 82 162 82" />
        </g>
        <ellipse className="pd-glow" cx="172" cy="84" rx="46" ry="24" fill="url(#glow)" />
        <rect x="150" y="76" width="44" height="12" rx="3" style={accentFill} />
        <Foundation id="fnd-small" x={108} y={500} w={25} h={50} />
        <rect x="108" y="500" width="25" height="50" fill="none" stroke="currentColor" strokeWidth="1.6" />
        {/* vertical dimension: 8 m */}
        <g strokeWidth="1.4" style={dimStyle}>
          <line x1="64" y1="82" x2="64" y2="500" />
          <line x1="56" y1="82" x2="72" y2="82" />
          <line x1="56" y1="500" x2="72" y2="500" />
          <line className="pd-flow" x1="72" y1="82" x2="150" y2="82" strokeDasharray="3 4" strokeOpacity=".6" style={{ ...dimStroke, ...dash(7) }} />
          <text x="52" y="296" fontSize="15" fontWeight="700" stroke="none" textAnchor="middle" transform="rotate(-90 52 296)" fontFamily="Plus Jakarta Sans, sans-serif">
            8.00 m
          </text>
        </g>
        <Callout x={178} y={62} n={1} />
        <Callout x={168} y={290} n={2} />
        <line x1="157" y1="290" x2="121" y2="290" stroke="currentColor" strokeWidth="1" />

        {/* focus ring + leader to the detail */}
        <circle className="pd-flow pd-flow-slow" cx="120" cy="528" r="36" fill="none" strokeWidth="1.4" strokeDasharray="5 4" style={{ ...dimStroke, ...dash(9) }} />
        <path className="pd-flow pd-flow-slow" d="M153 512 L290 440" strokeWidth="1.2" strokeDasharray="5 4" fill="none" style={{ ...dimStroke, ...dash(9) }} />

        {/* ===== detail ===== */}
        <rect x="290" y="262" width="334" height="334" rx="4" fill="currentColor" fillOpacity=".04" stroke="currentColor" strokeOpacity=".5" strokeDasharray="6 5" />
        <text x="304" y="288" fontSize="14" fontWeight="700" fill="currentColor" fontFamily="Cairo, Plus Jakarta Sans, sans-serif">
          {t('drawingDetail')}
        </text>
        <rect x="291" y="380" width="332" height="215" fill="currentColor" fillOpacity=".06" />
        <line x1="291" y1="380" x2="623" y2="380" stroke="currentColor" strokeWidth="2" />
        {/* pole above ground + fuse box */}
        <g className="draw-line" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="385" y="300" width="20" height="80" />
          <rect x="360" y="380" width="70" height="140" />
        </g>
        <Foundation id="fnd-big" x={360} y={380} w={70} h={140} />
        <rect x="407" y="322" width="18" height="28" rx="2" fillOpacity=".25" strokeWidth="2" style={{ ...accentFill, ...accentStroke }} />
        {/* sand bed under base and around cable */}
        <rect x="350" y="520" width="90" height="16" fill="url(#dots)" strokeOpacity=".6" style={accentStroke} />
        <rect x="430" y="456" width="193" height="28" fill="url(#dots)" strokeOpacity=".6" style={accentStroke} />
        {/* cable (with a pulse running along it) + tape + earth rod */}
        <path d="M430 470 H623" strokeWidth="4" fill="none" style={accentStroke} />
        <path className="pd-flow" d="M430 470 H623" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeDasharray="5 19" strokeOpacity=".75" style={{ stroke: 'var(--color-deep)', ...dash(24) }} />
        <line className="pd-flow" x1="430" y1="428" x2="623" y2="428" strokeWidth="5" strokeDasharray="10 6" style={{ ...accentStroke, ...dash(16) }} />
        <line x1="528" y1="372" x2="528" y2="566" stroke="currentColor" strokeWidth="3.5" />
        <rect x="522" y="372" width="12" height="7" style={accentFill} />
        <text x="395" y="507" textAnchor="middle" fontSize="12" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif" strokeWidth="3" paintOrder="stroke" style={{ fill: 'var(--color-on-deep)', stroke: 'var(--color-deep)' }}>
          50×50×100 cm
        </text>
        <Callout x={446} y={336} n={3} />
        <Callout x={395} y={430} n={4} />
        <Callout x={552} y={540} n={5} />
        <Callout x={590} y={500} n={6} />
        <Callout x={590} y={408} n={7} />
        <Callout x={395} y={558} n={8} />
      </svg>
      <figcaption className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-[13px] leading-snug text-on-deep/85 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-4">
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
