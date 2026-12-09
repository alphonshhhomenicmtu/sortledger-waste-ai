import { ContaminationAuditResult, sanitizeNonNegativeNumber } from './contaminationAuditor.ts';
import { RouteOptimizationResult } from './routeOptimizer.ts';

export interface AuditLedgerRecord {
  auditId: string;
  timestampIso: string;
  streamName: string;
  depotName: string;
  totalWeightKg: number;
  diversionRatePct: number;
  contaminationRatePct: number;
  mrfRejected: boolean;
  mrfPenaltyRiskUsd: number;
  commodityRecoveryUsd: number;
  landfillTippingSavingsUsd: number;
  netDiversionValueUsd: number;
  co2eAvoidedMetricTons: number;
  hazardCount: number;
  staticDistanceKm: number;
  smartDistanceKm: number;
  routeSavingsPct: number;
  fuelSavedLiters: number;
  routeCo2eSavedKg: number;
}

export interface MunicipalRoiParams {
  /** Number of collection trucks / zones in the fleet */
  fleetSize: number;
  /** Collection cycles per year (e.g., 260 weekdays) */
  collectionDaysPerYear: number;
  /** Diesel price in USD per liter */
  dieselUsdPerLiter: number;
  /** Driver & crew hourly cost in USD */
  crewHourlyUsd: number;
  /** Annual software + sensor subscription cost per truck in USD */
  annualPlatformCostPerTruckUsd: number;
  /** Baseline audit result for a representative route load */
  audit: ContaminationAuditResult;
  /** Baseline route optimization result for a representative route */
  route: RouteOptimizationResult;
}

export interface MunicipalRoiSummary {
  annualTippingAndCommodityUsd: number;
  annualPenaltyExposureUsd: number;
  annualFuelSavingsUsd: number;
  annualLaborSavingsUsd: number;
  annualPlatformCostUsd: number;
  netAnnualBenefitUsd: number;
  annualCo2eAvoidedMetricTons: number;
  roiPct: number;
}

/**
 * Generates a deterministic municipal compliance audit record.
 */
export function createAuditRecord(
  streamName: string,
  depotName: string,
  audit: ContaminationAuditResult,
  route: RouteOptimizationResult,
  timestampIso = '2026-11-27T08:00:00.000Z'
): AuditLedgerRecord {
  const cleanStream = (streamName || 'Unnamed Stream').trim();
  const cleanDepot = (depotName || 'Central MRF').trim();
  const compositionSig = audit.breakdown
    .map((b) => `${b.material}:${b.weightKg}`)
    .join(',');
  const hashSeed = [
    cleanStream,
    cleanDepot,
    timestampIso,
    audit.totalWeightKg,
    audit.diversionRatePct,
    audit.contaminationRatePct,
    audit.mrfRejected,
    audit.mrfPenaltyRiskUsd,
    audit.netDiversionValueUsd,
    audit.co2eAvoidedMetricTons,
    audit.hazardFlags.length,
    compositionSig,
    route.fillThresholdPct,
    route.staticDistanceKm,
    route.smartDistanceKm
  ].join('|');
  const shortHash = simpleDeterministicHash(hashSeed);

  return {
    auditId: `SL-${shortHash}`,
    timestampIso,
    streamName: cleanStream,
    depotName: cleanDepot,
    totalWeightKg: audit.totalWeightKg,
    diversionRatePct: audit.diversionRatePct,
    contaminationRatePct: audit.contaminationRatePct,
    mrfRejected: audit.mrfRejected,
    mrfPenaltyRiskUsd: audit.mrfPenaltyRiskUsd,
    commodityRecoveryUsd: audit.commodityRecoveryUsd,
    landfillTippingSavingsUsd: audit.landfillTippingSavingsUsd,
    netDiversionValueUsd: audit.netDiversionValueUsd,
    co2eAvoidedMetricTons: audit.co2eAvoidedMetricTons,
    hazardCount: audit.hazardFlags.length,
    staticDistanceKm: route.staticDistanceKm,
    smartDistanceKm: route.smartDistanceKm,
    routeSavingsPct: route.distanceSavedPct,
    fuelSavedLiters: route.fuelSavedLiters,
    routeCo2eSavedKg: route.co2eSavedKg
  };
}

/**
 * Escapes a single CSV field according to RFC 4180.
 */
export function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Exports audit ledger records to RFC-4180 CSV format.
 */
export function exportAuditLogsToCsv(records: AuditLedgerRecord[]): string {
  const headers: (keyof AuditLedgerRecord)[] = [
    'auditId',
    'timestampIso',
    'streamName',
    'depotName',
    'totalWeightKg',
    'diversionRatePct',
    'contaminationRatePct',
    'mrfRejected',
    'mrfPenaltyRiskUsd',
    'commodityRecoveryUsd',
    'landfillTippingSavingsUsd',
    'netDiversionValueUsd',
    'co2eAvoidedMetricTons',
    'hazardCount',
    'staticDistanceKm',
    'smartDistanceKm',
    'routeSavingsPct',
    'fuelSavedLiters',
    'routeCo2eSavedKg'
  ];

  const rows = [headers.join(',')];
  for (const rec of records) {
    const line = headers.map((h) => escapeCsvCell(rec[h])).join(',');
    rows.push(line);
  }
  return rows.join('\n');
}

/**
 * Exports audit ledger records to formatted JSON.
 */
export function exportAuditLogsToJson(records: AuditLedgerRecord[]): string {
  return JSON.stringify(
    {
      schema: 'sortledger-municipal-audit-v1',
      count: records.length,
      records
    },
    null,
    2
  );
}

/**
 * Simulates annualized municipal budget ROI across fleet size and collection days.
 */
export function simulateAnnualMunicipalRoi(params: MunicipalRoiParams): MunicipalRoiSummary {
  const fleet = Math.max(1, Math.round(sanitizeNonNegativeNumber(params.fleetSize)));
  const days = Math.max(1, Math.round(sanitizeNonNegativeNumber(params.collectionDaysPerYear)));
  const dieselUsd = sanitizeNonNegativeNumber(params.dieselUsdPerLiter);
  const crewHourly = sanitizeNonNegativeNumber(params.crewHourlyUsd);
  const platformCostPerTruck = sanitizeNonNegativeNumber(params.annualPlatformCostPerTruckUsd);

  const scale = fleet * days;
  const annualTippingAndCommodityUsd =
    (params.audit.commodityRecoveryUsd + params.audit.landfillTippingSavingsUsd) * scale;
  const annualPenaltyExposureUsd = params.audit.mrfPenaltyRiskUsd * scale;
  const annualFuelSavingsUsd = params.route.fuelSavedLiters * dieselUsd * scale;
  const annualLaborSavingsUsd = params.route.hoursSaved * crewHourly * scale;
  const annualPlatformCostUsd = fleet * platformCostPerTruck;

  const netAnnualBenefitUsd =
    annualTippingAndCommodityUsd -
    annualPenaltyExposureUsd +
    annualFuelSavingsUsd +
    annualLaborSavingsUsd -
    annualPlatformCostUsd;

  const annualCo2eAvoidedMetricTons =
    (params.audit.co2eAvoidedMetricTons + params.route.co2eSavedKg / 1000) * scale;

  const roiPct =
    annualPlatformCostUsd > 0 ? (netAnnualBenefitUsd / annualPlatformCostUsd) * 100 : 0;

  return {
    annualTippingAndCommodityUsd: roundTo(annualTippingAndCommodityUsd, 2),
    annualPenaltyExposureUsd: roundTo(annualPenaltyExposureUsd, 2),
    annualFuelSavingsUsd: roundTo(annualFuelSavingsUsd, 2),
    annualLaborSavingsUsd: roundTo(annualLaborSavingsUsd, 2),
    annualPlatformCostUsd: roundTo(annualPlatformCostUsd, 2),
    netAnnualBenefitUsd: roundTo(netAnnualBenefitUsd, 2),
    annualCo2eAvoidedMetricTons: roundTo(annualCo2eAvoidedMetricTons, 2),
    roiPct: roundTo(roiPct, 1)
  };
}

function simpleDeterministicHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}
