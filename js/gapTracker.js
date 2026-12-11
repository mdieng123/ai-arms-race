// gapTracker.js (Person B)
// Derived finding: for each new Chinese training compute record, find the date
// of the first US model in the data with at least that much reported compute.
// Positive months mean the US reached that compute level earlier. Negative means
// China reached it earlier. This is not a benchmark or model quality comparison.

const gapMargin = { top: 34, right: 32, bottom: 55, left: 85 };
const gapWidth = 800 - gapMargin.left - gapMargin.right;
const gapHeight = 440 - gapMargin.top - gapMargin.bottom;
let gapSvg;

function initGap() {
  const root = d3.select('#gap-chart');
  root.append('p').attr('id', 'gap-caption').attr('class', 'note');
  gapSvg = root.append('svg').attr('width', 800).attr('height', 440)
    .append('g').attr('transform', `translate(${gapMargin.left},${gapMargin.top})`);
  gapSvg.append('g').attr('class', 'gap-grid');
  gapSvg.append('g').attr('class', 'gap-x-axis')
    .attr('transform', `translate(0,${gapHeight})`);
  gapSvg.append('g').attr('class', 'gap-y-axis');
  gapSvg.append('g').attr('class', 'gap-lines');
  gapSvg.append('g').attr('class', 'gap-dots');
  gapSvg.append('g').attr('class', 'gap-annotations');
  gapSvg.append('text').attr('class', 'labels')
    .attr('x', gapWidth / 2).attr('y', gapHeight + 43)
    .attr('text-anchor', 'middle').text('Date of new China compute record');
  gapSvg.append('text').attr('class', 'labels')
    .attr('transform', 'rotate(-90)').attr('x', -gapHeight / 2)
    .attr('y', -64).attr('text-anchor', 'middle')
    .text('US compute lead (months)');
}

function updateGap(data) {
  // Ignore the year window when finding historical record setters and first crossings.
  // The visible events still obey the selected years and access filter.
  const history = filterData(allModels, ['years']);
  const valid = history.filter(d => (d.country === 'China' || d.country === 'United States') &&
    d.compute != null && d.compute > 0 && d.date instanceof Date && !isNaN(d.date));
  const us = valid.filter(d => d.country === 'United States')
    .slice().sort((a, b) => a.date - b.date);
  const china = valid.filter(d => d.country === 'China')
    .slice().sort((a, b) => a.date - b.date);

  let record = 0;
  const records = [];
  china.forEach(d => {
    if (d.compute <= record) return;
    record = d.compute;
    // First US model that reported at least the same amount of training compute.
    const match = us.find(u => u.compute >= d.compute);
    const months = match ? (d.date - match.date) / (1000 * 60 * 60 * 24 * 30.4375) : null;
    records.push({ model: d.model, date: d.date, compute: d.compute,
      usModel: match ? match.model : null, usDate: match ? match.date : null,
      months: months });
  });
  const visible = records.filter(d => d.date.getFullYear() >= filters.startYear &&
    d.date.getFullYear() <= filters.endYear);
  const plotted = visible.filter(d => d.months != null);
  const x = d3.scaleTime()
    .domain([new Date(filters.startYear, 0, 1), new Date(filters.endYear + 1, 0, 1)])
    .range([0, gapWidth]);
  const bound = Math.max(6, ...plotted.map(d => Math.abs(d.months)));
  const y = d3.scaleLinear().domain([-bound * 1.1, bound * 1.1])
    .range([gapHeight, 0]).nice();
  gapSvg.select('.gap-x-axis').call(d3.axisBottom(x).ticks(8));
  gapSvg.select('.gap-y-axis').call(d3.axisLeft(y).ticks(7));
  gapSvg.select('.gap-grid')
    .call(d3.axisLeft(y).ticks(7).tickSize(-gapWidth).tickFormat(''))
    .call(g => g.select('.domain').remove())
    .selectAll('line').attr('stroke', '#eee');
  gapSvg.select('.gap-lines').selectAll('line.zero')
    .data([0]).join('line').attr('class', 'zero')
    .attr('x1', 0).attr('x2', gapWidth)
    .attr('y1', y(0)).attr('y2', y(0))
    .attr('stroke', '#555').attr('stroke-dasharray', '5,4');
  // Lines join successive Chinese record events. They do not imply measurements
  // were recorded on dates between the points.
  const line = d3.line().x(d => x(d.date)).y(d => y(d.months));
  gapSvg.select('.gap-lines').selectAll('path.gap-trend')
    .data(plotted.length ? [plotted] : []).join('path')
    .attr('class', 'gap-trend').attr('fill', 'none')
    .attr('stroke', countryColors.China).attr('stroke-width', 2.5)
    .attr('opacity', filters.country === 'All' ||
      filters.country === 'China' || filters.country === 'United States' ? 1 : 0.16)
    .attr('d', line);
  gapSvg.select('.gap-dots').selectAll('circle')
    .data(plotted, d => d.model + d.date).join('circle')
    .attr('cx', d => x(d.date)).attr('cy', d => y(d.months)).attr('r', 4.5)
    .attr('fill', countryColors.China)
    .attr('opacity', filters.country === 'All' ||
      filters.country === 'China' || filters.country === 'United States' ? 0.95 : 0.12)
    .style('cursor', 'pointer')
    .on('mouseover', (event, d) => showTooltip(event,
      `<strong>${d.model}</strong> (${d3.timeFormat('%b %Y')(d.date)})<br/>` +
      `China record compute: ${formatPower(d.compute)} FLOP<br/>` +
      `First matching US model: ${d.usModel}<br/>` +
      `US publication: ${d3.timeFormat('%b %Y')(d.usDate)}<br/>` +
      `US lead: ${d3.format('+.1f')(d.months)} months`))
    .on('mouseout', hideTooltip)
    .on('click', () => toggleCountry('China'));

  // Highlight a named milestone only when it is actually a record in the data.
  const milestone = plotted.find(d => d.model.toLowerCase().includes('deepseek-v3'));
  const annotation = gapSvg.select('.gap-annotations').selectAll('text')
    .data(milestone ? [milestone] : []).join('text')
    .attr('x', d => Math.max(6, Math.min(gapWidth - 115, x(d.date) - 120)))
    .attr('y', d => Math.max(17, y(d.months) - 12))
    .style('font-size', '12px').attr('font-weight', 'bold')
    .attr('fill', '#333').text('DeepSeek-V3 (2024)');

  d3.select('#gap-caption').text(
    `${plotted.length} of ${visible.length} new Chinese compute records in the selected years have a matching US compute threshold in the data. ` +
    'For each record, this chart compares its release date with the earliest US model that reported at least as much training compute. ' +
    'Positive values mean the US reached that compute level first. Negative values mean China reached it first. ' +
    'Records with no matching US model are omitted. Only models with reported compute are used. ' +
    'Training compute is not a measure of model capability.');
}
