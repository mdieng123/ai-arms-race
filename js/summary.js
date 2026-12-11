// summary.js (Person C)
// 1. The headline findings at the top of the page and in the story text (computed once from all the data).
// 2. The "Where are we now?" panel, which recomputes every number from the filters in use.
// The helper functions below repeat the same math as Act 1 (doubling time) and the gap tracker,
// so the headline numbers always match the charts.

function initSummary() {
  drawHeadlines();
  d3.select('#summary-panel').append('p').attr('id', 'summary-intro');
  d3.select('#summary-panel').append('div').attr('class', 'tiles');
  d3.select('#summary-panel').append('p').attr('id', 'summary-takeaway');
}

// ---------- Helpers ----------

// Months for compute to double, from a straight line fit of log2(compute) over time (same as Act 1)
function fitDoublingMonths(points) {
  if (points.length < 10) return null;
  const t = points.map(d => decimalYear(d.date));
  const y = points.map(d => Math.log2(d.compute));
  const meanT = d3.mean(t);
  const meanY = d3.mean(y);
  let top = 0, bottom = 0;
  for (let i = 0; i < t.length; i++) {
    top += (t[i] - meanT) * (y[i] - meanY);
    bottom += (t[i] - meanT) * (t[i] - meanT);
  }
  if (bottom === 0 || top <= 0) return null;
  return 12 / (top / bottom);
}

// Gap tracker records (same definition as gapTracker.js): each time China sets a new compute record,
// find the first US model with at least that much compute. months > 0 means the US got there first.
function computeGapRecords(rows) {
  const valid = rows.filter(d => (d.country === 'China' || d.country === 'United States') && d.compute > 0);
  const us = valid.filter(d => d.country === 'United States').sort((a, b) => a.date - b.date);
  const china = valid.filter(d => d.country === 'China').sort((a, b) => a.date - b.date);
  let record = 0;
  const records = [];
  china.forEach(d => {
    if (d.compute <= record) return;
    record = d.compute;
    const match = us.find(u => u.compute >= d.compute);
    if (!match) return;
    records.push({ model: d.model, date: d.date, usModel: match.model, usDate: match.date,
      months: (d.date - match.date) / (1000 * 60 * 60 * 24 * 30.4375) });
  });
  return records;
}

// Share of a country's models (with known access) that have open weights
function openShare(rows, country) {
  const known = rows.filter(d => d.country === country && d.access !== 'Unknown');
  if (known.length === 0) return null;
  return { share: known.filter(d => d.access === 'Open weights').length / known.length, total: known.length };
}

function yearsLabel(a, b) {
  return a === b ? String(a) : a + ' to ' + b;
}

function swatch(country) {
  return `<span class="swatch" style="background:${countryColors[country]}"></span>`;
}

// ---------- Headline findings (all data, never filtered) ----------
function drawHeadlines() {
  const withCompute = allModels.filter(d => d.compute > 0);
  const early = fitDoublingMonths(withCompute.filter(d => d.year < 2010));
  const recent = fitDoublingMonths(withCompute.filter(d => d.year >= 2010));

  const gaps = computeGapRecords(allModels);
  const firstGap = gaps[0];
  const lastGap = gaps[gaps.length - 1];

  // Open weights share in the latest FULL year with enough US and China models
  // (the newest year in the data is still in progress, so it is skipped)
  const lastFullYear = d3.max(allModels, d => d.year) - 1;
  let openYear = null;
  for (let year = lastFullYear; year >= 2015; year--) {
    const rows = allModels.filter(d => d.year === year);
    const us = openShare(rows, 'United States');
    const cn = openShare(rows, 'China');
    if (us && cn && us.total >= 20 && cn.total >= 20) { openYear = { year: year, us: us, cn: cn }; break; }
  }

  const cards = [
    {
      act: '#act-escalation',
      big: Math.round(recent) + ' months',
      label: 'Compute doubling time since 2010',
      text: `The compute used to train AI models now doubles about every ${Math.round(recent)} months. Before 2010 it took about ${Math.round(early)} months.`
    },
    {
      act: '#scene-gap',
      big: Math.round(lastGap.months) + ' months',
      label: "China's lag behind the US frontier",
      text: `China's newest compute record (${lastGap.model}, ${d3.timeFormat('%b %Y')(lastGap.date)}) matched what the US reached ` +
        `${Math.round(lastGap.months)} months earlier. In ${firstGap.date.getFullYear()} the lag was about ${Math.round(firstGap.months / 12)} years.`
    },
    {
      act: '#act-policy',
      big: d3.format('.0%')(openYear.cn.share) + ' vs ' + d3.format('.0%')(openYear.us.share),
      label: `Open weights share in ${openYear.year}, China vs US`,
      text: `China now releases most of its models openly. The US keeps most of its models closed.`
    }
  ];

  const box = d3.select('#headlines');
  box.selectAll('a.headline')
    .data(cards)
    .join('a')
    .attr('class', 'headline')
    .attr('href', d => d.act)
    .html(d => `<span class="headline-label">${d.label}</span>
      <span class="headline-big">${d.big}</span>
      <span class="headline-text">${d.text}</span>`);

  // The same numbers inside the story text next to the charts
  d3.select('#story-doubling').text(Math.round(recent));
  d3.select('#story-doubling-early').text(Math.round(early));
  d3.select('#story-gap').text(Math.round(lastGap.months));
  d3.select('#story-gap-model').text(lastGap.model + ' (' + d3.timeFormat('%B %Y')(lastGap.date) + ')');
  d3.select('#story-gap-us').text(lastGap.usModel);
  d3.select('#story-gap-first').text(Math.round(firstGap.months / 12));
  d3.select('#story-gap-first-year').text(firstGap.date.getFullYear());
  d3.select('#story-open-year').text(openYear.year);
  d3.select('#story-open-cn').text(d3.format('.0%')(openYear.cn.share));
  d3.select('#story-open-us').text(d3.format('.0%')(openYear.us.share));
}

// ---------- Where are we now? (follows the filters) ----------
function updateSummary(data) {
  const start = filters.startYear;
  const end = filters.endYear;
  const tiles = [];

  // 1. Biggest training run in view
  const withCompute = data.filter(d => d.compute > 0);
  if (withCompute.length) {
    const top = withCompute.reduce((a, b) => a.compute > b.compute ? a : b);
    tiles.push({
      label: 'Biggest training run',
      big: formatPower(top.compute) + ' FLOP',
      text: `${swatch(top.country)}${top.model} (${top.organization}, ${top.year})`
    });
  }

  // 2. Doubling time over the years in view (from 2010 on if the range reaches that far, like Act 1)
  const fitStart = end >= 2012 ? Math.max(start, 2010) : start;
  const fitPoints = withCompute.filter(d => d.year >= fitStart);
  const months = fitDoublingMonths(fitPoints);
  tiles.push({
    label: 'Compute doubling time',
    big: months ? Math.round(months) + ' months' : 'Not enough data',
    text: months ? `Fit to ${d3.format(',')(fitPoints.length)} models with known compute, ${yearsLabel(fitStart, end)}.`
      : 'Needs at least 10 models with known compute.'
  });

  // 3. Latest US vs China gap in view (records use full history, like the gap tracker)
  const gaps = computeGapRecords(filterData(allModels, ['years']))
    .filter(g => g.date.getFullYear() >= start && g.date.getFullYear() <= end);
  if (gaps.length) {
    const g = gaps[gaps.length - 1];
    const ahead = g.months >= 0;
    tiles.push({
      label: ahead ? 'China trails the US by' : 'China ahead of the US by',
      big: Math.abs(Math.round(g.months)) + ' months',
      text: `${swatch('China')}${g.model} (${d3.timeFormat('%b %Y')(g.date)}) matched the compute of ${swatch('United States')}${g.usModel} (${d3.timeFormat('%b %Y')(g.usDate)}).`
    });
  } else {
    tiles.push({ label: 'US vs China gap', big: 'No record', text: 'No new Chinese compute record in these years.' });
  }

  // 4. Open weights share, US vs China (ignores the access filter, otherwise it would be 0% or 100%)
  const accessRows = filterData(allModels, ['access']);
  const openUS = openShare(accessRows, 'United States');
  const openCN = openShare(accessRows, 'China');
  if (openUS && openCN) {
    tiles.push({
      label: 'Open weights share',
      big: d3.format('.0%')(openCN.share) + ' vs ' + d3.format('.0%')(openUS.share),
      text: `${swatch('China')}China vs ${swatch('United States')}US, models with known access, ${yearsLabel(start, end)}.`
    });
  }

  // 5. Who released the most notable models
  const notable = data.filter(d => d.notable === 1);
  if (notable.length) {
    const byCountry = d3.rollups(notable, v => v.length, d => d.country)
      .filter(d => d[0] !== 'Unknown' && d[0] !== 'Multinational' && d[0] !== 'Other countries')
      .sort((a, b) => b[1] - a[1]);
    if (byCountry.length) {
      tiles.push({
        label: 'Most notable models',
        big: byCountry[0][0],
        text: `${swatch(byCountry[0][0])}${byCountry[0][1]} of ${notable.length} notable models (${d3.format('.0%')(byCountry[0][1] / notable.length)}).`
      });
    }
  }

  // 6. Industry share in the last year in view
  const lastYear = data.filter(d => d.year === end);
  if (lastYear.length >= 5) {
    const industry = lastYear.filter(d => d.org_type === 'Industry').length;
    tiles.push({
      label: `Made by industry in ${end}`,
      big: d3.format('.0%')(industry / lastYear.length),
      text: `${industry} of ${lastYear.length} models. Academia alone made ${lastYear.filter(d => d.org_type === 'Academia').length}.`
    });
  }

  // Highlighted country: add one tile about it
  if (filters.country !== 'All') {
    const mine = data.filter(d => d.country === filters.country);
    const mineCompute = mine.filter(d => d.compute > 0);
    const best = mineCompute.length ? mineCompute.reduce((a, b) => a.compute > b.compute ? a : b) : null;
    tiles.push({
      label: 'Highlighted: ' + filters.country,
      big: d3.format(',')(mine.length) + ' models',
      text: `${swatch(filters.country)}` + (best ? `Biggest: ${best.model} (${formatPower(best.compute)} FLOP).` : 'No model with known compute.'),
      highlight: true
    });
  }

  let intro = `Numbers for ${yearsLabel(start, end)}`;
  if (filters.access !== 'All') intro += ', only models that are ' + accessPhrase(filters.access);
  intro += '. Change the filters at the top and every number here updates.';
  d3.select('#summary-intro').text(intro);

  d3.select('#summary-panel .tiles')
    .selectAll('div.tile')
    .data(tiles)
    .join('div')
    .attr('class', d => d.highlight ? 'tile highlight' : 'tile')
    .html(d => `<span class="tile-label">${d.label}</span>
      <span class="tile-big">${d.big}</span>
      <span class="tile-text">${d.text}</span>`);

  // One sentence answer to the question
  let takeaway = '';
  if (gaps.length && openUS && openCN) {
    const g = gaps[gaps.length - 1];
    takeaway = (g.months >= 0 ? 'the US still sets the compute frontier. ' : 'China reached the compute frontier first in these years. ') +
      `China's latest record came ${Math.abs(Math.round(g.months))} months ${g.months >= 0 ? 'after' : 'before'} the US reached the same compute. ` +
      (openCN.share > openUS.share ? 'China releases more of its models openly.' : 'The US releases more of its models openly.');
  }
  d3.select('#summary-takeaway').text(takeaway ? 'In short: ' + takeaway : '');

  updateStoryButtons(); // keep the story button labels in step with the filters
}
