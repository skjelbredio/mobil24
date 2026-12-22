# Mobil24 — mobilabonnement-sammenligning

Statisk Astro-side bygget fra Claude Design-prototypen, med **ekte plandata** fra
Supabase (`api_plans`-viewet) hentet ved byggetid.

## Arkitektur

- **Astro 5** (statisk), ingen rammeverk-JS — kun én liten vanilla-fil for filtrering
- **Data**: `src/data/plans.js` henter alle planer fra Supabase ved `astro build`.
  Nøkkelen i `src/data/supabase.js` er publishable/anon (offentlig by design, RLS-beskyttet).
- **Alle 164 planer server-renderes** i HTML-en (SEO) — filtrering/sortering skjer
  klient-side ved å toggle `hidden`.
- Sidene: `/` (sammenligning + guide + FAQ), `/om-oss/`, `/kontakt/`, `/personvern/`

## Oppdatering av priser

Prisene er en build-time snapshot. Scraperen synker nye priser til Supabase daglig
(07:00) — **siden må re-bygges for å vise dem**. Sett opp en daglig Vercel Deploy Hook
(cron etter scraper-kjøringen) eller manuell redeploy.

## Før lansering (handoff-liste)

- [ ] **Domene**: koble mobil24.no i Vercel (SITE-konstanten i BaseLayout + robots.txt
      + astro.config.mjs antar https://mobil24.no)
- [ ] **Deploy hook**: daglig rebuild etter scraper-sync (agenten kan legge dette i cron)
- [ ] **Affiliate-lenker**: «Gå til tilbudet» peker nå rett til operatørens produktside
      (rel="nofollow sponsored"). Bytt til affiliate-URL-er når avtaler er på plass.
- [ ] **Sosiale ikoner** (Facebook/LinkedIn i prototypen) er utelatt til ekte profiler finnes
- [ ] **Kontaktskjema** bruker mailto: (ingen backend). Vurder Formspree/tilsvarende.
- [ ] **OG-bilde** mangler (webp-ene egner seg ikke) — lag 1200×630 JPG
- [ ] Nettverkstabellens dekningstall er illustrative (fra designet) — verifiser mot
      Nkom/operatørenes egne tall
- [ ] «Maks hastighet»-logikk: plan uten speed_cap regnes som maks — verifiser utvalg

## Lokal utvikling

```bash
npm install
npm run build && npm run preview
```
