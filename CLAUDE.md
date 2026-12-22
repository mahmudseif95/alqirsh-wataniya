# ALQIRSH AL WATANIYA CO. — Corporate site, portfolio & A4 document center

React 19 + TypeScript + Vite + Tailwind CSS v4 (`@tailwindcss/vite`). Static SPA deployed on Vercel.

## Commands
- `npm run dev` — dev server · `npm run build` — `tsc -b && vite build` (must pass before every push)

## Architecture — two strictly separated apps in one SPA (react-router-dom)
- **`/` Public website** (`src/pages/PublicSite.tsx`): client-facing only. Five tabbed views (`src/components/public/`): Home, Services, Projects, About & credentials, Contact. Tab state lives in the URL hash (`#services`). No settings, no uploaders, no document tools here. No admin link in the navbar; only a discreet lock icon in the footer (`Footer.tsx`).
- **`/admin` Protected portal** (`src/pages/AdminPortal.tsx`, lazy-loaded so visitors never download it): Supabase Auth email + password login (`components/admin/Login.tsx`) then 4 tabs: Projects manager, A4 documents & ZATCA invoices (`PrintStudio` + `components/docs/`), QR generator, Company & admin settings.
- Never import anything from `components/admin/` or `components/docs/` into `components/public/` or `PublicSite.tsx`.
- `src/data/company.ts` seed company data · `src/data/projects.ts` static projects (missing media files are skipped by `lib/media.ts`) · `src/data/i18n.ts` all UI strings (`ar` + `en`).
- `src/context/AppContext.tsx` — language, theme, toast, and the cloud data: company settings, projects (Supabase + static seeds), partners. `cloud.loading` drives the skeleton states; `reload()` re-fetches after an admin save.
- **Supabase backend** (`src/lib/supabase.ts` client, `src/lib/cloud.ts` all queries/uploads/mapping, `src/lib/auth.ts` session hook + sign in/out + password change, `supabase/schema.sql` tables, RLS and the `project-media` bucket). Public reads are open; every write needs an authenticated user (enforced by RLS, not by the UI). Without the two env vars `supabase` is `null`: the public site shows the local seed data (`src/data/*`, plus this browser's old localStorage company/partners) and `/admin` shows a "Supabase not connected" notice.
- Data rules: the site shows cloud projects first, then the static seed projects (read-only in admin). Partners/company fall back to seed data only while the cloud tables are empty or a request fails. Project/partner files live in `project-media/projects/<id>/`, `partners/`, `branding/`; deleting or replacing removes the old files (best effort). Company fields without their own column (names, CR/VAT, address) are stored in `company_settings.extra` (jsonb). **`company_settings` is publicly readable, so everything saved there (including the optional IBAN) is public.**
- `src/lib/zatca.ts` ZATCA TLV→Base64 · `src/lib/qr.ts` QR helpers, ASCII vCard, corporate QR card PNG · `src/lib/logo.ts` logo resolution.
- `CompanyLogo`: uploaded logo → `/assets/logo.png` → built-in SVG fallback. `CompanyStamp`: circular SVG stamp.
- `Iso` wraps dimension strings (`50×50×100`, `4×25`) in an LTR isolate; use it for every Arabic string that may contain them.
- **Media auto-discovery:** `vite.config.ts` plugin exposes `virtual:project-media` (list of files in `public/projects/`, generated at build time, refreshed live in dev). `src/data/projects.ts` maps files to projects by file-name prefix with `media('paving')`. Missing files just yield empty lists (card shows a branded placeholder).
- **Company profile PDF:** `components/CompanyProfile.tsx` is a hidden 2-page A4 layout inside the public site. `lib/printProfile.ts` sets `body[data-print="profile"]`, calls `window.print()`, and the print CSS in `index.css` hides `#site` and shows the profile. Browser "Save as PDF" produces the file.
- **Project editing (admin):** built-in seed projects can be edited and deleted too. Saving an edited seed stores it as a normal cloud project and adds the seed id to `company.hiddenSeeds` (in `company_settings.extra`, so it applies to every visitor); deleting a seed only adds it to `hiddenSeeds`. `AppContext` exposes `seedProjects` (visible seeds) and `hideSeeds()`.
- **Overlays:** `Modal` and `Lightbox` render through `createPortal` into `<body>` (`fixed inset-0 z-50 flex items-center justify-center`) and lock page scroll with the ref-counted `useBodyScrollLock` (`lib/scrollLock.ts`). Never call `scrollTo` when opening/closing them.
- **A4 inline editing:** the sheets are edited directly (`components/docs/Inline.tsx`: `Ed`, `EdNum`, `EdDate`); the editing highlight (`.ed` in `index.css`) is removed in `@media print`. Footer phones/e-mails are per-print options in Print Studio (`DocOpts.contacts`). IBANs are stored without hyphens (`cleanIban` / `normalizeCompany` in `lib/format.ts`).
- **Partners:** defaults in `src/data/partners.ts`; edited in /admin > Settings (`PartnersManager`), stored in localStorage; shown by `PartnersShowcase` on Home and About.
- **Settings defaults:** phone/WhatsApp (Saudi `05xxxxxxxx`, normalised to `9665xxxxxxxx`), site URL override (empty = `window.location.origin`), quotation terms and completion checklist live in `Company` (`src/data/company.ts`) and seed new documents.
- Projects, partners, logo and settings created in `/admin` are saved to Supabase and visible to every visitor. `public/projects/` + `src/data/projects.ts` remain as static seed projects; company defaults in `src/data/company.ts`.

## Scopes & categories
- Six `CategoryId`s (`roads`, `lighting`, `excavation`, `sports`, `parks`, `general`) in `data/projects.ts` (`categories`, with full + short labels); service copy in `data/services.ts`. Legacy DB ids (`cables`, `civil`, `maintenance`) are mapped in `lib/cloud.ts`; re-run `supabase/schema.sql` to widen the category check.
- Curated site photos: `public/images/projects/*.jpg`, referenced as `/images/projects/<name>.jpg` in `data/projects.ts` (`photo()`). Raw dumps (`site-photos/`) are git-ignored.
- Print Studio tabs: quotation/BOQ, contract, invoice, letterhead, completion. Shared BOQ/totals/milestones/bank blocks in `components/docs/BoqParts.tsx`.

## Brand
- Deep Navy `#0B1D3A`, Warm Gold `#C89D3C`. Cool paper grey `#F3F5F8` for page background.
- Fonts: Cairo (Arabic headings), Tajawal (Arabic body), Plus Jakarta Sans (English). Loaded in `index.html`.

## Language / direction
- Arabic is primary: `<html lang="ar" dir="rtl">`. The toggle flips `lang` + `dir` on `<html>` instantly.
- Use logical Tailwind utilities (`ms-`, `me-`, `ps-`, `pe-`, `text-start`, `start-`, `end-`) — never `ml/mr/left/right` for layout.
- Numbers, CR, VAT, emails and codes are always wrapped `dir="ltr"` so they never reorder.
- A4 documents are bilingual (Arabic / English labels) regardless of UI language.

## Printing
- `@media print` in `src/index.css`: the A4 sheet (`.a4-sheet`) prints at 210×297 mm, `@page { margin: 0 }`. All admin chrome uses Tailwind `print:hidden`; ancestors of the sheet carry `.print-host`.
- Inactive document tabs use `hidden` (not `print-host`) so only the active sheet prints.

## Supabase setup (one-time, manual — in the Supabase Dashboard)
1. **Create a project** at supabase.com. Copy *Project Settings > API*: Project URL and `anon` public key.
2. **Run the schema:** SQL Editor > New query > paste all of `supabase/schema.sql` > Run (safe to re-run).
3. **Create the admin user:** Authentication > Users > Add user (email + password, tick *Auto Confirm*). Then Authentication > Sign In / Providers > turn **off "Allow new users to sign up"** — any signed-in user can write, so nobody else may register.
4. **Add env vars** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`: copy `.env.example` to `.env` locally (git-ignored), and add the same two in Vercel > Project Settings > Environment Variables, then redeploy. Sign in at `/admin`.

## Deployment (Vercel)
- Framework preset: Vite. Build `npm run build`, output `dist`. `vercel.json` rewrites all routes to `/index.html`.
- `vercel.json` rewrites make `/admin` work on refresh. Real media: `public/projects/` (see README there); logo: `public/assets/logo.png`.

## Verified company credentials
- Name: شركة القرش الوطنية للمقاولات العامة — AlQirsh AlWataniya General Contracting Co.
- Entity: LLC (Single Person) / شركة ذات مسؤولية محدودة (شخص واحد)
- Unified National No. / CR: `7050356141` (issued 17/06/2025, active)
- VAT: `313064939600003` · TIN `3130649396` · certificate `100251144286871` · effective 2025/08/01 · quarterly filing
- National address (SPL proof): short `RFJA7573`, building `7573`, secondary `2645`, Wadi Al Ghil St, Al Qadisiyah, Riyadh 13261, proof no. `1080046112`. `normalizeCompany` migrates the superseded `RFJD7537/7537/2662` and proof `1072964407` values still saved in localStorage/cloud.
- Accreditations (shown in `AboutView` + `CompanyProfile`, `AccreditationCells` in `Credentials.tsx`): Riyadh Chamber `1144986` (First Class, valid until 16/06/2027) · Nitaqat Small Green Class A, 40.0% · GOSI `655493123`, 0 work injuries (2025/08/15 – 2026/08/15)
- Email (always lowercase; `normalizeCompany` enforces it): alqirshnational@gmail.com | gm@alqirsh.com.sa
- Phones: 0530571910 (Mr. Ahmad Saif) | 0546995522 (Mr. Mohammad Abdelmajid Samri)
- Banks (beneficiary شركة القرش الوطنية): SNB `SA4910000074900000494504` · Riyad Bank `SA1520000002996992869940` · AlRajhi `SA8980000204608019435761` (`Company.banks`, printed by `docs/BoqParts.tsx` `BankAccounts`)
- Footer credit: `شركة القرش الوطنية للمقاولات العامة © 2026 | Powered by Zolfa Tech Est.`
