// state.js (Person A)
// The data, colors and filters that every chart shares.

let allModels = []; // every row of data/ai_models_clean.csv (main.js fills this in)

// One fixed color per country, used in every chart
const countryOrder = ['United States', 'China', 'United Kingdom', 'Multinational', 'Other countries', 'Unknown'];
const countryColors = {
  'United States': '#4E79A7',
  'China': '#E15759',
  'United Kingdom': '#76B7B2',
  'Multinational': '#B07AA1',
  'Other countries': '#F28E2B',
  'Unknown': '#BAB0AC'
};

const accessOrder = ['Open weights', 'API or hosted', 'Unreleased', 'Unknown'];

// Filters
//   startYear, endYear: year range (filters every chart)
//   access: 'All' or one access type (filters every chart, set by clicking in the Policy chart)
//   country: 'All' or one country. This one HIGHLIGHTS that country instead of hiding the others.
const defaultFilters = {
  startYear: 1950,
  endYear: 2026,
  access: 'All',
  country: 'All'
};
let filters = { ...defaultFilters };

// Returns the models that match the year and access filters.
// ignore (optional): list of filters to skip, e.g. ['access'] for the Policy chart
function filterData(rows, ignore = []) {
  return rows.filter(d => {
    if (!ignore.includes('years') && (d.year < filters.startYear || d.year > filters.endYear)) return false;
    if (!ignore.includes('access') && filters.access !== 'All' && d.access !== filters.access) return false;
    return true;
  });
}

// True if this model should be drawn at full strength (no country picked, or it's the picked one)
function isHighlighted(d) {
  return filters.country === 'All' || d.country === filters.country;
}

// Click a country once to highlight it, click it again to clear
function toggleCountry(country) {
  filters.country = filters.country === country ? 'All' : country;
  updateAll();
}

// Click an access type once to filter to it, click it again to clear
function toggleAccess(access) {
  filters.access = filters.access === access ? 'All' : access;
  updateAll();
}

function resetFilters() {
  filters = { ...defaultFilters };
  updateAll();
}

// Call this after changing any filter. It redraws every chart.
function updateAll() {
  const data = filterData(allModels);

  updateControls(data);
  updateEscalation(data);
  updateRace(data);
  updateGap(data);
  updateOrgShare(data);
  updatePolicy(data);
  updateSummary(data);
}
