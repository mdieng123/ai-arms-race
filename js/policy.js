// policy.js (Person C)
// Act 3, The Policy: who releases their models openly and who keeps them closed.
// Two views of the same data:
//   By country: one 100% bar per country, split by access type.
//   Over time:  share of each country's models with the picked access type, year by year.
// Clicking an access type (a bar segment or a legend item) calls toggleAccess, which filters every chart.
// Clicking a country (a row label, a bar or a line) calls toggleCountry, which highlights it everywhere.

const policyMargin = { top: 30, right: 110, bottom: 50, left: 130 };
const policyWidth = 800 - policyMargin.left - policyMargin.right;
const policyHeight = 400 - policyMargin.top - policyMargin.bottom;

// One color per access type. These hues are not used for any country, so they can't be mixed up.
// Checked for color blind safety. Every segment also gets a text label, so color is never the only cue.
const accessColors = {
  'Open weights': '#2E9E6B',
  'API or hosted': '#D9A21B',
  'Unreleased': '#7B4FB0',
  'Unknown': '#D0D0D0'
};

// Short explanation of each access type for the legend tooltip
const accessMeaning = {
  'Open weights': 'Anyone can download the trained model and run it themselves.',
  'API or hosted': 'People can use the model through a website or API, but cannot download it.',
  'Unreleased': 'The model was described but not made available to the public.',
  'Unknown': 'The data does not say how the model was released.'
};

let policySvg;
let policyView = 'country';      // 'country' or 'time'
let policyShowUnknown = false;    // include models whose access type is unknown
const policyMinModels = 5;        // in the time view, skip years where a country has fewer models than this

function initPolicy() {
  const root = d3.select('#policy-chart');

  // View switch and the unknown checkbox
  const bar = root.append('div').attr('class', 'policy-controls');
  bar.append('span').text('View: ');
  bar.selectAll('button.view-button')
    .data([{ key: 'country', label: 'By country' }, { key: 'time', label: 'Over time' }])
    .join('button')
    .attr('type', 'button')
    .attr('class', 'view-button')
    .attr('id', d => 'policy-view-' + d.key)
    .text(d => d.label)
    .on('click', (event, d) => setPolicyView(d.key));

  const check = bar.append('label').style('margin-left', '16px');
  check.append('input').attr('type', 'checkbox').attr('id', 'policy-unknown')
    .on('change', function () {
      policyShowUnknown = this.checked;
      updateAll();
    });
  check.append('span').text(' Include models with unknown access');

  root.append('div').attr('id', 'policy-legend');
  root.append('p').attr('id', 'policy-caption');

  policySvg = root.append('svg')
    .attr('width', policyWidth + policyMargin.left + policyMargin.right)
    .attr('height', policyHeight + policyMargin.top + policyMargin.bottom)
    .append('g')
    .attr('transform', `translate(${policyMargin.left},${policyMargin.top})`);

  policySvg.append('g').attr('class', 'grid');
  policySvg.append('g').attr('class', 'axis x-axis').attr('transform', `translate(0, ${policyHeight})`);
  policySvg.append('g').attr('class', 'axis y-axis');
  policySvg.append('g').attr('class', 'policy-marks');
  policySvg.append('g').attr('class', 'policy-labels');

  policySvg.append('text').attr('class', 'labels x-label')
    .attr('x', policyWidth / 2).attr('y', policyHeight + 40).attr('text-anchor', 'middle');
  policySvg.append('text').attr('class', 'labels y-label')
    .attr('transform', 'rotate(-90)').attr('x', -policyHeight / 2).attr('y', -50).attr('text-anchor', 'middle');

  root.append('p').attr('class', 'note').text(
    'Access types come from Epoch AI. Open weights covers fully open, restricted use and non commercial licenses. ' +
    'API or hosted covers API, hosted and limited access. Click an access type to show only those models in every chart, ' +
    'and click it again to show all models.');
}

// Called by the view buttons and by the story text
function setPolicyView(view) {
  policyView = view;
  updatePolicy(filterData(allModels));
  updateStoryButtons();
}

// The access types to draw. Unknown is left out unless the box is ticked (or it's the picked filter).
function policyAccessTypes() {
  const showUnknown = policyShowUnknown || filters.access === 'Unknown';
  return accessOrder.filter(a => a !== 'Unknown' || showUnknown);
}

// data = models that match the year AND access filters. This chart ignores the access filter
// so every category stays visible, and dims the categories that aren't picked instead.
function updatePolicy(data) {
  const types = policyAccessTypes();
  const rows = filterData(allModels, ['access']).filter(d => types.includes(d.access));

  d3.selectAll('.view-button').classed('active', d => d.key === policyView);
  d3.select('#policy-unknown').property('checked', policyShowUnknown || filters.access === 'Unknown');

  drawPolicyLegend(types);

  // Clear the other view's marks, grid and axis ticks (the two views use different kinds of ticks)
  policySvg.select('.policy-marks').selectAll('*').remove();
  policySvg.select('.grid').selectAll('*').remove();
  policySvg.select('.y-axis').selectAll('*').remove();
  policySvg.select('.policy-labels').selectAll('*').remove();

  if (policyView === 'country') drawPolicyByCountry(rows, types);
  else drawPolicyOverTime(rows, types);
}

function drawPolicyLegend(types) {
  d3.select('#policy-legend')
    .selectAll('.legend-item')
    .data(types, d => d)
    .join('span')
    .attr('class', 'legend-item')
    .html(d => `<span class="swatch square" style="background:${accessColors[d]}"></span>${d}`)
    .style('opacity', d => filters.access === 'All' || filters.access === d ? 1 : 0.35)
    .style('font-weight', d => filters.access === d ? 'bold' : 'normal')
    .on('mouseover', (event, d) => showTooltip(event, `<strong>${d}</strong><br/>${accessMeaning[d]}<br/><em>Click to show only these models everywhere.</em>`))
    .on('mouseout', hideTooltip)
    .on('click', (event, d) => { hideTooltip(); toggleAccess(d); });
}

// ---------- View 1: one 100% bar per country ----------
function drawPolicyByCountry(rows, types) {
  // Count each access type for each country
  const counts = countryOrder.map(country => {
    const models = rows.filter(d => d.country === country);
    const row = { country: country, total: models.length };
    types.forEach(t => row[t] = models.filter(d => d.access === t).length);
    return row;
  }).filter(d => d.total > 0);

  const x = d3.scaleLinear().domain([0, 1]).range([0, policyWidth]);
  const y = d3.scaleBand().domain(counts.map(d => d.country)).range([0, policyHeight]).padding(0.25);

  policySvg.select('.x-axis').call(d3.axisBottom(x).ticks(5).tickFormat(d3.format('.0%')));
  policySvg.select('.y-axis').call(d3.axisLeft(y).tickSize(0)).call(g => g.select('.domain').remove());
  policySvg.select('.grid')
    .call(d3.axisBottom(x).ticks(5).tickSize(policyHeight).tickFormat(''))
    .call(g => g.select('.domain').remove());
  policySvg.select('.x-label').text("Share of the country's models (%)");
  policySvg.select('.y-label').text('');

  // Country names on the left: colored dot + click to highlight
  policySvg.select('.y-axis').selectAll('.tick text')
    .style('cursor', 'pointer')
    .style('font-weight', d => filters.country === d ? 'bold' : 'normal')
    .style('opacity', d => filters.country === 'All' || filters.country === d ? 1 : 0.4)
    .on('click', (event, d) => toggleCountry(d));
  policySvg.select('.y-axis').selectAll('.tick').selectAll('circle')
    .data(d => [d]).join('circle')
    .attr('cx', -8).attr('r', 5)
    .attr('fill', d => countryColors[d]);
  policySvg.select('.y-axis').selectAll('.tick text').attr('x', -18);

  // Stack the access types left to right
  const stack = d3.stack().keys(types).value((d, key) => d.total ? d[key] / d.total : 0);
  const layers = stack(counts);

  const segments = policySvg.select('.policy-marks')
    .selectAll('g.layer')
    .data(layers)
    .join('g')
    .attr('class', 'layer')
    .attr('fill', d => accessColors[d.key])
    .selectAll('rect')
    .data(d => d.map(p => ({ access: d.key, country: p.data.country, total: p.data.total, count: p.data[d.key], x0: p[0], x1: p[1] })))
    .join('rect')
    .attr('x', d => x(d.x0))
    .attr('y', d => y(d.country))
    .attr('width', d => Math.max(0, x(d.x1) - x(d.x0)))
    .attr('height', y.bandwidth())
    .attr('stroke', 'white')
    .attr('stroke-width', 1)
    .style('cursor', 'pointer')
    .style('opacity', d => policyOpacity(d.access, d.country));

  segments
    .on('mouseover', function (event, d) {
      d3.select(this).attr('stroke', 'black').attr('stroke-width', 2).raise();
      showTooltip(event,
        `<strong>${d.country}: ${d.access}</strong><br/>
        ${d3.format(',')(d.count)} of ${d3.format(',')(d.total)} models (${d3.format('.0%')(d.count / d.total)})<br/>
        <em>Click to show only these models everywhere.</em>`);
    })
    .on('mouseout', function () {
      d3.select(this).attr('stroke', 'white').attr('stroke-width', 1);
      hideTooltip();
    })
    .on('click', (event, d) => { hideTooltip(); toggleAccess(d.access); });

  // Percent labels inside segments that are wide enough to fit them
  policySvg.select('.policy-labels')
    .selectAll('text.segment-label')
    .data(layers.flatMap(layer => layer.map(p => ({ access: layer.key, country: p.data.country, share: p[1] - p[0], x0: p[0], x1: p[1] }))))
    .join('text')
    .attr('class', 'segment-label')
    .attr('x', d => (x(d.x0) + x(d.x1)) / 2)
    .attr('y', d => y(d.country) + y.bandwidth() / 2 + 4)
    .attr('text-anchor', 'middle')
    .style('fill', d => d.access === 'Open weights' || d.access === 'Unreleased' ? 'white' : '#222')
    .style('opacity', d => policyOpacity(d.access, d.country) < 0.5 ? 0.3 : 1)
    .text(d => x(d.x1) - x(d.x0) > 34 ? d3.format('.0%')(d.share) : '');

  // Number of models at the end of each bar, so small groups are easy to spot
  policySvg.select('.policy-labels')
    .selectAll('text.total-label')
    .data(counts)
    .join('text')
    .attr('class', 'total-label')
    .attr('x', policyWidth + 8)
    .attr('y', d => y(d.country) + y.bandwidth() / 2 + 4)
    .text(d => d3.format(',')(d.total) + ' models');

  // Caption from the data
  const us = counts.find(d => d.country === 'United States');
  const china = counts.find(d => d.country === 'China');
  let text = '';
  if (us && china && us.total && china.total) {
    const openUS = us['Open weights'] / us.total;
    const openCN = china['Open weights'] / china.total;
    const closedUS = (us['API or hosted'] + us['Unreleased']) / us.total;
    const closedCN = (china['API or hosted'] + china['Unreleased']) / china.total;
    text = `From ${filters.startYear} to ${filters.endYear}, China released ${d3.format('.0%')(openCN)} of its models with open weights, ` +
      `compared with ${d3.format('.0%')(openUS)} for the United States. ` +
      `The US kept ${d3.format('.0%')(closedUS)} of its models closed (API only or unreleased), China ${d3.format('.0%')(closedCN)}.`;
  } else {
    text = 'Not enough US and China models in these years to compare.';
  }
  if (!types.includes('Unknown')) text += ' Models with unknown access are left out.';
  d3.select('#policy-caption').text(text);
}

// ---------- View 2: share of one access type, year by year, one line per country ----------
function drawPolicyOverTime(rows, types) {
  // Which access type to plot: the picked one, or open weights by default
  const target = filters.access !== 'All' && types.includes(filters.access) ? filters.access : 'Open weights';
  const countries = countryOrder.filter(c => c !== 'Unknown');

  // One point per country per year, only if that year has enough models to give a fair share
  const series = countries.map(country => {
    const byYear = d3.rollup(rows.filter(d => d.country === country), v => v, d => d.year);
    const points = [];
    byYear.forEach((models, year) => {
      if (models.length < policyMinModels) return;
      const count = models.filter(d => d.access === target).length;
      points.push({ country: country, year: year, count: count, total: models.length, share: count / models.length });
    });
    points.sort((a, b) => a.year - b.year);
    return { country: country, points: points };
  }).filter(s => s.points.length > 0);

  const allPoints = series.flatMap(s => s.points);
  const firstYear = allPoints.length ? d3.min(allPoints, d => d.year) : filters.startYear;
  const lastYear = allPoints.length ? d3.max(allPoints, d => d.year) : filters.endYear;

  const x = d3.scaleLinear().domain([firstYear, Math.max(lastYear, firstYear + 1)]).range([0, policyWidth]);
  const y = d3.scaleLinear().domain([0, 1]).range([policyHeight, 0]);

  policySvg.select('.x-axis').call(d3.axisBottom(x).ticks(Math.min(10, lastYear - firstYear + 1)).tickFormat(d3.format('d')));
  policySvg.select('.y-axis').call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.0%')));
  policySvg.select('.y-axis').selectAll('.tick circle').remove();
  policySvg.select('.grid')
    .call(d3.axisLeft(y).ticks(5).tickSize(-policyWidth).tickFormat(''))
    .call(g => g.select('.domain').remove());
  policySvg.select('.x-label').text('Publication year');
  policySvg.select('.y-label').text(target === 'Unknown' ? 'Share of models with unknown access (%)' : `Share of models that are ${accessPhrase(target)} (%)`);

  // US and China lead the story, so they are drawn strong. The others are faint until you pick one.
  const strength = country => {
    if (filters.country !== 'All') return filters.country === country ? 1 : 0.12;
    return country === 'United States' || country === 'China' ? 1 : 0.25;
  };

  const line = d3.line().x(d => x(d.year)).y(d => y(d.share));
  const marks = policySvg.select('.policy-marks');

  // Draw strong lines last so they sit on top
  const ordered = series.slice().sort((a, b) => strength(a.country) - strength(b.country));

  ordered.forEach(s => {
    const group = marks.append('g').style('opacity', strength(s.country));
    group.append('path')
      .attr('d', line(s.points))
      .attr('fill', 'none')
      .attr('stroke', countryColors[s.country])
      .attr('stroke-width', strength(s.country) === 1 ? 2.5 : 1.5)
      .style('cursor', 'pointer')
      .on('click', () => toggleCountry(s.country));
    group.selectAll('circle')
      .data(s.points)
      .join('circle')
      .attr('cx', d => x(d.year))
      .attr('cy', d => y(d.share))
      .attr('r', 4)
      .attr('fill', countryColors[s.country])
      .attr('stroke', 'white')
      .attr('stroke-width', 1.5)
      .style('cursor', 'pointer')
      .on('mouseover', function (event, d) {
        d3.select(this).attr('r', 6).attr('stroke', 'black');
        showTooltip(event,
          `<strong>${d.country}, ${d.year}</strong><br/>
          ${d3.format(',')(d.count)} of ${d3.format(',')(d.total)} models are ${accessPhrase(target)} (${d3.format('.0%')(d.share)})`);
      })
      .on('mouseout', function () {
        d3.select(this).attr('r', 4).attr('stroke', 'white');
        hideTooltip();
      })
      .on('click', (event, d) => toggleCountry(d.country));
  });

  // Country names at the end of the strong lines, nudged apart so they never overlap
  const ends = series
    .filter(s => strength(s.country) === 1)
    .map(s => {
      const last = s.points[s.points.length - 1];
      return { country: s.country, x: x(last.year), y: y(last.share) };
    })
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) {
    if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;
  }
  policySvg.select('.policy-labels')
    .selectAll('text.end-label')
    .data(ends)
    .join('text')
    .attr('class', 'end-label')
    .attr('x', d => d.x + 9)
    .attr('y', d => d.y + 4)
    .text(d => d.country);

  // Caption: compare the US and China in the last year where both have enough models
  const us = series.find(s => s.country === 'United States');
  const china = series.find(s => s.country === 'China');
  let text = '';
  if (us && china) {
    const shared = us.points.map(p => p.year).filter(yr => china.points.some(p => p.year === yr));
    if (shared.length) {
      const year = d3.max(shared);
      const pUS = us.points.find(p => p.year === year);
      const pCN = china.points.find(p => p.year === year);
      const peakUS = us.points.filter(p => p.year >= year - 3).reduce((a, b) => b.share > a.share ? b : a);
      // The newest year in the data is still in progress
      const yearText = year === d3.max(allModels, d => d.year) ? year + ' so far' : year;
      text = `In ${yearText}, ${d3.format('.0%')(pCN.share)} of China's models were ${accessPhrase(target)}, ` +
        `compared with ${d3.format('.0%')(pUS.share)} of US models.`;
      if (target === 'Open weights' && peakUS.year < year && peakUS.share - pUS.share > 0.1) {
        text += ` The US share fell from ${d3.format('.0%')(peakUS.share)} in ${peakUS.year}.`;
      }
    }
  }
  if (!text) text = `Share of each country's models that are ${accessPhrase(target)}, year by year.`;
  text += ` Years where a country has fewer than ${policyMinModels} models are skipped.`;
  if (!types.includes('Unknown')) text += ' Models with unknown access are left out.';
  d3.select('#policy-caption').text(text);
}

// Access type inside a sentence: "open weights", "API or hosted", "unreleased", "of unknown access"
function accessPhrase(access) {
  if (access === 'API or hosted') return 'API or hosted';
  if (access === 'Unknown') return 'of unknown access';
  return access.toLowerCase();
}

// Dim segments that don't match the picked access type or the highlighted country
function policyOpacity(access, country) {
  const accessOk = filters.access === 'All' || filters.access === access;
  const countryOk = filters.country === 'All' || filters.country === country;
  return accessOk && countryOk ? 1 : 0.2;
}
