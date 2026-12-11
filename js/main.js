// main.js (Person A)
// Loads the data once and starts every chart.

function init() {
  d3.csv('./data/ai_models_clean.csv', d3.autoType)
    .then(data => {
      // autoType reads the date column as a Date already
      allModels = data;
      console.log('Loaded', allModels.length, 'models');

      initControls();
      initEscalation();
      initRace();
      initGap();
      initOrgShare();
      initPolicy();
      initSummary();
      initScrolly(); // Person C: scroll steps and story buttons

      updateAll();
    })
    .catch(error => console.error('Error loading data:', error));
}

window.addEventListener('load', init);
