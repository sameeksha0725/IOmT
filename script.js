const soldiers = [
  { id: 'S-001', name: 'Arjun Rao', location: 'Zone A', lat: 18.525, lng: 73.855, temperature: '36.8 &deg;C', heart: '78 BPM', spo2: '98%', gas: 'Normal', battery: '87%', risk: 'Low', status: 'Active', motion: 'Stable', gps: 'Connected', lora: 'Connected', mqtt: 'Connected' },
  { id: 'S-002', name: 'Meera Singh', location: 'Zone B', lat: 18.535, lng: 73.875, temperature: '37.1 &deg;C', heart: '82 BPM', spo2: '97%', gas: 'Normal', battery: '72%', risk: 'Low', status: 'Active', motion: 'Detected', gps: 'Connected', lora: 'Connected', mqtt: 'Connected' },
  { id: 'S-003', name: 'Kabir Khan', location: 'Zone C', lat: 18.51, lng: 73.84, temperature: '39.2 &deg;C', heart: '92 BPM', spo2: '96%', gas: 'High', battery: '64%', risk: 'High', status: 'Warning', motion: 'Detected', gps: 'Connected', lora: 'Connected', mqtt: 'Connected' },
  { id: 'S-004', name: 'Nisha Menon', location: 'Zone A', lat: 18.545, lng: 73.845, temperature: '36.7 &deg;C', heart: '76 BPM', spo2: '99%', gas: 'Normal', battery: '91%', risk: 'Low', status: 'Active', motion: 'Stable', gps: 'Connected', lora: 'Connected', mqtt: 'Connected' },
  { id: 'S-005', name: 'Dev Patel', location: 'Zone D', lat: 18.515, lng: 73.89, temperature: '37.0 &deg;C', heart: '80 BPM', spo2: '98%', gas: 'Normal', battery: '83%', risk: 'Low', status: 'Active', motion: 'Stable', gps: 'Connected', lora: 'Connected', mqtt: 'Connected' },
  { id: 'S-006', name: 'Ishaan Das', location: 'Zone B', lat: 18.55, lng: 73.865, temperature: '36.9 &deg;C', heart: '79 BPM', spo2: '98%', gas: 'Normal', battery: '76%', risk: 'Low', status: 'Active', motion: 'Stable', gps: 'Connected', lora: 'Connected', mqtt: 'Connected' },
  { id: 'S-007', name: 'Tara Joseph', location: 'Zone C', lat: 18.502, lng: 73.87, temperature: '38.1 &deg;C', heart: '89 BPM', spo2: '95%', gas: 'High', battery: '59%', risk: 'Critical', status: 'Warning', motion: 'Detected', gps: 'Connected', lora: 'Connected', mqtt: 'Connected' }
];

const gasDatabase = [
  { name: 'Carbon Monoxide', severity: 'Critical', description: 'Toxic gas exposure', action: 'Immediate protective action', status: 'Monitoring' },
  { name: 'Methane', severity: 'Critical', description: 'Potentially hazardous gas', action: 'Immediate protective action', status: 'Monitoring' },
  { name: 'LPG', severity: 'Critical', description: 'Flammable gas', action: 'Move away from source', status: 'Monitoring' },
  { name: 'Smoke', severity: 'High', description: 'Possible fire or combustion', action: 'Investigate immediately', status: 'Monitoring' },
  { name: 'Unknown Gas', severity: 'Unknown', description: 'Gas detected but not identified', action: 'Treat as potentially hazardous', status: 'Monitoring' }
];

const alerts = [
  { id: 'A021', soldier: 'S-003', type: 'Higher Temperature', date: '13-09-2026', time: '09:41:12', severity: 'Warning', location: 'Zone C', description: 'Body temperature is above the normal operating range.', action: 'Soldier should check condition and move to a safer environment if required.', note: 'Body temperature crossed the configured 38.5 &deg;C threshold.', soldierNotification: 'Sent', commandNotification: 'Sent', status: 'Active' },
  { id: 'A020', soldier: 'S-007', type: 'Hazardous Gas Detected', date: '13-09-2026', time: '09:38:21', severity: 'Critical', location: 'Zone C', gas: 'Carbon Monoxide', description: 'Potentially hazardous gas detected by the MQ-2 demonstration feed.', action: 'Immediate protective action required.', note: 'Gas detection requires immediate protective action.', soldierNotification: 'Sent', commandNotification: 'Sent', status: 'Active' },
  { id: 'A019', soldier: 'S-002', type: 'Motion / Unusual Movement', date: '13-09-2026', time: '09:31:20', severity: 'High', location: 'Zone B', description: 'Unusual movement was detected by the IMU.', action: 'Soldier should verify movement and report if unexpected.', note: 'Unexpected movement detected and cleared after verification.', soldierNotification: 'Sent', commandNotification: 'Sent', status: 'Resolved' },
  { id: 'A018', soldier: 'S-004', type: 'Geofence Breach', date: '13-09-2026', time: '09:27:51', severity: 'High', location: 'Zone A', description: 'Soldier moved outside the configured boundary.', action: 'Confirm location and return to the assigned zone.', note: 'Soldier returned inside the configured Zone A boundary.', soldierNotification: 'Sent', commandNotification: 'Sent', status: 'Resolved' }
];

const app = document.getElementById('app');
const pageNames = { dashboard: 'Dashboard', soldiers: 'Soldier Details', live: 'Live Monitoring', sensors: 'Sensor Data', alerts: 'Alerts', gas: 'Hazardous Gas Database', network: 'Network Status', reports: 'Reports', admin: 'Admin Control Center' };
let currentView = 'dashboard';
let chartInstances = [];
let mapInstance;

function statusClass(value) {
  const normalized = value.toLowerCase();
  if (normalized.includes('critical')) return 'red';
  if (normalized.includes('high')) return 'orange';
  if (normalized.includes('warning')) return 'amber';
  if (normalized.includes('unknown')) return 'gray';
  if (normalized.includes('offline')) return 'gray';
  return 'green';
}
function badge(value) { return `<span class="badge ${statusClass(value)}">${value}</span>`; }
function notificationBadges(alert) { return `<span class="notification-line"><span>Soldier Device</span>${badge(alert.soldierNotification || 'Sent')}<span>Command Centre</span>${badge(alert.commandNotification || 'Sent')}</span>`; }
function pageHead(eyebrow, title, subtitle, meta = '') { return `<div class="page-head"><div><p class="eyebrow">${eyebrow}</p><h1 class="page-title">${title}</h1><p class="page-subtitle">${subtitle}</p></div>${meta ? `<div class="head-meta">${meta}</div>` : ''}</div>`; }
function sectionHeading(title, note = '') { return `<div class="section-heading"><h2>${title}</h2>${note ? `<p>${note}</p>` : ''}</div>`; }

function renderDashboard() {
  const alertRows = [...alerts].sort((a, b) => severityRank(b.severity) - severityRank(a.severity)).slice(0, 3).map(alert => `<div class="alert-row"><div class="alert-info"><strong>${alert.type}</strong><span>${alert.soldier} &middot; ${alert.time} &middot; ${alert.location}</span><small>${alert.soldierNotification === 'Sent' ? 'Soldier + Command Centre' : 'Command Centre'}</small></div>${badge(alert.severity)}</div>`).join('');
  const rows = soldiers.slice(0, 4).map(soldier => `<tr><td class="id-cell">${soldier.id}</td><td>${soldier.location}</td><td>${soldier.temperature}</td><td>${soldier.heart}</td><td>${soldier.spo2}</td><td>${badge(soldier.gas)}</td><td>${soldier.battery}</td><td>${badge(soldier.risk)}</td><td>${badge(soldier.status)}</td></tr>`).join('');
  const criticalCount = alerts.filter(alert => alert.severity === 'Critical').length;
  app.innerHTML = `${pageHead('Command center / overview', 'TACTICAL IoMT', 'Soldier Monitoring System', '<strong id="dashboardLiveStatus">Awaiting connection</strong>Last updated <span id="pageTime"></span>')}
    <div class="stats-grid alert-summary-grid"><button class="card stat-card severity-card normal-card" data-alert-filter="Normal"><span class="stat-label">Normal</span><strong class="stat-value">08</strong><small class="stat-foot">routine conditions</small></button><button class="card stat-card severity-card warning-card" data-alert-filter="Warning"><span class="stat-label">Warning</span><strong class="stat-value">03</strong><small class="stat-foot">soldier can respond</small></button><button class="card stat-card severity-card high-card" data-alert-filter="High"><span class="stat-label">High</span><strong class="stat-value">02</strong><small class="stat-foot">requires attention</small></button><button class="card stat-card severity-card critical-card" data-alert-filter="Critical"><span class="stat-label">Critical Alerts</span><strong class="stat-value">${String(criticalCount).padStart(2, '0')}</strong><small class="stat-foot">immediate intervention</small></button><div class="card stat-card"><span class="stat-label">Online Nodes</span><strong class="stat-value">18 / 20</strong><small class="stat-foot">sensor nodes online</small></div><div class="card stat-card"><span class="stat-label">Average Battery</span><strong class="stat-value">82%</strong><small class="stat-foot">wearable nodes</small></div></div>
    <div class="section-heading"><h2>Live Soldier Status</h2><p>Simulated telemetry &middot; refresh interval 10 sec</p></div>
    <div class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>Soldier ID</th><th>Location</th><th>Temperature</th><th>Heart Rate</th><th>SpO2</th><th>Gas Level</th><th>Battery</th><th>Risk Level</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table></div></div>
    <div class="recent-grid"><section class="card panel"><div class="section-heading"><h2>Live Alerts</h2><button class="btn small" data-view-action="alerts">View alert center</button></div><div class="alert-list">${alertRows}</div></section><section class="card panel notification-panel"><div class="section-heading"><h2>Two-way notifications</h2><p>Critical alert routing</p></div><div class="notification-flow"><div><strong>Sensor Detection</strong><small>Severity classification</small></div><div class="flow-branch"><span></span><div><strong>Soldier Device</strong><small>${badge('Sent')} Immediate alert</small></div><div><strong>Command Centre</strong><small>${badge('Sent')} Critical alert</small></div></div></div></section></div>`;
  setTimeText();
}

function severityRank(value) { return { Normal: 1, Warning: 2, High: 3, Critical: 4 }[value] || 0; }

function renderSoldiers() {
  app.innerHTML = `${pageHead('Personnel / roster', 'Soldier Details', 'Review wearable telemetry and communication state for each registered soldier.', '<strong><span></span>12 soldiers active</strong>Demo roster data')}
    <div class="toolbar"><div class="section-heading"><h2>Registered Soldiers</h2><p>Click a soldier to inspect live details</p></div><input class="search-input" id="soldierSearch" type="search" placeholder="Search ID or name..."></div>
    <div class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>Soldier ID</th><th>Name</th><th>Location</th><th>Battery</th><th>GPS Status</th><th>Risk Level</th><th>Current Status</th><th>Action</th></tr></thead><tbody id="soldierRows">${soldierDetailRows(soldiers)}</tbody></table></div></div><div id="soldierDetailMount"></div>`;
  document.getElementById('soldierSearch').addEventListener('input', event => { const q = event.target.value.toLowerCase(); document.getElementById('soldierRows').innerHTML = soldierDetailRows(soldiers.filter(s => `${s.id} ${s.name} ${s.location}`.toLowerCase().includes(q))); });
}
function soldierDetailRows(items) { return items.map(s => `<tr><td class="id-cell">${s.id}</td><td>${s.name}</td><td>${s.location}</td><td>${s.battery}</td><td>${badge(s.gps)}</td><td>${badge(s.risk)}</td><td>${badge(s.status)}</td><td><button class="btn small" data-soldier="${s.id}">View Details</button></td></tr>`).join('') || '<tr><td colspan="8" class="muted-cell">No soldiers match this search.</td></tr>'; }
function showSoldier(id) {
  const s = soldiers.find(item => item.id === id); const mount = document.getElementById('soldierDetailMount');
  mount.innerHTML = `<div class="detail-layout" style="margin-top:20px"><section class="card detail-card"><div class="detail-banner"><div><p class="eyebrow">Selected personnel</p><h2>SOLDIER ${s.id}</h2><p>${s.name} &middot; ${s.location}</p></div>${badge(s.status)}</div><div class="detail-grid">${[['Location', s.location], ['GPS', s.gps], ['Temperature', s.temperature], ['Heart Rate', s.heart], ['SpO2', s.spo2], ['Motion', s.motion], ['Gas Level', s.gas], ['Battery', s.battery], ['LoRa', s.lora], ['MQTT', s.mqtt], ['Risk Level', s.risk], ['Current Status', s.status]].map(item => `<div class="detail-item"><label>${item[0]}</label><strong>${item[1].includes('Connected') ? badge(item[1]) : item[1]}</strong></div>`).join('')}</div><div class="channel-status"><h3>Alert Channel Status</h3><div><span>Soldier Device</span>${badge('Connected')}</div><div><span>Command Centre</span>${badge('Connected')}</div><div><span>Last Alert</span><strong>09:38:21</strong></div><div><span>Last Notification</span>${badge('Delivered')}</div></div></section><section class="card chart-card"><div class="section-heading"><h2>Recent readings</h2><p>Last 30 minutes &middot; simulated</p></div><div class="chart-wrap"><canvas id="soldierChart"></canvas></div></section></div>`;
  createChart('soldierChart', { type: 'line', data: { labels: ['09:16', '09:21', '09:26', '09:31', '09:36', '09:41'], datasets: [{ label: 'Temperature (C)', data: [37.1, 37.4, 37.8, 38.2, 38.8, 39.2], borderColor: '#c54a4a', backgroundColor: 'rgba(197,74,74,.08)', fill: true, tension: .35, pointRadius: 3 }] }, options: chartOptions('Temperature (C)') });
}

function renderLive() {
  app.innerHTML = `${pageHead('Operations / geospatial', 'Live Monitoring', 'Track simulated soldier positions and the latest field telemetry.', '<strong><span></span>Live feed connected</strong>Last updated <span id="pageTime"></span>')}
    <div class="map-layout"><section class="card map-card"><div id="liveMap" class="map"></div><p class="map-note">Simulated coordinates for demonstration only. Map tiles are provided by OpenStreetMap.</p></section><section class="card map-list"><div class="section-heading"><h2>Live Monitoring</h2><p>4 selected units</p></div><div class="live-list">${soldiers.slice(0, 4).map(s => `<div class="live-person"><div><strong>${s.id} <span class="muted-cell">&middot; ${s.location}</span></strong><div class="live-metrics"><span>Temp <b>${s.temperature}</b></span><span>Motion <b>${s.motion}</b></span><span>Gas <b>${s.gas}</b></span><span>Battery <b>${s.battery}</b></span></div></div>${badge(s.status)}</div>`).join('')}</div></section></div>`;
  setTimeText();
  setTimeout(initMap, 0);
}
function initMap() {
  if (!window.L) return; mapInstance = L.map('liveMap').setView([18.528, 73.86], 13); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(mapInstance);
  soldiers.slice(0, 4).forEach(s => { const color = statusClass(s.status); const icon = L.divIcon({ className: '', html: `<div class="map-pin ${color}"><span>${s.id.slice(-1)}</span></div>`, iconSize: [23, 23], iconAnchor: [11, 22] }); L.marker([s.lat, s.lng], { icon }).addTo(mapInstance).bindPopup(`<strong>${s.id}</strong><br>${s.location} &middot; ${s.status}`); });
}

function renderSensors() {
  const cards = [['MLX90614', 'Body temperature', '37.2 &deg;C', 'Normal'], ['MAX30102', 'Heart rate & SpO2', '82 BPM', 'Normal'], ['MPU6050', 'Motion / IMU data', 'Stable', 'Normal'], ['MQ-2', 'Gas detection', 'Normal', 'Safe'], ['NEO-6M', 'GPS location', 'Connected', 'Zone A']];
  app.innerHTML = `${pageHead('Telemetry / sensors', 'Sensor Data', 'Current readings from the wearable sensor node fleet.', '<strong><span></span>18 / 20 nodes online</strong>Values are simulated')}
    <div class="sensor-grid">${cards.map(c => `<section class="card sensor-card"><div class="sensor-code">${c[0]}</div><div class="sensor-purpose">${c[1]}</div><strong class="sensor-reading">${c[2]}</strong><div class="sensor-state">${badge(c[3])}</div></section>`).join('')}</div>
    <div class="charts-grid"><section class="card chart-panel"><div class="section-heading"><h2>Temperature</h2><p>Over time</p></div><div class="chart-wrap"><canvas id="temperatureChart"></canvas></div></section><section class="card chart-panel"><div class="section-heading"><h2>Heart Rate</h2><p>Over time</p></div><div class="chart-wrap"><canvas id="heartChart"></canvas></div></section><section class="card chart-panel"><div class="section-heading"><h2>Battery Level</h2><p>Over time</p></div><div class="chart-wrap"><canvas id="batteryChart"></canvas></div></section></div>`;
  createChart('temperatureChart', lineConfig('Temperature (C)', [36.9, 37.1, 37.0, 37.4, 37.2, 37.2], '#1e5e87'));
  createChart('heartChart', lineConfig('Heart rate (BPM)', [76, 79, 81, 80, 83, 82], '#25815f'));
  createChart('batteryChart', lineConfig('Battery (%)', [87, 86, 85, 84, 83, 82], '#bd761c'));
}
function lineConfig(label, data, color) { return { type: 'line', data: { labels: ['09:20', '09:25', '09:30', '09:35', '09:40', '09:45'], datasets: [{ label, data, borderColor: color, backgroundColor: `${color}16`, fill: true, tension: .35, pointRadius: 2 }] }, options: chartOptions(label) }; }
function chartOptions(label) { return { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { displayColors: false } }, scales: { x: { grid: { display: false }, ticks: { color: '#86939d', font: { size: 9 } } }, y: { title: { display: true, text: label, color: '#86939d', font: { size: 9 } }, grid: { color: '#edf0f2' }, ticks: { color: '#86939d', font: { size: 9 } } } } }; }
function createChart(id, config) { if (!window.Chart) return; const canvas = document.getElementById(id); if (canvas) chartInstances.push(new Chart(canvas, config)); }

function renderAlerts() {
  app.innerHTML = `${pageHead('Operations / incident log', 'Alert Center', 'Review sensor and location events from the simulated command feed.', '<strong><span></span>2 active alerts</strong>13 Sep 2026')}
    <div class="toolbar alert-toolbar"><div class="button-group" id="alertFilters"><button class="filter-button active" data-filter="All">All</button><button class="filter-button" data-filter="Normal">Normal</button><button class="filter-button" data-filter="Warning">Warning</button><button class="filter-button" data-filter="High">High</button><button class="filter-button" data-filter="Critical">Critical</button><button class="filter-button" data-filter="Active">Active</button><button class="filter-button" data-filter="Resolved">Resolved</button></div><div class="alert-searches"><input class="search-input" id="alertSoldierSearch" type="search" placeholder="Search soldier ID..."><input class="search-input" id="alertTypeSearch" type="search" placeholder="Search alert type..."></div></div>
    <div class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>Alert ID</th><th>Soldier</th><th>Alert Type</th><th>Location</th><th>Time</th><th>Severity</th><th>Status</th><th>Notifications</th><th>Action</th></tr></thead><tbody id="alertRows">${alertTableRows(alerts)}</tbody></table></div></div>`;
  let activeFilter = 'All';
  const updateAlertRows = () => { const soldierQuery = document.getElementById('alertSoldierSearch').value.toLowerCase(); const typeQuery = document.getElementById('alertTypeSearch').value.toLowerCase(); const filtered = alerts.filter(alert => (activeFilter === 'All' || alert.status === activeFilter || alert.severity === activeFilter) && alert.soldier.toLowerCase().includes(soldierQuery) && alert.type.toLowerCase().includes(typeQuery)); document.getElementById('alertRows').innerHTML = alertTableRows(filtered); };
  document.querySelectorAll('#alertFilters [data-filter]').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('#alertFilters [data-filter]').forEach(b => b.classList.remove('active')); button.classList.add('active'); activeFilter = button.dataset.filter; updateAlertRows(); }));
  document.getElementById('alertSoldierSearch').addEventListener('input', updateAlertRows); document.getElementById('alertTypeSearch').addEventListener('input', updateAlertRows);
}
function alertTableRows(items) { return items.map(a => `<tr><td class="id-cell">${a.id}</td><td>${a.soldier}</td><td>${a.type}</td><td class="muted-cell">${a.location}</td><td class="muted-cell">${a.time}</td><td>${badge(a.severity)}</td><td>${badge(a.status)}</td><td>${notificationBadges(a)}</td><td><button class="btn small" data-alert="${a.id}">View</button></td></tr>`).join('') || '<tr><td colspan="9" class="muted-cell">No alerts match this filter.</td></tr>'; }
function showAlert(id) { const a = alerts.find(item => item.id === id); const critical = a.severity === 'Critical'; openModal(`<p class="modal-eyebrow">${critical ? 'Critical alert' : 'Alert details'} / ${a.id}</p><h2>${a.type}</h2><p class="modal-sub">${a.date} at ${a.time}</p><div class="modal-details">${[['Alert ID', a.id], ['Soldier', a.soldier], ['Severity', badge(a.severity)], ['Location', a.location], ['Description', a.description], ['Recommended Action', a.action], ['Soldier Notification', badge(a.soldierNotification)], ['Command Centre Notification', badge(a.commandNotification)], ['Status', badge(a.status)]].map(item => `<div class="detail-item"><label>${item[0]}</label><strong>${item[1]}</strong></div>`).join('')}</div><div class="modal-footer"><button class="btn" id="modalCloseInner">Close</button><button class="btn">Acknowledge Alert</button><button class="btn primary">Mark as Resolved</button></div>`); document.getElementById('modalCloseInner').addEventListener('click', closeModal); }

function renderGasDatabase() {
  app.innerHTML = `${pageHead('Operations / gas evaluation', 'Hazardous Gas Database', 'Match demonstration gas conditions to severity and recommended action.', '<strong><span></span>MQ-2 monitoring active</strong>Demonstration mode')}
    <div class="gas-demo card panel"><div><p class="eyebrow">Gas detection test</p><h2>Simulate a detected gas</h2><p class="muted-cell">The database classifies the demonstration value and creates a two-way alert when required.</p></div><div class="gas-controls"><select id="gasSelect"><option>Carbon Monoxide</option><option>Methane</option><option>LPG</option><option>Smoke</option><option>Unknown Gas</option></select><button class="btn primary" id="evaluateGas">Evaluate Detection</button></div><div id="gasResult" class="gas-result hidden"></div></div>
    <div class="toolbar"><div class="section-heading"><h2>Hazardous Gas Records</h2><p>Search the demonstration classification list</p></div><div><input class="search-input" id="gasSearch" type="search" placeholder="Search gas name..."><button class="btn" id="addGas">Add Hazardous Gas</button></div></div>
    <div class="card table-card"><div class="table-scroll"><table class="data-table"><thead><tr><th>Gas Name</th><th>Severity</th><th>Description</th><th>Recommended Action</th><th>Status</th></tr></thead><tbody id="gasRows">${gasTableRows(gasDatabase)}</tbody></table></div></div>
    <div class="accuracy-note">Gas identification shown in demonstration mode. Actual MQ-2 sensor readings indicate gas/smoke presence and do not by themselves provide definitive gas-species identification.</div>`;
  document.getElementById('gasSearch').addEventListener('input', event => { const q = event.target.value.toLowerCase(); document.getElementById('gasRows').innerHTML = gasTableRows(gasDatabase.filter(gas => gas.name.toLowerCase().includes(q))); });
  document.getElementById('evaluateGas').addEventListener('click', () => evaluateGas(document.getElementById('gasSelect').value)); document.getElementById('addGas').addEventListener('click', showGasForm);
}
function gasTableRows(items) { return items.map(gas => `<tr><td class="id-cell">${gas.name}</td><td>${badge(gas.severity)}</td><td>${gas.description}</td><td>${gas.action}</td><td>${badge(gas.status)}</td></tr>`).join('') || '<tr><td colspan="5" class="muted-cell">No gas records match this search.</td></tr>'; }
function evaluateGas(name) { const gas = gasDatabase.find(item => item.name === name); const result = document.getElementById('gasResult'); const isUnknown = !gas || gas.severity === 'Unknown'; const severity = gas ? gas.severity : 'Warning'; const generatedId = `A${String(22 + alerts.length).padStart(3, '0')}`; alerts.unshift({ id: generatedId, soldier: 'S-003', type: isUnknown ? 'Unknown Gas Detected' : 'Hazardous Gas Detected', date: '13-09-2026', time: '10:24:18', severity, location: 'Zone C', gas: gas ? gas.name : 'Unknown Gas', description: isUnknown ? 'Gas detected but not identified by the demonstration classifier.' : `${gas.name} matched in the demonstration database.`, action: gas ? gas.action : 'Treat as potentially hazardous and review immediately.', note: 'Generated by the gas detection demonstration.', soldierNotification: 'Sent', commandNotification: 'Sent', status: 'Active' }); result.className = `gas-result ${severity.toLowerCase()}`; result.innerHTML = `<div><p class="eyebrow">${isUnknown ? 'Unknown gas detected' : severity === 'Critical' ? 'Critical alert' : `${severity} alert`}</p><h2>${severity === 'Critical' ? 'CRITICAL ALERT' : gas ? gas.name.toUpperCase() : 'UNKNOWN GAS DETECTED'}</h2><p><strong>Gas:</strong> ${gas ? gas.name : 'Unknown Gas'}</p><p><strong>Severity:</strong> ${isUnknown ? 'UNKNOWN / POTENTIALLY HAZARDOUS' : badge(severity)}</p><p><strong>Recommended Action:</strong> ${gas ? gas.action : 'Treat as potentially hazardous and review immediately.'}</p><div class="notification-grid"><div>Soldier Device ${badge('Sent')}</div><div>Command Centre ${badge('Sent')}</div></div></div><button class="btn small" data-view-action="alerts">Open Alert Center</button>`; }
function showGasForm() { openModal(`<p class="modal-eyebrow">Gas database</p><h2>Add Hazardous Gas</h2><p class="modal-sub">Add a local demonstration classification for review.</p><form id="gasForm" class="gas-form"><label>Gas Name<input required name="name"></label><label>Severity<select name="severity"><option>Normal</option><option>Warning</option><option>High</option><option>Critical</option><option>Unknown</option></select></label><label>Description<textarea required name="description"></textarea></label><label>Recommended Action<textarea required name="action"></textarea></label><div class="modal-footer"><button type="button" class="btn" id="modalCloseInner">Cancel</button><button class="btn primary">Add Record</button></div></form>`); document.getElementById('modalCloseInner').addEventListener('click', closeModal); document.getElementById('gasForm').addEventListener('submit', event => { event.preventDefault(); const form = new FormData(event.target); gasDatabase.push({ name: form.get('name'), severity: form.get('severity'), description: form.get('description'), action: form.get('action'), status: 'Monitoring' }); closeModal(); renderGasDatabase(); }); }

function renderNetwork() {
  app.innerHTML = `${pageHead('Infrastructure / communications', 'Network Status', 'Monitor the communication path from wearable nodes to the command center.', '<strong><span></span>All core services operational</strong>Architecture overview')}
    <div class="network-grid"><div class="network-metrics">${[['LoRa Communication', 'Connected', 'green'], ['MQTT Communication', 'Connected', 'green'], ['Sensor Nodes', '18 / 20 Online', 'green'], ['Data Transmission', 'Active', 'green'], ['Average Latency', '~200 ms', 'green'], ['Communication', 'Long Range', 'green'], ['Power Usage', 'Efficient', 'green'], ['Encryption', 'AES-128', 'green']].map(m => `<section class="card network-metric"><label>${m[0]}</label><strong>${m[1]}</strong><div>${badge(m[1].includes('Online') ? 'Online' : 'Operational')}</div></section>`).join('')}</div><section class="card network-diagram"><div class="section-heading"><h2>Communication Architecture</h2><p>End-to-end data path</p></div><div class="diagram-node">Wearable Sensor Node<small>Sensor acquisition</small></div><div class="diagram-connector"><span>LoRa</span></div><div class="diagram-node">Edge Device / ESP32<small>Local processing</small></div><div class="diagram-connector"><span>MQTT</span></div><div class="diagram-node">Command Center<small>Monitoring and alerts</small></div></section></div>`;
}

function renderReports() {
  app.innerHTML = `${pageHead('Analysis / export', 'Reports', 'A concise performance view based on the current simulated dataset.', '<strong><span></span>Ready to generate</strong>Report date: 13 Sep 2026')}
    <div class="toolbar"><div class="section-heading"><h2>System Performance</h2><p>Supported project observations and demo telemetry</p></div><button class="btn primary" id="generateReport">Generate Report</button></div><div class="report-grid"><section class="card report-stat"><label>Packet Delivery Ratio</label><strong>Reliable</strong><small>Qualitative project observation</small></section><section class="card report-stat"><label>Average Latency</label><strong>~200 ms</strong><small>Reported project value</small></section><section class="card report-stat"><label>Power Consumption</label><strong>Efficient</strong><small>Low-power LoRa communication</small></section><section class="card report-stat"><label>Communication Range</label><strong>Long range</strong><small>Qualitative project capability</small></section></div><section class="card panel"><div class="section-heading"><h2>Telemetry Snapshot</h2><p>Current demo data</p></div><div class="chart-wrap" style="height:300px"><canvas id="reportChart"></canvas></div><div class="report-note">This report contains simulated interface data. The project documentation supports approximately 200 ms latency, reliable transmission, efficient power usage and stable long-distance communication; no exact packet delivery percentage or range is claimed here.</div></section>`;
  createChart('reportChart', { type: 'bar', data: { labels: ['Active soldiers', 'Online nodes', 'Active alerts', 'Avg. battery'], datasets: [{ data: [12, 18, 2, 82], backgroundColor: ['#1e5e87', '#6f9eb4', '#c54a4a', '#25815f'], borderRadius: 3, barThickness: 35 }] }, options: { ...chartOptions('Demo value'), scales: { x: { grid: { display: false }, ticks: { color: '#718091' } }, y: { beginAtZero: true, grid: { color: '#edf0f2' }, ticks: { color: '#718091' } } } } });
  document.getElementById('generateReport').addEventListener('click', () => window.print());
}

function renderAdmin() {
  const adminSoldiers = [
    { id: 'S-001', name: 'Arjun Rao', device: 'ESP32-001', rank: 'Sergeant', unit: 'Alpha', location: 'Zone A', temp: '36.8 &deg;C', heart: '78 BPM', spo2: '98%', gas: 'Normal', status: 'Online' },
    { id: 'S-002', name: 'Meera Singh', device: 'ESP32-002', rank: 'Corporal', unit: 'Bravo', location: 'Zone B', temp: '37.1 &deg;C', heart: '82 BPM', spo2: '97%', gas: 'Normal', status: 'Online' },
    { id: 'S-003', name: 'Kabir Khan', device: 'ESP32-003', rank: 'Lieutenant', unit: 'Charlie', location: 'Zone C', temp: '39.2 &deg;C', heart: '92 BPM', spo2: '96%', gas: 'Review', status: 'Online' },
    { id: 'S-004', name: 'Nisha Menon', device: 'ESP32-004', rank: 'Corporal', unit: 'Alpha', location: 'Zone A', temp: '36.7 &deg;C', heart: '76 BPM', spo2: '99%', gas: 'Normal', status: 'Offline' }
  ];
  const sensorOptions = ['Enabled', 'Enabled', 'Enabled', 'Enabled', 'Enabled'];
  const systemRows = [['ESP32 Nodes', 'ONLINE'], ['LoRa Network', 'ONLINE'], ['MQTT Service', 'ONLINE'], ['Database', 'ONLINE'], ['Command Centre', 'ONLINE']];
  app.innerHTML = `<div class="admin-page"><div class="admin-header"><div><p class="admin-kicker">TACTICAL IoMT / ADMINISTRATION</p><h1>Admin Control Center</h1><p>Soldier &amp; IoMT Device Management</p></div><div class="admin-header-meta"><span class="admin-live-dot"></span><strong>SYSTEM ONLINE</strong><span id="adminTime">13 Sep 2026, 09:45:00</span><span class="admin-user">ADMINISTRATOR &middot; CC</span><button class="admin-logout" data-view="dashboard">Logout</button></div></div>
    <nav class="admin-nav" aria-label="Admin navigation">${['Dashboard', 'Soldier Management', 'Add Soldier', 'Device Management', 'Sensor Monitoring', 'Live Alerts', 'Location Tracking', 'System Logs', 'Settings'].map((item, index) => `<button class="${index === 2 ? 'active' : ''}" data-admin-anchor="${item.toLowerCase().replaceAll(' ', '-')}">${item}</button>`).join('')}<button data-view="dashboard">Logout</button></nav>
    <div class="admin-workspace"><div class="admin-main"><section class="admin-section" id="add-soldier"><div class="admin-section-heading"><div><p class="admin-kicker">REGISTRATION / DEVICE PAIRING</p><h2>Add Soldier / Device</h2><p>Register a wearable node and assign its monitoring profile.</p></div><span class="admin-code">FORM-REG-01</span></div><form id="adminSoldierForm" class="admin-form"><label>Soldier ID<input required name="id" placeholder="S-008"></label><label>Soldier Name<input required name="name" placeholder="Full name"></label><label>Device ID<input required name="device" placeholder="ESP32-008"></label><label>Rank<select name="rank"><option>Private</option><option>Corporal</option><option>Sergeant</option><option>Lieutenant</option></select></label><label>Unit<select name="unit"><option>Alpha</option><option>Bravo</option><option>Charlie</option><option>Delta</option></select></label><label>Contact Number<input required name="contact" type="tel" placeholder="+91 00000 00000"></label><label>Assigned Location<select name="location"><option>Zone A</option><option>Zone B</option><option>Zone C</option><option>Zone D</option></select></label><label>Device Status<select name="status"><option>Online</option><option>Offline</option><option>Maintenance</option></select></label><fieldset><legend>Sensor Modules</legend>${['Temperature Sensor', 'Heart Rate / SpO₂ Sensor', 'Motion Sensor', 'Gas Sensor', 'GPS Module'].map((label, index) => `<label class="check-control"><input type="checkbox" name="sensor-${index}" checked> <span>${label}</span><small>${sensorOptions[index]}</small></label>`).join('')}</fieldset><div class="admin-form-actions"><button class="admin-button primary" type="submit">Register Soldier</button><button class="admin-button" type="reset">Clear Form</button><span id="adminFormMessage" class="admin-form-message"></span></div></form></section>
    <section class="admin-section" id="active-soldiers"><div class="admin-section-heading"><div><p class="admin-kicker">ROSTER / REAL-TIME MONITORING</p><h2>Active Soldiers</h2></div><input class="admin-search" id="adminSoldierSearch" type="search" placeholder="Search roster..."></div><div class="table-scroll"><table class="data-table admin-table"><thead><tr><th>Soldier ID</th><th>Soldier Name</th><th>Device ID</th><th>Location</th><th>Temperature</th><th>Heart Rate</th><th>SpO₂</th><th>Gas Status</th><th>Device Status</th><th>Actions</th></tr></thead><tbody id="adminSoldierRows">${adminRows(adminSoldiers)}</tbody></table></div></section></div><aside class="admin-aside"><section class="admin-side-card"><div class="admin-section-heading"><div><p class="admin-kicker">INFRASTRUCTURE</p><h2>System Status</h2></div><span class="admin-code">LIVE</span></div>${systemRows.map(row => `<div class="system-row"><span>${row[0]}</span>${adminBadge(row[1], 'online')}</div>`).join('')}</section><section class="admin-side-card"><div class="admin-section-heading"><div><p class="admin-kicker">EVENT STREAM</p><h2>Recent Alerts</h2></div></div>${[['HIGH TEMPERATURE', 'S-003 &middot; Zone C', '09:41:12', 'high'], ['MOTION ANOMALY', 'S-002 &middot; Zone B', '09:31:20', 'warning'], ['GAS DETECTION', 'S-007 &middot; Zone C', '09:38:21', 'critical']].map(alert => `<div class="admin-alert"><span class="admin-severity ${alert[3]}"></span><div><strong>${alert[0]}</strong><small>${alert[1]}</small></div><code>${alert[2]}</code></div>`).join('')}</section><section class="admin-side-card admin-technical"><p class="admin-kicker">TECHNICAL PROFILE</p><div><span>Edge processing</span><code>ESP32</code></div><div><span>Long range link</span><code>LoRa</code></div><div><span>Data exchange</span><code>MQTT</code></div><div><span>Encryption</span><code>AES-128</code></div></section></aside></div></div>`;
  const table = document.getElementById('adminSoldierRows');
  const search = document.getElementById('adminSoldierSearch');
  search.addEventListener('input', event => { const query = event.target.value.toLowerCase(); table.innerHTML = adminRows(adminSoldiers.filter(soldier => `${soldier.id} ${soldier.name} ${soldier.device} ${soldier.location}`.toLowerCase().includes(query))); });
  document.getElementById('adminSoldierForm').addEventListener('submit', event => { event.preventDefault(); const data = new FormData(event.target); adminSoldiers.unshift({ id: data.get('id'), name: data.get('name'), device: data.get('device'), rank: data.get('rank'), unit: data.get('unit'), location: data.get('location'), temp: 'Pending', heart: 'Pending', spo2: 'Pending', gas: 'Pending', status: data.get('status') }); table.innerHTML = adminRows(adminSoldiers); event.target.reset(); document.getElementById('adminFormMessage').textContent = 'Soldier registered in demo roster.'; });
  document.querySelectorAll('[data-admin-anchor]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.adminAnchor === 'add-soldier' ? 'add-soldier' : 'active-soldiers')?.scrollIntoView({ behavior: 'smooth' })));
}
function adminBadge(text, kind) { return `<span class="admin-badge ${kind}">${text}</span>`; }
function adminRows(items) { return items.map(soldier => `<tr><td class="id-cell">${soldier.id}</td><td>${soldier.name}</td><td><code>${soldier.device}</code></td><td>${soldier.location}</td><td>${soldier.temp}</td><td>${soldier.heart}</td><td>${soldier.spo2}</td><td>${adminBadge(soldier.gas, soldier.gas === 'Normal' ? 'online' : 'warning')}</td><td>${adminBadge(soldier.status, soldier.status === 'Online' ? 'online' : 'offline')}</td><td><button class="admin-table-action" data-admin-view="${soldier.id}">View</button></td></tr>`).join(''); }

function openModal(content) { document.getElementById('modalContent').innerHTML = content; document.getElementById('modalBackdrop').classList.remove('hidden'); }
function closeModal() { document.getElementById('modalBackdrop').classList.add('hidden'); }
function setTimeText() { const target = document.getElementById('pageTime'); if (target) target.textContent = document.getElementById('topTime').textContent; }
function render(view) { currentView = view; chartInstances.forEach(chart => chart.destroy()); chartInstances = []; if (mapInstance) { mapInstance.remove(); mapInstance = null; } ({ dashboard: renderDashboard, soldiers: renderSoldiers, live: renderLive, sensors: renderSensors, alerts: renderAlerts, gas: renderGasDatabase, network: renderNetwork, reports: renderReports, admin: renderAdmin }[view] || renderDashboard)(); document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === view)); document.getElementById('breadcrumbCurrent').textContent = pageNames[view]; document.getElementById('sidebar').classList.remove('open'); document.getElementById('mobileScrim').classList.remove('open'); }
function updateClock() {
    const date = new Date();

    const formatted = date.toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });

    document.getElementById('topTime').textContent = formatted;

    setTimeText();
}
document.addEventListener('click', event => { const nav = event.target.closest('[data-view]'); if (nav) render(nav.dataset.view); const viewAction = event.target.closest('[data-view-action]'); if (viewAction) render(viewAction.dataset.viewAction); const alertFilter = event.target.closest('[data-alert-filter]'); if (alertFilter) { render('alerts'); setTimeout(() => document.querySelector(`[data-filter="${alertFilter.dataset.alertFilter}"]`)?.click(), 0); } const soldierButton = event.target.closest('[data-soldier]'); if (soldierButton) showSoldier(soldierButton.dataset.soldier); const alertButton = event.target.closest('[data-alert]'); if (alertButton) showAlert(alertButton.dataset.alert); });
document.getElementById('menuToggle').addEventListener('click', () => { document.getElementById('sidebar').classList.add('open'); document.getElementById('mobileScrim').classList.add('open'); });
document.getElementById('sidebarClose').addEventListener('click', () => { document.getElementById('sidebar').classList.remove('open'); document.getElementById('mobileScrim').classList.remove('open'); });
document.getElementById('mobileScrim').addEventListener('click', () => { document.getElementById('sidebar').classList.remove('open'); document.getElementById('mobileScrim').classList.remove('open'); });
document.getElementById('modalClose').addEventListener('click', closeModal); document.getElementById('modalBackdrop').addEventListener('click', event => { if (event.target.id === 'modalBackdrop') closeModal(); });
window.demoStart = Date.now(); render('dashboard'); updateClock(); setInterval(updateClock, 1000);
// =============================================
// IoMT LIVE COMMAND OFFICE INTEGRATION
// =============================================

(() => {

    const broker =
        'wss://q25933bc.ala.asia-southeast1.emqxsl.com:8084/mqtt';

    const topic = 'iomt/command/status';

    let client;
    let subscribed = false;
    let lastSeen = 0;

    const setText = (id, value) => {
        const el = document.getElementById(id);

        if (el) {
            el.textContent = value;
        }
    };

    function status(text, detail, color) {

        setText('mqttStatusText', text);
        setText('dashboardLiveStatus', text);

        const dashboardStatus =
          document.getElementById('dashboardLiveStatus');

        if (dashboardStatus) {
            dashboardStatus.style.color = color;
}

        setText('sidebarStatusText', text);

        setText('sidebarStatusDescription', detail);

        for (const id of [
            'mqttStatusDot',
            'sidebarStatusDot'
        ]) {

            const el = document.getElementById(id);

            if (el) {
                el.style.background = color;
                el.style.animation = 'none';
            }
        }
    }

    function refresh() {

        if (!client || !client.connected || !subscribed) {
            return;
        }

        if (lastSeen && Date.now() - lastSeen < 15000) {

            status(
                'Command Office Online',
                'Last heartbeat: ' +
                new Date(lastSeen).toLocaleTimeString(),
                '#22c55e'
            );

        } else {

            status(
                lastSeen
                    ? 'Command Office Offline'
                    : 'Awaiting heartbeat',

                'No recent Command Office data',

                lastSeen
                    ? '#ef4444'
                    : '#f59e0b'
            );
        }
    }
        // Check MQTT library

    if (!window.mqtt) {

        status(
            'MQTT unavailable',
            'Check MQTT.js script and internet',
            '#ef4444'
        );
    }

    // Request website MQTT password

    let password = null;

    if (window.mqtt) {
        try {
            password = window.prompt('Enter MQTT password for iomt_website');
        } catch (error) {
            console.warn('MQTT password prompt is unavailable');
        }
    }

    if (!password) {

        status(
            'MQTT not connected',
            'Reload to enter demo credentials',
            '#f59e0b'
        );
    }

    if (password) {
    status(
        'Connecting to MQTT',
        'Connecting to EMQX Cloud',
        '#f59e0b'
    );

    // Connect to EMQX Cloud

    client = window.mqtt.connect(broker, {

        username: 'iomt_website',

        password: password,

        clientId:
            'iomt_web_' +
            Math.random().toString(16).slice(2),

        protocolVersion: 5,

        clean: true,

        reconnectPeriod: 4000,

        connectTimeout: 10000
    });

    // Connection successful

    client.on('connect', () => {

        console.log('Connected to EMQX Cloud!');

        subscribed = false;

        lastSeen = 0;

        client.subscribe(topic, { qos: 0 }, (err, granted) => {

            if (
                err ||
                !granted ||
                !granted.length ||
                granted[0].qos >= 128
            ) {

                status(
                    'Subscription denied',
                    'Check EMQX authorization',
                    '#ef4444'
                );

                return;
            }

            subscribed = true;

            console.log('Subscribed to:', topic);

            refresh();
        });
    });

    // Receive live ESP32 data

    client.on('message', (receivedTopic, payload, packet) => {

        if (receivedTopic !== topic || packet.retain) {
            return;
        }

        try {

            const data = JSON.parse(payload.toString());

            console.log('Live ESP32 Data:', data);

            if (
                data.device !== 'CommandOffice01' ||
                data.status !== 'ONLINE' ||
                data.test !== true
            ) {
                return;
            }

            lastSeen = Date.now();

            refresh();

        } catch (err) {

            console.warn('Invalid heartbeat payload');
        }
    });

    // Handle disconnection

    client.on('close', () => {

        subscribed = false;

        lastSeen = 0;

        status(
            'MQTT disconnected',
            'Reconnecting to EMQX Cloud',
            '#ef4444'
        );

        console.log('MQTT disconnected');
    });

    // Handle connection errors

    client.on('error', (error) => {

        status(
            'MQTT connection error',
            'Check credentials and network',
            '#ef4444'
        );

        console.error('MQTT Error:', error.message);
    });
    }
    // =============================================
// LIVE SOLDIER UNIT TELEMETRY
// =============================================

// =============================================
// LIVE HARDWARE MONITORING
// =============================================

const telemetryTopic = 'iomt/demo/telemetry';

let telemetrySubscribed = false;
let telemetryDenied = false;
let lastTelemetryTime = 0;
let latestTelemetry = null;

const waitingMessage = 'Awaiting sensor data';

// Prototype alert rules

const demoThresholds = {

    heartRate: 120,
    temperature: 38.5,
    motion: 2.0

};

// =============================================
// SENSOR CARDS
// =============================================

const sensorCards = [

    {
        name: 'Pulse Sensor',
        description: 'Estimated Heart Rate',
        id: 'liveHeartRate'
    },

    {
        name: 'DS18B20',
        description: 'Temperature Monitoring',
        id: 'liveTemperature'
    },

    {
        name: 'MPU6500',
        description: 'Motion Monitoring',
        id: 'liveMotion'
    },

    {
        name: 'MQ-2',
        description: 'Gas Monitoring',
        id: 'liveGas'
    },

    {
        name: 'NEO-6M GPS',
        description: 'Location Monitoring',
        id: 'liveGPS'
    }

];

// =============================================
// CREATE DASHBOARD
// =============================================

const liveHardwarePanel =
    document.createElement('section');

liveHardwarePanel.className = 'card panel';

liveHardwarePanel.style.margin = '20px 24px';

liveHardwarePanel.innerHTML = `

    <div class="section-heading">

        <h2>Live Hardware Monitoring</h2>

        <strong id="soldierLiveStatus">

            Connecting...

        </strong>

    </div>

    <p>Device: Sensor Unit 01</p>

    <div class="sensor-grid">

        ${sensorCards.map(sensor => `

            <section class="card sensor-card">

                <div class="sensor-code">

                    ${sensor.name}

                </div>

                <div class="sensor-purpose">

                    ${sensor.description}

                </div>

                <strong class="sensor-reading"
                    id="${sensor.id}">

                    Awaiting sensor data

                </strong>

                <div class="sensor-state"
                    id="${sensor.id}Status">
                </div>

            </section>

        `).join('')}

    </div>

    <div style="margin-top:25px">

        <h3>Sensor Alerts</h3>

        <div id="liveSensorAlert"
            role="status"
            style="padding:15px;
                   margin-top:10px;
                   border-radius:8px;
                   background:#f3f6f8;
                   color:#334155;">

            Awaiting sensor data

        </div>

        <small>
            Prototype monitoring rules.
            Sensor accuracy validation is pending.
        </small>

    </div>

    <div style="margin-top:25px">

        <h3>GPS Location Monitoring</h3>

        <h4>Sapthagiri College of Engineering</h4>

        <p>Bengaluru, Karnataka, India</p>

        <p>
            <strong>Location Mode:</strong>
            Configured reference location
        </p>

        <div id="collegeDemoMap"
            style="height:300px;
                   width:100%;
                   margin-top:12px;
                   border-radius:10px;">
        </div>

        <p style="margin-top:12px">

            <strong>Latitude:</strong> 13.067508

            &nbsp;&nbsp;

            <strong>Longitude:</strong> 77.504484

        </p>

        <small>
            Satellite position acquisition pending.
        </small>

    </div>

    <div style="margin-top:20px">

        <strong id="lastSensorUpdate">

            Last received: Awaiting sensor data

        </strong>

    </div>

    <p style="margin-top:15px;color:#64748b">

        Other dashboard sections contain
        simulated reference records.

    </p>
`;

document.getElementById('app')

    .before(liveHardwarePanel);

// =============================================
// SENSOR DISPLAY FUNCTION
// =============================================

function displaySensor(id, value, status, color) {

    setText(id, value);

    setText(id + 'Status', status);

    const element =
        document.getElementById(id + 'Status');

    if (element) {

        element.style.color = color;

        element.style.fontWeight = '600';
    }
}

function isValidReading(value) {

    return typeof value === 'number' &&
           Number.isFinite(value);
}

function displayWaiting(id) {

    displaySensor(

        id,

        waitingMessage,

        '',

        '#d97706'
    );
}

// =============================================
// GPS LOCATION
// =============================================

displaySensor(
    'liveGPS',
    '',
    'Configured reference location',
    '#2563eb'
);

document.getElementById('liveGPS').innerHTML = `
    <span style="font-size:18px">
        Latitude: 13.067508
        <br>
        Longitude: 77.504484
    </span>
`;
// =============================================
// LOCATION MAP
// =============================================

if (window.L) {

    try {

        const latitude = 13.067508;

        const longitude = 77.504484;

        const collegeMap = L.map('collegeDemoMap')

            .setView([latitude, longitude], 17);

        L.tileLayer(

            'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',

            {
                attribution:
                    '&copy; OpenStreetMap contributors'
            }

        ).addTo(collegeMap);

        L.marker([latitude, longitude])

            .addTo(collegeMap)

            .bindPopup(

                '<strong>Sapthagiri College of Engineering</strong>' +

                '<br>Configured reference location'

            );

        setTimeout(() => {

            collegeMap.invalidateSize();

        }, 500);

    } catch (error) {

        console.warn('Map initialization failed', error);

        setText('collegeDemoMap', 'Map loading pending');
    }
}

// =============================================
// THRESHOLD ALERT SYSTEM
// =============================================

function checkLiveAlerts(data) {

    const sensorAlerts = [];

    const hasReading = [

        data.heartRate,

        data.temperature,

        data.motion

    ].some(isValidReading);

    const alertBox =
        document.getElementById('liveSensorAlert');

    if (!hasReading) {

        alertBox.textContent = waitingMessage;

        alertBox.style.background = '#f3f6f8';

        alertBox.style.color = '#334155';

        return;
    }

    if (

        isValidReading(data.heartRate) &&

        data.heartRate >= demoThresholds.heartRate

    ) {

        sensorAlerts.push(

            'Heart Rate Threshold Triggered'
        );
    }

    if (

        isValidReading(data.temperature) &&

        data.temperature >= demoThresholds.temperature

    ) {

        sensorAlerts.push(

            'Temperature Threshold Triggered'
        );
    }

    if (

        isValidReading(data.motion) &&

        data.motion >= demoThresholds.motion

    ) {

        sensorAlerts.push(

            'Motion Threshold Triggered'
        );
    }

    if (sensorAlerts.length > 0) {

        alertBox.textContent =

            sensorAlerts.join(' | ');

        alertBox.style.background = '#fff3cd';

        alertBox.style.color = '#92400e';

    } else {

        alertBox.textContent =

            'No configured thresholds triggered';

        alertBox.style.background = '#e8f5e9';

        alertBox.style.color = '#166534';
    }
}

// =============================================
// UPDATE LIVE TELEMETRY
// =============================================

function updateLiveTelemetry() {

    const fresh = Boolean(

        client &&

        client.connected &&

        telemetrySubscribed &&

        latestTelemetry &&

        Date.now() - lastTelemetryTime < 45000
    );

    const data = fresh ? latestTelemetry : {};

    const statusElement =
        document.getElementById('soldierLiveStatus');

    if (fresh) {

        statusElement.textContent =

            'Soldier Unit Online';

        statusElement.style.color = '#22c55e';

    } else {

        statusElement.textContent =

            !client
                ? 'MQTT not connected'
                : !client.connected
                    ? 'MQTT Reconnecting'
                    : telemetryDenied

                    ? 'Subscription Denied'

                    : waitingMessage;

        statusElement.style.color = '#f59e0b';
    }

    // =========================================
    // HEART RATE
    // =========================================

    if (isValidReading(data.heartRate)) {

        displaySensor(

            'liveHeartRate',

            Math.round(data.heartRate) + ' BPM',

            'Received estimate - calibration pending',

            '#16a34a'
        );

    } else {

        displayWaiting('liveHeartRate');
    }

    // =========================================
    // TEMPERATURE
    // =========================================

    if (isValidReading(data.temperature)) {

        displaySensor(

            'liveTemperature',

            data.temperature.toFixed(1) + ' °C',

            'Receiving data',

            '#16a34a'
        );

    } else {

        displayWaiting('liveTemperature');
    }

    // =========================================
    // MOTION
    // =========================================

    if (isValidReading(data.motion)) {

        displaySensor(

            'liveMotion',

            data.motion.toFixed(2) + ' g',

            'Receiving data',

            '#16a34a'
        );

    } else {

        displayWaiting('liveMotion');
    }

    // =========================================
    // GAS SENSOR
    // =========================================

    if (isValidReading(data.gas)) {

        displaySensor(

            'liveGas',

            Math.round(data.gas) + ' ADC',

            'Raw reading - calibration pending',

            '#16a34a'
        );

    } else {

        displayWaiting('liveGas');
    }

    // =========================================
    // ALERTS
    // =========================================

    if (fresh) {

        checkLiveAlerts(data);

    } else {

        const alertBox =
            document.getElementById('liveSensorAlert');

        alertBox.textContent = waitingMessage;

        alertBox.style.background = '#f3f6f8';

        alertBox.style.color = '#334155';
    }

    // =========================================
    // LAST UPDATED TIME
    // =========================================

    if (lastTelemetryTime) {

        setText(

            'lastSensorUpdate',

            'Last received: ' +

            new Date(lastTelemetryTime).toLocaleString()
        );
    }
}

// =============================================
// MQTT TELEMETRY SUBSCRIPTION
// =============================================

function subscribeToTelemetry() {

    telemetrySubscribed = false;

    telemetryDenied = false;

    latestTelemetry = null;

    client.subscribe(

        telemetryTopic,

        { qos: 0 },

        (error, granted) => {

            if (

                error ||

                !granted ||

                !granted.length ||

                granted[0].qos >= 128

            ) {

                telemetryDenied = true;

                updateLiveTelemetry();

                return;
            }

            telemetrySubscribed = true;

            console.log(

                'Subscribed to:', telemetryTopic
            );

            updateLiveTelemetry();
        }
    );
}

if (client) {

client.on('connect', subscribeToTelemetry);

if (client.connected) {

    subscribeToTelemetry();
}

// =============================================
// RECEIVE SENSOR DATA
// =============================================

client.on('message', (receivedTopic, payload, packet) => {

    if (

        receivedTopic !== telemetryTopic ||

        packet.retain ||

        !telemetrySubscribed

    ) {

        return;
    }

    try {

        const data = JSON.parse(payload.toString());

        if (

            !data ||

            data.device !== 'DemoUnit01' ||

            data.test !== true

        ) {

            return;
        }

        latestTelemetry = data;

        lastTelemetryTime = Date.now();

        console.log('Live Soldier Telemetry:', data);

        updateLiveTelemetry();

    } catch (error) {

        console.warn('Invalid sensor data', error);
    }
});

// =============================================
// MQTT DISCONNECTION
// =============================================

client.on('close', () => {

    telemetrySubscribed = false;

    latestTelemetry = null;

    updateLiveTelemetry();
});

}

// =============================================
// REFRESH TELEMETRY
// =============================================

updateLiveTelemetry();

setInterval(updateLiveTelemetry, 1000);

    // Check ESP32 heartbeat every second

    setInterval(refresh, 1000);

})();