# Roadmap

Open work for the air quality patient-record prototypes. Not a commitment schedule — a reminder of direction and open questions.

---

## Next session (from 2 Dec 2026)

**14 Dec 2026.** The live page shows a no-data state when the hourly nowcast, a recent day, the annual mean, or the forecast is missing. It does not fill those gaps with demonstration concentrations. Today’s hour table shows the service value to 1 decimal and the rounded integer used for the DAQI compare.



**On localhost (3 Dec 2026), not deployed.** [live.html](live.html) Long-term panel is the HRAPIE-2 risk-ratio chart (`js/long-term-risk.js`). PM₁₀ is off. Below the WHO guideline the bar sits under the line with no percentage. Above it, bar height is the % higher long-term mortality than air at the guideline, on one shared scale, with 95% CI whiskers. Four buttons under the widget open Long-term, Recent, Today and Forecast workings. Concept 3.2b pages still use the × WHO chart.

Ozone on the live page still uses the annual mean already on the feed (`value`), scored the same way as PM₂.₅ and NO₂. The preferred figure is the March–August peak season, from the 2022 station investigation on [o3-peak-season.html](o3-peak-season.html): **9.5534 + (1.4271 × annual mean)**. That calculation is to run server-side on the weighted annual mean. Until it does, the bar stays on the annual value.

---

## Research & clinical framing

### Relative risk (RR) / concentration–response functions

**Findings page (Oct 2026):** [rr-findings.html](rr-findings.html), built from [docs/HANDOFF-rr-annual-findings.md](docs/HANDOFF-rr-annual-findings.md). Proposed panel: one relative risk scale (PM₂.₅, NO₂, O₃ respiratory); PM₁₀ off the Long-term panel; below the WHO guideline the bar sits under the line with no % (HRAPIE-2 §1.3.3 counterfactual). Still open on the page: risk scale on the panel vs µg/m³ only, combined PM₂.₅ + NO₂ figure, UK (COMEAP) alignment, absolute risk on the panel.

**Ozone peak season (14 Dec 2026):** [o3-peak-season.html](o3-peak-season.html). For the 2022 London stations the WHO peak season is March–August. Apply **9.5534 + (1.4271 × annual mean)** to the weighted LAEI annual mean, server-side, so the coefficients can change there. The live panel still shows the annual mean until that change. Harlington (HRL) stays in the all-sites fit.

**Decided (9 Oct 2026):**
- RRs = WHO Europe **HRAPIE-2** (Nov 2025, [ISBN 9789289062633](https://www.who.int/europe/publications/i/item/9789289062633)), long-term per 10 µg/m³: PM₂.₅ **1.10** (1.06–1.13), PM₁₀ **1.08** (1.05–1.11, only when PM₂.₅ unavailable), NO₂ **1.05** (1.03–1.07), all natural mortality, List A. WHO 2021 figures kept on the page for reference. HRAPIE-2 does not state it replaces WHO 2021 CRFs; it updates HRAPIE 2013 using updated WHO-AQG reviews (Orellano 2024, Kasdagli 2024).
- Ozone: compute **peak season** (Apr–Sep mean of daily max 8-hour) vs WHO 60; apply HRAPIE-2's **1.05 (1.02–1.08)**, which is **respiratory mortality only** (List B+), derived on the **annual mean of daily max 8-hour**. Caveat on screen. Station check: annual daily-max-8h runs 15–20% below peak season (HP1 2025: 74.0 vs 85.0). Kasdagli Data Sheet 1: Turner 2016 and Lim 2019 (70% of the 1.05 weight) used annual daily-max-8h and also reported similar warm-season respiratory RRs.
- Combining: HRAPIE-2 allows PM₂.₅ + NO₂ only via Chen et al. 2024 adjusted RRs (PM₂.₅ 1.0304 per 5, NO₂ 1.0374 per 10, multiplied); ozone added only as sensitivity analysis; never PM₂.₅ with PM₁₀.

**Still to check:** Lipsett 2011 (21% of the ozone 1.05 weight) — which daily metric its monthly ozone averages used; whether COMEAP has responded to HRAPIE-2.

**Status:** Risk-ratio panel is on the localhost live page (3 Dec 2026, not deployed). Ozone currently uses the annual mean on the feed. See **Next session** at the top. The comparison itself is in the airbase-analysis canvas `concentration-response-comparison.canvas.tsx` and below.

At **1.3×** the figure the long-term chart uses, long-term all-cause mortality versus air at the guideline is about **+1.2% for PM₂.₅** (1.08 per 10 µg/m³) and **+0.7% for NO₂** (COMEAP unadjusted 1.023 per 10). PM₁₀ at 1.3× is about **+1.8%**, but that mass includes PM₂.₅, so it is not an extra score. **Ozone at 1.3× (78 vs 60) is about +1.8%** with the WHO 2021 coefficient 1.01 (1.00–1.02) per 10 µg/m³ peak-season daily maximum 8-hour mean (Huangfu & Atkinson 2020); CI about 0–3.6%, moderate certainty, and COMEAP does not quantify long-term ozone mortality. Show it, labelled as the weakest evidence. Do not add the pollutant percents. Per µg/m³, PM₂.₅ is the steepest (about 0.8%), then NO₂ (0.2%), then ozone (0.1%).

**Ozone data caveat:** `WHO_ANNUAL.o3 = 60` is the peak-season guideline (highest six-month mean of daily maximum 8-hour ozone). The exposure API `value` is an annual mean, which runs lower than the peak-season metric, so the current ozone bar understates ozone against WHO. Needs a peak-season value (from hourly data or the model) before ozone is scored. Checked with AURN 2025 (`aq-model-testing/R/o3_peak_season_check.R`): Honor Oak Park annual mean of hours 56.6 vs WHO peak season (Apr–Sep) 85.0; Marylebone Road 34.3 vs 53.5. Peak season ran about 1.5× the annual mean at both sites. The exposure service gave 46.3 and 34.4 (2022 map), so Honor Oak Park reads 0.77× WHO from the service but 1.42× from the station.

**Linearity:** WHO and COMEAP quantify log-linearly (+10 µg/m³ PM₂.₅ ≈ +8.0%, +5 ≈ +3.9%). Both note indications of a supralinear curve, steeper per µg near clean air; COMEAP 2022 ¶37 judged the evidence insufficient to change the linear assumption. Source quotes are in the canvas and in airbase-analysis `docs/health-interpretation-swan-draw-dock.md`.

Epidemiology and WHO/COMEAP health-risk methods express long-term mortality/morbidity associations as **relative risk (or CRF) per µg/m³** (typically per 10 µg/m³), not as multipliers of the WHO guideline. “× WHO” is a useful exceedance signal, but it is **not** the unit used in concentration–response evidence.

**Implications to explore:**

1. Whether the Long-term panel should **lead with µg/m³** (and/or absolute excess above WHO) rather than, or ahead of, “3.6×”-style multipliers.
2. How (if at all) population-level RR / CRF numbers can appear as **clinical guidance** in the footer without overstating individual risk.
3. Pollutant-specific differentials (e.g. WHO/COMEAP PM₂.₅ RR ≈ 1.08 per 10 µg/m³) and caveats: linearity, co-pollutant mixture, population vs individual absolute risk.

**Sources already reviewed (Jul 2026):**

- WHO Global Air Quality Guidelines (2021) — CRFs per unit concentration
- Chen & Hoek meta-analysis (PM₂.₅ mortality) underpinning AQG update
- COMEAP quantification recommendations / PM₂.₅ CRF statements
- GBD integrated exposure–response (µg/m³-based, often non-linear)
- NICE QS181 / DAQI — short-term clinical advice already aligns with Recent/Forecast bands

**Prototype hook:** `HEALTH_ADVICE.longTerm` in [`js/air-quality.js`](js/air-quality.js) is still a placeholder for long-term clinical copy.

### Short-term hourly NO₂ / asthma admissions (Birmingham–Solihull)

**Source (Aug 2026):** Shukla et al., BMJ Open 16:e110612 — [doi:10.1136/bmjopen-2025-110612](https://doi.org/10.1136/bmjopen-2025-110612). Full PDF reviewed locally (CC BY).

**Headline findings:** time-series of **18 943** adult (≥16) acute asthma admissions at four Birmingham–Solihull hospitals (Jun 2016–May 2022); Poisson GAM + DLNM on **hourly NO₂** vs hourly admissions; mean NO₂ **18 µg/m³** over lag **0–24 h** → **RR 1.13** (95% CI 1.01–1.26) for **daytime** admissions vs **no exposure**; **RR 1.11** (1.01–1.23) **per +10 µg/m³**; significant association at lag **3–6 h**; stronger in most deprived areas. Authors’ framing: high-temporal resolution for **healthcare preparedness / resource allocation**, not individual prediction.

**Product design takeaways (not locked):**

1. **3.2f hourly Today** is justified as an **optional NO₂ context strip**, not a replacement for the single Today ladder (latest-hour NO₂ / PM·O₃ triggers stay normative).
2. Lag tint is **NO₂-specific**; overall-max DAQI hours can misattribute PM/O₃ peaks.
3. Paper contrast is absolute mean vs **zero**, not “rising” — avoid rise-implies-admissions messaging; 18 µg/m³ is still **DAQI Low** (NO₂ Moderate ≥68) so this paper does **not** redefine DEFRA Moderate+ action bands.
4. Footer: population association / preparedness language; no personal admission risk %; keep DAQI advice as DEFRA bands.
5. No change implied for Recent (−3/−2/−1) or Forecast from this paper alone.

**Next prototype experiments:** compact Today + expandable hourly NO₂; tint only when lag-window hours exceed a stated absolute µg/m³ (not any uptick); µg/m³ tooltips beside DAQI; Low-band (~40–60) commute peak mock alongside Moderate peak.

---

## Product / design

| Item | Status |
|------|--------|
| Restructure [nhs-data-guide.html](nhs-data-guide.html) into Annual / Previous days / Today / Forecast with end-product mockups | **Done** (Jul 2026) |
| Keep GitHub Pages unpublished (proprietary trigger table) | **Policy** — Firebase password gate is the public host; remind if asked to push to Pages |
| Promote a 3.2 variant to the main showcase | Open |
| Wire prototype to live exposure API (replace mock) | Open — rules are in the data guide |
| Prototype still simplifies some Today / pollutant-specific paths vs the guide | Open — see **Guide alignment gaps** below; keep [nhs-data-guide.html](nhs-data-guide.html) normative |
| Explore hourly Today panel (3.2f) — lag-sensitive short-term view | **Prototype** (Aug 2026) — dotted lag outline under hours; full-width row above Long-term \| Recent \| Forecast |
| **Live Today calculation page** | **Local works** — `data/live/{YYYY-MM-DD}.json` (today+−1/−2/−3, `_old/` archive); seed once then latest data hour only (wall−2, GMT→UK). Forecast from London Air **Future** on each cron run (`index.json`). Panels show data hour + µg/m³ charts. Firebase still for production cron. |
| Local hourly cron | **Optional dev only** — Mac crontab removed Aug 2026; production ingest is GCP Scheduler. `npm run cron:install` if you want local `data/live/` updates again. |
| Hourly cron + previous-hour / trigger storage (production) | **Deployed** — Cloud Run `live-ingest-00003-snp` + Scheduler `:05` → GCS. `GET /data/live/*.json` on same service; `live.html` uses `window.LIVE_DATA_BASE`. |
| **Firebase Hosting (full stack)** | **Production** — https://nhs-patient-records.web.app · `siteGate` v2 (`europe-west2`, `SITE_PASSWORD` secret) gates `*.html` and `/data/live/**`; CSS/JS static. Deploy: push to `main` or `npm run deploy:firebase`. |
| **Vercel cutover** | **Done (Aug 2026)** — Vercel retired; Firebase is sole production host. |

---

## Firebase migration (production)

**Direction (Aug 2026):** GCP project **`nhs-patient-records`** (#401361224018). Hourly ingest on **Cloud Run** (not Cloud Functions) in **`europe-west2`**; **Cloud Scheduler** `5 * * * *` **Europe/London** → `GET /run`. Output: **Cloud Storage** `gs://nhs-patient-records-live/live/*.json` (mirrors local `data/live/`). **No production seed/backfill** — days −1/−2/−3 accumulate over calendar days. **Firebase Hosting + `siteGate`** at https://nhs-patient-records.web.app (sole production host since Aug 2026).

**Deploy / ops:** [docs/FIREBASE_LIVE_INGEST.md](docs/FIREBASE_LIVE_INGEST.md) · `./scripts/deploy_live_ingest.sh` · `npm run deploy:live-ingest`

### Reference repos

**Vault check (Aug 2026):** No project in `~/Sites/global` has all three (Hosting + Cloud Functions + Cloud Scheduler) together. Migration is a **composite** from:

| Need | Project | Path | What it has |
|------|---------|------|-------------|
| Hosting + GitHub Actions CI | **nhs-patient-records** | `~/Sites/nhs-patient-records` | Hosting + Functions — `firebase-deploy-merge.yml` (not hosting-only) |
| Hosting + static `public/` prep | **aq-model-testing** | `~/Sites/aq-model-testing` | Hosting (**https://aq-model-analysis.web.app**) + **Cloud Scheduler** + **Cloud Run** ingest — `prepare_firebase_public.sh`, `docs/FIREBASE_HOSTING.md`, `cloud_run_google/README.md` |
| Password gate on Firebase | **ecoquity-tech** | `~/Volumes/Sabrent Rocket XTRM/Sites/ecoquity-tech` | Hosting (**https://ecoquity.tech**) + **Cloud Functions** (`architectureApi`, session cookie via rewrites) — **no Scheduler** |
| Local hourly cron (dev) | **nhs-patient-records** | this repo | `scripts/run_live_hourly.sh` — see `~/Sites/global/patterns/local-crontab-json-ingest.md` |
| Ingest logic (source of truth) | **nhs-patient-records** | this repo | `scripts/hourly-ingest.mjs`, `js/today-calc.js`, `js/live-store.js`, `js/london-air-forecast.js` |

**Adapt from aq-model-testing:** Cloud Run + Scheduler in **`europe-west2`**; schedule **`5 * * * *` Europe/London** (this repo’s ingest cadence, not aq-model-testing’s `:55` UTC).

**daqi-vs-caqi caveat:** SPA rewrite (`** → /index.html`) — **do not copy**; this repo is multi-page static HTML.

### Target architecture

```
Cloud Scheduler (5 * * * *, Europe/London)
  → live-ingest (Cloud Run, europe-west2) GET /run
  → gs://nhs-patient-records-live/live/{date}.json + index.json (+ _old/)
Firebase Hosting (static HTML/CSS/JS from public/) — siteGate auth
  → rewrites /__auth, /__activity, /__logout, /*.html, /data/live/** → siteGate
  → siteGate proxies /data/live/** → live-ingest (Cloud Run) when session cookie valid
Secret Manager: EXPOSURE_API_KEY, SITE_PASSWORD
```

- **Live state:** Cloud Storage — mirrors current JSON paths; Firestore optional later.
- **Region:** `europe-west2` (same as Exposure API).
- **Password gate mandatory** before sharing any Firebase URL — `nhs-data-guide.html` has proprietary ERG triggers (same policy as no GitHub Pages).

### Phased checklist

1. **Init** — Firebase project `nhs-patient-records`, `.firebaserc`, Secret Manager `EXPOSURE_API_KEY`. **Done (scaffold).**
2. **Ingest** — Cloud Run + GCS + Scheduler. **Deployed** — `./scripts/deploy_live_ingest.sh` / `npm run deploy:live-ingest`.
3. **Hosting** — `scripts/prepare_firebase_public.sh` copies `*.html`, `css/`, `js/`, `images/` to `public/` (not `data/live/`). **Done (scaffold).**
4. **Auth** — `siteGate` function implements password gate + session cookie; `inactivity-logout.js` unchanged. **Deployed** (`npm run deploy:firebase`, Aug 2026).
5. **CI** — GitHub Actions on `main` → `.github/workflows/firebase-deploy-merge.yml` (Hosting + `siteGate`). **Done (Aug 2026)** — add `FIREBASE_SERVICE_ACCOUNT_NHS_PATIENT_RECORDS` secret to enable.
6. **Cutover** — **Done (Aug 2026)** — Vercel retired; Firebase is sole production host.

---

## Guide alignment gaps (live path, Aug 2026 audit)

Normative spec: [nhs-data-guide.html](nhs-data-guide.html). **Today** is largely aligned; **Previous days** has the largest gaps.

| Priority | Gap | Guide | Code |
|----------|-----|-------|------|
| **Done** | PM₂.₅/PM₁₀ past-day mean requires ≥75% capture | §Previous days | `dailyMeanFromHourly(..., { minCapturePct: 0.75 })` |
| **Done** | Past-day **NO₂** = max hourly index, not daily mean | §Previous days | `completedDayPollutantIndices()` in `js/live-store.js` |
| **Done** | Past-day **O₃** = max rolling-8h index (≥6/8 h), not daily mean | §Previous days | `rolling8hMean` per hour in `completedDayPollutantIndices()` |
| **Done** | Completed-day ladder = `max` of four pollutant indices with correct inputs | §Pipeline step 4 | `dayLevel` / `pollutantIndices` in ingest + `live-demo.js` |
| **Done** | PM partial-day supersede from **19:00** (00:00–18:00), not hour 18 | §Today PM | `applyHour()` uses `hour > 18` + `partialDayMean(..., 18)` |
| **Medium** | O₃ fetch buffer ≥7h before −3d midnight for early windows | §Getting data | Seed `hoursNeeded()` starts at −3d hour 0 |
| **Low** | DST day length (23/25 h) for capture denominators | §Previous days | Fixed 24-slot arrays |
| **Documented** | Today PM, no trigger active (including a falling hour): latest complete hour vs DAQI bands | §Today “No trigger active” | `today-calc.js` fallback. COMEAP Annex 9 does not set this index. Defra 2013 describes a 24-hour running mean for PM instead |

---

## Project documentation

| Doc | Status |
|-----|--------|
| [README.md](README.md) | Exists — pages, concepts, maths, hosting, structure |
| [AGENTS.md](AGENTS.md) | Exists — agent workflow, invariants, “update docs after meaningful work” |
| [ROADMAP.md](ROADMAP.md) | This file |
| [nhs-data-guide.html](nhs-data-guide.html) | Exists — NHS integration (four-section layout) |
| Spec / design-decision log | Still thin — key decisions live in README; expand if decisions proliferate |
