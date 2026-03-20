/* ================================================================
   ShieldRoute Dashboard — script.js
   Guidewire DEVTrails 2026
   ================================================================ */

/* ── Page navigation ── */
const PAGE_TITLES = {
  overview:  'Overview',
  policy:    'My Policy — Arjun Sharma',
  payouts:   'Payout History',
  triggers:  'Live Trigger Monitor',
  simulator: 'Payout Simulator',
  fraud:     'Fraud Queue — Insurer View',
  analytics: 'Analytics Dashboard',
};

function show(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(el => el.classList.remove('active'));
  // Deactivate all nav items
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));

  // Show the target page
  const pg = document.getElementById('page-' + pageId);
  if (pg) pg.classList.add('active');

  // Activate matching nav item
  document.querySelectorAll('.nav-item').forEach(el => {
    const onclick = el.getAttribute('onclick') || '';
    if (onclick.includes("'" + pageId + "'")) el.classList.add('active');
  });

  // Update topbar title
  document.getElementById('page-title').textContent = PAGE_TITLES[pageId] || pageId;
}

/* ── Toast notification ── */
function toast(message, borderColor) {
  const t = document.getElementById('toast');
  t.textContent = message;
  t.style.borderLeftColor = borderColor || '#02C39A';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3200);
}

/* ================================================================
   LIVE TRIGGERS PAGE — render trigger cards dynamically
   ================================================================ */
const TRIGGER_DATA = [
  {
    icon:    '🌧️',
    name:    'Flash Flood / Heavy Rain',
    thresh:  'Threshold: >45mm in 4hrs',
    pct:     65,
    col:     '#3B8BD4',
    pay:     '80–100%',
    status:  'firing',
  },
  {
    icon:    '🌡️',
    name:    'Extreme Heat Advisory',
    thresh:  'Threshold: >43°C',
    pct:     44,
    col:     '#E85D24',
    pay:     '50–70%',
    status:  'normal',
  },
  {
    icon:    '🌫️',
    name:    'Severe AQI Alert',
    thresh:  'Threshold: AQI >350',
    pct:     55,
    col:     '#888888',
    pay:     '40–60%',
    status:  'normal',
  },
  {
    icon:    '🚧',
    name:    'Curfew / Bandh Shutdown',
    thresh:  'Threshold: Mobility <20%',
    pct:     32,
    col:     '#BA7517',
    pay:     '70–100%',
    status:  'normal',
  },
  {
    icon:    '🏭',
    name:    'Hub / Warehouse Closure ★',
    thresh:  'Threshold: Closed >2hrs during block',
    pct:     0,
    col:     '#FF6B35',
    pay:     '100%',
    status:  'normal',
  },
];

function buildTriggerCards() {
  const container = document.getElementById('trigger-cards');
  if (!container) return;

  TRIGGER_DATA.forEach(t => {
    const isFiring = t.status === 'firing';

    const card = document.createElement('div');
    card.className = 'trig-card' + (isFiring ? ' firing' : '');

    card.innerHTML = `
      <div class="trig-icon">${t.icon}</div>
      <div class="trig-info">
        <div class="trig-name">${t.name}</div>
        <div class="trig-thresh">${t.thresh}</div>
      </div>
      <div style="width:180px">
        <div style="display:flex;justify-content:space-between;font-size:11px;margin-bottom:4px">
          <span style="color:var(--sub)">Current level</span>
          <span style="font-weight:600;color:${isFiring ? 'var(--orange)' : 'var(--text)'}">
            ${t.pct}% of threshold
          </span>
        </div>
        <div class="prog-wrap">
          <div class="prog-fill"
               style="width:${t.pct}%;background:${isFiring ? 'var(--orange)' : t.col}">
          </div>
        </div>
      </div>
      <div style="text-align:right;min-width:70px">
        <div style="font-size:10px;color:var(--sub);margin-bottom:3px">Payout</div>
        <div style="font-size:12px;font-weight:700;color:${isFiring ? 'var(--orange)' : 'var(--green)'}">
          ${t.pay}
        </div>
      </div>
      <span class="badge ${isFiring ? 'b-orange' : 'b-gray'}">
        ${isFiring ? '⚡ FIRING' : 'Monitoring'}
      </span>
    `;

    container.appendChild(card);
  });
}

/* ================================================================
   PAYOUT SIMULATOR
   ================================================================ */
let simRunning = false;

function updatePayout() {
  const rate     = parseInt(document.getElementById('sim-rate').value, 10);
  const severity = parseInt(document.getElementById('sim-severity').value, 10) / 100;
  const payout   = Math.round(rate * severity);

  document.getElementById('rate-val').textContent  = '₹' + rate;
  document.getElementById('sev-val').textContent   = Math.round(severity * 100) + '%';
  document.getElementById('sim-payout').textContent = '₹' + payout;
  document.getElementById('sim-formula').textContent =
    '₹' + rate + ' × ' + Math.round(severity * 100) + '% × 1.0 = ₹' + payout;
}

function resetSimSteps() {
  for (let i = 1; i <= 8; i++) {
    const el = document.getElementById('step-' + i);
    if (el) el.classList.remove('done', 'active-step');
  }
  const result = document.getElementById('sim-result');
  if (result) result.style.display = 'none';
}

function runSim() {
  if (simRunning) return;
  simRunning = true;
  resetSimSteps();

  // Delays (ms) at which each step starts
  const stepDelays = [0, 600, 1100, 1600, 2200, 2800, 3400, 4000];
  const ACTIVE_DURATION = 500; // ms each step shows as "active" before turning green

  stepDelays.forEach((delay, index) => {
    const stepNum = index + 1;

    setTimeout(() => {
      const el = document.getElementById('step-' + stepNum);
      if (!el) return;

      el.classList.add('active-step');

      setTimeout(() => {
        el.classList.remove('active-step');
        el.classList.add('done');

        // After the last step finishes
        if (stepNum === 8) {
          setTimeout(() => {
            const payout  = document.getElementById('sim-payout').textContent;
            const result  = document.getElementById('sim-result');
            const resText = document.getElementById('sim-result-text');

            if (resText) {
              resText.textContent =
                payout + ' credited to worker\'s UPI in 18 minutes. WhatsApp notification sent.';
            }
            if (result) result.style.display = 'block';

            toast(payout + ' credited to Arjun via UPI ✅', '#02C39A');
            simRunning = false;
          }, 600);
        }
      }, ACTIVE_DURATION);
    }, delay);
  });
}

function bindSimulatorControls() {
  const rateSlider = document.getElementById('sim-rate');
  const sevSlider  = document.getElementById('sim-severity');

  if (rateSlider) rateSlider.addEventListener('input', updatePayout);
  if (sevSlider)  sevSlider.addEventListener('input',  updatePayout);

  // Initialise display values
  updatePayout();
}

/* ================================================================
   FRAUD QUEUE — approve / reject actions
   ================================================================ */
function approveFlag(btn) {
  const row = btn.closest('tr');
  if (!row) return;
  row.querySelector('td:last-child').innerHTML =
    '<span class="badge b-green">Approved</span>';
  toast('Claim approved and payout initiated', '#02C39A');
}

function rejectFlag(btn) {
  const row = btn.closest('tr');
  if (!row) return;
  row.querySelector('td:last-child').innerHTML =
    '<span class="badge b-red">Rejected</span>';
  toast('Claim rejected — worker notified', '#E53E3E');
}

/* ================================================================
   INIT — run after DOM is ready
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  buildTriggerCards();
  bindSimulatorControls();

  // Start on Overview page
  show('overview');
});