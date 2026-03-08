// ════════════════════════════════════════════════════════════════════════════
//  CRM Intelligence Engine — Main Application Controller
// ════════════════════════════════════════════════════════════════════════════

// ── Chart.js global defaults ──────────────────────────────────────────────
Chart.defaults.color = '#8B95B0';
Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
Chart.defaults.plugins.legend.labels.boxWidth = 12;
Chart.defaults.plugins.legend.labels.padding = 14;
Chart.defaults.font.family = "'Inter', sans-serif";

const PALETTE = {
    blue: '#4F8EF7', green: '#00E5A0',
    amber: '#F7A240', coral: '#FF5E7D',
    purple: '#A78BFA', cyan: '#22D3EE',
    muted: '#4A536B'
};

// Colour scales by score (0–100): green → amber → coral
function scoreColor(score) {
    if (score >= 70) return PALETTE.green;
    if (score >= 40) return PALETTE.amber;
    return PALETTE.coral;
}
function riskColor(pct) {
    if (pct <= 30) return PALETTE.green;
    if (pct <= 60) return PALETTE.amber;
    return PALETTE.coral;
}
function churnColor(level) {
    return level === 'High' ? PALETTE.coral : level === 'Medium' ? PALETTE.amber : PALETTE.green;
}

// ── Chart registry (for destruction on recalc) ────────────────────────────
const chartRefs = {};

function destroyChart(id) {
    if (chartRefs[id]) { chartRefs[id].destroy(); delete chartRefs[id]; }
}

// ── Format helpers ────────────────────────────────────────────────────────
const fmt$ = v => '$' + (v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v);
const fmtPct = v => v + '%';
const pillClass = (level) =>
    level === 'Hot' || level === 'High' || level === 'Low Risk' ? 'green' :
        level === 'Warm' || level === 'Medium' ? 'amber' :
            level === 'Cool' || level === 'High Risk' ? 'coral' : 'muted';

// ── Global state ──────────────────────────────────────────────────────────
let analysisResults = [];
let allAlerts = [];

// ═══════════════════════════════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
    // Auth guard
    const user = sessionStorage.getItem('crm_user');
    if (!user) { window.location.href = 'index.html'; return; }
    const u = JSON.parse(user);
    document.getElementById('user-name').textContent = u.name;
    document.getElementById('user-role').textContent = u.role;
    document.getElementById('user-avatar').textContent = u.name.charAt(0).toUpperCase();

    startClock();
    initApp();

    // Close alert dropdown on outside click
    document.addEventListener('click', e => {
        const wrap = document.getElementById('alert-bell').closest('.alert-bell-wrap');
        if (!wrap.contains(e.target)) closeAlertDropdown();
    });
});

function initApp() {
    const data = initData();
    analysisResults = runFullAnalysis(data);

    renderTrustDashboard(analysisResults, data);
    renderPipelineDashboard(analysisResults, data);
    renderForecastDashboard(analysisResults, data);
    renderChurnDashboard(analysisResults, data);
    renderReports(analysisResults);
    buildAlerts(analysisResults);

    const now = new Date().toLocaleTimeString();
    document.getElementById('footer-refresh-time').textContent = now;
    document.getElementById('trust-refreshed').textContent = now;
}

function recalculate() {
    const icon = document.getElementById('refresh-icon');
    icon.classList.add('spin');
    setTimeout(() => icon.classList.remove('spin'), 500);
    initApp();
}

// ── Live clock ─────────────────────────────────────────────────────────────
function startClock() {
    const el = document.getElementById('live-clock');
    const tick = () => {
        el.textContent = new Date().toLocaleString('en-IN', {
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
        });
    };
    tick();
    setInterval(tick, 1000);
}

// ─── Nav switching ────────────────────────────────────────────────────────
function switchSection(id, navEl) {
    document.querySelectorAll('.dash-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('section-' + id).classList.add('active');
    navEl.classList.add('active');
}

// ─── Alert dropdown ───────────────────────────────────────────────────────
function toggleAlertDropdown() {
    document.getElementById('alert-dropdown').classList.toggle('open');
}
function closeAlertDropdown() {
    document.getElementById('alert-dropdown').classList.remove('open');
}

// ═══════════════════════════════════════════════════════════════════════════
//  ALERT SYSTEM
// ═══════════════════════════════════════════════════════════════════════════
function buildAlerts(results) {
    allAlerts = [];

    results.forEach(r => {
        // Unreliable CRM data
        if (r.dcs < 40) {
            allAlerts.push({
                type: 'coral', icon: '🚨',
                title: 'Unreliable CRM Data Detected',
                desc: `${r.lead.name} (${r.lead.company}) — DCS: ${r.dcs}`,
                dash: 'trust'
            });
        }
        // Deal likely to drop
        if (r.DropOffProbability > 60 && r.deal) {
            allAlerts.push({
                type: 'coral', icon: '📉',
                title: 'Deal Likely to Drop',
                desc: `${r.deal.title} — Drop-off: ${r.DropOffProbability}%`,
                dash: 'pipeline'
            });
        }
        // Manager intervention
        if (r.actions && r.actions.managerIntervention) {
            allAlerts.push({
                type: 'amber', icon: '👔',
                title: 'Manager Intervention Required',
                desc: `${r.lead.name} — DCS below threshold (${r.dcs})`,
                dash: 'trust'
            });
        }
        // Deal revival
        if (r.actions && r.actions.dealRevivalRecommended && r.deal) {
            allAlerts.push({
                type: 'amber', icon: '🔄',
                title: 'Deal Revival Recommended',
                desc: `${r.deal.title} (${r.deal.company}) — Stagnation: ${r.StagnationRiskPct}%`,
                dash: 'pipeline'
            });
        }
        // High churn
        if (r.ChurnRiskLevel === 'High') {
            allAlerts.push({
                type: 'coral', icon: '🔥',
                title: 'High Churn Risk Customer',
                desc: `${r.lead.name} — FrictionIndex: ${r.FrictionIndex}`,
                dash: 'churn'
            });
        }
    });

    // Sales bias: reps with accuracy < 0.6
    // (added separately from results)
    const data = getData();
    data.reps.forEach(rep => {
        if (rep.historicalAccuracy < 0.6) {
            allAlerts.push({
                type: 'amber', icon: '📊',
                title: 'Sales Forecast Bias Detected',
                desc: `${rep.name} — Historical accuracy: ${Math.round(rep.historicalAccuracy * 100)}%`,
                dash: 'forecast'
            });
        }
    });

    // Update global badge
    const count = allAlerts.length;
    const badge = document.getElementById('alert-count-badge');
    badge.textContent = count;
    badge.classList.toggle('show', count > 0);

    const bell = document.getElementById('alert-bell');
    bell.classList.toggle('has-alerts', count > 0);
    document.getElementById('alert-dd-count').textContent = count + ' active';

    // Populate dropdown list
    const list = document.getElementById('alert-dd-list');
    if (count === 0) {
        list.innerHTML = '<div class="alert-dropdown-empty">✅ No active alerts</div>';
    } else {
        list.innerHTML = allAlerts.map(a => `
      <div class="alert-dropdown-item" onclick="switchSection('${a.dash}', document.querySelector('[data-section=${a.dash}]'))">
        <span class="alert-dd-icon">${a.icon}</span>
        <div class="alert-dd-text">
          <div class="alert-dd-title">${a.title}</div>
          <div class="alert-dd-subtitle">${a.desc}</div>
        </div>
      </div>
    `).join('');
    }

    // Update per-section nav badges
    ['trust', 'pipeline', 'forecast', 'churn'].forEach(dash => {
        const c = allAlerts.filter(a => a.dash === dash).length;
        const el = document.getElementById('badge-' + dash);
        if (el) {
            el.textContent = c;
            el.classList.toggle('visible', c > 0);
        }
    });
}

function dashAlerts(dash) {
    return allAlerts.filter(a => a.dash === dash);
}

function renderAlertBanners(containerId, alerts) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = alerts.map(a => `
    <div class="alert-banner alert-${a.type}">
      <span class="alert-icon">${a.icon}</span>
      <div class="alert-body">
        <div class="alert-title">${a.title}</div>
        <div class="alert-desc">${a.desc}</div>
      </div>
    </div>
  `).join('');
}

// ═══════════════════════════════════════════════════════════════════════════
//  TRUST DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
function renderTrustDashboard(results) {
    renderAlertBanners('trust-alerts', dashAlerts('trust'));

    // ── Gauge Grid ────────────────────────────────────────────────────────
    const grid = document.getElementById('trust-gauge-grid');
    grid.innerHTML = results.map(r => {
        const dcs = r.dcs;
        const color = scoreColor(dcs);
        const level = dcs >= 70 ? 'High' : dcs >= 40 ? 'Medium' : 'Low';
        const lClass = dcs >= 70 ? 'green' : dcs >= 40 ? 'amber' : 'coral';
        // SVG ring: circumference = 2π×r = 2π×44 ≈ 276.46
        const C = 276.46;
        const offset = C - (dcs / 100) * C;
        return `
      <div class="score-ring-card">
        <div class="score-ring-wrap">
          <svg class="score-ring-svg" viewBox="0 0 100 100">
            <circle class="score-ring-track" cx="50" cy="50" r="44"/>
            <circle class="score-ring-fill" cx="50" cy="50" r="44"
              stroke="${color}"
              stroke-dasharray="${C}"
              stroke-dashoffset="${offset}"/>
          </svg>
          <div class="score-ring-text">
            <span class="ring-score" style="color:${color}">${dcs}</span>
            <span class="ring-label">DCS</span>
          </div>
        </div>
        <div class="score-ring-name">${r.lead.name}</div>
        <div class="score-ring-company">${r.lead.company}</div>
        <div class="score-ring-trust">
          <span class="pill ${lClass}">${level} Trust</span>
        </div>
      </div>
    `;
    }).join('');

    // ── Bar Chart: DCS by lead ────────────────────────────────────────────
    destroyChart('trust-bar');
    const labels = results.map(r => r.lead.name.split(' ')[0]);
    const dcsData = results.map(r => r.dcs);
    const bgColors = dcsData.map(d => scoreColor(d) + 'CC');
    const borderColors = dcsData.map(d => scoreColor(d));

    chartRefs['trust-bar'] = new Chart(document.getElementById('trust-bar-chart'), {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'DCS',
                data: dcsData,
                backgroundColor: bgColors,
                borderColor: borderColors,
                borderWidth: 2,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    min: 0, max: 100,
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { callback: v => v + '%' }
                },
                x: { grid: { display: false } }
            }
        }
    });

    // ── Donut: Trust level breakdown ──────────────────────────────────────
    const high = results.filter(r => r.dcs >= 70).length;
    const medium = results.filter(r => r.dcs >= 40 && r.dcs < 70).length;
    const low = results.filter(r => r.dcs < 40).length;

    destroyChart('trust-donut');
    chartRefs['trust-donut'] = new Chart(document.getElementById('trust-donut-chart'), {
        type: 'doughnut',
        data: {
            labels: ['High (≥70)', 'Medium (40–69)', 'Low (<40)'],
            datasets: [{
                data: [high, medium, low],
                backgroundColor: [PALETTE.green + 'B0', PALETTE.amber + 'B0', PALETTE.coral + 'B0'],
                borderColor: [PALETTE.green, PALETTE.amber, PALETTE.coral],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            cutout: '65%',
            plugins: { legend: { position: 'bottom' } }
        }
    });

    // ── Table ─────────────────────────────────────────────────────────────
    const tbody = document.getElementById('trust-table-body');
    tbody.innerHTML = results.map(r => {
        const level = r.dcs >= 70 ? 'High' : r.dcs >= 40 ? 'Medium' : 'Low';
        const lClass = r.dcs >= 70 ? 'green' : r.dcs >= 40 ? 'amber' : 'coral';
        const actionFlag = r.actions?.managerIntervention
            ? '<span class="pill coral">⚠ Manager Review</span>'
            : r.dcs >= 70
                ? '<span class="pill green">✓ Reliable</span>'
                : '<span class="pill amber">🔍 Audit CRM</span>';
        return `
      <tr>
        <td class="bold">${r.lead.name}</td>
        <td>${r.lead.company}</td>
        <td>${r.lead.lastUpdatedDays === 0 ? 'Today' : r.lead.lastUpdatedDays + 'd ago'}</td>
        <td class="mono">${r.lead.activitiesLogged}/${r.lead.expectedActivities}</td>
        <td>
          <span style="font-weight:800;color:${scoreColor(r.dcs)}">${r.dcs}</span>
          <div class="progress-bar" style="width:80px;margin-top:4px">
            <div class="progress-fill" style="width:${r.dcs}%;background:${scoreColor(r.dcs)}"></div>
          </div>
        </td>
        <td><span class="pill ${lClass}">${level}</span></td>
        <td>${actionFlag}</td>
      </tr>
    `;
    }).join('');
}

// ═══════════════════════════════════════════════════════════════════════════
//  PIPELINE DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
function renderPipelineDashboard(results) {
    renderAlertBanners('pipeline-alerts', dashAlerts('pipeline'));

    // ── KPI tiles ─────────────────────────────────────────────────────────
    const totalPipelineValue = results.reduce((s, r) => s + (r.deal?.value || 0), 0);
    const highRisk = results.filter(r => r.DropOffProbability > 60).length;
    const avgStag = Math.round(results.reduce((s, r) => s + r.StagnationRiskPct, 0) / results.length);
    const staleDeals = results.filter(r => r.deal && r.deal.lastContactDays > 7).length;

    document.getElementById('pipeline-kpis').innerHTML = `
    <div class="kpi-tile">
      <div class="kpi-icon blue">💼</div>
      <div class="kpi-body">
        <div class="kpi-value">${fmt$(totalPipelineValue)}</div>
        <div class="kpi-label">Total Pipeline</div>
        <div class="kpi-sub">Across ${results.length} active leads</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon coral">⚡</div>
      <div class="kpi-body">
        <div class="kpi-value">${highRisk}</div>
        <div class="kpi-label">High Drop-off Risk</div>
        <div class="kpi-sub">DropOff probability &gt; 60%</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon amber">⏳</div>
      <div class="kpi-body">
        <div class="kpi-value">${avgStag}%</div>
        <div class="kpi-label">Avg Stagnation Risk</div>
        <div class="kpi-sub">Across all deals</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon purple">📵</div>
      <div class="kpi-body">
        <div class="kpi-value">${staleDeals}</div>
        <div class="kpi-label">No-Contact > 7d</div>
        <div class="kpi-sub">Require immediate outreach</div>
      </div>
    </div>
  `;

    // ── Kanban Board ──────────────────────────────────────────────────────
    const stages = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won'];
    const kanban = document.getElementById('kanban-board');
    kanban.innerHTML = stages.map(stage => {
        const stageDeals = results.filter(r => r.deal && r.deal.stage === stage);
        const cards = stageDeals.map(r => {
            const riskClass = r.DropOffProbability > 60 ? 'risk-high'
                : r.DropOffProbability > 30 ? 'risk-medium' : 'risk-low';
            return `
        <div class="deal-card ${riskClass}">
          <div class="deal-card-title">${r.deal.title}</div>
          <div class="deal-card-company">${r.deal.company}</div>
          <div class="deal-card-value">${fmt$(r.deal.value)}</div>
          <div class="deal-card-meta">
            <div class="deal-card-stat">
              <span class="deal-card-stat-label">Days in stage</span>
              <span class="deal-card-stat-val" style="color:${riskColor(r.StagnationRiskPct)}">${r.deal.daysInStage}d</span>
            </div>
            <div class="deal-card-stat">
              <span class="deal-card-stat-label">Last contact</span>
              <span class="deal-card-stat-val">${r.deal.lastContactDays}d ago</span>
            </div>
            <div class="deal-card-stat">
              <span class="deal-card-stat-label">Stagnation</span>
              <span class="deal-card-stat-val" style="color:${riskColor(r.StagnationRiskPct)}">${r.StagnationRiskPct}%</span>
            </div>
          </div>
          <div class="deal-card-footer">
            <div class="progress-bar">
              <div class="progress-fill" style="width:${r.DropOffProbability}%;background:${riskColor(r.DropOffProbability)}"></div>
            </div>
            <div class="deal-card-drop" style="color:${riskColor(r.DropOffProbability)};margin-top:4px">
              Drop-off: ${r.DropOffProbability}%
            </div>
          </div>
        </div>
      `;
        }).join('') || '<div style="color:var(--text-muted);font-size:12px;padding:8px 0">No deals</div>';

        return `
      <div class="kanban-col">
        <div class="kanban-col-header">
          <span class="kanban-col-title">${stage}</span>
          <span class="kanban-col-count">${stageDeals.length}</span>
        </div>
        ${cards}
      </div>
    `;
    }).join('');

    // ── Scatter: Days-in-stage vs DropOff ────────────────────────────────
    const scatterData = results
        .filter(r => r.deal)
        .map(r => ({
            x: r.deal.daysInStage,
            y: r.DropOffProbability,
            r: Math.max(6, Math.sqrt(r.deal.value / 1500)),
            label: r.deal.title
        }));

    destroyChart('pipe-scatter');
    chartRefs['pipe-scatter'] = new Chart(document.getElementById('pipeline-scatter-chart'), {
        type: 'bubble',
        data: {
            datasets: [{
                label: 'Deals',
                data: scatterData,
                backgroundColor: scatterData.map(d => riskColor(d.y) + '80'),
                borderColor: scatterData.map(d => riskColor(d.y)),
                borderWidth: 2
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const d = ctx.raw;
                            return `${scatterData[ctx.dataIndex].label} | Days: ${d.x} | Drop-off: ${d.y}%`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: { display: true, text: 'Days in Stage', color: '#8B95B0' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                },
                y: {
                    min: 0, max: 100,
                    title: { display: true, text: 'Drop-off Probability (%)', color: '#8B95B0' },
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { callback: v => v + '%' }
                }
            }
        }
    });

    // ── Bar: Stagnation risk per deal ─────────────────────────────────────
    const dealResults = results.filter(r => r.deal);
    destroyChart('pipe-bar');
    chartRefs['pipe-bar'] = new Chart(document.getElementById('pipeline-bar-chart'), {
        type: 'bar',
        data: {
            labels: dealResults.map(r => r.deal.title.split(' ').slice(0, 2).join(' ')),
            datasets: [{
                label: 'Stagnation %',
                data: dealResults.map(r => r.StagnationRiskPct),
                backgroundColor: dealResults.map(r => riskColor(r.StagnationRiskPct) + 'B0'),
                borderColor: dealResults.map(r => riskColor(r.StagnationRiskPct)),
                borderWidth: 2, borderRadius: 5
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { min: 0, max: 100, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { callback: v => v + '%' } },
                y: { grid: { display: false } }
            }
        }
    });

    // ── Follow-up table ───────────────────────────────────────────────────
    const tbody = document.getElementById('pipeline-table-body');
    tbody.innerHTML = results.filter(r => r.deal).map(r => {
        const fu = r.followUp;
        const stopFlag = fu?.StopFollowUpFlag
            ? '<span class="pill coral">🛑 Stop Outreach</span>'
            : r.actions?.highPriorityFollowUp
                ? '<span class="pill green">⚡ High Priority</span>'
                : r.actions?.dealRevivalRecommended
                    ? '<span class="pill amber">🔄 Revival Needed</span>'
                    : '<span class="pill muted">Continue</span>';
        const channelIcon = { 'LinkedIn': '💼', 'Phone Call': '📞', 'Email': '✉️' };
        return `
      <tr>
        <td class="bold">${r.deal.title}</td>
        <td><span class="pill blue" style="font-size:10px">${r.deal.stage}</span></td>
        <td class="mono">${r.deal.lastContactDays}d ago</td>
        <td style="color:${riskColor(r.DropOffProbability)};font-weight:600">${fu?.RecommendedFollowUpTime || '—'}</td>
        <td>${channelIcon[fu?.RecommendedChannel] || '✉️'} ${fu?.RecommendedChannel || '—'}</td>
        <td>
          <span style="font-weight:800;color:${riskColor(r.DropOffProbability)}">${r.DropOffProbability}%</span>
          <div class="progress-bar" style="width:70px;margin-top:3px">
            <div class="progress-fill" style="width:${r.DropOffProbability}%;background:${riskColor(r.DropOffProbability)}"></div>
          </div>
        </td>
        <td>${stopFlag}</td>
      </tr>
    `;
    }).join('');
}

// ═══════════════════════════════════════════════════════════════════════════
//  FORECAST DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
function renderForecastDashboard(results) {
    const withForecast = results.filter(r => r.forecast);

    // ── KPI tiles ─────────────────────────────────────────────────────────
    const rawTotal = withForecast.reduce((s, r) => s + r.deal.value, 0);
    const corrTotal = withForecast.reduce((s, r) => s + r.forecast.CorrectedForecastValue, 0);
    const variance = rawTotal - corrTotal;
    const variancePct = Math.round((variance / rawTotal) * 100);
    const avgTrust = Math.round(withForecast.reduce((s, r) => s + r.forecast.ForecastTrustScore, 0) / withForecast.length);

    document.getElementById('forecast-kpis').innerHTML = `
    <div class="kpi-tile">
      <div class="kpi-icon blue">💰</div>
      <div class="kpi-body">
        <div class="kpi-value">${fmt$(rawTotal)}</div>
        <div class="kpi-label">Total Pipeline Value</div>
        <div class="kpi-sub">Unweighted sum</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon green">🎯</div>
      <div class="kpi-body">
        <div class="kpi-value">${fmt$(corrTotal)}</div>
        <div class="kpi-label">Corrected Forecast</div>
        <div class="kpi-sub">After acc × DCS weighting</div>
        <div class="kpi-trend down">▼ ${variancePct}% variance</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon amber">⚖️</div>
      <div class="kpi-body">
        <div class="kpi-value">${fmt$(variance)}</div>
        <div class="kpi-label">Forecast Risk Gap</div>
        <div class="kpi-sub">Overestimated pipeline</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon purple">🏆</div>
      <div class="kpi-body">
        <div class="kpi-value">${avgTrust}</div>
        <div class="kpi-label">Avg Forecast Trust Score</div>
        <div class="kpi-sub">0–100 weighted score</div>
      </div>
    </div>
  `;

    renderAlertBanners('forecast-alerts', dashAlerts('forecast'));

    // ── Grouped bar: Raw vs Corrected ─────────────────────────────────────
    const labels = withForecast.map(r => r.deal.title.split(' ').slice(0, 2).join(' '));
    destroyChart('fc-bar');
    chartRefs['fc-bar'] = new Chart(document.getElementById('forecast-bar-chart'), {
        type: 'bar',
        data: {
            labels,
            datasets: [
                {
                    label: 'Raw Deal Value',
                    data: withForecast.map(r => r.deal.value),
                    backgroundColor: PALETTE.blue + '50',
                    borderColor: PALETTE.blue,
                    borderWidth: 1, borderRadius: 4
                },
                {
                    label: 'Corrected Forecast',
                    data: withForecast.map(r => r.forecast.CorrectedForecastValue),
                    backgroundColor: PALETTE.green + '70',
                    borderColor: PALETTE.green,
                    borderWidth: 1, borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: {
                y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { callback: v => '$' + (v / 1000).toFixed(0) + 'K' }
                },
                x: { grid: { display: false } }
            }
        }
    });

    // ── Donut: Rep accuracy ───────────────────────────────────────────────
    const data = getData();
    const repColors = [PALETTE.blue, PALETTE.green, PALETTE.amber, PALETTE.coral, PALETTE.purple];
    destroyChart('fc-donut');
    chartRefs['fc-donut'] = new Chart(document.getElementById('forecast-donut-chart'), {
        type: 'doughnut',
        data: {
            labels: data.reps.map(r => r.name.split(' ')[0]),
            datasets: [{
                data: data.reps.map(r => Math.round(r.historicalAccuracy * 100)),
                backgroundColor: repColors.map(c => c + 'A0'),
                borderColor: repColors,
                borderWidth: 2
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            cutout: '55%',
            plugins: {
                legend: { position: 'bottom' },
                tooltip: { callbacks: { label: ctx => ctx.label + ': ' + ctx.raw + '% accuracy' } }
            }
        }
    });

    // ── Forecast table ────────────────────────────────────────────────────
    const tbody = document.getElementById('forecast-table-body');
    tbody.innerHTML = withForecast.map(r => {
        const tsClass = r.forecast.ForecastTrustScore >= 70 ? 'color-green'
            : r.forecast.ForecastTrustScore >= 45 ? 'color-amber' : 'color-coral';
        const biasFlag = r.rep.historicalAccuracy < 0.6
            ? '<span class="pill coral">⚠ Bias Risk</span>' : '';
        return `
      <tr>
        <td class="bold">${r.deal.title}</td>
        <td>${r.rep.name} ${biasFlag}</td>
        <td class="mono">${fmt$(r.deal.value)}</td>
        <td>
          <span style="font-weight:700;color:${scoreColor(r.rep.historicalAccuracy * 100)}">
            ${Math.round(r.rep.historicalAccuracy * 100)}%
          </span>
        </td>
        <td>
          <span style="font-weight:700;color:${scoreColor(r.dcs)}">${r.dcs}</span>
        </td>
        <td class="mono bold" style="color:var(--green)">${fmt$(r.forecast.CorrectedForecastValue)}</td>
        <td>
          <span class="${tsClass}" style="font-weight:700">${r.forecast.ForecastTrustScore}</span>
          <span style="color:var(--text-muted);font-size:11px">/100</span>
        </td>
      </tr>
    `;
    }).join('');
}

// ═══════════════════════════════════════════════════════════════════════════
//  CHURN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
function renderChurnDashboard(results) {
    // Filter to leads that have tickets
    const withTickets = results.filter(r => r.tickets.length > 0);

    // ── KPI tiles ─────────────────────────────────────────────────────────
    const highChurn = results.filter(r => r.ChurnRiskLevel === 'High').length;
    const avgFriction = Math.round(results.reduce((s, r) => s + r.FrictionIndex, 0) / results.length);
    const data = getData();
    const repeatCount = data.tickets.filter(t => t.isRepeat).length;
    const totalTickets = data.tickets.length;

    document.getElementById('churn-kpis').innerHTML = `
    <div class="kpi-tile">
      <div class="kpi-icon coral">🔥</div>
      <div class="kpi-body">
        <div class="kpi-value">${highChurn}</div>
        <div class="kpi-label">High Churn Risk</div>
        <div class="kpi-sub">Customers requiring intervention</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon amber">⚙️</div>
      <div class="kpi-body">
        <div class="kpi-value">${avgFriction}</div>
        <div class="kpi-label">Avg Friction Index</div>
        <div class="kpi-sub">Across all customers</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon blue">🎫</div>
      <div class="kpi-body">
        <div class="kpi-value">${totalTickets}</div>
        <div class="kpi-label">Total Support Tickets</div>
        <div class="kpi-sub">${repeatCount} repeat issues flagged</div>
      </div>
    </div>
    <div class="kpi-tile">
      <div class="kpi-icon green">✅</div>
      <div class="kpi-body">
        <div class="kpi-value">${results.filter(r => r.ChurnRiskLevel === 'Low').length}</div>
        <div class="kpi-label">Low Churn Risk</div>
        <div class="kpi-sub">Healthy customer relationships</div>
      </div>
    </div>
  `;

    renderAlertBanners('churn-alerts', dashAlerts('churn'));

    // ── Bar: Friction Index ───────────────────────────────────────────────
    const churnLabels = results.map(r => r.lead.name.split(' ')[0]);
    destroyChart('churn-bar');
    chartRefs['churn-bar'] = new Chart(document.getElementById('churn-bar-chart'), {
        type: 'bar',
        data: {
            labels: churnLabels,
            datasets: [{
                label: 'Friction Index',
                data: results.map(r => r.FrictionIndex),
                backgroundColor: results.map(r => churnColor(r.ChurnRiskLevel) + 'B0'),
                borderColor: results.map(r => churnColor(r.ChurnRiskLevel)),
                borderWidth: 2, borderRadius: 5
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    min: 0, max: 100,
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { callback: v => v }
                },
                x: { grid: { display: false } }
            }
        }
    });

    // ── Line: Resolution days trend ───────────────────────────────────────
    // Group avg resolution by customer (those with tickets)
    const custResolution = withTickets.map(r => ({
        name: r.lead.name.split(' ')[0],
        avgDays: Math.round(r.tickets.reduce((s, t) => s + t.resolutionDays, 0) / r.tickets.length)
    }));

    destroyChart('churn-line');
    chartRefs['churn-line'] = new Chart(document.getElementById('churn-line-chart'), {
        type: 'bar',
        data: {
            labels: custResolution.map(c => c.name),
            datasets: [{
                label: 'Avg Resolution Days',
                data: custResolution.map(c => c.avgDays),
                backgroundColor: custResolution.map(c =>
                    c.avgDays > 7 ? PALETTE.coral + 'B0' : c.avgDays > 4 ? PALETTE.amber + 'B0' : PALETTE.green + 'B0'
                ),
                borderColor: custResolution.map(c =>
                    c.avgDays > 7 ? PALETTE.coral : c.avgDays > 4 ? PALETTE.amber : PALETTE.green
                ),
                borderWidth: 2, borderRadius: 5
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    title: { display: true, text: 'Avg Resolution Days', color: '#8B95B0' },
                    grid: { color: 'rgba(255,255,255,0.05)' }
                },
                x: { grid: { display: false } }
            }
        }
    });

    // ── Churn Table ───────────────────────────────────────────────────────
    const tbody = document.getElementById('churn-table-body');
    tbody.innerHTML = results.map(r => {
        const riskClass = r.ChurnRiskLevel === 'High' ? 'coral'
            : r.ChurnRiskLevel === 'Medium' ? 'amber' : 'green';
        const riskIcon = r.ChurnRiskLevel === 'High' ? '🔥' : r.ChurnRiskLevel === 'Medium' ? '⚠️' : '✅';
        const repeatCnt = r.tickets.filter(t => t.isRepeat).length;
        const actionTag = r.ChurnRiskLevel === 'High'
            ? '<span class="pill coral">🚨 Exec Outreach</span>'
            : r.ChurnRiskLevel === 'Medium'
                ? '<span class="pill amber">📞 CSM Review</span>'
                : '<span class="pill green">✓ Monitor</span>';
        return `
      <tr>
        <td class="bold">${r.lead.name}</td>
        <td>${r.lead.company}</td>
        <td class="mono">${r.tickets.length}</td>
        <td class="mono">${repeatCnt > 0 ? `<span style="color:var(--coral);font-weight:700">${repeatCnt}</span>` : '0'}</td>
        <td>
          <span style="font-weight:800;color:${churnColor(r.ChurnRiskLevel)}">${r.FrictionIndex}</span>
          <div class="progress-bar" style="width:80px;margin-top:3px">
            <div class="progress-fill" style="width:${r.FrictionIndex}%;background:${churnColor(r.ChurnRiskLevel)}"></div>
          </div>
        </td>
        <td><span class="pill ${riskClass}">${riskIcon} ${r.ChurnRiskLevel}</span></td>
        <td>${actionTag}</td>
      </tr>
    `;
    }).join('');
}

// ═══════════════════════════════════════════════════════════════════════════
//  REPORTS SECTION
// ═══════════════════════════════════════════════════════════════════════════
function renderReports(results) {
    const data = getData();
    const highRisk = results.filter(r => r.DropOffProbability > 60);
    const lowDCS = results.filter(r => r.dcs < 40);
    const highChurn = results.filter(r => r.ChurnRiskLevel === 'High');
    const corrTotal = results.filter(r => r.forecast)
        .reduce((s, r) => s + r.forecast.CorrectedForecastValue, 0);
    const rawTotal = results.filter(r => r.deal)
        .reduce((s, r) => s + r.deal.value, 0);

    document.getElementById('reports-container').innerHTML = `
    <div style="display:grid;gap:20px">

      <!-- Weekly Pipeline Health -->
      <div class="table-card">
        <h3>📊 Weekly Pipeline Health Report</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px;margin-bottom:18px">
          <div style="background:rgba(79,142,247,0.08);border:1px solid rgba(79,142,247,0.2);border-radius:10px;padding:14px">
            <div style="font-size:22px;font-weight:800;color:var(--blue)">${fmt$(rawTotal)}</div>
            <div style="font-size:11px;color:var(--text-muted)">Total Pipeline</div>
          </div>
          <div style="background:rgba(0,229,160,0.08);border:1px solid rgba(0,229,160,0.2);border-radius:10px;padding:14px">
            <div style="font-size:22px;font-weight:800;color:var(--green)">${fmt$(corrTotal)}</div>
            <div style="font-size:11px;color:var(--text-muted)">Corrected Forecast</div>
          </div>
          <div style="background:rgba(255,94,125,0.08);border:1px solid rgba(255,94,125,0.2);border-radius:10px;padding:14px">
            <div style="font-size:22px;font-weight:800;color:var(--coral)">${highRisk.length}</div>
            <div style="font-size:11px;color:var(--text-muted)">Deals at High Drop-off Risk</div>
          </div>
        </div>
        <p style="font-size:13px;color:var(--text-secondary);line-height:1.8">
          ${highRisk.length > 0 ? `⚡ <strong>${highRisk.map(r => r.deal.title).join(', ')}</strong> require immediate attention due to high drop-off probability. ` : ''}
          ${lowDCS.length > 0 ? `🚨 CRM data from <strong>${lowDCS.map(r => r.lead.name).join(', ')}</strong> has low confidence and needs manual verification. ` : ''}
          Corrected forecast stands at <strong>${fmt$(corrTotal)}</strong> — a <strong>${Math.round(((rawTotal - corrTotal) / rawTotal) * 100)}%</strong> variance from raw pipeline.
        </p>
      </div>

      <!-- Sales Rep Reliability -->
      <div class="table-card">
        <h3>👤 Sales Rep Reliability Report</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Rep</th><th>Won / Total Deals</th><th>Historical Accuracy</th><th>Avg Deal Cycle</th><th>Forecast Bias</th></tr>
            </thead>
            <tbody>
              ${data.reps.map(rep => {
        const acc = rep.historicalAccuracy;
        const aClass = acc >= 0.75 ? 'green' : acc >= 0.65 ? 'amber' : 'coral';
        const biasFlag = acc < 0.6
            ? '<span class="pill coral">⚠ High Bias</span>'
            : acc < 0.75
                ? '<span class="pill amber">Moderate</span>'
                : '<span class="pill green">✓ Reliable</span>';
        return `
                  <tr>
                    <td class="bold">${rep.name}</td>
                    <td class="mono">${rep.wonDeals} / ${rep.totalDeals}</td>
                    <td>
                      <span style="font-weight:800;color:${acc >= 0.75 ? 'var(--green)' : acc >= 0.65 ? 'var(--amber)' : 'var(--coral)'}">
                        ${Math.round(acc * 100)}%
                      </span>
                    </td>
                    <td class="mono">${rep.avgDealCycle} days</td>
                    <td>${biasFlag}</td>
                  </tr>
                `;
    }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Customer Churn Risk Summary -->
      <div class="table-card">
        <h3>⚠️ Customer Churn Risk Summary</h3>
        <p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px">
          ${highChurn.length} customer(s) at high churn risk.
          ${highChurn.length > 0 ? 'Immediate executive outreach recommended for: <strong>' + highChurn.map(r => r.lead.name + ' (' + r.lead.company + ')').join(', ') + '</strong>.' : 'All other customers show manageable friction levels.'}
        </p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Customer</th><th>Friction Index</th><th>Churn Risk</th><th>Repeat Tickets</th><th>Recommendation</th></tr>
            </thead>
            <tbody>
              ${results.sort((a, b) => b.FrictionIndex - a.FrictionIndex).slice(0, 6).map(r => {
        const rClass = r.ChurnRiskLevel === 'High' ? 'coral' : r.ChurnRiskLevel === 'Medium' ? 'amber' : 'green';
        return `
                  <tr>
                    <td class="bold">${r.lead.name}</td>
                    <td style="font-weight:800;color:${churnColor(r.ChurnRiskLevel)}">${r.FrictionIndex}/100</td>
                    <td><span class="pill ${rClass}">${r.ChurnRiskLevel}</span></td>
                    <td>${r.tickets.filter(t => t.isRepeat).length}</td>
                    <td style="font-size:12px;color:var(--text-secondary)">
                      ${r.ChurnRiskLevel === 'High' ? '🚨 Assign CSM, schedule exec call' :
                r.ChurnRiskLevel === 'Medium' ? '📞 Proactive check-in this week' : '✓ Continue standard support'}
                    </td>
                  </tr>
                `;
    }).join('')}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  `;
}
