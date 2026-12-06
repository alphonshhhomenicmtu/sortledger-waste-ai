export type WasteMaterialClass =
  | 'PET'
  | 'HDPE'
  | 'Aluminum'
  | 'Cardboard'
  | 'Glass'
  | 'Compost'
  | 'E-Waste'
  | 'Battery'
  | 'Film-Plastic'
  | 'Styrofoam'
  | 'Food-Soiled-Paper'
  | 'Mixed-Trash';

export type StreamCategory = 'recyclable' | 'compostable' | 'contaminant' | 'hazard' | 'landfill';

export interface MaterialSpec {
  id: WasteMaterialClass;
  label: string;
  category: StreamCategory;
  /** Commodity recovery value in USD per metric ton (0 if non-recoverable) */
  commodityUsdPerTon: number;
  /** EPA-WARM-inspired net CO2e avoided in metric tons CO2e per metric ton diverted */
  co2eFactorPerTon: number;
  /** MRF contamination penalty weight multiplier (0 for clean recyclables/compost) */
  contaminationWeight: number;
  /** Short operational handling note */
  handlingNote: string;
}

export const MATERIAL_SPECS: Record<WasteMaterialClass, MaterialSpec> = {
  PET: {
    id: 'PET',
    label: 'PET #1 Bottles',
    category: 'recyclable',
    commodityUsdPerTon: 310,
    co2eFactorPerTon: 1.13,
    contaminationWeight: 0,
    handlingNote: 'Clean single-stream baled PET #1.'
  },
  HDPE: {
    id: 'HDPE',
    label: 'HDPE #2 Jugs',
    category: 'recyclable',
    commodityUsdPerTon: 420,
    co2eFactorPerTon: 0.87,
    contaminationWeight: 0,
    handlingNote: 'High-demand rigid HDPE #2.'
  },
  Aluminum: {
    id: 'Aluminum',
    label: 'Aluminum Cans',
    category: 'recyclable',
    commodityUsdPerTon: 1480,
    co2eFactorPerTon: 9.11,
    contaminationWeight: 0,
    handlingNote: 'Highest commodity & embodied-carbon recovery.'
  },
  Cardboard: {
    id: 'Cardboard',
    label: 'OCC Cardboard',
    category: 'recyclable',
    commodityUsdPerTon: 115,
    co2eFactorPerTon: 3.12,
    contaminationWeight: 0,
    handlingNote: 'Dry corrugated fiber for mill repulping.'
  },
  Glass: {
    id: 'Glass',
    label: 'Container Glass',
    category: 'recyclable',
    commodityUsdPerTon: 28,
    co2eFactorPerTon: 0.28,
    contaminationWeight: 0,
    handlingNote: 'Cullet recovery; keep separate from paper fines.'
  },
  Compost: {
    id: 'Compost',
    label: 'Organics & Compost',
    category: 'compostable',
    commodityUsdPerTon: 18,
    co2eFactorPerTon: 0.56,
    contaminationWeight: 0,
    handlingNote: 'Diverted from anaerobic landfill methane generation.'
  },
  'E-Waste': {
    id: 'E-Waste',
    label: 'Small Electronics',
    category: 'hazard',
    commodityUsdPerTon: 0,
    co2eFactorPerTon: 0,
    contaminationWeight: 1.5,
    handlingNote: 'Special e-waste stream; triggers high-severity hazard flag and certified diversion surcharge.'
  },
  Battery: {
    id: 'Battery',
    label: 'Lithium / Alkaline Batteries',
    category: 'hazard',
    commodityUsdPerTon: 0,
    co2eFactorPerTon: 0,
    contaminationWeight: 2.0,
    handlingNote: 'Critical thermal/fire hazard in compactor trucks and MRFs.'
  },
  'Film-Plastic': {
    id: 'Film-Plastic',
    label: 'Plastic Bags & Film',
    category: 'contaminant',
    commodityUsdPerTon: 0,
    co2eFactorPerTon: 0,
    contaminationWeight: 1.0,
    handlingNote: 'MRF disc-screen tangler causing line shutdowns.'
  },
  Styrofoam: {
    id: 'Styrofoam',
    label: 'EPS Styrofoam',
    category: 'contaminant',
    commodityUsdPerTon: 0,
    co2eFactorPerTon: 0,
    contaminationWeight: 1.0,
    handlingNote: 'Low-density foam contaminant; non-MRF recyclable.'
  },
  'Food-Soiled-Paper': {
    id: 'Food-Soiled-Paper',
    label: 'Food-Soiled Paper',
    category: 'contaminant',
    commodityUsdPerTon: 0,
    co2eFactorPerTon: 0,
    contaminationWeight: 1.0,
    handlingNote: 'Grease-soaked fiber degrades OCC bales; route to organics.'
  },
  'Mixed-Trash': {
    id: 'Mixed-Trash',
    label: 'Residual Mixed Trash',
    category: 'landfill',
    commodityUsdPerTon: 0,
    co2eFactorPerTon: 0,
    contaminationWeight: 0.85,
    handlingNote: 'Non-recoverable MSW destined for landfill.'
  }
};

export const ALL_WASTE_CLASSES: WasteMaterialClass[] = Object.keys(
  MATERIAL_SPECS
) as WasteMaterialClass[];

export interface WasteStreamItem {
  material: WasteMaterialClass;
  weightKg: number;
}

export interface AuditConfig {
  /** Avoided landfill tipping fee in USD per metric ton (default: 68) */
  landfillTippingFeeUsdPerTon?: number;
  /** Contamination % threshold above which MRF applies a rejection surcharge (default: 12) */
  mrfRejectionThresholdPct?: number;
  /** Base MRF rejection penalty in USD when contamination exceeds threshold (default: 185) */
  mrfRejectionBasePenaltyUsd?: number;
}

export interface HazardFlag {
  material: 'Battery' | 'E-Waste';
  weightKg: number;
  severity: 'critical' | 'high';
  message: string;
}

export interface MaterialBreakdownRow {
  material: WasteMaterialClass;
  label: string;
  category: StreamCategory;
  weightKg: number;
  sharePct: number;
  commodityValueUsd: number;
  co2eAvoidedTons: number;
}

export interface ContaminationAuditResult {
  totalWeightKg: number;
  totalWeightTons: number;
  recyclableKg: number;
  compostableKg: number;
  contaminantKg: number;
  hazardKg: number;
  landfillKg: number;
  diversionRatePct: number;
  contaminationRatePct: number;
  mrfRejected: boolean;
  mrfPenaltyRiskUsd: number;
  landfillTippingSavingsUsd: number;
  commodityRecoveryUsd: number;
  netDiversionValueUsd: number;
  co2eAvoidedMetricTons: number;
  hazardFlags: HazardFlag[];
  breakdown: MaterialBreakdownRow[];
}

/**
 * Sanitizes a numeric input to a finite non-negative number.
 * Guards against NaN, Infinity, -Infinity, and negative weights.
 */
export function sanitizeNonNegativeNumber(value: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

/**
 * Aggregates duplicate material entries and sanitizes all weights.
 */
export function normalizeStreamItems(items: WasteStreamItem[]): Record<WasteMaterialClass, number> {
  const totals: Record<WasteMaterialClass, number> = {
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

  for (const item of items) {
    if (!item || !(item.material in totals)) continue;
    totals[item.material] += sanitizeNonNegativeNumber(item.weightKg);
  }

  return totals;
}

/**
 * Deterministic 12-class material & contamination risk engine.
 * Computes MRF contamination penalty risk, tipping-fee savings,
 * commodity recovery value, hazard flags, and EPA-WARM-style CO2e avoided.
 */
export function auditWasteStream(
  items: WasteStreamItem[],
  config: AuditConfig = {}
): ContaminationAuditResult {
  const tippingFee = sanitizeNonNegativeNumber(config.landfillTippingFeeUsdPerTon ?? 68);
  const rejectionThreshold = sanitizeNonNegativeNumber(config.mrfRejectionThresholdPct ?? 12);
  const rejectionBasePenalty = sanitizeNonNegativeNumber(config.mrfRejectionBasePenaltyUsd ?? 185);

  const totals = normalizeStreamItems(items);

  let totalWeightKg = 0;
  let recyclableKg = 0;
  let compostableKg = 0;
  let contaminantKg = 0;
  let hazardKg = 0;
  let landfillKg = 0;
  let weightedContamKg = 0;

  let rawRecyclableCommodityUsd = 0;
  let rawCompostCommodityUsd = 0;

  for (const mat of ALL_WASTE_CLASSES) {
    const kg = totals[mat];
    const spec = MATERIAL_SPECS[mat];
    const tons = kg / 1000;

    totalWeightKg += kg;
    weightedContamKg += kg * spec.contaminationWeight;

    if (spec.category === 'recyclable') {
      recyclableKg += kg;
      rawRecyclableCommodityUsd += tons * spec.commodityUsdPerTon;
    } else if (spec.category === 'compostable') {
      compostableKg += kg;
      rawCompostCommodityUsd += tons * spec.commodityUsdPerTon;
    } else if (spec.category === 'hazard') {
      hazardKg += kg;
    } else if (spec.category === 'contaminant') {
      contaminantKg += kg;
    } else {
      landfillKg += kg;
    }
  }

  const totalWeightTons = totalWeightKg / 1000;
  const divertedKg = recyclableKg + compostableKg;
  const diversionRatePct = totalWeightKg > 0 ? (divertedKg / totalWeightKg) * 100 : 0;

  const nonDivertedBadKg = contaminantKg + hazardKg + landfillKg;
  const contaminationRatePct = totalWeightKg > 0 ? (nonDivertedBadKg / totalWeightKg) * 100 : 0;

  // Hazard flags
  const hazardFlags: HazardFlag[] = [];
  if (totals.Battery > 0) {
    hazardFlags.push({
      material: 'Battery',
      weightKg: roundTo(totals.Battery, 2),
      severity: 'critical',
      message: `${roundTo(totals.Battery, 2)} kg of batteries detected — immediate compactor fire risk.`
    });
  }
  if (totals['E-Waste'] > 0) {
    hazardFlags.push({
      material: 'E-Waste',
      weightKg: roundTo(totals['E-Waste'], 2),
      severity: 'high',
      message: `${roundTo(totals['E-Waste'], 2)} kg of e-waste detected — requires certified electronics diversion.`
    });
  }

  // Tiered MRF contamination penalty risk
  const mrfRejected = totalWeightKg > 0 && contaminationRatePct > rejectionThreshold;
  let mrfPenaltyRiskUsd = 0;
  if (totalWeightKg > 0) {
    // Minor sorting surcharge above 5% contamination
    if (contaminationRatePct > 5) {
      mrfPenaltyRiskUsd += (weightedContamKg / 1000) * 95;
    }
    // Steep rejection jump when exceeding MRF threshold (e.g. 12%)
    if (mrfRejected) {
      mrfPenaltyRiskUsd += rejectionBasePenalty + (totalWeightTons * 35);
    }
    // Per-incident hazard surcharges
    if (totals.Battery > 0) {
      mrfPenaltyRiskUsd += 150 + totals.Battery * 18;
    }
    if (totals['E-Waste'] > 0) {
      mrfPenaltyRiskUsd += 75 + totals['E-Waste'] * 6;
    }
  }

  // When a load is MRF-rejected, only 35% of recyclables are salvaged while source-separated
  // compostables retain 100% recovery, preserving exact row-to-total commodity conservation.
  const recoveryEfficiency = mrfRejected ? 0.35 : 1.0;
  const commodityRecoveryUsd =
    rawRecyclableCommodityUsd * recoveryEfficiency + rawCompostCommodityUsd;
  const effectiveDivertedTons = (recyclableKg * recoveryEfficiency + compostableKg) / 1000;
  const landfillTippingSavingsUsd = effectiveDivertedTons * tippingFee;
  const netDiversionValueUsd = commodityRecoveryUsd + landfillTippingSavingsUsd - mrfPenaltyRiskUsd;

  // CO2e avoided accounts for MRF rejection loss on recyclables
  const recyclableCo2e = ALL_WASTE_CLASSES.reduce((acc, mat) => {
    const spec = MATERIAL_SPECS[mat];
    if (spec.category === 'recyclable') {
      return acc + (totals[mat] / 1000) * spec.co2eFactorPerTon;
    }
    return acc;
  }, 0);
  const compostCo2e = (totals.Compost / 1000) * MATERIAL_SPECS.Compost.co2eFactorPerTon;
  const co2eAvoidedMetricTons = recyclableCo2e * recoveryEfficiency + compostCo2e;

  const breakdown: MaterialBreakdownRow[] = ALL_WASTE_CLASSES.map((mat) => {
    const spec = MATERIAL_SPECS[mat];
    const kg = totals[mat];
    const tons = kg / 1000;
    const eff = spec.category === 'recyclable' ? recoveryEfficiency : 1.0;
    return {
      material: mat,
      label: spec.label,
      category: spec.category,
      weightKg: roundTo(kg, 2),
      sharePct: totalWeightKg > 0 ? roundTo((kg / totalWeightKg) * 100, 2) : 0,
      commodityValueUsd: roundTo(tons * spec.commodityUsdPerTon * eff, 2),
      co2eAvoidedTons: roundTo(tons * spec.co2eFactorPerTon * eff, 4)
    };
  });

  return {
    totalWeightKg: roundTo(totalWeightKg, 2),
    totalWeightTons: roundTo(totalWeightTons, 4),
    recyclableKg: roundTo(recyclableKg, 2),
    compostableKg: roundTo(compostableKg, 2),
    contaminantKg: roundTo(contaminantKg, 2),
    hazardKg: roundTo(hazardKg, 2),
    landfillKg: roundTo(landfillKg, 2),
    diversionRatePct: roundTo(diversionRatePct, 2),
    contaminationRatePct: roundTo(contaminationRatePct, 2),
    mrfRejected,
    mrfPenaltyRiskUsd: roundTo(mrfPenaltyRiskUsd, 2),
    landfillTippingSavingsUsd: roundTo(landfillTippingSavingsUsd, 2),
    commodityRecoveryUsd: roundTo(commodityRecoveryUsd, 2),
    netDiversionValueUsd: roundTo(netDiversionValueUsd, 2),
    co2eAvoidedMetricTons: roundTo(co2eAvoidedMetricTons, 4),
    hazardFlags,
    breakdown
  };
}

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}
