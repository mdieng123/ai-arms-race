// scrolly.js (Person C)
// The scrollytelling layer:
//   - each chart is a "scene" with story text that stays next to it while you scroll
//   - the scene in the middle of the screen is "active" (its text is dark, the others fade)
//   - the act menu at the top shows which act you are in, and a thin bar shows how far down the page you are
//   - buttons in the story text change the charts (trend lines, play the race, highlight China, ...)
// No scrolling library: one IntersectionObserver, like the plain JavaScript we used in class.

function initScrolly() {
  // 1. Active scene and act: watch which scene crosses the middle of the screen
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      d3.selectAll('.scene').classed('active', false);
      d3.select(entry.target).classed('active', true);
      const act = entry.target.closest('.act').id;
      d3.selectAll('#act-nav a').classed('current', function () { return this.dataset.act === act; });
    });
  }, { rootMargin: '-45% 0px -45% 0px' }); // a thin band in the middle of the screen

  document.querySelectorAll('.scene').forEach(scene => observer.observe(scene));

  // The summary section has no scene, so mark its menu item when it reaches the middle
  const summaryObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      d3.selectAll('.scene').classed('active', false);
      d3.selectAll('#act-nav a').classed('current', function () { return this.dataset.act === 'act-summary'; });
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  summaryObserver.observe(document.getElementById('act-summary'));

  // 2. Reading progress bar
  window.addEventListener('scroll', updateProgress);
  updateProgress();

  // 3. Story buttons
  d3.select('#story-show-trend').on('click', () => {
    showTrend = !showTrend;
    d3.select('#trend-toggle').property('checked', showTrend);
    updateAll();
  });

  d3.select('#story-play-race').on('click', () => {
    // Start from the first year so the whole race plays
    raceStop();
    raceYear = filters.startYear;
    d3.select('#race-play').dispatch('click');
  });

  d3.select('#story-highlight-china').on('click', () => toggleCountry('China'));

  d3.select('#story-policy-time').on('click', () => {
    setPolicyView(policyView === 'time' ? 'country' : 'time');
    updateStoryButtons();
  });

  d3.select('#story-policy-open').on('click', () => toggleAccess('Open weights'));
}

function updateProgress() {
  const scrolled = window.scrollY;
  const total = document.documentElement.scrollHeight - window.innerHeight;
  d3.select('#progress-bar').style('width', (total > 0 ? 100 * scrolled / total : 0) + '%');
}

// Keep the button labels in step with the filters (called from updateSummary on every redraw)
function updateStoryButtons() {
  d3.select('#story-show-trend').text(showTrend ? 'Hide the doubling time lines' : 'Show the doubling time lines');
  d3.select('#story-highlight-china').text(filters.country === 'China' ? 'Stop highlighting China' : 'Highlight China everywhere');
  d3.select('#story-policy-time').text(policyView === 'time' ? 'Back to the country view' : 'See the change over time');
  d3.select('#story-policy-open').text(filters.access === 'Open weights' ? 'Show all models again' : 'Show only open models everywhere');
}
