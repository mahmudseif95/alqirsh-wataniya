import QRCode from 'qrcode'
import type { Company } from '../types'
import { effectiveSiteUrl } from './format'
import { logoMarkup } from '../components/brandMarkup'
import { LOGO_PNG, logoPngExists } from './logo'

export const qrDataUrl = (text: string, width = 512, dark = '#0B1D3A', light = '#FFFFFF') =>
  QRCode.toDataURL(text, { errorCorrectionLevel: 'M', margin: 1, width, color: { dark, light } })

/** ASCII-only vCard so the payload stays small and always fits a QR code. */
export function buildVCard(c: Company): string {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:;${c.nameEn};;;`,
    `FN:${c.nameEn}`,
    `ORG:${c.nameEn}`,
    'TITLE:General Contracting',
    c.phone && `TEL;TYPE=WORK,VOICE:${c.phone}`,
    c.phone2 && `TEL;TYPE=WORK,VOICE:${c.phone2}`,
    `EMAIL;TYPE=WORK:${c.email}`,
    c.email2 && `EMAIL;TYPE=WORK:${c.email2}`,
    `URL:${effectiveSiteUrl(c)}`,
    `ADR;TYPE=WORK:;;${c.buildingNo} ${c.streetEn};${c.cityEn};;${c.postal};Saudi Arabia`,
    `NOTE:CR ${c.cr} / VAT ${c.vat} / National Address ${c.shortAddress}`,
    'END:VCARD',
  ]
  return lines.filter(Boolean).join('\n').replace(/[^\x20-\x7E\n]/g, '')
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.crossOrigin = 'anonymous' // remote (Supabase) logos must not taint the canvas
    img.onload = () => res(img)
    img.onerror = () => rej(new Error('image load failed'))
    img.src = src
  })
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Draws the printable corporate QR card (1080×1520 PNG) and returns it as a data URL. */
export async function renderQrCard(c: Company, payload: string, caption: { scan: string; sub: string }): Promise<string> {
  await Promise.all([
    document.fonts.load('800 56px Cairo'),
    document.fonts.load('600 30px "Plus Jakarta Sans"'),
    document.fonts.load('500 30px Tajawal'),
  ]).catch(() => undefined)

  const W = 1080
  const H = 1520
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')!

  ctx.fillStyle = '#0B1D3A'
  ctx.fillRect(0, 0, W, H)
  // gold keyline
  ctx.strokeStyle = '#C89D3C'
  ctx.lineWidth = 4
  roundRect(ctx, 28, 28, W - 56, H - 56, 28)
  ctx.stroke()

  // logo: uploaded logo, then /assets/logo.png, then the SVG mark
  const svgSrc = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(logoMarkup({ fin: '#FFFFFF', arch: '#C89D3C', size: 520 }))
  const candidates = [c.logo, (await logoPngExists()) ? LOGO_PNG : '', svgSrc].filter(Boolean)
  for (const src of candidates) {
    try {
      const img = await loadImage(src)
      const box = 260
      const r = Math.min(box / img.width, box / img.height)
      const w = img.width * r
      const h = img.height * r
      ctx.drawImage(img, (W - w) / 2, 70 + (box - h) / 2, w, h)
      break
    } catch {
      /* try the next candidate */
    }
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#FFFFFF'
  ctx.direction = 'rtl'
  ctx.font = '800 54px Cairo, Tajawal, sans-serif'
  ctx.fillText(c.nameAr, W / 2, 400)
  ctx.direction = 'ltr'
  ctx.fillStyle = '#C89D3C'
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(c.nameEn, W / 2, 454)

  // QR on white plate
  const plate = 780
  const px = (W - plate) / 2
  const py = 510
  ctx.fillStyle = '#FFFFFF'
  roundRect(ctx, px, py, plate, plate, 28)
  ctx.fill()
  const qr = await loadImage(await qrDataUrl(payload, 1000))
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(qr, px + 30, py + 30, plate - 60, plate - 60)

  ctx.fillStyle = '#FFFFFF'
  ctx.direction = 'ltr'
  ctx.font = '700 40px Cairo, Tajawal, sans-serif'
  ctx.fillText(caption.scan, W / 2, 1352)
  ctx.fillStyle = 'rgba(255,255,255,.65)'
  ctx.font = '500 28px "Plus Jakarta Sans", Tajawal, sans-serif'
  ctx.fillText(caption.sub, W / 2, 1398)
  ctx.fillStyle = '#C89D3C'
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif'
  ctx.fillText(`CR ${c.cr}  |  VAT ${c.vat}  |  ${c.shortAddress}`, W / 2, 1455)

  return cv.toDataURL('image/png')
}
