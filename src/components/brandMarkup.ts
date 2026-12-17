/** Shared SVG source for the logo mark: used by <CompanyLogo/> and by the canvas QR card. */
export interface LogoColors {
  fin?: string
  arch?: string
  size?: number
}

export const logoInner = (fin: string, arch: string) => `
  <path d="M9 58V35a23 23 0 0 1 46 0v23" fill="none" stroke="${arch}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M15 58V35a17 17 0 0 1 34 0v23" fill="none" stroke="${arch}" stroke-width="1.4" stroke-dasharray="2.2 3.2" opacity=".75"/>
  <path d="M21 58C24 42 30 26 40 14c-1 14 0 30 7 44z" fill="${fin}"/>
  <path d="M27 58c1-9 4-17 8-24" fill="none" stroke="${arch}" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M5 58.5h54" stroke="${arch}" stroke-width="2.4" stroke-linecap="round"/>`

export function logoMarkup({ fin = '#0B1D3A', arch = '#C89D3C', size = 64 }: LogoColors = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">${logoInner(fin, arch)}</svg>`
}
