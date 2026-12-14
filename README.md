# Air Quality Patient Record Integration

Prototype widgets exploring how long-term WHO exposure, recent daily air quality, and short-term forecast information could appear in an NHS Cerner-style patient record. Built as static HTML/JS for rapid design iteration.

**Docs for agents:** [AGENTS.md](AGENTS.md) · **Open work:** [ROADMAP.md](ROADMAP.md) · **NHS integration:** [nhs-data-guide.html](nhs-data-guide.html)

**Live site:** https://nhs-patient-records.web.app (password-protected via Firebase `siteGate` + `SITE_PASSWORD` in Secret Manager). Deploy locally with `npm run deploy:firebase`, or push to `main` (GitHub Actions — see [docs/FIREBASE_LIVE_INGEST.md](docs/FIREBASE_LIVE_INGEST.md)). GitHub Pages is kept **unpublished** so the proprietary trigger table in the NHS data guide is not public.

Local preview: `python3 serve.py 8080` (or `npm run serve`).

**Live Today calc (local dev):** production hourly ingest runs on **GCP** (Scheduler → Cloud Run → GCS). For localhost `live.html` against `data/live/`, optional Mac crontab (same pattern as aq-model-testing) or `npm run cron:local`.

```bash
npm run ingest:seed-live      # cold start: −3…today via /coords
npm run ingest:live           # one-shot: latest data hour via /coord
npm run cron:install          # crontab: :05 every hour → scripts/run_live_hourly.sh
npm run serve                 # keep running in a Terminal tab
# open http://127.0.0.1:8080/live.html
```

Logs: `logs/live_hourly_YYYY-MM-DD.log`. Remove: `npm run cron:remove`. Node loop alternative (no system cron): `npm run cron:local`.

Store: `data/live/{YYYY-MM-DD}.json` + `index.json` (includes `forecast` from London Air **Future** entry). Keep today + −1/−2/−3; older → `data/live/_old/`. Nowcast = **GMT hour floor − 2h** (e.g. 20:39Z → `18:00Z`). Defaults: ERG @ Uren Building. Needs `.env` with `EXPOSURE_API_KEY`.

**Production GCS:** hourly ingest writes to `gs://nhs-patient-records-live/live/`. Cloud Run serves `GET /data/live/*.json` for browser fetches; `live.html` uses `/data/live/` on Firebase (or `?storage=gcs` / `?liveDataBase=…`). See [docs/FIREBASE_LIVE_INGEST.md](docs/FIREBASE_LIVE_INGEST.md).

---

## Pages

| Page | URL | Purpose |
|------|-----|---------|
| **All concepts** | [index.html](index.html) | Concepts 1–3 side by side |
| **Design 3 workspace** | [concept3.html](concept3.html) | Iterations 3.0–3.5 on the DAQI-ladder design |
| **Design 3.2 workspace** | [concept32.html](concept32.html) | Fork of 3.2 — coloured ratios, pollutant key strip, ERG credit |
| **NHS data guide** | [nhs-data-guide.html](nhs-data-guide.html) | Four sections — Annual · Previous days · Today · Forecast — each with an end-product mockup; exposure API, DAQI rules, ERG index-point triggers |
| **Live Today calc** | [live.html](live.html) | Design 3.2b. Long-term panel is the HRAPIE-2 risk-ratio chart (PM₁₀ off; ozone uses the annual mean on the feed). Buttons under the widget open Long-term, Recent, Today and Forecast workings. A missing nowcast, recent day, annual mean or forecast is a no-data state, not demonstration numbers. `data/live/{date}.json` from hourly ingest |
| **TRL 6 evidence** | [trl6.html](trl6.html) | Grant evidence: Cerner sends lat/long → exposure service over HTTPS with the API key → figures back to the patient record, then the live calculation. PDF export: `docs/TRL6.pdf` |
| **Long-term risk findings** | [rr-findings.html](rr-findings.html) | Findings for discussion: “× WHO” vs relative risk (CRFs per 10 µg/m³, WHO Europe HRAPIE-2 2025, with WHO 2021 for reference) for the Long-term panel. Overview (now · research · proposed relative risk scale: PM₂.₅, NO₂, O₃; PM₁₀ off the panel; no % below the guideline), then ozone, PM₂.₅, PM₁₀, NO₂ with charts, mockups, verified quotes and source links. Charts and mockups rendered by `js/rr-findings.js` from the CRF constants |
| **O3 peak season** | [o3-peak-season.html](o3-peak-season.html) | 2022 London station investigation: WHO peak season is March–August, and the map annual becomes that peak season with 9.5534 + (1.4271 × annual mean). Tables and charts from `js/o3-peak-season.js` and `data/o3_annual_vs_peak_2022.json`. The live Long-term panel still uses the annual mean until this calculation is applied server-side |

---

## Concepts overview

### Concept 1 — Cerner-style switcher

- Pollutant switcher (PM₂.₅, PM₁₀, NO₂, O₃) in the header
- **Long-term:** single large WHO comparison bar + ratio for the selected pollutant
- **Recent:** DAQI colour blobs per day
- **Forecast:** DAQI blob + band label
- DAQI legend below Recent

### Concept 2 — Annual 2×2 grid

- No pollutant switcher — all four pollutants shown at once
- **Long-term:** 2×2 grid of WHO vertical pills
- **Recent:** DAQI circles (with demo moderate PM₂.₅ days on −3d/−2d)
- **Forecast:** DAQI circle

### Concept 3 — DAQI ladders (primary direction)

- Three-panel layout: **Long-term · Recent · Forecast**
- Header: [“Air quality at patient's home”](js/stack-widget.js#L55) · {name} · SE1
- DAQI **ladder** visual for Recent/Forecast (10-segment UK index)
- DAQI legend pinned below the Recent card
- No pollutant switcher; PM₂.₅ drives Recent/Forecast by default

Detailed iteration history lives in [concept3.html](concept3.html) and [concept32.html](concept32.html).

---

## Design 3 iterations

| ID | Long-term panel | Recent / Forecast |
|----|-----------------|-------------------|
| **3.0** | Variable WHO line height per bar; concentration above bar | DAQI ladders |
| **3.1** | Shared WHO dotted line; above-WHO height ∝ (annual − WHO) / WHO | DAQI ladders |
| **3.2** | Ratio **above** bar, concentration **below**; WHO label left, µg/m³ right | DAQI ladders |
| **3.2a** | Coloured × ratios; pollutant key strip; WHO µg/m³ on bars; year label; ERG credit (dark logo) | DAQI ladders — see [concept32.html](concept32.html) |
| **3.2b** | Same as 3.2a | Same; light-blue ERG logo under Forecast |
| **3.2c–e** | Same long-term as 3.2a/c | Layout splits: band-axis Recent; separate Recent/Today/Forecast (3.2d); combined panel (3.2e) |
| **3.2f** | Same as 3.2d long-term | **Hourly Today** on its own row above Long-term \| Recent \| Forecast; mini DAQI ladders (hours so far); 3–6h lag tint; mock NO₂ commute peak |
| **3.3** | Alternative annual profile; coloured × ratios | DAQI **circle stacks** (varied demo levels) |
| **3.4** | Reuses 3.3 long-term chart | Full **13-level CAQI** circle stacks + five-group legend |
| **3.5** | Reuses 3.2 aligned chart | Full CAQI **WHO-line pill bars** (horizontal colour strips) + legend |

### Long-term bar mathematics (3.1 / 3.2 aligned)

WHO dotted line is fixed at **52%** of track height.

**Below the line** (up to WHO guideline):

```
if annual ≥ WHO:  belowHeight = 52% of track
else:             belowHeight = (annual / WHO) × 52%
```

**Above the line** (excess over WHO):

```
excessRatio = (annual − WHO) / WHO
aboveHeight = (excessRatio / maxExcessAcrossPollutants) × 48% of track
```

The pollutant with the largest excess ratio fills the zone above the line; others scale proportionally.

**3.0 baseline** uses a per-bar scale: `scaleMax = max(annual, WHO × 1.15)` so each bar tops out at full track height independently.

### Fill logic (Recent / Forecast level visuals)

For ladder, circle, and pill-bar level displays:

> **All segments/circles/strips at or below the reached level are coloured; everything above is grey.**

Long-term concentration pills are intentionally different — height is proportional to concentration, not discrete index level.

---

## Data sources

All patient data is **mocked** in [`js/air-quality.js`](js/air-quality.js) via `mockPatientExposure()`. NHS implementers should follow [nhs-data-guide.html](nhs-data-guide.html) panel by panel:

1. **Annual** — `value` + `data_map_start` → WHO bars  
2. **Previous days** — completed UK-local day DAQI (PM mean; NO₂ max hourly; O₃ max rolling 8h)  
3. **Today** — current situation + ERG index-point triggers (DEFRA 2013 band anchors)  
4. **Forecast** — London Air text band → ladder fill  

| Data | Source / basis |
|------|----------------|
| **Exposure service (Long-term + Recent)** | `/coords` multi-hour (`from`/`to`, `weighted=true`); `/coord` single hour (`timestamp=…T…Z&weighted=true`). Both: `value` = annual, `nowcast_value` = hourly; always `weighted=true` (bilinear interpolation; unweighted = raw grid cell). See [nhs-data-guide.html](nhs-data-guide.html) |
| **UK DAQI thresholds & implementation** | [GOV.UK DAQI concentration table](https://www.gov.uk/government/publications/health-effects-of-air-pollution/pollutant-concentrations-for-the-daily-air-quality-index-daqi); [DEFRA April 2013 implementation (PDF)](https://uk-air.defra.gov.uk/reports/cat14/1304251155_Update_on_Implementation_of_the_DAQI_April_2013_Final.pdf); Today index-point triggers = ERG extension (proprietary; band anchors = DEFRA 2013) |
| **WHO annual guidelines** | WHO air quality guidelines (µg/m³): PM₂.₅ 5, PM₁₀ 15, NO₂ 10, O₃ 60 |
| **Long-term bar colours** | Pollutant-specific palette — solid above WHO guideline, light fill below |
| **CAQI scale (3.4 / 3.5)** | [daqi-vs-caqi](https://github.com/arg02/daqi-vs-caqi) CAQI(false)I — 13 levels in five groups: Meets WHO, Above WHO, Moderate, High, V.High |
| **Forecast band** | [London Air forecast](https://londonair.org.uk/data/londonair/LondonAirForecast.asp) (ERG) — band → representative DAQI level via `FORECAST_BAND_DAQI` |
| **Patient** | Fictional: Eleanor Marsh, SE1 |

Demo overrides (not “real” readings) are applied per variant for visual variety — e.g. `recentDaysForLadder()`, `recentDaysForV33()`, `who-data-v34.js`, `who-data-v35.js`.

---

## Project structure

```
├── AGENTS.md               # Agent / contributor guidance
├── README.md               # Project overview
├── ROADMAP.md              # Open research & next steps
├── index.html              # Concepts 1–3 showcase
├── concept3.html           # Design 3 iteration workspace (3.0–3.5)
├── concept32.html          # Design 3.2 coloured-ratio fork (3.2a–f; 3.2f = hourly Today)
├── nhs-data-guide.html     # NHS implementer guide (4 sections + mockups)
├── functions/              # siteGate Cloud Function (password gate, live JSON proxy)
├── images/                 # ERG logos for forecast credit
├── css/aq-widget.css       # Shared widget styles
├── js/
│   ├── air-quality.js      # DAQI/WHO constants, mock data, helpers
│   ├── inactivity-logout.js
│   ├── widget-render.js    # DAQI ladders, circles, baseline WHO charts
│   ├── stack-widget.js     # createStackWidget* factory functions
│   ├── who-chart-v31.js … who-recent-v35.js
│   └── erg-credit.js
├── scripts/
│   └── verify-fill-logic.mjs
└── serve.py                # Local dev server (no-cache headers)
```

---

## Local development

```bash
python3 serve.py 8765
```

Then open:

- http://localhost:8765/index.html
- http://localhost:8765/concept3.html
- http://localhost:8765/concept32.html
- http://localhost:8765/nhs-data-guide.html

`serve.py` sends `Cache-Control: no-store` so CSS/JS changes show on a normal refresh. Use hard refresh (`Cmd+Shift+R`) if switching between deployed and local copies.

### Verify fill logic

```bash
node scripts/verify-fill-logic.mjs
```

---

## Key design decisions

1. **Separate long-term vs daily indexing** — WHO annual guidelines drive the long-term panel; UK DAQI (or CAQI) drives Recent/Forecast. They are not mixed on the same scale.

2. **Aligned WHO line (3.1+)** — A shared horizontal dotted line lets clinicians compare *relative* exceedance across pollutants on one row, rather than each bar having its own WHO line position (3.0).

3. **Label placement (3.2)** — Ratio above the bar, concentration below, keeps the two numbers visually separated. “WHO” appears once on the left; per-pollutant guideline µg/m³ sits to the right of each bar (3.2) or on the bar (3.2a).

4. **Coloured × ratios (3.3 / 3.2a)** — The multiplier uses each pollutant’s “above WHO” bar colour to tie the headline stat to the bar.

5. **Circle stacks vs pill bars** — 3.4 uses discrete dots (like the DAQI legend) for Recent/Forecast; 3.5 extends the long-term “striped pill” metaphor to daily columns with a full CAQI scale and WHO line at the Meets-WHO boundary.

6. **Legend placement** — DAQI/CAQI keys sit **outside** the Recent card (below it) so the three panels stay equal height and the key reads as shared scale reference. Design 3.2a adds a pollutant key below Long-term and ERG credit below Forecast.

7. **Static prototypes + thin edge auth** — Widget is static HTML/JS; Firebase `siteGate` gates HTML and `/data/live/**` (password cookie, sign-out, inactivity timeout). No application backend beyond Hosting + Functions.

8. **NHS guide structure** — Integration instructions are organised by **widget panel outcome** (Annual · Previous days · Today · Forecast), each with an end-product mockup, so implementers can find one job at a time.

---

## Deployment

**Firebase Hosting + `siteGate`** (password-protected, multi-page — no SPA catch-all):

```bash
# One-time: create SITE_PASSWORD in Secret Manager (see docs/FIREBASE_LIVE_INGEST.md)
npm run prepare:firebase
cd functions && npm ci && cd ..
firebase deploy --only hosting,functions --project nhs-patient-records
# or: npm run deploy:firebase
```

**GitHub Actions:** push to `main` runs [`.github/workflows/firebase-deploy-merge.yml`](.github/workflows/firebase-deploy-merge.yml) — same build as above (`prepare:firebase` → `functions` `npm ci` → `firebase deploy --only hosting,functions --non-interactive`). Add repo secret **`FIREBASE_SERVICE_ACCOUNT_NHS_PATIENT_RECORDS`** (GCP service account JSON). `SITE_PASSWORD` stays in GCP Secret Manager only. Cloud Run ingest is **not** part of this workflow — use `./scripts/deploy_live_ingest.sh` when ingest changes.

**Production live ingest (GCP):** project **`nhs-patient-records`** (#401361224018) — Cloud Run `live-ingest` + Cloud Scheduler `:05` Europe/London → `gs://nhs-patient-records-live/live/*.json`. No backfill; days −1/−2/−3 fill as calendar days pass. Requires Blaze billing + `EXPOSURE_API_KEY` in Secret Manager. Full steps: [docs/FIREBASE_LIVE_INGEST.md](docs/FIREBASE_LIVE_INGEST.md) · `./scripts/deploy_live_ingest.sh`

**GitHub Pages:** leave unpublished. The integration guide includes proprietary ERG index-point triggers that should stay behind the site password gate.

```bash
git push origin main
```

Local: `python3 serve.py 8080` (no password gate). Inactivity logout and `/__logout` / `/__activity` are Firebase-hosted only; the local server and script skip them so preview is not bounced to `/__logout`.

---

## Related repositories

- [arg02/daqi-vs-caqi](https://github.com/arg02/daqi-vs-caqi) — DAQI vs CAQI colour scales (prototype colours; normative DAQI thresholds are GOV.UK / DEFRA as cited above)
- [arg02/nhs-patient-records](https://github.com/arg02/nhs-patient-records) — this project

---

## Status

Active design exploration. Mock data only — not for clinical use. Iteration workspaces (`concept3.html`, `concept32.html`) are where new variants land before the main showcase.

Open research (including relative risk / CRF framing) and next steps: [ROADMAP.md](ROADMAP.md). Agent conventions: [AGENTS.md](AGENTS.md).
