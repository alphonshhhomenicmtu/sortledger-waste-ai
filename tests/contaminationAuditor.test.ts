import { describe, expect, it } from 'vitest';
import {
  ALL_WASTE_CLASSES,
  MATERIAL_SPECS,
  auditWasteStream,
  sanitizeNonNegativeNumber
} from '../src/waste/contaminationAuditor.ts';

describe('ContaminationAuditor (12-Class Engine)', () => {
  it('defines all 12 required material classes', () => {
    expect(ALL_WASTE_CLASSES).toHaveLength(12);
    expect(ALL_WASTE_CLASSES).toEqual(
      expect.arrayContaining([
        'PET',
        'HDPE',
        'Aluminum',
        'Cardboard',
        'Glass',
        'Compost',
        'E-Waste',
        'Battery',
        'Film-Plastic',
        'Styrofoam',
        'Food-Soiled-Paper',
        'Mixed-Trash'
      ])
    );
  });

  it('conserves total weight and share percentages across all 12 classes', () => {
    const items = ALL_WASTE_CLASSES.map((material, idx) => ({
      material,
      weightKg: (idx + 1) * 15
    }));
    const result = auditWasteStream(items);

    const breakdownSumKg = result.breakdown.reduce((s, r) => s + r.weightKg, 0);
    const shareSumPct = result.breakdown.reduce((s, r) => s + r.sharePct, 0);

    expect(breakdownSumKg).toBeCloseTo(result.totalWeightKg, 1);
    expect(shareSumPct).toBeCloseTo(100, 0);
    expect(
      result.recyclableKg +
        result.compostableKg +
        result.contaminantKg +
        result.hazardKg +
        result.landfillKg
    ).toBeCloseTo(result.totalWeightKg, 2);
  });

  it('conserves CO2e and commodity value across breakdown rows', () => {
    const result = auditWasteStream([
      { material: 'Aluminum', weightKg: 100 },
      { material: 'PET', weightKg: 250 },
      { material: 'Cardboard', weightKg: 500 },
      { material: 'Compost', weightKg: 150 }
    ]);

    const rowCo2e = result.breakdown.reduce((s, r) => s + r.co2eAvoidedTons, 0);
    const rowUsd = result.breakdown.reduce((s, r) => s + r.commodityValueUsd, 0);

    expect(rowCo2e).toBeCloseTo(result.co2eAvoidedMetricTons, 2);
    expect(rowUsd).toBeCloseTo(result.commodityRecoveryUsd, 1);
    expect(result.mrfRejected).toBe(false);
    expect(result.mrfPenaltyRiskUsd).toBe(0);
  });

  it('flags Battery as critical thermal hazard and E-Waste as high hazard', () => {
    const result = auditWasteStream([
      { material: 'Cardboard', weightKg: 400 },
      { material: 'Battery', weightKg: 3 },
      { material: 'E-Waste', weightKg: 12 }
    ]);

    expect(result.hazardFlags).toHaveLength(2);
    const batFlag = result.hazardFlags.find((f) => f.material === 'Battery');
    const ewFlag = result.hazardFlags.find((f) => f.material === 'E-Waste');
    expect(batFlag?.severity).toBe('critical');
    expect(ewFlag?.severity).toBe('high');
    expect(result.mrfPenaltyRiskUsd).toBeGreaterThan(250);
  });

  it('triggers steep MRF rejection penalty jump when contamination crosses 12%', () => {
    const justBelow = auditWasteStream([
      { material: 'Cardboard', weightKg: 900 },
      { material: 'Film-Plastic', weightKg: 100 } // 10% contamination
    ]);
    const justAbove = auditWasteStream([
      { material: 'Cardboard', weightKg: 850 },
      { material: 'Film-Plastic', weightKg: 150 } // 15% contamination
    ]);

    expect(justBelow.mrfRejected).toBe(false);
    expect(justAbove.mrfRejected).toBe(true);
    expect(justAbove.mrfPenaltyRiskUsd - justBelow.mrfPenaltyRiskUsd).toBeGreaterThan(150);
    expect(justAbove.commodityRecoveryUsd).toBeLessThan(justBelow.commodityRecoveryUsd);
  });

  it('applies 100% recovery efficiency below threshold and 35% above threshold', () => {
    const clean = auditWasteStream([{ material: 'Aluminum', weightKg: 1000 }]);
    const rejected = auditWasteStream([
      { material: 'Aluminum', weightKg: 1000 },
      { material: 'Styrofoam', weightKg: 250 } // 20% contamination
    ]);

    expect(clean.commodityRecoveryUsd).toBeCloseTo(MATERIAL_SPECS.Aluminum.commodityUsdPerTon, 2);
    expect(rejected.mrfRejected).toBe(true);
    expect(rejected.commodityRecoveryUsd).toBeCloseTo(
      MATERIAL_SPECS.Aluminum.commodityUsdPerTon * 0.35,
      2
    );
  });

  it('guards against zero, negative, NaN, and Infinity inputs without producing NaN', () => {
    expect(sanitizeNonNegativeNumber(NaN)).toBe(0);
    expect(sanitizeNonNegativeNumber(Infinity)).toBe(0);
    expect(sanitizeNonNegativeNumber(-42)).toBe(0);

    const result = auditWasteStream([
      { material: 'PET', weightKg: -50 },
      { material: 'Aluminum', weightKg: Number.NaN },
      { material: 'Glass', weightKg: Number.POSITIVE_INFINITY },
      { material: 'Cardboard', weightKg: 100 }
    ]);

    expect(result.totalWeightKg).toBe(100);
    expect(Number.isFinite(result.netDiversionValueUsd)).toBe(true);
    expect(Number.isFinite(result.co2eAvoidedMetricTons)).toBe(true);
  });

  it('handles empty waste stream cleanly with all zero metrics', () => {
    const result = auditWasteStream([]);
    expect(result.totalWeightKg).toBe(0);
    expect(result.diversionRatePct).toBe(0);
    expect(result.contaminationRatePct).toBe(0);
    expect(result.mrfRejected).toBe(false);
    expect(result.netDiversionValueUsd).toBe(0);
  });

  it('aggregates duplicate material entries in the same stream', () => {
    const result = auditWasteStream([
      { material: 'PET', weightKg: 40 },
      { material: 'PET', weightKg: 60 }
    ]);
    expect(result.totalWeightKg).toBe(100);
    expect(result.recyclableKg).toBe(100);
  });

  it('conserves commodity value and CO2e across all 12 rows on MRF-rejected loads containing compost', () => {
    const result = auditWasteStream([
      { material: 'Cardboard', weightKg: 310 },
      { material: 'PET', weightKg: 120 },
      { material: 'Aluminum', weightKg: 42 },
      { material: 'Compost', weightKg: 90 },
      { material: 'Film-Plastic', weightKg: 85 },
      { material: 'Styrofoam', weightKg: 65 },
      { material: 'Food-Soiled-Paper', weightKg: 70 },
      { material: 'Mixed-Trash', weightKg: 160 },
      { material: 'E-Waste', weightKg: 18 },
      { material: 'Battery', weightKg: 4.5 }
    ]);

    expect(result.mrfRejected).toBe(true);
    const rowUsdSum = result.breakdown.reduce((s, r) => s + r.commodityValueUsd, 0);
    const rowCo2eSum = result.breakdown.reduce((s, r) => s + r.co2eAvoidedTons, 0);
    expect(rowUsdSum).toBeCloseTo(result.commodityRecoveryUsd, 1);
    expect(rowCo2eSum).toBeCloseTo(result.co2eAvoidedMetricTons, 3);
  });

  it('accepts loads at exact 12.0% contamination and rejects strictly above 12%', () => {
    const atBoundary = auditWasteStream([
      { material: 'Cardboard', weightKg: 880 },
      { material: 'Film-Plastic', weightKg: 120 }
    ]);
    const aboveBoundary = auditWasteStream([
      { material: 'Cardboard', weightKg: 879 },
      { material: 'Film-Plastic', weightKg: 121 }
    ]);

    expect(atBoundary.contaminationRatePct).toBe(12);
    expect(atBoundary.mrfRejected).toBe(false);
    expect(aboveBoundary.mrfRejected).toBe(true);
  });
});
