import { useEffect } from 'react'

let locks = 0
let saved = { overflow: '', paddingRight: '' }

/**
 * Locks page scrolling while an overlay is open. Ref-counted, so a lightbox opened on top of a modal
 * does not unlock the page when it closes. The scroll position is never touched (no scrollTo), and the
 * scrollbar width is compensated so the page does not shift sideways.
 */
export function useBodyScrollLock() {
  useEffect(() => {
    const body = document.body
    if (locks++ === 0) {
      saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
      const gap = window.innerWidth - document.documentElement.clientWidth
      if (gap > 0) body.style.paddingRight = `${gap}px`
      body.style.overflow = 'hidden'
    }
    return () => {
      if (--locks === 0) {
        body.style.overflow = saved.overflow
        body.style.paddingRight = saved.paddingRight
      }
    }
  }, [])
}
