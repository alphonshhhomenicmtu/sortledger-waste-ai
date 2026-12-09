import { describe, expect, it } from 'vitest';
import {
  createAuditRecord,
  escapeCsvCell,
  exportAuditLogsToCsv,
  exportAuditLogsToJson,
  simulateAnnualMunicipalRoi
} from '../src/waste/auditLedger.ts';
import { auditWasteStream } from '../src/waste/contaminationAuditor.ts';
import { optimizeCollectionRoute } from '../src/waste/routeOptimizer.ts';
import { DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, STREAM_PRESETS } from '../src/waste/presets.ts';

describe('AuditLedger & Municipal ROI Simulator', () => {
  it('generates deterministic audit IDs for identical inputs', () => {
    const audit = auditWasteStream(STREAM_PRESETS[0].items);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);

    const rec1 = createAuditRecord('North Campus', 'Central MRF', audit, route);
    const rec2 = createAuditRecord('North Campus', 'Central MRF', audit, route);
    const rec3 = createAuditRecord('South Campus', 'Central MRF', audit, route);

    expect(rec1.auditId).toMatch(/^SL-[0-9A-F]{8}$/);
    expect(rec1.auditId).toBe(rec2.auditId);
    expect(rec1.auditId).not.toBe(rec3.auditId);
  });

  it('escapes commas, double quotes, and newlines in CSV cells per RFC 4180', () => {
    expect(escapeCsvCell('plain')).toBe('plain');
    expect(escapeCsvCell('North, Campus')).toBe('"North, Campus"');
    expect(escapeCsvCell('Say "Recycle"')).toBe('"Say ""Recycle"""');
    expect(escapeCsvCell('Line1\nLine2')).toBe('"Line1\nLine2"');
  });

  it('exports valid CSV with header row and escaped fields', () => {
    const audit = auditWasteStream(STREAM_PRESETS[0].items);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);
    const rec = createAuditRecord('Campus, "North" Zone', 'Central MRF', audit, route);

    const csv = exportAuditLogsToCsv([rec]);
    const lines = csv.split('\n');
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('auditId,timestampIso,streamName,depotName');
    expect(lines[1]).toContain('"Campus, ""North"" Zone"');
  });

  it('exports structured JSON with schema metadata', () => {
    const audit = auditWasteStream(STREAM_PRESETS[1].items);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);
    const rec = createAuditRecord('Dorm Move-Out', 'Central MRF', audit, route);

    const parsed = JSON.parse(exportAuditLogsToJson([rec]));
    expect(parsed.schema).toBe('sortledger-municipal-audit-v1');
    expect(parsed.count).toBe(1);
    expect(parsed.records[0].hazardCount).toBe(2);
  });

  it('computes positive annualized municipal ROI for clean diversion + 2-opt routing', () => {
    const audit = auditWasteStream(STREAM_PRESETS[0].items);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);
    const roi = simulateAnnualMunicipalRoi({
      fleetSize: 10,
      collectionDaysPerYear: 260,
      dieselUsdPerLiter: 1.2,
      crewHourlyUsd: 40,
      annualPlatformCostPerTruckUsd: 1800,
      audit,
      route
    });

    expect(roi.annualPlatformCostUsd).toBe(18000);
    expect(roi.netAnnualBenefitUsd).toBeGreaterThan(100000);
    expect(roi.roiPct).toBeGreaterThan(100);
    expect(roi.annualCo2eAvoidedMetricTons).toBeGreaterThan(1000);
  });

  it('reduces net annual benefit when MRF contamination penalties are triggered', () => {
    const cleanAudit = auditWasteStream(STREAM_PRESETS[0].items);
    const dirtyAudit = auditWasteStream(STREAM_PRESETS[1].items);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);

    const cleanRoi = simulateAnnualMunicipalRoi({
      fleetSize: 5,
      collectionDaysPerYear: 250,
      dieselUsdPerLiter: 1.2,
      crewHourlyUsd: 40,
      annualPlatformCostPerTruckUsd: 1800,
      audit: cleanAudit,
      route
    });
    const dirtyRoi = simulateAnnualMunicipalRoi({
      fleetSize: 5,
      collectionDaysPerYear: 250,
      dieselUsdPerLiter: 1.2,
      crewHourlyUsd: 40,
      annualPlatformCostPerTruckUsd: 1800,
      audit: dirtyAudit,
      route
    });

    expect(dirtyRoi.annualPenaltyExposureUsd).toBeGreaterThan(cleanRoi.annualPenaltyExposureUsd);
    expect(dirtyRoi.netAnnualBenefitUsd).toBeLessThan(cleanRoi.netAnnualBenefitUsd);
  });

  it('handles zero platform cost without dividing by zero (roiPct = 0)', () => {
    const audit = auditWasteStream(STREAM_PRESETS[0].items);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);
    const roi = simulateAnnualMunicipalRoi({
      fleetSize: 2,
      collectionDaysPerYear: 100,
      dieselUsdPerLiter: 1.0,
      crewHourlyUsd: 35,
      annualPlatformCostPerTruckUsd: 0,
      audit,
      route
    });
    expect(roi.roiPct).toBe(0);
    expect(Number.isFinite(roi.netAnnualBenefitUsd)).toBe(true);
  });

  it('produces distinct audit IDs when composition or hazards change at identical total weight', () => {
    const clean = auditWasteStream([
      { material: 'PET', weightKg: 950 },
      { material: 'Film-Plastic', weightKg: 50 }
    ]);
    const hazardous = auditWasteStream([
      { material: 'PET', weightKg: 945 },
      { material: 'Film-Plastic', weightKg: 50 },
      { material: 'Battery', weightKg: 5 }
    ]);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);

    expect(clean.totalWeightKg).toBe(hazardous.totalWeightKg);
    const recClean = createAuditRecord('Zone A', 'Central MRF', clean, route);
    const recHaz = createAuditRecord('Zone A', 'Central MRF', hazardous, route);
    expect(recClean.auditId).not.toBe(recHaz.auditId);
  });

  it('produces distinct audit IDs when equal-weight contaminants differ (Film-Plastic vs Styrofoam)', () => {
    const filmLoad = auditWasteStream([
      { material: 'Cardboard', weightKg: 900 },
      { material: 'Film-Plastic', weightKg: 100 }
    ]);
    const foamLoad = auditWasteStream([
      { material: 'Cardboard', weightKg: 900 },
      { material: 'Styrofoam', weightKg: 100 }
    ]);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);

    expect(filmLoad.totalWeightKg).toBe(foamLoad.totalWeightKg);
    expect(filmLoad.contaminationRatePct).toBe(foamLoad.contaminationRatePct);
    expect(filmLoad.netDiversionValueUsd).toBe(foamLoad.netDiversionValueUsd);
    const recFilm = createAuditRecord('Zone B', 'Central MRF', filmLoad, route);
    const recFoam = createAuditRecord('Zone B', 'Central MRF', foamLoad, route);
    expect(recFilm.auditId).not.toBe(recFoam.auditId);
  });

  it('reports negative net annual benefit and negative ROI on heavily contaminated MRF-rejected loads', () => {
    const dirtyAudit = auditWasteStream(STREAM_PRESETS[1].items);
    const route = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS);
    const roi = simulateAnnualMunicipalRoi({
      fleetSize: 14,
      collectionDaysPerYear: 260,
      dieselUsdPerLiter: 1.18,
      crewHourlyUsd: 42,
      annualPlatformCostPerTruckUsd: 1800,
      audit: dirtyAudit,
      route
    });

    expect(dirtyAudit.mrfRejected).toBe(true);
    expect(dirtyAudit.netDiversionValueUsd).toBeLessThan(0);
    expect(roi.netAnnualBenefitUsd).toBeLessThan(0);
    expect(roi.roiPct).toBeLessThan(0);
  });
});
