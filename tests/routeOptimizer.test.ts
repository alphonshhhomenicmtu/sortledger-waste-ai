import { describe, expect, it } from 'vitest';
import {
  Depot,
  SmartBin,
  distanceKm,
  nearestNeighborOrder,
  optimizeCollectionRoute,
  tourDistanceKm,
  twoOptImprove
} from '../src/waste/routeOptimizer.ts';
import { DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS } from '../src/waste/presets.ts';

describe('RouteOptimizer (2-Opt & Smart-Fill VRP)', () => {
  it('uncrosses a classic crossed tour using 2-opt local search', () => {
    const depot: Depot = { id: 'D', name: 'Depot', x: 0, y: 0 };
    // Crossed order: (0,0) -> (4,4) -> (4,0) -> (0,4) -> (0,0)
    const crossed: SmartBin[] = [
      { id: '1', name: 'B1', zone: 'Z', x: 4, y: 4, fillPct: 80, capacityKg: 200, contaminationRiskPct: 5 },
      { id: '2', name: 'B2', zone: 'Z', x: 4, y: 0, fillPct: 80, capacityKg: 200, contaminationRiskPct: 5 },
      { id: '3', name: 'B3', zone: 'Z', x: 0, y: 4, fillPct: 80, capacityKg: 200, contaminationRiskPct: 5 }
    ];

    const before = tourDistanceKm(depot, crossed, 'euclidean');
    const improved = twoOptImprove(depot, crossed, 'euclidean');
    const after = tourDistanceKm(depot, improved.order, 'euclidean');

    expect(improved.swaps).toBeGreaterThan(0);
    expect(after).toBeLessThan(before);
    expect(after).toBeCloseTo(16, 4); // perimeter of 4x4 square = 16 km
  });

  it('maintains strict monotonicity: smartDistanceKm <= nnDistanceKm and <= staticDistanceKm', () => {
    for (const threshold of [0, 30, 50, 65, 80]) {
      const res = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, {
        fillThresholdPct: threshold
      });
      expect(res.smartDistanceKm).toBeLessThanOrEqual(res.nearestNeighborDistanceKm + 0.01);
      expect(res.smartDistanceKm).toBeLessThanOrEqual(res.staticDistanceKm + 0.01);
      expect(res.distanceSavedKm).toBeGreaterThanOrEqual(0);
      expect(res.distanceSavedPct).toBeGreaterThanOrEqual(0);
    }
  });

  it('filters bins accurately at the default 65% fill threshold', () => {
    const res = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, {
      fillThresholdPct: 65
    });
    expect(res.smartOrder.every((b) => b.fillPct >= 65)).toBe(true);
    expect(res.skippedBins.every((b) => b.fillPct < 65)).toBe(true);
    expect(res.smartOrder.length + res.skippedBins.length).toBe(DEFAULT_DISTRICT_BINS.length);
    expect(res.distanceSavedPct).toBeGreaterThan(15);
  });

  it('produces zero smart distance when threshold is above all bin fill levels', () => {
    const res = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, {
      fillThresholdPct: 99
    });
    expect(res.smartOrder).toHaveLength(0);
    expect(res.smartDistanceKm).toBe(0);
    expect(res.skippedBins).toHaveLength(DEFAULT_DISTRICT_BINS.length);
    expect(res.distanceSavedPct).toBeCloseTo(100, 1);
  });

  it('computes realistic Haversine distances for geographic coordinates', () => {
    const sf = { x: -122.4194, y: 37.7749 };
    const oakland = { x: -122.2712, y: 37.8044 };
    const km = distanceKm(sf, oakland, 'haversine');
    expect(km).toBeGreaterThan(12);
    expect(km).toBeLessThan(16);
  });

  it('preserves diesel-to-CO2e conservation (2.68 kg CO2e per liter)', () => {
    const res = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, {
      fillThresholdPct: 65,
      dieselLitersPerKm: 0.42
    });
    expect(res.co2eSavedKg).toBeCloseTo(res.fuelSavedLiters * 2.68, 1);
    expect(res.fuelSavedLiters).toBeCloseTo(res.distanceSavedKm * 0.42, 1);
  });

  it('handles empty bin list and single-bin list gracefully', () => {
    const empty = optimizeCollectionRoute(DEFAULT_DEPOT, []);
    expect(empty.staticDistanceKm).toBe(0);
    expect(empty.smartDistanceKm).toBe(0);

    const oneBin = optimizeCollectionRoute(DEFAULT_DEPOT, [DEFAULT_DISTRICT_BINS[0]]);
    expect(oneBin.smartOrder).toHaveLength(1);
    expect(oneBin.smartDistanceKm).toBeCloseTo(oneBin.staticDistanceKm, 2);
  });

  it('nearestNeighborOrder visits every candidate bin exactly once', () => {
    const nn = nearestNeighborOrder(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, 'euclidean');
    expect(nn).toHaveLength(DEFAULT_DISTRICT_BINS.length);
    const ids = new Set(nn.map((b) => b.id));
    expect(ids.size).toBe(DEFAULT_DISTRICT_BINS.length);
  });

  it('guards against negative or NaN threshold values', () => {
    const res = optimizeCollectionRoute(DEFAULT_DEPOT, DEFAULT_DISTRICT_BINS, {
      fillThresholdPct: Number.NaN
    });
    expect(res.fillThresholdPct).toBe(0);
    expect(res.smartOrder).toHaveLength(DEFAULT_DISTRICT_BINS.length);
  });

  it('keeps smart distance monotonic and reports non-negative swaps at 0% threshold', () => {
    const depot: Depot = { id: 'D', name: 'Depot', x: 0, y: 0 };
    const preOptimal: SmartBin[] = [
      { id: '1', name: 'B1', zone: 'Z', x: 0, y: 4, fillPct: 50, capacityKg: 200, contaminationRiskPct: 5 },
      { id: '2', name: 'B2', zone: 'Z', x: 4, y: 4, fillPct: 50, capacityKg: 200, contaminationRiskPct: 5 },
      { id: '3', name: 'B3', zone: 'Z', x: 4, y: 0, fillPct: 50, capacityKg: 200, contaminationRiskPct: 5 }
    ];
    const res = optimizeCollectionRoute(depot, preOptimal, { fillThresholdPct: 0 });
    expect(res.smartDistanceKm).toBeLessThanOrEqual(res.staticDistanceKm);
    expect(res.twoOptSwaps).toBeGreaterThanOrEqual(0);
  });
});
