// race.js (Person B)
// PLACEHOLDER: Person B replaces this with the animated race chart (cumulative notable models or top compute by country, with play/pause and a year scrubber).
// Keep the function names initRace() and updateRace(data). See PROJECT.md.

function initRace() {
  d3.select('#race-chart').append('p').attr('class', 'placeholder');
}

// data = models that match the year and access filters (use allModels if you need everything)
function updateRace(data) {
  d3.select('#race-chart .placeholder').text('Person B: chart goes here. Getting ' + data.length + ' models.');
}
