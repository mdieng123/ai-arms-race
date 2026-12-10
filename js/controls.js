// controls.js (Person A)
// The filter bar at the top: year range, country to highlight, accessibility, reset.

function initControls() {
  const years = d3.range(1950, 2027);
  const bar = d3.select('#controls');

  bar.append('label').text('From ');
  bar.append('select').attr('id', 'start-year')
    .on('change', function () {
      filters.startYear = +this.value;
      if (filters.startYear > filters.endYear) filters.endYear = filters.startYear;
      updateAll();
    })
    .selectAll('option').data(years).join('option').attr('value', d => d).text(d => d);

  bar.append('label').text(' to ');
  bar.append('select').attr('id', 'end-year')
    .on('change', function () {
      filters.endYear = +this.value;
      if (filters.endYear < filters.startYear) filters.startYear = filters.endYear;
      updateAll();
    })
    .selectAll('option').data(years).join('option').attr('value', d => d).text(d => d);

  bar.append('label').text('  Highlight country ');
  bar.append('select').attr('id', 'country-select')
    .on('change', function () {
      filters.country = this.value;
      updateAll();
    })
    .selectAll('option').data(['All'].concat(countryOrder)).join('option').attr('value', d => d).text(d => d);

  bar.append('label').text('  Access ');
  bar.append('select').attr('id', 'access-select')
    .on('change', function () {
      filters.access = this.value;
      updateAll();
    })
    .selectAll('option').data(['All'].concat(accessOrder)).join('option').attr('value', d => d).text(d => d);

  bar.append('button').text('Reset').on('click', resetFilters);

  bar.append('p').attr('id', 'summary-line');
}

function updateControls(data) {
  // Other charts can change the filters too (clicks), so always copy the filters into the dropdowns
  d3.select('#start-year').property('value', filters.startYear);
  d3.select('#end-year').property('value', filters.endYear);
  d3.select('#country-select').property('value', filters.country);
  d3.select('#access-select').property('value', filters.access);

  let text = 'Showing ' + d3.format(',')(data.length) + ' models from ' + filters.startYear + ' to ' + filters.endYear;
  if (filters.access !== 'All') text += ', access: ' + filters.access;
  if (filters.country !== 'All') text += ', highlighting ' + filters.country;
  d3.select('#summary-line').text(text);
}
