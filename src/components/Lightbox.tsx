import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../context/AppContext'
import { useBodyScrollLock } from '../lib/scrollLock'

export interface MediaItem {
  type: 'image' | 'video'
  src: string
}

interface Props {
  items: MediaItem[]
  start: number
  title: string
  onClose: () => void
}

export function Lightbox({ items, start, title, onClose }: Props) {
  const { t } = useApp()
  const [i, setI] = useState(start)
  const n = items.length
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n])

  useBodyScrollLock()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation() // closes only the viewer, not the project modal underneath
        onClose()
      }
      // the viewer is always laid out left-to-right, so the arrows are literal
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [go, onClose])

  const cur = items[i]
  if (!cur) return null
  const btn = 'absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/15 text-white hover:bg-white/30'
  // portal on <body>, mounted after (so stacked above) the modal that opened it
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 print:hidden" dir="ltr">
      <div className="flex size-full flex-col">
      <div className="flex items-center justify-between gap-4 px-4 py-3 text-white">
        <p className="min-w-0 truncate font-display text-sm font-bold" dir="auto">{title}</p>
        <div className="flex items-center gap-3">
          <span className="font-latin text-sm text-white/70">{i + 1} / {n}</span>
          <button onClick={onClose} className="grid size-10 place-items-center rounded-md hover:bg-white/15" aria-label={t('close')} autoFocus>
            <X size={22} aria-hidden />
          </button>
        </div>
      </div>
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 flex items-center justify-center p-3 sm:px-20">
          {cur.type === 'image' ? (
            <img key={cur.src} src={cur.src} alt={title} className="max-h-full max-w-full object-contain" />
          ) : (
            <video key={cur.src} src={cur.src} controls autoPlay playsInline className="max-h-full max-w-full bg-black" />
          )}
        </div>
        {n > 1 && (
          <>
            <button onClick={() => go(-1)} className={`${btn} left-3`} aria-label={t('prev')}><ChevronLeft aria-hidden /></button>
            <button onClick={() => go(1)} className={`${btn} right-3`} aria-label={t('next')}><ChevronRight aria-hidden /></button>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="flex justify-center gap-2 overflow-x-auto p-3">
          {items.map((m, k) => (
            <button key={m.src} onClick={() => setI(k)} className={`h-14 w-20 shrink-0 overflow-hidden rounded border-2 ${k === i ? 'border-gold' : 'border-transparent opacity-60'}`} aria-label={`${k + 1}`}>
              {m.type === 'image' ? <img src={m.src} alt="" className="size-full object-cover" /> : <video src={m.src} className="size-full object-cover" muted preload="metadata" />}
            </button>
          ))}
        </div>
      )}
      </div>
    </div>,
    document.body,
  )
}
