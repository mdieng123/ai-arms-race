// policy.js (Person C)
// PLACEHOLDER: Person C replaces this with the open vs closed chart (accessibility by country or over time; clicking a category calls toggleAccess).
// Keep the function names initPolicy() and updatePolicy(data). See PROJECT.md.

function initPolicy() {
  d3.select('#policy-chart').append('p').attr('class', 'placeholder');
}

// data = models that match the year and access filters (use allModels if you need everything)
function updatePolicy(data) {
  d3.select('#policy-chart .placeholder').text('Person C: chart goes here. Getting ' + data.length + ' models.');
}
