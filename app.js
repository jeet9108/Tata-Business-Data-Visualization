const DATASET = [
  { month: 'Jan', quarter: 'Q1', region: 'United Kingdom', revenue: 184000, orders: 620, repeatRate: 64 },
  { month: 'Feb', quarter: 'Q1', region: 'Netherlands', revenue: 96000, orders: 290, repeatRate: 71 },
  { month: 'Mar', quarter: 'Q1', region: 'Germany', revenue: 88000, orders: 270, repeatRate: 68 },
  { month: 'Apr', quarter: 'Q2', region: 'United Kingdom', revenue: 210000, orders: 710, repeatRate: 66 },
  { month: 'May', quarter: 'Q2', region: 'France', revenue: 79000, orders: 245, repeatRate: 61 },
  { month: 'Jun', quarter: 'Q2', region: 'India', revenue: 112000, orders: 390, repeatRate: 74 },
  { month: 'Jul', quarter: 'Q3', region: 'United Kingdom', revenue: 226000, orders: 750, repeatRate: 67 },
  { month: 'Aug', quarter: 'Q3', region: 'Germany', revenue: 119000, orders: 350, repeatRate: 70 },
  { month: 'Sep', quarter: 'Q3', region: 'Netherlands', revenue: 134000, orders: 405, repeatRate: 75 },
  { month: 'Oct', quarter: 'Q4', region: 'United Kingdom', revenue: 295000, orders: 940, repeatRate: 69 },
  { month: 'Nov', quarter: 'Q4', region: 'India', revenue: 168000, orders: 560, repeatRate: 77 },
  { month: 'Dec', quarter: 'Q4', region: 'France', revenue: 142000, orders: 430, repeatRate: 65 }
];

let role = 'Strategy';

const regionSelect = document.getElementById('regionSelect');
const quarterSelect = document.getElementById('quarterSelect');
const roleToggle = document.getElementById('roleToggle');
const roleInsight = document.getElementById('roleInsight');

function formatCurrency(val) {
  return '$' + Math.round(val).toLocaleString('en-US');
}

function getFilteredRows() {
  const reg = regionSelect.value;
  const qtr = quarterSelect.value;
  return DATASET.filter(
    (row) => (reg === 'All' || row.region === reg) && (qtr === 'All' || row.quarter === qtr)
  );
}

function renderDashboard() {
  const rows = getFilteredRows();
  const totalRevenue = rows.reduce((sum, r) => sum + r.revenue, 0);
  const totalOrders = rows.reduce((sum, r) => sum + r.orders, 0);
  const aov = totalOrders ? totalRevenue / totalOrders : 0;
  const avgRetention = rows.length
    ? rows.reduce((sum, r) => sum + r.repeatRate, 0) / rows.length
    : 0;

  const byRegion = {};
  for (const r of rows) {
    byRegion[r.region] = (byRegion[r.region] || 0) + r.revenue;
  }
  const rankedRegions = Object.entries(byRegion).sort((a, b) => b[1] - a[1]);
  const topRegion = rankedRegions[0] || ['N/A', 0];
  const topShare = totalRevenue ? ((topRegion[1] / totalRevenue) * 100).toFixed(1) : '0.0';

  document.getElementById('kpiRevenue').textContent = formatCurrency(totalRevenue);
  document.getElementById('kpiOrders').textContent = `${totalOrders.toLocaleString()} Orders`;
  document.getElementById('kpiAov').textContent = formatCurrency(aov);
  document.getElementById('kpiRetention').textContent = `${avgRetention.toFixed(1)}%`;
  document.getElementById('kpiTopMarket').textContent = topRegion[0];
  document.getElementById('kpiTopShare').textContent = `${topShare}% of filtered revenue`;

  roleInsight.textContent =
    role === 'Strategy'
      ? `Strategy Insight: Focus capital on ${topRegion[0]} (${topShare}% share) and replicate Q4 seasonal expansion across high-retention markets.`
      : `Marketing Insight: Repeat customer retention averages ${avgRetention.toFixed(1)}% — prioritize loyalty campaigns in high-AOV segments.`;

  renderTrendChart(rows);
  renderRegionBars(rankedRegions, totalRevenue);
}

function renderTrendChart(rows) {
  const container = document.getElementById('trendChart');
  if (!rows.length) {
    container.innerHTML = '<p class="muted">No data for current filter selection.</p>';
    return;
  }
  const maxRev = Math.max(...rows.map((r) => r.revenue), 1);
  const width = 520;
  const height = 210;
  const pad = 28;
  const barW = Math.max(18, (width - pad * 2) / rows.length - 8);

  const bars = rows
    .map((r, i) => {
      const h = ((r.revenue / maxRev) * (height - 56));
      const x = pad + i * ((width - pad * 2) / rows.length);
      const y = height - 28 - h;
      return `
        <g>
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="5" fill="#3b82f6" />
          <text x="${(x + barW / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="#98a2b3" font-size="10">${r.month}</text>
        </g>
      `;
    })
    .join('');

  container.innerHTML = `<svg viewBox="0 0 ${width} ${height}" aria-label="Monthly Revenue Chart">${bars}</svg>`;
}

function renderRegionBars(rankedRegions, totalRevenue) {
  const box = document.getElementById('regionBars');
  if (!rankedRegions.length) {
    box.innerHTML = '<p class="muted">No regional breakdown available.</p>';
    return;
  }
  box.innerHTML = rankedRegions
    .map(([name, val]) => {
      const pct = totalRevenue ? (val / totalRevenue) * 100 : 0;
      return `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${name}</span>
            <span>${formatCurrency(val)} (${pct.toFixed(1)}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    })
    .join('');
}

roleToggle.addEventListener('click', () => {
  role = role === 'Strategy' ? 'Marketing' : 'Strategy';
  roleToggle.textContent = `View: ${role} Perspective`;
  renderDashboard();
});

regionSelect.addEventListener('change', renderDashboard);
quarterSelect.addEventListener('change', renderDashboard);

document.getElementById('exportCsv').addEventListener('click', () => {
  const rows = getFilteredRows();
  const csv = [
    'Month,Quarter,Region,RevenueUSD,Orders,RepeatRatePct',
    ...rows.map((r) => `${r.month},${r.quarter},${r.region},${r.revenue},${r.orders},${r.repeatRate}`)
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'tata-business-insights.csv';
  link.click();
});

document.getElementById('forecastForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('targetName').value.trim();
  const rev = Number(document.getElementById('targetRevenue').value);
  const margin = Number(document.getElementById('targetMargin').value);
  const feedback = document.getElementById('validationFeedback');

  if (name.length < 3) {
    feedback.className = 'feedback err';
    feedback.textContent = 'Validation Error: Initiative name must be at least 3 characters.';
    return;
  }
  if (!Number.isFinite(rev) || rev < 10000 || rev > 50000000) {
    feedback.className = 'feedback err';
    feedback.textContent = 'Validation Error: Projected revenue must be between $10,000 and $50,000,000.';
    return;
  }
  if (!Number.isFinite(margin) || margin < 1 || margin > 65) {
    feedback.className = 'feedback err';
    feedback.textContent = 'Validation Error: Expected margin must be between 1% and 65%.';
    return;
  }

  const estProfit = (rev * margin) / 100;
  feedback.className = 'feedback ok';
  feedback.textContent = `Validated "${name}": Projected Gross Profit is ${formatCurrency(estProfit)} at ${margin}% margin.`;
});

renderDashboard();
