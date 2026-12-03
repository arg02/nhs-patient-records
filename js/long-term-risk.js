/**
 * Live Long-term panel: HRAPIE-2 risk ratios on one shared % scale.
 * Same counterfactual as rr-findings.js (guideline = 0%). PM10 is off.
 * Ozone uses the annual mean on the feed until a peak-season figure is agreed.
 */
import { WHO_ANNUAL, POLLUTANT_WHO_STYLES } from './air-quality.js?v=14';

/** RR per 10 µg/m³ (95% CI). Keep in step with CRF in rr-findings.js. */
export const CRF = {
  pm25: { rr: 1.10, lo: 1.06, hi: 1.13, source: 'HRAPIE-2 Table 2 (Orellano et al. 2024)' },
  no2: { rr: 1.05, lo: 1.03, hi: 1.07, source: 'HRAPIE-2 Table 5 (Kasdagli et al. 2024)' },
  o3: { rr: 1.05, lo: 1.02, hi: 1.08, source: 'HRAPIE-2 Table 7 (Kasdagli et al. 2024), respiratory' },
};

const LABEL = { pm25: 'PM₂.₅', no2: 'NO₂', o3: 'O₃' };
const ORDER = ['pm25', 'no2', 'o3'];
const COLOR = (sp) => POLLUTANT_WHO_STYLES[sp].above;
const LIGHT = (sp) => POLLUTANT_WHO_STYLES[sp].below;

/** WHO line sits at 40% of the track; 0–20% higher risk fills the rest. */
const WHO_PCT = 40;
const RISK_MAX = 20;

const round1 = (n) => Math.round(n * 10) / 10;
const pctAt = (rr, excess) => (Math.pow(rr, Math.max(0, excess) / 10) - 1) * 100;
const pctText = (n) => `+${n.toFixed(1)}%`;
const riskY = (p) => WHO_PCT + (Math.min(Math.max(p, 0), RISK_MAX) / RISK_MAX) * (100 - WHO_PCT);

export function riskFigures(sp, value) {
  const who = WHO_ANNUAL[sp];
  const c = CRF[sp];
  const v = round1(value);
  const excess = v - who;
  return {
    value: v,
    who,
    above: v > who,
    excess: Math.max(0, excess),
    rr: c.rr,
    lo: c.lo,
    hi: c.hi,
    mid: pctAt(c.rr, excess),
    loPct: pctAt(c.lo, excess),
    hiPct: pctAt(c.hi, excess),
    source: c.source,
  };
}

function pill(segments) {
  const total = segments.reduce((sum, s) => sum + s.h, 0);
  if (total < 0.4) return '';
  const segs = segments
    .filter((s) => s.h > 0.3)
    .map((s) => `<div class="ltr-seg" style="height:${((s.h / total) * 100).toFixed(2)}%;background:${s.color}"></div>`)
    .join('');
  return `<div class="ltr-pill" style="height:${total.toFixed(2)}%">${segs}</div>`;
}

function scoredTrack(sp, fig) {
  const below = Math.min(fig.value / fig.who, 1) * WHO_PCT;
  const above = fig.above ? riskY(fig.mid) - WHO_PCT : 0;
  const ci = fig.above
    ? `<div class="ltr-ci" style="bottom:${riskY(fig.loPct).toFixed(2)}%;height:${(riskY(fig.hiPct) - riskY(fig.loPct)).toFixed(2)}%"></div>`
    : '';
  return `<div class="ltr-track">
    ${[10, 20].map((p) => `<div class="ltr-grid" style="bottom:${riskY(p).toFixed(2)}%"></div>`).join('')}
    <div class="ltr-who"></div>
    ${pill([{ h: below, color: LIGHT(sp) }, { h: above, color: COLOR(sp) }])}
    ${ci}
  </div>`;
}

function column({ top, topColor, track, value, name, note }) {
  return `<div class="ltr-col">
    <div class="ltr-top" style="color:${topColor}">${top}</div>
    <div class="ltr-track-wrap">${track}</div>
    <div class="ltr-val">${value}</div>
    <div class="ltr-name">${name}</div>
    <div class="ltr-note">${note}</div>
  </div>`;
}

function ugLabel(v) {
  if (v == null) return '—';
  return `${v.toFixed(1)}<span class="ltr-unit">µg/m³</span>`;
}

function scoredColumn(sp, value, note) {
  const fig = riskFigures(sp, value);
  return column({
    top: fig.above ? pctText(fig.mid) : 'Below WHO',
    topColor: fig.above ? COLOR(sp) : '#6b7385',
    track: scoredTrack(sp, fig),
    value: ugLabel(fig.value),
    name: LABEL[sp],
    note,
  });
}

/** Compact risk chart for the 3.2b Long-term card. Ozone uses annual.o3. */
export function longTermRiskChartHtml(annual) {
  if (!annual || annual.pm25 == null || annual.no2 == null || annual.o3 == null) {
    return '<p class="ltr-empty">Annual means are not on this feed yet.</p>';
  }
  const cols = [
    scoredColumn('pm25', annual.pm25, ''),
    scoredColumn('no2', annual.no2, ''),
    scoredColumn('o3', annual.o3, ''),
  ].join('');
  return `<div class="ltr">
    <div class="ltr-cols">
      <div class="ltr-axis" aria-hidden="true">
        <span class="ltr-axis__who" style="bottom:${WHO_PCT}%">WHO<br>guideline</span>
        <span class="ltr-axis__tick" style="bottom:${riskY(10).toFixed(2)}%">+10%</span>
        <span class="ltr-axis__tick" style="bottom:${riskY(20).toFixed(2)}%">+20%</span>
      </div>
      ${cols}
    </div>
    <p class="ltr-foot">PM₂.₅ and NO₂ are all-cause mortality. O₃ is respiratory deaths only.</p>
  </div>`;
}

export function longTermRiskKeyHtml() {
  return '<div class="ltr-key">% higher long-term mortality than air at the WHO guideline</div>';
}

function fact(dt, dd) {
  return `<div><dt>${dt}</dt><dd>${dd}</dd></div>`;
}

function scoredCard(sp, value, { year, metric }) {
  const fig = riskFigures(sp, value);
  const outcome = sp === 'o3' ? 'respiratory mortality' : 'all-cause mortality';
  const result = fig.above
    ? `${pctText(fig.mid)} <span class="muted">(95% CI ${pctText(fig.loPct)} to ${pctText(fig.hiPct)})</span>`
    : 'Below the WHO guideline, so no percentage is shown';
  const method = fig.above
    ? `(${fig.rr.toFixed(2)} ^ (${fig.excess.toFixed(1)} / 10) − 1) × 100 = ${pctText(fig.mid)}. `
      + `The whisker uses ${fig.lo.toFixed(2)} and ${fig.hi.toFixed(2)} in the same way.`
    : `The bar fills ${fig.value.toFixed(1)} as a share of the ${fig.who} µg/m³ guideline and stops at the line.`;
  return `<article class="calc-card">
    <header class="calc-card__hd"><h3>${LABEL[sp]}</h3></header>
    <dl class="calc-card__facts">
      ${fact('Concentration', `${fig.value.toFixed(1)} µg/m³ · ${metric}${year ? ` · ${year}` : ''}`)}
      ${fact('WHO guideline', `${fig.who} µg/m³`)}
      ${fact('Above the guideline', fig.above ? `${fig.excess.toFixed(1)} µg/m³` : '—')}
      ${fact('HRAPIE-2 per 10 µg/m³', `${fig.rr.toFixed(2)} (${fig.lo.toFixed(2)}–${fig.hi.toFixed(2)}) · ${outcome}`)}
      ${fact('On the panel', result)}
    </dl>
    <p class="calc-card__method">${method} ${fig.source}.</p>
  </article>`;
}

export function longTermWorkingsHtml({ annual, annualYear = null } = {}) {
  const year = annualYear || null;
  const intro = 'Bar height above the line is the % higher long-term mortality than air at the WHO guideline, from the HRAPIE-2 ratio per 10 µg/m³. '
    + 'Below the guideline the bar stays under the line and no percentage is shown. '
    + 'PM₂.₅ and NO₂ are all-cause mortality. Ozone is respiratory deaths only. '
    + 'All three use the annual mean on the feed.';
  if (!annual || annual.pm25 == null || annual.no2 == null || annual.o3 == null) {
    return {
      intro,
      html: '<article class="calc-card"><p class="calc-card__method">Annual means are not on this feed yet.</p></article>',
    };
  }
  return {
    intro,
    html: [
      scoredCard('pm25', annual.pm25, { year, metric: 'annual mean' }),
      scoredCard('no2', annual.no2, { year, metric: 'annual mean' }),
      scoredCard('o3', annual.o3, { year, metric: 'annual mean' }),
    ].join(''),
  };
}
