const enc = new TextEncoder()

function tlv(tag: number, value: string): Uint8Array {
  const bytes = enc.encode(value)
  if (bytes.length > 255) throw new Error('ZATCA TLV value too long')
  return Uint8Array.from([tag, bytes.length, ...bytes])
}

/** ZATCA phase-1 simplified/standard invoice QR payload: TLV tags 1–5, Base64 encoded. */
export function zatcaBase64(p: {
  seller: string
  vat: string
  timestamp: string // ISO 8601, e.g. 2026-01-31T10:30:00Z
  total: string // invoice total incl. VAT
  vatAmount: string
}): string {
  const parts = [tlv(1, p.seller), tlv(2, p.vat), tlv(3, p.timestamp), tlv(4, p.total), tlv(5, p.vatAmount)]
  const all = new Uint8Array(parts.reduce((n, a) => n + a.length, 0))
  let o = 0
  for (const a of parts) {
    all.set(a, o)
    o += a.length
  }
  let bin = ''
  all.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin)
}
