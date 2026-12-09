import './style.css';
import {
  ALL_WASTE_CLASSES,
  MATERIAL_SPECS,
  WasteMaterialClass,
  WasteStreamItem,
  auditWasteStream
} from './waste/contaminationAuditor.ts';
import { optimizeCollectionRoute } from './waste/routeOptimizer.ts';
import {
  createAuditRecord,
  exportAuditLogsToCsv,
  exportAuditLogsToJson,
  simulateAnnualMunicipalRoi
} from './waste/auditLedger.ts';
import { DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, STREAM_PRESETS } from './waste/presets.ts';

interface AppState {
  activePresetId: string;
  weights: Record<WasteMaterialClass, number>;
  fillThresholdPct: number;
  tippingFeeUsdPerTon: number;
  fleetSize: number;
  collectionDaysPerYear: number;
  dieselUsdPerLiter: number;
  crewHourlyUsd: number;
  annualPlatformCostPerTruckUsd: number;
}

function buildWeightsFromPreset(presetId: string): Record<WasteMaterialClass, number> {
  const base: Record<WasteMaterialClass, number> = {
    PET: 0,
    HDPE: 0,
    Aluminum: 0,
    Cardboard: 0,
    Glass: 0,
    Compost: 0,
    'E-Waste': 0,
    Battery: 0,
    'Film-Plastic': 0,
    Styrofoam: 0,
    'Food-Soiled-Paper': 0,
    'Mixed-Trash': 0
  };
  const preset = STREAM_PRESETS.find((p) => p.id === presetId) ?? STREAM_PRESETS[0];
  for (const item of preset.items) {
    base[item.material] += item.weightKg;
  }
  return base;
}

const state: AppState = {
  activePresetId: STREAM_PRESETS[0].id,
  weights: buildWeightsFromPreset(STREAM_PRESETS[0].id),
  fillThresholdPct: 65,
  tippingFeeUsdPerTon: 68,
  fleetSize: 14,
  collectionDaysPerYear: 260,
  dieselUsdPerLiter: 1.18,
  crewHourlyUsd: 42,
  annualPlatformCostPerTruckUsd: 1800
};

function getStreamItems(): WasteStreamItem[] {
  return ALL_WASTE_CLASSES.map((material) => ({
    material,
    weightKg: state.weights[material]
  }));
}

function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function renderDistrictSvg(
  routeResult: ReturnType<typeof optimizeCollectionRoute>
): string {
  const width = 560;
  const height = 340;
  const pad = 32;
  const scaleX = (x: number) => pad + (x / 10) * (width - pad * 2);
  const scaleY = (y: number) => height - pad - (y / 10) * (height - pad * 2);

  const staticPoints = [
    `${scaleX(DEFAULT_DEPOT.x)},${scaleY(DEFAULT_DEPOT.y)}`,
    ...routeResult.staticOrder.map((b) => `${scaleX(b.x)},${scaleY(b.y)}`),
    `${scaleX(DEFAULT_DEPOT.x)},${scaleY(DEFAULT_DEPOT.y)}`
  ].join(' ');

  const smartPoints =
    routeResult.smartOrder.length > 0
      ? [
          `${scaleX(DEFAULT_DEPOT.x)},${scaleY(DEFAULT_DEPOT.y)}`,
          ...routeResult.smartOrder.map((b) => `${scaleX(b.x)},${scaleY(b.y)}`),
          `${scaleX(DEFAULT_DEPOT.x)},${scaleY(DEFAULT_DEPOT.y)}`
        ].join(' ')
      : '';

  const smartIds = new Set(routeResult.smartOrder.map((b) => b.id));

  const binNodes = DEFAULT_DISTRICT_BINS.map((b) => {
    const cx = scaleX(b.x);
    const cy = scaleY(b.y);
    const collected = smartIds.has(b.id);
    const fill = collected ? '#10b981' : '#334155';
    const stroke = collected ? '#a7f3d0' : '#64748b';
    return `
      <g>
        <circle cx="${cx}" cy="${cy}" r="${collected ? 7.5 : 5.5}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" />
        <text x="${cx + 9}" y="${cy + 3}" fill="#cbd5e1" font-size="10" font-family="monospace">${b.id} (${b.fillPct}%)</text>
      </g>
    `;
  }).join('');

  const depotX = scaleX(DEFAULT_DEPOT.x);
  const depotY = scaleY(DEFAULT_DEPOT.y);

  return `
    <svg id="district-map" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="2D District Collection Route Map">
      <rect x="0" y="0" width="${width}" height="${height}" rx="8" fill="#040d0a" />
      <polyline points="${staticPoints}" fill="none" stroke="#475569" stroke-width="1.6" stroke-dasharray="5,5" opacity="0.7" />
      ${
        smartPoints
          ? `<polyline points="${smartPoints}" fill="none" stroke="#10b981" stroke-width="2.6" stroke-linejoin="round" />`
          : ''
      }
      ${binNodes}
      <rect x="${depotX - 8}" y="${depotY - 8}" width="16" height="16" rx="3" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5" />
      <text x="${depotX + 12}" y="${depotY + 4}" fill="#fbbf24" font-size="11" font-weight="bold">MRF DEPOT</text>
      <g transform="translate(14, 18)">
        <line x1="0" y1="0" x2="22" y2="0" stroke="#475569" stroke-width="2" stroke-dasharray="4,4" />
        <text x="28" y="4" fill="#94a3b8" font-size="10">Static Daily (${routeResult.staticDistanceKm} km)</text>
        <line x1="175" y1="0" x2="197" y2="0" stroke="#10b981" stroke-width="2.6" />
        <text x="203" y="4" fill="#34d399" font-size="10">2-Opt Smart (${routeResult.smartDistanceKm} km)</text>
      </g>
    </svg>
  `;
}

function computeViewModel() {
  const audit = auditWasteStream(getStreamItems(), {
    landfillTippingFeeUsdPerTon: state.tippingFeeUsdPerTon
  });

  const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, {
    fillThresholdPct: state.fillThresholdPct,
    distanceMode: 'euclidean'
  });

  const activePreset =
    STREAM_PRESETS.find((p) => p.id === state.activePresetId) ?? STREAM_PRESETS[0];

  const roi = simulateAnnualMunicipalRoi({
    fleetSize: state.fleetSize,
    collectionDaysPerYear: state.collectionDaysPerYear,
    dieselUsdPerLiter: state.dieselUsdPerLiter,
    crewHourlyUsd: state.crewHourlyUsd,
    annualPlatformCostPerTruckUsd: state.annualPlatformCostPerTruckUsd,
    audit,
    route
  });

  const ledgerRecord = createAuditRecord(activePreset.name, DEFAULT_DEPOT.name, audit, route);
  const csvPreview = exportAuditLogsToCsv([ledgerRecord]);

  return { audit, route, activePreset, roi, ledgerRecord, csvPreview };
}

function formatUsd(value: number, decimals = 2): string {
  const neg = value < 0;
  const abs = Math.abs(value);
  const formatted =
    decimals === 0
      ? Math.round(abs).toLocaleString('en-US')
      : abs.toLocaleString('en-US', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals
        });
  return `${neg ? '-' : ''}$${formatted}`;
}

function renderKpiCardsHtml(vm: ReturnType<typeof computeViewModel>): string {
  const { audit, route, roi } = vm;
  return `
    <div class="kpi-card">
      <div class="kpi-label">Diversion Rate</div>
      <div class="kpi-value text-emerald">${audit.diversionRatePct.toFixed(1)}%</div>
      <div class="kpi-sub">${audit.totalWeightKg.toFixed(1)} kg total inspected</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Contamination &amp; Risk</div>
      <div class="kpi-value ${audit.mrfRejected ? 'text-rose' : 'text-amber'}">${audit.contaminationRatePct.toFixed(1)}%</div>
      <div class="kpi-sub">${audit.mrfRejected ? 'MRF Rejection Triggered (&gt;12%)' : 'Within MRF Acceptance (&le;12%)'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Net Load Value</div>
      <div class="kpi-value ${audit.netDiversionValueUsd >= 0 ? 'text-emerald' : 'text-rose'}">${formatUsd(audit.netDiversionValueUsd, 2)}</div>
      <div class="kpi-sub">Recovery + Tipping - $${audit.mrfPenaltyRiskUsd.toFixed(0)} penalty</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">2-Opt Route Savings</div>
      <div class="kpi-value text-sky">${route.distanceSavedPct.toFixed(1)}%</div>
      <div class="kpi-sub">${route.distanceSavedKm.toFixed(2)} km &amp; ${route.co2eSavedKg.toFixed(1)} kg CO2e saved</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Annualized Municipal ROI</div>
      <div class="kpi-value ${roi.netAnnualBenefitUsd >= 0 ? 'text-emerald' : 'text-rose'}">${formatUsd(roi.netAnnualBenefitUsd, 0)}</div>
      <div class="kpi-sub">${roi.roiPct.toFixed(0)}% ROI · ${roi.annualCo2eAvoidedMetricTons.toFixed(0)} tCO2e/yr</div>
    </div>
  `;
}

function renderRouteStatsHtml(route: ReturnType<typeof optimizeCollectionRoute>): string {
  return `
    <div class="mini-stat">
      <span>Bins Collected / Skipped</span>
      <strong>${route.smartOrder.length} / ${route.skippedBins.length}</strong>
    </div>
    <div class="mini-stat">
      <span>Diesel Saved / Run</span>
      <strong>${route.fuelSavedLiters.toFixed(2)} L</strong>
    </div>
    <div class="mini-stat">
      <span>Crew Time Saved</span>
      <strong>${route.hoursSaved.toFixed(2)} hr</strong>
    </div>
  `;
}

function renderRoiStatsHtml(roi: ReturnType<typeof simulateAnnualMunicipalRoi>): string {
  return `
    <div class="mini-stat">
      <span>Diversion + Tipping / Yr</span>
      <strong class="text-emerald">$${Math.round(roi.annualTippingAndCommodityUsd).toLocaleString()}</strong>
    </div>
    <div class="mini-stat">
      <span>Fuel + Labor Saved / Yr</span>
      <strong class="text-sky">$${Math.round(roi.annualFuelSavingsUsd + roi.annualLaborSavingsUsd).toLocaleString()}</strong>
    </div>
    <div class="mini-stat">
      <span>MRF Penalty Exposure</span>
      <strong class="text-rose">$${Math.round(roi.annualPenaltyExposureUsd).toLocaleString()}</strong>
    </div>
  `;
}

function updateDynamicRouteViews(): void {
  const vm = computeViewModel();
  const kpiGrid = document.getElementById('kpi-grid');
  if (kpiGrid) kpiGrid.innerHTML = renderKpiCardsHtml(vm);
  const swapBadge = document.getElementById('route-swaps');
  if (swapBadge) swapBadge.textContent = `${vm.route.twoOptSwaps} 2-opt swaps`;
  const thresholdLabel = document.getElementById('threshold-val');
  if (thresholdLabel) thresholdLabel.textContent = `${state.fillThresholdPct}%`;
  const mapWrap = document.getElementById('map-wrap');
  if (mapWrap) mapWrap.innerHTML = renderDistrictSvg(vm.route);
  const routeStats = document.getElementById('route-stats');
  if (routeStats) routeStats.innerHTML = renderRouteStatsHtml(vm.route);
  const auditIdEl = document.getElementById('roi-audit-id');
  if (auditIdEl) auditIdEl.textContent = `Audit ID: ${vm.ledgerRecord.auditId}`;
  const roiStats = document.getElementById('roi-summary-stats');
  if (roiStats) roiStats.innerHTML = renderRoiStatsHtml(vm.roi);
  const ledgerEl = document.getElementById('ledger-preview');
  if (ledgerEl) ledgerEl.textContent = vm.csvPreview;
}

function render(): void {
  const root = document.getElementById('app');
  if (!root) return;

  const vm = computeViewModel();
  const { audit, route, roi, ledgerRecord, csvPreview } = vm;

  root.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="brand">
          <div class="brand-badge">SL</div>
          <div>
            <h1>SortLedger AI</h1>
            <p>Municipal &amp; Campus Waste-Contamination Auditor, Diversion-ROI &amp; 2-Opt Route Optimizer</p>
          </div>
        </div>
        <div class="topbar-actions">
          <a class="btn" href="./sortledger-deck.pdf" target="_blank" rel="noopener">8-Slide Deck PDF</a>
          <button class="btn" id="btn-export-json" type="button">Export JSON</button>
          <button class="btn btn-primary" id="btn-export-csv" type="button">Export CSV Ledger</button>
        </div>
      </header>

      <section class="kpi-grid" id="kpi-grid">
        ${renderKpiCardsHtml(vm)}
      </section>

      <section class="main-grid">
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">1. Interactive 12-Class Bin Stream Inspector</h2>
            <div class="pill-row">
              ${STREAM_PRESETS.map(
                (p) =>
                  `<button class="pill ${p.id === state.activePresetId ? 'active' : ''}" data-preset="${p.id}" type="button">${p.name}</button>`
              ).join('')}
            </div>
          </div>

          ${
            audit.hazardFlags.length > 0 || audit.mrfRejected
              ? `<div class="alert-banner alert-danger">
                  ${audit.mrfRejected ? `<strong>MRF Rejection Alert:</strong> Contamination (${audit.contaminationRatePct}%) exceeds 12% threshold: ${formatUsd(audit.mrfPenaltyRiskUsd, 2)} penalty risk.` : ''}
                  ${audit.hazardFlags.map((h) => `<div><strong>${h.severity.toUpperCase()} (${h.material}):</strong> ${h.message}</div>`).join('')}
                </div>`
              : `<div class="alert-banner alert-ok">
                  <strong>Clean MRF Load:</strong> Zero thermal/e-waste hazards detected. Full commodity recovery ($${audit.commodityRecoveryUsd.toFixed(2)}) &amp; ${audit.co2eAvoidedMetricTons.toFixed(2)} tCO2e avoided.
                </div>`
          }

          <div class="material-list">
            ${ALL_WASTE_CLASSES.map((mat) => {
              const spec = MATERIAL_SPECS[mat];
              const row = audit.breakdown.find((b) => b.material === mat)!;
              return `
                <div class="mat-card">
                  <div class="mat-head">
                    <span>${spec.label}</span>
                    <span class="tag tag-${spec.category}">${spec.category}</span>
                  </div>
                  <div class="mat-controls">
                    <input type="number" min="0" step="5" value="${state.weights[mat]}" data-mat="${mat}" aria-label="${spec.label} weight in kg" />
                    <span style="font-size:0.78rem;color:var(--text-muted)">kg (${row.sharePct.toFixed(1)}%)</span>
                  </div>
                  <div class="mat-meta">
                    <span>Val: $${row.commodityValueUsd.toFixed(2)}</span>
                    <span>CO2e: ${row.co2eAvoidedTons.toFixed(3)} t</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">2. 2-Opt Smart-Fill Route Optimizer</h2>
            <span class="tag tag-recyclable" id="route-swaps">${route.twoOptSwaps} 2-opt swaps</span>
          </div>

          <div class="slider-row">
            <label for="threshold-slider">Fill Threshold: <strong id="threshold-val">${state.fillThresholdPct}%</strong></label>
            <input id="threshold-slider" type="range" min="0" max="95" step="5" value="${state.fillThresholdPct}" />
          </div>

          <div class="map-wrap" id="map-wrap">
            ${renderDistrictSvg(route)}
          </div>

          <div class="route-stats" id="route-stats">
            ${renderRouteStatsHtml(route)}
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2 class="panel-title">3. Annualized Municipal Budget ROI &amp; Compliance Ledger</h2>
          <span id="roi-audit-id" style="font-size:0.8rem;color:var(--text-muted)">Audit ID: ${ledgerRecord.auditId}</span>
        </div>
        <div class="roi-grid">
          <div class="form-grid">
            <label class="field">
              Fleet Size (Trucks)
              <input id="roi-fleet" type="number" min="1" value="${state.fleetSize}" />
            </label>
            <label class="field">
              Collection Days / Yr
              <input id="roi-days" type="number" min="1" max="365" value="${state.collectionDaysPerYear}" />
            </label>
            <label class="field">
              Landfill Tipping ($/ton)
              <input id="roi-tipping" type="number" min="0" value="${state.tippingFeeUsdPerTon}" />
            </label>
            <label class="field">
              Diesel Price ($/L)
              <input id="roi-diesel" type="number" min="0" step="0.05" value="${state.dieselUsdPerLiter}" />
            </label>
            <label class="field">
              Crew Cost ($/hr)
              <input id="roi-crew" type="number" min="0" value="${state.crewHourlyUsd}" />
            </label>
            <label class="field">
              Platform Cost ($/truck/yr)
              <input id="roi-platform" type="number" min="0" value="${state.annualPlatformCostPerTruckUsd}" />
            </label>
          </div>
          <div>
            <div class="route-stats" id="roi-summary-stats">
              ${renderRoiStatsHtml(roi)}
            </div>
            <div class="ledger-preview" id="ledger-preview">${escapeHtml(csvPreview)}</div>
          </div>
        </div>
      </section>
    </div>
  `;

  // Bind preset buttons
  root.querySelectorAll<HTMLButtonElement>('button[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.preset;
      if (!id) return;
      state.activePresetId = id;
      state.weights = buildWeightsFromPreset(id);
      render();
    });
  });

  // Bind material weight inputs
  root.querySelectorAll<HTMLInputElement>('input[data-mat]').forEach((input) => {
    input.addEventListener('change', () => {
      const mat = input.dataset.mat as WasteMaterialClass;
      const val = Number(input.value);
      state.weights[mat] = Number.isFinite(val) && val >= 0 ? val : 0;
      render();
    });
  });

  // Bind fill threshold slider in place so dragging stays smooth without DOM replacement
  const slider = document.getElementById('threshold-slider') as HTMLInputElement | null;
  slider?.addEventListener('input', () => {
    state.fillThresholdPct = Number(slider.value);
    updateDynamicRouteViews();
  });

  // Bind ROI inputs
  const bindNum = (id: string, apply: (v: number) => void) => {
    const el = document.getElementById(id) as HTMLInputElement | null;
    el?.addEventListener('change', () => {
      const v = Number(el.value);
      apply(Number.isFinite(v) && v >= 0 ? v : 0);
      render();
    });
  };
  bindNum('roi-fleet', (v) => (state.fleetSize = Math.max(1, Math.round(v))));
  bindNum('roi-days', (v) => (state.collectionDaysPerYear = Math.min(365, Math.max(1, Math.round(v)))));
  bindNum('roi-tipping', (v) => (state.tippingFeeUsdPerTon = v));
  bindNum('roi-diesel', (v) => (state.dieselUsdPerLiter = v));
  bindNum('roi-crew', (v) => (state.crewHourlyUsd = v));
  bindNum('roi-platform', (v) => (state.annualPlatformCostPerTruckUsd = v));

  // Bind exports (always recompute fresh state so slider updates are reflected immediately)
  document.getElementById('btn-export-csv')?.addEventListener('click', () => {
    const latest = computeViewModel();
    downloadTextFile(
      `sortledger-${latest.ledgerRecord.auditId}.csv`,
      latest.csvPreview,
      'text/csv;charset=utf-8'
    );
  });
  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const latest = computeViewModel();
    const json = exportAuditLogsToJson([latest.ledgerRecord]);
    downloadTextFile(
      `sortledger-${latest.ledgerRecord.auditId}.json`,
      json,
      'application/json;charset=utf-8'
    );
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

render();
