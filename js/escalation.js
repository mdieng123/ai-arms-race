// escalation.js (Person A)
// Act 1, The Escalation: log scale scatter of training compute over time.
// Color = country, size = parameters, hover for details, click a point to highlight its country.

const escMargin = { top: 30, right: 30, bottom: 50, left: 80 };
const escWidth = 800 - escMargin.left - escMargin.right;
const escHeight = 480 - escMargin.top - escMargin.bottom;

let escSvg, escX, escY;
let showTrend = false;

// Famous models to label on the chart. dx, dy = where the label goes, in pixels from the point.
// Recent models are crowded, so their labels go out to the empty space on the left.
const landmarks = [
  { model: 'Perceptron Mark I', label: 'Perceptron (1957)', dx: 10, dy: -25 },
  { model: 'AlexNet', label: 'AlexNet (2012)', dx: -200, dy: 30 },
  { model: 'Transformer', label: 'Transformer (2017)', dx: -250, dy: -10 },
  { model: 'GPT-3 175B (davinci)', label: 'GPT-3 (2020)', dx: -260, dy: -15 },
  { model: 'GPT-4 (Mar 2023)', label: 'GPT-4 (2023)', dx: -270, dy: -10 },
  { model: 'GPT-6 Astra', label: 'GPT-6 Astra (2026), the most compute so far', dx: -260, dy: 0 },
  { model: 'DeepSeek-V3', label: 'DeepSeek-V3 (China, 2024)', dx: -30, dy: 190 }
];

function initEscalation() {
  // Create SVG
  escSvg = d3.select('#escalation-chart')
    .append('svg')
    .attr('width', escWidth + escMargin.left + escMargin.right)
    .attr('height', escHeight + escMargin.top + escMargin.bottom)
    .append('g')
    .attr('transform', `translate(${escMargin.left},${escMargin.top})`);

  // Groups in drawing order
  escSvg.append('g').attr('class', 'grid');
  escSvg.append('g').attr('class', 'axis x-axis').attr('transform', `translate(0, ${escHeight})`);
  escSvg.append('g').attr('class', 'axis y-axis');
  escSvg.append('g').attr('class', 'points');
  escSvg.append('g').attr('class', 'trend');
  escSvg.append('g').attr('class', 'landmarks');

  // Axis labels
  escSvg.append('text')
    .attr('class', 'labels')
    .attr('x', escWidth / 2)
    .attr('y', escHeight + 40)
    .attr('text-anchor', 'middle')
    .text('Publication date');

  escSvg.append('text')
    .attr('class', 'labels')
    .attr('transform', 'rotate(-90)')
    .attr('x', -escHeight / 2)
    .attr('y', -60)
    .attr('text-anchor', 'middle')
    .text('Training compute (FLOP, log scale)');

  // Legend: click a country to highlight it
  const legend = d3.select('#escalation-legend');
  legend.selectAll('.legend-item')
    .data(countryOrder)
    .join('span')
    .attr('class', 'legend-item')
    .html(d => `<span class="swatch" style="background:${countryColors[d]}"></span>${d}`)
    .on('click', (event, d) => toggleCountry(d));

  legend.append('span')
    .attr('class', 'legend-note')
    .text('Bigger circle = more parameters. Hollow = parameters not reported.');

  // Trend line checkbox
  d3.select('#trend-toggle').on('change', function () {
    showTrend = this.checked;
    updateAll();
  });
}

function updateEscalation(data) {
  // Only models with a known training compute can go on this chart
  const points = data.filter(d => d.compute != null);

  // Scales
  escX = d3.scaleTime()
    .domain([new Date(filters.startYear, 0, 1), new Date(filters.endYear + 1, 0, 1)])
    .range([0, escWidth]);

  let low = d3.min(points, d => d.compute) || 1;
  let high = d3.max(points, d => d.compute) || 10;
  escY = d3.scaleLog()
    .domain([low / 3, high * 3])
    .range([escHeight, 0]);

  // Size by parameters. Parameters go from about 10 to 10^13, so we size by the power of 10.
  const sizeScale = d3.scaleLinear().domain([3, 13]).range([2, 7]).clamp(true);
  const radius = d => d.parameters ? sizeScale(Math.log10(d.parameters)) : 3;

  // Y ticks at powers of 10. If the range is huge, only every 3rd power so labels don't crowd.
  const lowPower = Math.ceil(Math.log10(low / 3));
  const highPower = Math.floor(Math.log10(high * 3));
  const step = highPower - lowPower > 15 ? 3 : 1;
  const tickValues = d3.range(lowPower, highPower + 1).filter(p => p % step === 0).map(p => Math.pow(10, p));

  escSvg.select('.x-axis').call(d3.axisBottom(escX));
  escSvg.select('.y-axis').call(
    d3.axisLeft(escY).tickValues(tickValues).tickFormat(d => '10' + superscript(Math.round(Math.log10(d))))
  );

  // Light gridlines help read a log scale
  escSvg.select('.grid')
    .call(d3.axisLeft(escY).tickValues(tickValues).tickSize(-escWidth).tickFormat(''))
    .call(g => g.select('.domain').remove());

  // Draw highlighted points last so they sit on top
  const sorted = points.slice().sort((a, b) => isHighlighted(a) - isHighlighted(b));

  escSvg.select('.points')
    .selectAll('circle')
    .data(sorted, d => d.model + d.date)
    .join('circle')
    .attr('cx', d => escX(d.date))
    .attr('cy', d => escY(d.compute))
    .attr('r', radius)
    .style('fill', d => d.parameters ? countryColors[d.country] : 'white')
    .style('stroke', d => countryColors[d.country])
    .style('opacity', d => isHighlighted(d) ? 0.6 : 0.06)
    .on('mouseover', function (event, d) {
      d3.select(this).style('stroke', 'black').style('stroke-width', 2);
      showTooltip(event,
        `<strong>${d.model}</strong><br/>
        ${d.organization} (${d.countries || 'country unknown'})<br/>
        Published: ${d3.timeFormat('%B %Y')(d.date)}<br/>
        Training compute: ${formatPower(d.compute)} FLOP<br/>
        Parameters: ${d.parameters ? d3.format('.3~s')(d.parameters).replace('G', 'B') : 'Not reported'}<br/>
        Training cost: ${formatCost(d.cost)}`);
    })
    .on('mouseout', function () {
      d3.select(this).style('stroke', d => countryColors[d.country]).style('stroke-width', 1);
      hideTooltip();
    })
    .on('click', (event, d) => toggleCountry(d.country));

  drawLandmarks(points);
  drawTrend(points);

  // Legend shows which country is highlighted
  d3.selectAll('#escalation-legend .legend-item')
    .style('opacity', d => filters.country === 'All' || filters.country === d ? 1 : 0.35);

  // Caption: how much compute grew across the models in view
  if (points.length > 1) {
    const first = points.reduce((a, b) => a.compute < b.compute ? a : b);
    const last = points.reduce((a, b) => a.compute > b.compute ? a : b);
    const powers = Math.round(Math.log10(last.compute / first.compute));
    d3.select('#escalation-caption').text(
      'Training compute went from ' + formatPower(first.compute) + ' FLOP (' + first.model + ', ' + first.year + ') to ' +
      formatPower(last.compute) + ' FLOP (' + last.model + ', ' + last.year + '). That is about 10' + superscript(powers) +
      ' times more. ' + d3.format(',')(points.length) + ' of the ' + d3.format(',')(data.length) +
      ' models in view report their compute.');
  } else {
    d3.select('#escalation-caption').text('No models with known compute match these filters.');
  }
}

// Labels for famous models (only the ones that are in view)
function drawLandmarks(points) {
  const shown = landmarks
    .map(l => ({ ...l, d: points.find(p => p.model === l.model) }))
    .filter(l => l.d);

  const group = escSvg.select('.landmarks');
  group.selectAll('*').remove();

  shown.forEach(l => {
    const x = escX(l.d.date);
    const y = escY(l.d.compute);
    // Keep the label inside the chart when you zoom in on a few years
    const labelX = l.dx < 0 ? Math.max(x + l.dx, 5) : Math.min(x + l.dx, escWidth - 130);
    const labelY = Math.min(Math.max(y + l.dy, 12), escHeight - 5);
    group.append('line')
      .attr('class', 'landmark-line')
      .attr('x1', x).attr('y1', y)
      .attr('x2', labelX).attr('y2', labelY);
    group.append('text')
      .attr('class', 'landmark-label')
      .attr('x', labelX + (l.dx < 0 ? -3 : 3))
      .attr('y', labelY + 4)
      .attr('text-anchor', l.dx < 0 ? 'end' : 'start')
      .text(l.label);
  });
}

// Doubling time: fit a straight line to log2(compute) over time, once before 2010 and once from 2010 on.
// The slope is how many times compute doubles per year, so 12 / slope = months per doubling.
function drawTrend(points) {
  const group = escSvg.select('.trend');
  group.selectAll('*').remove();
  d3.select('#trend-result').text('');
  if (!showTrend) return;

  // 2010 is roughly when deep learning took off
  const eras = [
    { start: 1950, end: 2010 },
    { start: 2010, end: 2027 }
  ];
  let results = [];

  eras.forEach(era => {
    const eraPoints = points.filter(d => d.year >= era.start && d.year < era.end);
    if (eraPoints.length < 10) return; // not enough models to fit a line

    // Simple least squares fit of y = a + b * t
    const t = eraPoints.map(d => decimalYear(d.date));
    const y = eraPoints.map(d => Math.log2(d.compute));
    const meanT = d3.mean(t);
    const meanY = d3.mean(y);
    let top = 0, bottom = 0;
    for (let i = 0; i < t.length; i++) {
      top += (t[i] - meanT) * (y[i] - meanY);
      bottom += (t[i] - meanT) * (t[i] - meanT);
    }
    const b = top / bottom;
    const a = meanY - b * meanT;
    const months = 12 / b;

    // Draw the line across the part of the era that's in view
    const t0 = Math.max(d3.min(t), filters.startYear);
    const t1 = Math.min(d3.max(t), filters.endYear + 1);
    const toDate = yearNumber => new Date((yearNumber - 1970) * 365.25 * 864e5);
    group.append('line')
      .attr('class', 'trend-line')
      .attr('x1', escX(toDate(t0))).attr('y1', escY(Math.pow(2, a + b * t0)))
      .attr('x2', escX(toDate(t1))).attr('y2', escY(Math.pow(2, a + b * t1)));

    group.append('text')
      .attr('class', 'trend-label')
      .attr('x', escX(toDate(t1)) - 5)
      .attr('y', escY(Math.pow(2, a + b * t1)) + 18)
      .attr('text-anchor', 'end')
      .text('doubles every ' + Math.round(months) + ' months');

    // Name the era by the years actually in view (e.g. "2018 to 2026" when zoomed in)
    const fromYear = Math.max(era.start, filters.startYear);
    const toYear = Math.min(era.end - 1, filters.endYear);
    results.push('From ' + fromYear + ' to ' + toYear + ', compute doubled about every ' + Math.round(months) +
      ' months (' + d3.format(',')(eraPoints.length) + ' models)');
  });

  d3.select('#trend-result').text(results.length ? results.join('. ') + '.' : 'Not enough models in view to fit a trend.');
}

// 2012-07-01 -> 2012.5
function decimalYear(date) {
  return 1970 + date.getTime() / (365.25 * 864e5);
}
