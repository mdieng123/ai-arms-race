// orgShare.js (Person B)
// PLACEHOLDER: Person B replaces this with the industry vs academia stacked area chart (share of models over time).
// Keep the function names initOrgShare() and updateOrgShare(data). See PROJECT.md.

function initOrgShare() {
  d3.select('#org-chart').append('p').attr('class', 'placeholder');
}

// data = models that match the year and access filters (use allModels if you need everything)
function updateOrgShare(data) {
  d3.select('#org-chart .placeholder').text('Person B: chart goes here. Getting ' + data.length + ' models.');
}
