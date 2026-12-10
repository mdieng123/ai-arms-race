// summary.js (Person C)
// PLACEHOLDER: Person C replaces this with the "where are we now?" panel that updates with the filters.
// Keep the function names initSummary() and updateSummary(data). See PROJECT.md.

function initSummary() {
  d3.select('#summary-panel').append('p').attr('class', 'placeholder');
}

// data = models that match the year and access filters (use allModels if you need everything)
function updateSummary(data) {
  d3.select('#summary-panel .placeholder').text('Person C: chart goes here. Getting ' + data.length + ' models.');
}
