// gapTracker.js (Person B)
// PLACEHOLDER: Person B replaces this with the gap tracker (how many months China's best model trails the US frontier, year by year).
// Keep the function names initGap() and updateGap(data). See PROJECT.md.

function initGap() {
  d3.select('#gap-chart').append('p').attr('class', 'placeholder');
}

// data = models that match the year and access filters (use allModels if you need everything)
function updateGap(data) {
  d3.select('#gap-chart .placeholder').text('Person B: chart goes here. Getting ' + data.length + ' models.');
}
