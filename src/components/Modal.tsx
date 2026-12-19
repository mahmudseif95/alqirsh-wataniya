import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useApp } from '../context/AppContext'
import { useBodyScrollLock } from '../lib/scrollLock'

interface Props {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}

export function Modal({ title, onClose, children, footer, wide }: Props) {
  const { t } = useApp()
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useBodyScrollLock()
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current()
    document.addEventListener('keydown', onKey)
    // preventScroll: focusing must never move the page behind the overlay
    ref.current?.focus({ preventScroll: true })
    return () => {
      document.removeEventListener('keydown', onKey)
      prev?.focus?.({ preventScroll: true })
    }
  }, [])

  // rendered in a portal on <body>: no ancestor transform/animation can turn `fixed` into "relative to the page"
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/60 p-3 backdrop-blur-sm print:hidden"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-lg bg-surface shadow-2xl outline-none ${wide ? 'max-w-3xl' : 'max-w-xl'}`}
      >
        <div className="flex items-center justify-between border-b border-line bg-deep px-5 py-3 text-on-deep">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button onClick={onClose} className="grid size-9 place-items-center rounded-md hover:bg-on-deep/15" aria-label={t('close')}>
            <X size={20} aria-hidden />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3 border-t border-line bg-paper px-5 py-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
