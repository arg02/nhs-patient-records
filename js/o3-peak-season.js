/**
 * O3 peak-season investigation — tables and charts from data/o3_annual_vs_peak_2022.json.
 */
(function () {
  var MAP = {
    'BQ7|imperial': 48.7361,
    'BX1|imperial': 49.65,
    'CE2|imperial': 39.58,
    'HP1|imperial': 46.28,
    'HRL|aurn': 43.78,
    'KC1|aurn': 43.50,
    'MY1|aurn': 34.3938,
    'SK6|imperial': 41.11
  };
  var UPLIFT = 25.65;
  var COLOUR = { background: '#1a4a78', roadside: '#c05621', other: '#7a8496' };

  function fmt(v, d) {
    if (v == null || Number.isNaN(Number(v))) return '—';
    return Number(v).toFixed(d == null ? 4 : d);
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function signed(v) {
    if (!Number.isFinite(v)) return '—';
    var t = v.toFixed(1);
    return (v > 0 ? '+' : '') + t;
  }
  function network(source) {
    return source === 'aurn' ? 'AURN' : 'Imperial';
  }
  function setHtml(id, html) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = html;
  }

  function fitTable(fits) {
    var groups = [
      ['background', 'Background / suburban'],
      ['roadside', 'Roadside / traffic'],
      ['all', 'All qualifying'],
      ['imperial', 'Imperial'],
      ['aurn', 'AURN']
    ];
    var html = '<table><caption>Cohort fits of peak season against the annual mean</caption><thead><tr><th>Group</th><th>Window</th><th class="num">n</th><th class="num">r</th><th class="num">Intercept</th><th class="num">Slope</th><th class="num">RMSE</th></tr></thead><tbody>';
    groups.forEach(function (g) {
      var block = fits[g[0]] || {};
      [['aprsep', 'Apr–Sep'], ['best_window', 'Mar–Aug']].forEach(function (w) {
        var f = block[w[0]] || {};
        html += '<tr><td>' + esc(g[1]) + '</td><td>' + esc(w[1]) + '</td>';
        html += '<td class="num">' + (f.n != null ? f.n : '—') + '</td>';
        html += '<td class="num">' + fmt(f.r, 3) + '</td>';
        html += '<td class="num">' + fmt(f.intercept, 2) + '</td>';
        html += '<td class="num">' + fmt(f.slope, 3) + '</td>';
        html += '<td class="num">' + fmt(f.rmse, 2) + '</td></tr>';
      });
    });
    return html + '</tbody></table>';
  }

  function chartFit(elId, label, block) {
    var el = document.getElementById(elId);
    if (!el) return;
    var a = block && Number(block.intercept);
    var b = block && Number(block.slope);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      el.textContent = '';
      return;
    }
    var r = Number(block.r);
    var r2 = Number.isFinite(r) ? (r * r).toFixed(3) : '—';
    el.innerHTML =
      '<span class="fit-badges">' +
      '<span class="fit-badge"><span>R²</span><strong>' + r2 + '</strong></span>' +
      '<span class="fit-badge"><span>Slope</span><strong>' + b.toFixed(4) + '</strong></span>' +
      '<span class="fit-badge"><span>Intercept</span><strong>' + a.toFixed(4) + '</strong></span>' +
      '<span class="fit-badge"><span>n</span><strong>' + block.n + '</strong></span>' +
      '</span>' +
      '<p class="fit-eq">All-sites fit: <strong>' + esc(label) + ' = ' + a.toFixed(4) + ' + (' + b.toFixed(4) + ' × annual mean)</strong></p>';
  }

  function scatter(hostId, sites, yKey, fits, yLabel) {
    var host = document.getElementById(hostId);
    if (!host) return;
    var plotted = sites.filter(function (s) {
      return s.passes_capture && Number.isFinite(s.annual_mean_hourly) && Number.isFinite(s[yKey]);
    });
    if (!plotted.length) return;
    var W = 520, H = 340, L = 52, R = 16, T = 12, B = 40;
    var xs = plotted.map(function (s) { return s.annual_mean_hourly; });
    var ys = plotted.map(function (s) { return s[yKey]; });
    var x0 = Math.min.apply(null, xs) - 2;
    var x1 = Math.max.apply(null, xs) + 2;
    var y0 = Math.min.apply(null, ys) - 4;
    var y1 = Math.max.apply(null, ys) + 4;
    function X(x) { return L + (x - x0) / (x1 - x0) * (W - L - R); }
    function Y(y) { return T + (y1 - y) / (y1 - y0) * (H - T - B); }
    var win = yKey === 'peak_season_aprsep' ? 'aprsep' : 'best_window';
    var svg = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img">';
    for (var i = 0; i <= 4; i++) {
      var gx = x0 + (x1 - x0) * i / 4;
      var gy = y0 + (y1 - y0) * i / 4;
      svg += '<line class="c-grid" x1="' + X(gx) + '" y1="' + T + '" x2="' + X(gx) + '" y2="' + (H - B) + '"/>';
      svg += '<line class="c-grid" x1="' + L + '" y1="' + Y(gy) + '" x2="' + (W - R) + '" y2="' + Y(gy) + '"/>';
      svg += '<text class="c-tick" x="' + X(gx) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + Math.round(gx) + '</text>';
      svg += '<text class="c-tick" x="' + (L - 8) + '" y="' + (Y(gy) + 3) + '" text-anchor="end">' + Math.round(gy) + '</text>';
    }
    function line(block, cohortXs, colour, dash) {
      if (!block || !Number.isFinite(block.slope) || !Number.isFinite(block.intercept) || !cohortXs.length) return;
      var a = Math.min.apply(null, cohortXs);
      var b = Math.max.apply(null, cohortXs);
      svg += '<line x1="' + X(a) + '" y1="' + Y(block.intercept + block.slope * a) + '" x2="' + X(b) + '" y2="' + Y(block.intercept + block.slope * b) + '" stroke="' + colour + '" stroke-width="1.6"' + (dash ? ' stroke-dasharray="6 4"' : '') + '/>';
    }
    var all = fits.all && fits.all[win];
    line(all, xs, '#5b8def', true);
    ['background', 'roadside'].forEach(function (key) {
      var cohort = plotted.filter(function (s) { return s.site_group === key; }).map(function (s) { return s.annual_mean_hourly; });
      line(fits[key] && fits[key][win], cohort, COLOUR[key], false);
    });
    plotted.forEach(function (s) {
      var colour = COLOUR[s.site_group] || COLOUR.other;
      svg += '<circle cx="' + X(s.annual_mean_hourly) + '" cy="' + Y(s[yKey]) + '" r="5" fill="' + colour + '"><title>' + esc(s.site_code) + ' annual ' + fmt(s.annual_mean_hourly, 1) + ', ' + esc(yLabel) + ' ' + fmt(s[yKey], 1) + '</title></circle>';
      svg += '<text class="c-value" x="' + (X(s.annual_mean_hourly) + 7) + '" y="' + (Y(s[yKey]) - 6) + '">' + esc(s.site_code) + '</text>';
    });
    svg += '<text class="c-axis" x="' + ((L + W - R) / 2) + '" y="' + (H - 6) + '" text-anchor="middle">Annual mean (µg/m³)</text>';
    svg += '<text class="c-axis" transform="translate(14 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle">' + esc(yLabel) + ' (µg/m³)</text>';
    svg += '</svg>';
    host.innerHTML = svg;
  }

  function monthly(sites) {
    var host = document.getElementById('monthly-chart');
    if (!host) return;
    var rows = sites.filter(function (s) { return s.passes_capture && Array.isArray(s.monthly_dm8); });
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var vals = [];
    rows.forEach(function (s) { s.monthly_dm8.forEach(function (v) { if (Number.isFinite(v)) vals.push(v); }); });
    var lo = Math.min.apply(null, vals);
    var hi = Math.max.apply(null, vals);
    var rough = (hi - lo) / 5;
    var pow = Math.pow(10, Math.floor(Math.log10(rough)));
    var err = rough / pow;
    var step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * pow;
    var y0 = Math.max(0, Math.floor(lo / step) * step);
    var y1 = Math.ceil(hi / step) * step;
    var yTicks = [];
    for (var tv = y0; tv <= y1 + step * 0.01; tv += step) yTicks.push(Math.round(tv));
    var W = 720, H = 340, L = 58, R = 16, T = 16, B = 46;
    function X(i) { return L + i / 11 * (W - L - R); }
    function Y(y) { return T + (y1 - y) / (y1 - y0) * (H - T - B); }
    var svg = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Monthly mean of the daily maximum 8-hour ozone concentration">';
    yTicks.forEach(function (tv) {
      svg += '<line class="c-grid" x1="' + L + '" y1="' + Y(tv) + '" x2="' + (W - R) + '" y2="' + Y(tv) + '"/>';
      svg += '<text class="c-tick" x="' + (L - 8) + '" y="' + (Y(tv) + 3) + '" text-anchor="end">' + tv + '</text>';
    });
    svg += '<line class="c-axis-line" x1="' + L + '" y1="' + T + '" x2="' + L + '" y2="' + (H - B) + '"/>';
    svg += '<line class="c-axis-line" x1="' + L + '" y1="' + (H - B) + '" x2="' + (W - R) + '" y2="' + (H - B) + '"/>';
    months.forEach(function (m, i) {
      svg += '<text class="c-tick" x="' + X(i) + '" y="' + (H - B + 16) + '" text-anchor="middle">' + m + '</text>';
    });
    svg += '<text class="c-axis" x="' + ((L + W - R) / 2) + '" y="' + (H - 8) + '" text-anchor="middle">Month</text>';
    svg += '<text class="c-axis" transform="translate(16 ' + ((T + H - B) / 2) + ') rotate(-90)" text-anchor="middle">µg/m³</text>';
    var palette = {
      'Urban Background': ['#1a4a78', '#2e6ea8', '#5b8def'],
      'Suburban': ['#1a7f4b'],
      'Roadside': ['#c05621'],
      'Kerbside': ['#9b2c2c'],
      'Urban Traffic': ['#6b3fa0'],
      'Urban Industrial': ['#7a8496']
    };
    var used = {};
    var legend = '';
    var dots = '';
    rows.forEach(function (s) {
      var list = palette[s.site_type] || ['#2a3142'];
      var n = used[s.site_type] || 0;
      used[s.site_type] = n + 1;
      var colour = list[n % list.length];
      var d = '';
      var label = s.site_code + ' ' + network(s.source);
      s.monthly_dm8.forEach(function (v, i) {
        if (!Number.isFinite(v)) return;
        var x = X(i).toFixed(1);
        var y = Y(v).toFixed(1);
        d += (d ? ' L' : 'M') + x + ' ' + y;
        dots += '<circle cx="' + x + '" cy="' + y + '" r="3.2" fill="' + colour + '"><title>' + esc(label) + ' · ' + months[i] + ' · ' + fmt(v, 1) + ' µg/m³</title></circle>';
      });
      svg += '<path d="' + d + '" fill="none" stroke="' + colour + '" stroke-width="1.8"/>';
      legend += '<span class="chart-legend__item"><i style="background:' + colour + '"></i>' + esc(label) + '</span>';
    });
    svg += dots;
    svg += '</svg>';
    host.innerHTML = svg + '<div class="chart-legend">' + legend + '</div>';
  }

  function render(data) {
    var sites = (data.sites || []).filter(function (s) { return s.passes_capture; });
    sites.sort(function (a, b) { return (b.annual_mean_hourly || 0) - (a.annual_mean_hourly || 0); });

    var html = '<table><caption>Station annual mean and peak season, 2022</caption><thead><tr><th>Site</th><th>Network</th><th>Type</th><th class="num">Annual mean</th><th class="num">Mar–Aug peak</th><th class="num">Apr–Sep peak</th><th class="num">Mar–Aug − annual</th></tr></thead><tbody>';
    sites.forEach(function (s) {
      var rise = Number.isFinite(s.peak_season_best) && Number.isFinite(s.annual_mean_hourly) ? s.peak_season_best - s.annual_mean_hourly : null;
      html += '<tr><td>' + esc(s.site_code) + '</td><td>' + network(s.source) + '</td><td>' + esc(s.site_type) + '</td>';
      html += '<td class="num">' + fmt(s.annual_mean_hourly, 1) + '</td>';
      html += '<td class="num">' + fmt(s.peak_season_best, 1) + '</td>';
      html += '<td class="num">' + fmt(s.peak_season_aprsep, 1) + '</td>';
      html += '<td class="num">' + (rise == null ? '—' : signed(rise)) + '</td></tr>';
    });
    setHtml('window-table', html + '</tbody></table>');

    var fit = (data.fits && data.fits.all && data.fits.all.best_window) || {};
    var a = Number(fit.intercept);
    var b = Number(fit.slope);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      setHtml('formula', 'March–August peak season = <strong>' + a.toFixed(4) + ' + (' + b.toFixed(4) + ' × annual mean)</strong>');
      setHtml('rise-formula', 'March–August rise = <strong>' + a.toFixed(4) + ' + ((' + b.toFixed(4) + ' − 1) × annual mean)</strong>');
      var my1 = 34.3938;
      var step = b * my1;
      document.getElementById('example').textContent =
        'Worked example, Marylebone Road (AURN). Weighted map annual 34.3938. ' +
        b.toFixed(4) + ' × 34.3938 = ' + step.toFixed(3) + '. ' +
        a.toFixed(4) + ' + ' + step.toFixed(3) + ' = ' + (a + step).toFixed(2) + ' µg/m³.';
      function riseAt(ann) { return a + ((b - 1) * ann); }
      document.getElementById('rise-examples').textContent =
        'At the Marylebone map annual of 34.4 the rise is ' + riseAt(my1).toFixed(1) +
        ' µg/m³. At the Bexley map annual of 48.7 the rise is ' + riseAt(48.7361).toFixed(1) +
        ' µg/m³. The flat nowcast uplift is 25.65 µg/m³ at both.';
    }

    var mapped = sites.filter(function (s) {
      return Number.isFinite(MAP[s.site_code + '|' + s.source]) && Number.isFinite(s.peak_season_best) && Number.isFinite(s.annual_mean_hourly);
    });
    function riseTable(mode) {
      var calcHead = mode === 'flat' ? 'Map + 25.65' : 'Calculated peak';
      var note = mode === 'reg' ? '<span class="error-note">calculated peak−annual − station peak−annual</span>' : '';
      var h = '<table><caption>' + (mode === 'reg' ? 'March–August regression at the mapped stations' : 'Map annual + 25.65 against the station rise') + '</caption><thead>';
      h += '<tr><th rowspan="2">Site</th><th rowspan="2">Type</th><th colspan="3" class="station">Station</th><th colspan="3">From the map annual</th><th rowspan="2" class="num">Error' + note + '</th></tr>';
      h += '<tr><th class="num station">Annual</th><th class="num station">Mar–Aug peak</th><th class="num station">Peak − annual</th>';
      h += '<th class="num">Map annual</th><th class="num">' + calcHead + '</th><th class="num">Peak − annual</th></tr></thead><tbody>';
      var abs = 0;
      mapped.forEach(function (s) {
        var map = MAP[s.site_code + '|' + s.source];
        var stRise = Number((s.peak_season_best - s.annual_mean_hourly).toFixed(1));
        var calc = mode === 'flat' ? map + UPLIFT : a + (b * map);
        var calcRise = mode === 'flat' ? UPLIFT : Number((calc - map).toFixed(1));
        var err = calcRise - stRise;
        abs += Math.abs(err);
        h += '<tr><td>' + esc(s.site_code + ' ' + network(s.source)) + '</td><td>' + esc(s.site_type) + '</td>';
        h += '<td class="num station">' + fmt(s.annual_mean_hourly, 1) + '</td>';
        h += '<td class="num station">' + fmt(s.peak_season_best, 1) + '</td>';
        h += '<td class="num station">' + signed(stRise) + '</td>';
        h += '<td class="num">' + fmt(map, 2) + '</td>';
        h += '<td class="num">' + fmt(calc, 1) + '</td>';
        h += '<td class="num">' + (mode === 'flat' ? '+25.65' : signed(calcRise)) + '</td>';
        h += '<td class="num">' + signed(err) + '</td></tr>';
      });
      return { html: h + '</tbody></table>', mae: abs / mapped.length, n: mapped.length };
    }
    var reg = riseTable('reg');
    var flat = riseTable('flat');
    setHtml('reg-table', reg.html);
    setHtml('flat-table', flat.html);
    document.getElementById('reg-note').textContent = 'Mean absolute error of the rise is ' + reg.mae.toFixed(1) + ' µg/m³ (' + reg.n + ' sites).';
    document.getElementById('flat-note').textContent = 'Mean absolute error of the rise is ' + flat.mae.toFixed(1) + ' µg/m³, against ' + reg.mae.toFixed(1) + ' µg/m³ for the regression (' + flat.n + ' sites).';

    setHtml('fit-table', fitTable(data.fits || {}));
    var allFit = (data.fits && data.fits.all) || {};
    scatter('scatter-aprsep', sites, 'peak_season_aprsep', data.fits || {}, 'Apr–Sep peak season');
    scatter('scatter-best', sites, 'peak_season_best', data.fits || {}, 'March–August peak season');
    chartFit('fit-aprsep', 'Apr–Sep peak season', allFit.aprsep);
    chartFit('fit-best', 'Mar–Aug peak season', allFit.best_window);
    monthly(sites);

    var exclusions = data.manual_exclusions || [];
    var issues = data.data_issues || [];
    document.getElementById('manual').textContent = exclusions.map(function (e) { return e.reason; }).concat(issues).join(' ');

    var byCode = sites.slice().sort(function (p, q) {
      return String(p.site_code).localeCompare(String(q.site_code)) || String(p.source).localeCompare(String(q.source));
    });
    var siteHtml = '<table><caption>Capture and peak season for each station still in the set</caption><thead><tr><th>Site</th><th>Name</th><th>Network</th><th>Type</th><th class="num">Year %</th><th class="num">Lowest month %</th><th class="num">Annual mean</th><th class="num">Apr–Sep</th><th class="num">Mar–Aug</th><th>Window</th><th>Apr–Sep highest?</th></tr></thead><tbody>';
    byCode.forEach(function (s) {
      siteHtml += '<tr><td>' + esc(s.site_code) + '</td><td>' + esc(s.name) + '</td><td>' + esc(s.source) + '</td><td>' + esc(s.site_type) + '</td>';
      siteHtml += '<td class="num">' + fmt(s.capture_pct, 1) + '</td><td class="num">' + fmt(s.min_month_capture_pct, 1) + '</td>';
      siteHtml += '<td class="num">' + fmt(s.annual_mean_hourly, 1) + '</td><td class="num">' + fmt(s.peak_season_aprsep, 1) + '</td>';
      siteHtml += '<td class="num">' + fmt(s.peak_season_best, 1) + '</td><td>' + esc(s.peak_season_best_window) + '</td>';
      siteHtml += '<td>' + (s.aprsep_is_best === true ? 'Yes' : (s.aprsep_is_best === false ? 'No' : '—')) + '</td></tr>';
    });
    setHtml('site-table', siteHtml + '</tbody></table>');

    var c = data.counts || {};
    document.getElementById('counts').textContent =
      'Imperial sites considered: ' + (c.imperial_meta != null ? c.imperial_meta : '—') +
      '. AURN O3 sites considered: ' + (c.aurn_meta != null ? c.aurn_meta : '—') +
      '. Series downloaded: ' + (c.downloaded_ok != null ? c.downloaded_ok : '—') +
      '. Pass both capture rules: ' + (c.passes_capture != null ? c.passes_capture : '—') +
      '. Valid Apr–Sep peak season: ' + (c.peak_season_aprsep_valid != null ? c.peak_season_aprsep_valid : '—') +
      '. Of those, Apr–Sep was the highest window: ' + (c.aprsep_is_highest_window != null ? c.aprsep_is_highest_window : '—') +
      '. Site codes on both networks: ' + (c.both_networks_codes != null ? c.both_networks_codes : '—') + '.';
  }

  fetch('data/o3_annual_vs_peak_2022.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(render)
    .catch(function (err) {
      var el = document.getElementById('load-error');
      if (el) {
        el.hidden = false;
        el.textContent = 'The station file could not be loaded (' + err.message + ').';
      }
    });
})();
