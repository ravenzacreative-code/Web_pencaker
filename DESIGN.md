# DESIGN.md — KitaKerja / KerjaHub Design System

> Structured design rules following the Foldline `DESIGN.md` specification (inspired by the Clearday bright cobalt-blue editorial data system, adapted for KitaKerja).
> If you sign in to https://foldline.co/design-md and download a specific `.md` template (e.g. Clearday, Meridian, etc.), you can replace this file directly.

## 1. Visual Direction & Mood
- **Tone**: Crisp, trustworthy, high-clarity Indonesian career portal — bright near-white canvas, high-legibility typography, structured card hierarchy, and deliberate cobalt-blue emphasis.
- **Anti-Slop Principle**: No gratuitous neon glow, no generic purple-pink AI gradients, no cluttered competing badges, no fake marketing fluff. Every element serves a real job-seeker or recruiter action.

## 2. Color Tokens
### Light Mode (Default)
- **Canvas Background**: `#f8fafc` (near-white cool paper)
- **Surface / Card**: `#ffffff` with subtle hairline border `rgba(15, 23, 42, 0.08)`
- **Elevated / Subtle Surface**: `#f1f5f9`
- **Primary Ink**: `#0f172a` (headings, job titles, primary labels)
- **Secondary Ink**: `#475569` (metadata, company names, excerpts)
- **Muted Ink**: `#64748b` (timestamps, helper copy)
- **Primary Accent (Cobalt Blue)**: `#2563eb` (hover `#1d4ed8`, soft tint `rgba(37, 99, 235, 0.08)`)
- **Action Green (WhatsApp / Verified)**: `#16a34a` (hover `#15803d`, soft tint `rgba(22, 163, 74, 0.1)`)
- **Semantic Danger / Expired**: `#dc2626` (soft background `#fef2f2`, border `#fca5a5`, text `#991b1b`)

### Dark Mode (`[data-theme="dark"]`)
- **Canvas Background**: `#0b1120`
- **Surface / Card**: `#111827` with hairline border `rgba(148, 163, 184, 0.16)`
- **Primary Ink**: `#f8fafc`
- **Secondary Ink**: `#cbd5e1`
- **Primary Accent**: `#3b82f6`

## 3. Typography
- **Display / Headings**: `'Plus Jakarta Sans', system-ui, sans-serif` — medium-to-bold (`600`–`800`), tight tracking (`-0.02em`), highlight at most one focal phrase in cobalt blue.
- **Body & Numbers**: `'Inter', system-ui, sans-serif` — clean `14px`–`16px` (`0.875rem`–`1rem`), `line-height: 1.55`, tabular numerals for salaries, dates, and counters.
- **Scale**:
  - Hero Headline: `clamp(1.75rem, 3.6vw, 2.75rem)`
  - Section Heading: `1.25rem`–`1.5rem`
  - Job Card Title: `1.02rem`–`1.08rem` (`font-weight: 700`)
  - Metadata / Pills: `0.75rem`–`0.82rem`

## 4. Layout & Spacing
- **Spacing Grid**: `4px` base unit (`8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px`).
- **Max Content Width**: `1280px` centered with `16px` mobile / `24px` desktop horizontal padding.
- **Card Grid**: Responsive auto-fill (`1` col mobile `<=640px`, `2` cols tablet, `2–3` cols desktop alongside filter sidebar).
- **Border Radius**:
  - Cards & Modals: `16px`–`22px`
  - Buttons & Inputs: `10px`–`13px`
  - Status Pills & Chips: `999px`

## 5. Components & Interaction Rules
- **Job Cards**:
  - Clear visual separation between **Active Jobs** (top) and **Locked / Expired Jobs** (pinned below divider, muted grayscale, clearly labeled `EXPIRED`, still openable to inspect archive info while blocking apply/contact channels).
  - Footer actions stay single-row: compact Share icon (`34px` desktop / `42px` mobile), `Detail`, and primary `Lamar Langsung`.
- **Modals (Detail & Share)**:
  - Sticky compact header with close (`×`) button always reachable; full-bleed `100dvh` sheet on mobile (`<=720px`).
  - Share copy stays concise: **Posisi, Perusahaan, Penempatan/Lokasi, Batas Lamaran, Kualifikasi, dan tautan `/share/:id`** paired with the job poster image.
- **Motion & Performance**:
  - Restraint over flash: `150ms–220ms` ease transitions (`transform`, `opacity`, `border-color`).
  - Avoid expensive `filter: blur(80px+)` or per-card `backdrop-filter` on scrolling lists so mobile stays locked at 60 FPS.
  - Respect `prefers-reduced-motion`.

## 6. Copywriting & Localization (Bahasa Indonesia)
- Use direct, natural Indonesian familiar to SMK/SMA & fresh-graduate job seekers (*Penempatan*, *Kualifikasi*, *Lamar Langsung*, *Bagikan*).
- Avoid generic buzzwords or exaggerated AI filler copy.
