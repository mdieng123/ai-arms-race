// race.js (Person B)
// Cumulative notable models released by country since the start of the selected range.
// The animation moves through years. Clicking a bar highlights its country everywhere.

const raceMargin = { top: 24, right: 75, bottom: 48, left: 155 };
const raceWidth = 800 - raceMargin.left - raceMargin.right;
const raceHeight = 370 - raceMargin.top - raceMargin.bottom;
let raceSvg;
let raceYear = null;
let raceTimer = null;
let racePlaying = false;

function initRace() {
  const root = d3.select('#race-chart');
  const controls = root.append('div').attr('class', 'race-controls');
  controls.append('button').attr('type', 'button').attr('id', 'race-play')
    .text('Play')
    .on('click', function () {
      if (racePlaying) {
        raceStop();
      } else {
        if (raceYear >= filters.endYear) raceYear = filters.startYear;
        racePlaying = true;
        d3.select('#race-play').text('Pause');
        raceTimer = setInterval(function () {
          if (raceYear >= filters.endYear) {
            raceStop();
          } else {
            raceYear += 1;
            raceDraw();
          }
        }, 650);
      }
    });
  controls.append('label').attr('for', 'race-year').text(' Year: ');
  controls.append('input').attr('id', 'race-year').attr('type', 'range')
    .attr('min', 1950).attr('max', 2026).attr('step', 1)
    .on('input', function () {
      raceStop();
      raceYear = +this.value;
      raceDraw();
    });
  controls.append('strong').attr('id', 'race-year-label').style('margin-left', '10px');
  root.append('p').attr('id', 'race-caption').attr('class', 'note');

  raceSvg = root.append('svg').attr('width', 800).attr('height', 370)
    .append('g').attr('transform', `translate(${raceMargin.left},${raceMargin.top})`);
  raceSvg.append('g').attr('class', 'race-x-axis')
    .attr('transform', `translate(0,${raceHeight})`);
  raceSvg.append('g').attr('class', 'race-bars');
  raceSvg.append('text').attr('class', 'labels')
    .attr('x', raceWidth / 2).attr('y', raceHeight + 40)
    .attr('text-anchor', 'middle').text('Cumulative notable models');
  raceYear = filters.endYear; // Person C: open on the full picture, Play starts from the first year
}

function raceStop() {
  if (raceTimer != null) clearInterval(raceTimer);
  raceTimer = null;
  racePlaying = false;
  d3.select('#race-play').text('Play');
}

function updateRace(data) {
  // A change of global year range limits the animation, but does not reset it unnecessarily.
  if (raceYear == null || raceYear < filters.startYear || raceYear > filters.endYear) {
    raceYear = filters.endYear;
  }
  raceDraw();
}

function raceDraw() {
  if (!raceSvg) return;
  const data = filterData(allModels);
  const notable = data.filter(d => +d.notable === 1 && d.year <= raceYear);
  const atEnd = data.filter(d => +d.notable === 1);
  const counts = countryOrder.map(country => ({
    country: country,
    count: notable.filter(d => d.country === country).length
  })).sort((a, b) => b.count - a.count);
  const maximum = Math.max(1, ...countryOrder.map(country =>
    atEnd.filter(d => d.country === country).length));
  const x = d3.scaleLinear().domain([0, maximum]).range([0, raceWidth]);
  const y = d3.scaleBand().domain(counts.map(d => d.country))
    .range([0, raceHeight]).padding(0.2);

  raceSvg.select('.race-x-axis').call(d3.axisBottom(x).ticks(6).tickFormat(d3.format('d')));
  const bars = raceSvg.select('.race-bars').selectAll('g.race-row')
    .data(counts, d => d.country).join('g').attr('class', 'race-row')
    .attr('transform', d => `translate(0,${y(d.country)})`);
  bars.selectAll('rect').data(d => [d]).join('rect')
    .attr('height', y.bandwidth()).attr('width', d => x(d.count))
    .attr('fill', d => countryColors[d.country])
    .attr('opacity', d => filters.country === 'All' || filters.country === d.country ? 0.9 : 0.12)
    .style('cursor', 'pointer')
    .on('mouseover', (event, d) => showTooltip(event,
      `<strong>${d.country}</strong><br/>${d.count} notable models through ${raceYear}`))
    .on('mouseout', hideTooltip)
    .on('click', (event, d) => toggleCountry(d.country));
  bars.selectAll('text.race-country').data(d => [d]).join('text')
    .attr('class', 'race-country').attr('x', -8).attr('y', y.bandwidth() / 2 + 5)
    .attr('text-anchor', 'end').style('font-size', '12px')
    .style('cursor', 'pointer').text(d => d.country)
    .on('click', (event, d) => toggleCountry(d.country));
  bars.selectAll('text.race-count').data(d => [d]).join('text')
    .attr('class', 'race-count').attr('x', d => x(d.count) + 6)
    .attr('y', y.bandwidth() / 2 + 5).style('font-size', '12px')
    .text(d => d.count);

  d3.select('#race-year').attr('min', filters.startYear)
    .attr('max', filters.endYear).property('value', raceYear);
  d3.select('#race-year-label').text(raceYear);
  d3.select('#race-caption').text(
    `Through ${raceYear}, the selected data contains ${notable.length} notable models released since ${filters.startYear}. ` +
    'Bars show cumulative counts, not model quality. Click any bar to highlight that country in every chart.');
}
