import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { sar } from '../../lib/format'
import { Iso } from '../Iso'

/**
 * Click-to-edit fields for the A4 sheets.
 *
 * Idle, a field renders exactly what is printed (same markup, dimension strings isolated). On focus it
 * swaps to a plain-text contentEditable (or an <input> for numbers/dates) that looks the same, with only
 * a screen-only highlight (`.ed` in index.css, removed under @media print). The value always lives in the
 * document's state, so the sidebar form and the sheet stay in sync both ways.
 */

const fmtDay = (d: string) => (d ? d.replaceAll('-', '/') : '')

interface EdProps {
  value: string
  onChange: (v: string) => void
  /** Enter inserts a line break instead of leaving the field */
  multiline?: boolean
  /** show as a block (own line) rather than inline */
  block?: boolean
  /** codes / numbers: skip the dimension isolation */
  plain?: boolean
  dir?: 'ltr' | 'rtl' | 'auto'
  placeholder?: string
  label?: string
  className?: string
  style?: CSSProperties
  /** when set, Enter calls this instead of leaving the field (list items) */
  onEnter?: () => void
  /** Backspace in an empty field */
  onBackspaceEmpty?: () => void
  /** incrementing number: starts editing when it changes to a truthy value */
  focusSignal?: number
}

export function Ed({ value, onChange, multiline, block, plain, dir, placeholder = '…', label, className = '', style, onEnter, onBackspaceEmpty, focusSignal }: EdProps) {
  const [editing, setEditing] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)
  const seed = useRef(value)
  seed.current = value

  useEffect(() => {
    if (focusSignal) setEditing(true)
  }, [focusSignal])

  // entering edit mode: put the current text in, focus and place the caret at the end
  useLayoutEffect(() => {
    const el = ref.current
    if (!editing || !el) return
    el.textContent = seed.current
    el.focus({ preventScroll: true })
    const sel = window.getSelection()
    const r = document.createRange()
    r.selectNodeContents(el)
    r.collapse(false)
    sel?.removeAllRanges()
    sel?.addRange(r)
  }, [editing])

  const cls = `ed ${block ? 'ed-block' : ''} ${multiline ? 'ed-multi' : ''} ${className}`
  const common = { dir, 'data-ph': placeholder, 'aria-label': label, role: 'textbox', 'aria-multiline': multiline || undefined, style } as const

  if (!editing) {
    return (
      <span key="view" {...common} className={cls} tabIndex={0} onFocus={() => setEditing(true)}>
        {value ? (plain ? value : <Iso>{value}</Iso>) : null}
      </span>
    )
  }

  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === 'Escape') return e.currentTarget.blur()
    if (e.key === 'Enter' && !e.shiftKey && (!multiline || onEnter)) {
      e.preventDefault()
      if (onEnter) onEnter()
      else e.currentTarget.blur()
    }
    if (e.key === 'Backspace' && onBackspaceEmpty && !(e.currentTarget.textContent ?? '').length) {
      e.preventDefault()
      onBackspaceEmpty()
    }
  }

  return (
    <span
      key="edit"
      {...common}
      ref={ref}
      className={`${cls} ed-on`}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      spellCheck={false}
      onInput={(e) => onChange(e.currentTarget.textContent ?? '')}
      onBlur={() => setEditing(false)}
      onKeyDown={onKeyDown}
      onPaste={(e) => {
        // always paste plain text (also where plaintext-only is not honoured)
        e.preventDefault()
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\r/g, ''))
      }}
    />
  )
}

/** "1,250.50", "١٢٣", "12." -> number (0 when not a number). */
export function parseNum(s: string): number {
  const ascii = s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٫/g, '.').replace(/[,٬\s]/g, '')
  const n = Number(ascii)
  return Number.isFinite(n) ? n : 0
}

interface NumProps {
  value: number
  onChange: (v: number) => void
  format?: (n: number) => string
  className?: string
  style?: CSSProperties
  label?: string
}

export function EdNum({ value, onChange, format = sar, className = '', style, label }: NumProps) {
  const [editing, setEditing] = useState(false)
  const cls = `ed num ${className}`
  if (!editing) {
    return (
      <span key="view" className={cls} style={style} aria-label={label} role="textbox" tabIndex={0} onFocus={() => setEditing(true)}>
        {format(value)}
      </span>
    )
  }
  return (
    <input
      key="edit"
      className={`${cls} ed-on ed-input`}
      style={style}
      aria-label={label}
      dir="ltr"
      inputMode="decimal"
      defaultValue={String(value)}
      autoFocus
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => onChange(parseNum(e.target.value))}
      onBlur={() => setEditing(false)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === 'Escape') && e.currentTarget.blur()}
    />
  )
}

interface DateProps {
  /** YYYY-MM-DD, or YYYY-MM-DDTHH:mm when withTime */
  value: string
  onChange: (v: string) => void
  withTime?: boolean
  className?: string
  label?: string
}

export function EdDate({ value, onChange, withTime, className = '', label }: DateProps) {
  const [editing, setEditing] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const cls = `ed num ${className}`
  useEffect(() => {
    if (!editing) return
    try {
      input.current?.showPicker()
    } catch {
      /* the browser refused (no user gesture): the field is still typeable */
    }
  }, [editing])
  if (!editing) {
    const text = value ? `${fmtDay(value.slice(0, 10))}${withTime ? ` ${value.slice(11, 16)}` : ''}` : ''
    return (
      <span key="view" className={cls} data-ph="yyyy/mm/dd" aria-label={label} role="textbox" tabIndex={0} onFocus={() => setEditing(true)}>
        {text}
      </span>
    )
  }
  return (
    <input
      key="edit"
      ref={input}
      type={withTime ? 'datetime-local' : 'date'}
      className={`${cls} ed-on ed-input ed-date`}
      aria-label={label}
      dir="ltr"
      value={value}
      autoFocus
      onChange={(e) => onChange(e.target.value)}
      onBlur={() => setEditing(false)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === 'Escape') && e.currentTarget.blur()}
    />
  )
}
