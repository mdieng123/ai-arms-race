// orgShare.js (Person B)
// 100% stacked area chart of organization types among models released each year.
// A selected country changes the data to that country's models for this view.

const orgMargin = { top: 24, right: 30, bottom: 55, left: 68 };
const orgWidth = 800 - orgMargin.left - orgMargin.right;
const orgHeight = 420 - orgMargin.top - orgMargin.bottom;
const orgKeys = ['Industry', 'Academia', 'Industry and academia', 'Other or unknown'];
// Person C: these used to be the US blue and the "Other countries" orange, which looked like countries.
// New hues are not used by any country and pass a color blind check.
const orgColors = {
  'Industry': '#A0632A', 'Academia': '#E0A81E',
  'Industry and academia': '#2A9D8F', 'Other or unknown': '#D0D0D0'
};
const orgMinModels = 5; // years with fewer models than this swing between 0% and 100%, so they are left blank
let orgSvg;

function initOrgShare() {
  const root = d3.select('#org-chart');
  root.append('p').attr('id', 'org-caption').attr('class', 'note');
  const legend = root.append('div').attr('class', 'org-legend');
  orgKeys.forEach(key => {
    const item = legend.append('span').style('display', 'inline-block')
      .style('margin-right', '14px').style('font-size', '13px');
    item.append('span').attr('class', 'swatch').style('background', orgColors[key]);
    item.append('span').text(key);
  });
  orgSvg = root.append('svg').attr('width', 800).attr('height', 420)
    .append('g').attr('transform', `translate(${orgMargin.left},${orgMargin.top})`);
  orgSvg.append('g').attr('class', 'org-grid');
  orgSvg.append('g').attr('class', 'org-areas');
  orgSvg.append('g').attr('class', 'org-x-axis')
    .attr('transform', `translate(0,${orgHeight})`);
  orgSvg.append('g').attr('class', 'org-y-axis');
  orgSvg.append('text').attr('class', 'labels')
    .attr('x', orgWidth / 2).attr('y', orgHeight + 43)
    .attr('text-anchor', 'middle').text('Publication year');
  orgSvg.append('text').attr('class', 'labels')
    .attr('transform', 'rotate(-90)').attr('x', -orgHeight / 2)
    .attr('y', -48).attr('text-anchor', 'middle').text('Share of models (%)');
}

function updateOrgShare(data) {
  const focus = filters.country === 'All' ? data :
    data.filter(d => d.country === filters.country);
  const years = d3.range(filters.startYear, filters.endYear + 1);
  const yearly = years.map(year => {
    const models = focus.filter(d => d.year === year);
    const row = { year: year, total: models.length };
    orgKeys.forEach(key => row[key] = 0);
    models.forEach(d => {
      const key = orgKeys.includes(d.org_type) ? d.org_type : 'Other or unknown';
      row[key] += 1;
    });
    orgKeys.forEach(key => row[key] = row.total ? row[key] / row.total : 0);
    return row;
  });

  // Start the axis where the data becomes steady: the first year after which every year has enough models.
  // Before that, single years with a handful of models make the shares jump between 0% and 100%.
  let firstYear = null;
  for (let i = yearly.length - 1; i >= 0 && yearly[i].total >= orgMinModels; i--) firstYear = yearly[i].year;
  if (firstYear == null) firstYear = (yearly.find(d => d.total >= orgMinModels) || { year: filters.startYear }).year;
  const x = d3.scaleLinear()
    .domain([firstYear, Math.max(firstYear + 1, filters.endYear)])
    .range([0, orgWidth]);
  const y = d3.scaleLinear().domain([0, 1]).range([orgHeight, 0]);
  orgSvg.select('.org-x-axis').call(d3.axisBottom(x).ticks(8).tickFormat(d3.format('d')));
  orgSvg.select('.org-y-axis').call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.0%')));
  orgSvg.select('.org-grid')
    .call(d3.axisLeft(y).ticks(5).tickSize(-orgWidth).tickFormat(''))
    .call(g => g.select('.domain').remove())
    .selectAll('line').attr('stroke', '#eee');
  // Don't draw an area across years that have no models.
  const stack = d3.stack().keys(orgKeys);
  const layers = stack(yearly);
  const area = d3.area().defined(d => d.data.total >= orgMinModels && d.data.year >= firstYear)
    .x(d => x(d.data.year)).y0(d => y(d[0])).y1(d => y(d[1]));
  orgSvg.select('.org-areas').selectAll('path.org-layer')
    .data(layers, d => d.key).join('path')
    .attr('class', 'org-layer').attr('fill', d => orgColors[d.key])
    .attr('d', area).style('cursor', 'crosshair')
    .on('mouseover', function (event, d) {
      d3.select(this).attr('stroke', '#333').attr('stroke-width', 1.5);
      const point = d3.pointer(event, orgSvg.node());
      const year = Math.round(x.invert(point[0]));
      const item = yearly.find(row => row.year === year);
      if (item && item.total) showTooltip(event,
        `<strong>${d.key}, ${year}</strong><br/>${d3.format('.1%')(item[d.key])} of ${item.total} models`);
    })
    .on('mousemove', function (event, d) {
      const point = d3.pointer(event, orgSvg.node());
      const year = Math.round(x.invert(point[0]));
      const item = yearly.find(row => row.year === year);
      if (item && item.total) showTooltip(event,
        `<strong>${d.key}, ${year}</strong><br/>${d3.format('.1%')(item[d.key])} of ${item.total} models`);
      else hideTooltip();
    })
    .on('mouseout', function () {
      d3.select(this).attr('stroke', 'none');
      hideTooltip();
    });
  const count = focus.length;
  const nonempty = yearly.filter(d => d.total >= orgMinModels).length;
  d3.select('#org-caption').text(
    `Showing ${d3.format(',')(count)} models from ${filters.country === 'All' ? 'all countries' : filters.country} across ${nonempty} years with at least ${orgMinModels} models. ` +
    'Each year adds up to 100%. Industry and academia is a separate category. Other or unknown combines the remaining types. ' +
    'A selected country focuses this chart on that country. The chart starts in ' + firstYear + ', the first year after which every year has at least ' + orgMinModels + ' models.');
}
