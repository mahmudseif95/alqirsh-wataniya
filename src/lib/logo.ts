import { useEffect, useState } from 'react'

export const LOGO_PNG = '/assets/logo.png'

let probe: Promise<boolean> | null = null

/** True when public/assets/logo.png really exists (a missing file never decodes as an image, even on SPA rewrites). */
export function logoPngExists(): Promise<boolean> {
  probe ??= new Promise((res) => {
    const img = new Image()
    img.onload = () => res(img.naturalWidth > 0)
    img.onerror = () => res(false)
    img.src = LOGO_PNG
  })
  return probe
}

/** Returns the PNG path once it is known to exist, otherwise null (callers fall back to the SVG mark). */
export function useLogoPng(): string | null {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let live = true
    logoPngExists().then((v) => live && setOk(v))
    return () => {
      live = false
    }
  }, [])
  return ok ? LOGO_PNG : null
}
