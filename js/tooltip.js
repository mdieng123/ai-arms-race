// tooltip.js
// One tooltip for every chart. The <div id="tooltip"> is in index.html.

function showTooltip(event, html) {
  d3.select('#tooltip')
    .style('display', 'block')
    .html(html)
    .style('left', (event.pageX + 20) + 'px')
    .style('top', (event.pageY - 28) + 'px');
}

function hideTooltip() {
  d3.select('#tooltip').style('display', 'none');
}

// Writes big numbers like 3.1e23 as "3.1 × 10²³" so they're easier to read
function formatPower(value) {
  if (value == null || isNaN(value)) return 'Not reported';
  if (value < 1000) return d3.format(',')(Math.round(value)); // small numbers read fine as they are
  const power = Math.floor(Math.log10(value));
  const front = value / Math.pow(10, power);
  return d3.format('.2~f')(front) + ' × 10' + superscript(power);
}

function superscript(number) {
  const digits = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  return String(number).split('').map(c => digits[c]).join('');
}

// Writes dollar amounts like $4.6M or $1.2B
function formatCost(value) {
  if (value == null || isNaN(value)) return 'Not reported';
  return '$' + d3.format('.2~s')(value).replace('G', 'B');
}
