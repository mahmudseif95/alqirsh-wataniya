/**
 * On Vercel a missing file under /public is answered by the SPA rewrite with index.html (status 200),
 * so a plain "does it load?" check is not enough. We check the content type instead.
 */
const cache = new Map<string, Promise<boolean>>()

export function mediaExists(url: string): Promise<boolean> {
  let p = cache.get(url)
  if (!p) {
    p = fetch(url, { method: 'HEAD' })
      .then((r) => r.ok && /^(image|video)\//.test(r.headers.get('content-type') ?? ''))
      .catch(() => false)
    cache.set(url, p)
  }
  return p
}

export async function existingOnly(urls: string[]): Promise<string[]> {
  const ok = await Promise.all(urls.map(mediaExists))
  return urls.filter((_, i) => ok[i])
}
