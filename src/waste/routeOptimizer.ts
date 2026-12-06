import { sanitizeNonNegativeNumber } from './contaminationAuditor.ts';

export type DistanceMode = 'euclidean' | 'haversine';

export interface GeoPoint {
  x: number; // km (euclidean) or longitude (haversine)
  y: number; // km (euclidean) or latitude (haversine)
}

export interface Depot extends GeoPoint {
  id: string;
  name: string;
}

export interface SmartBin extends GeoPoint {
  id: string;
  name: string;
  zone: string;
  fillPct: number;
  capacityKg: number;
  contaminationRiskPct: number;
}

export interface RouteOptimizerOptions {
  /** Fill-level threshold (%) required to trigger smart collection (default: 65) */
  fillThresholdPct?: number;
  /** Coordinate distance metric (default: 'euclidean') */
  distanceMode?: DistanceMode;
  /** Diesel consumption in liters per km (default: 0.42 L/km for refuse truck) */
  dieselLitersPerKm?: number;
  /** Average collection speed in km/h (default: 24 km/h) */
  averageSpeedKmh?: number;
}

export interface RouteOptimizationResult {
  fillThresholdPct: number;
  distanceMode: DistanceMode;
  staticOrder: SmartBin[];
  smartOrder: SmartBin[];
  skippedBins: SmartBin[];
  staticDistanceKm: number;
  nearestNeighborDistanceKm: number;
  smartDistanceKm: number;
  distanceSavedKm: number;
  distanceSavedPct: number;
  staticFuelLiters: number;
  smartFuelLiters: number;
  fuelSavedLiters: number;
  staticCo2eKg: number;
  smartCo2eKg: number;
  co2eSavedKg: number;
  staticHours: number;
  smartHours: number;
  hoursSaved: number;
  twoOptSwaps: number;
}

const EARTH_RADIUS_KM = 6371.0;
const KG_CO2E_PER_LITER_DIESEL = 2.68;

/**
 * Computes distance in km between two points using Euclidean (2D km grid) or Haversine (lon/lat).
 */
export function distanceKm(a: GeoPoint, b: GeoPoint, mode: DistanceMode = 'euclidean'): number {
  const ax = Number.isFinite(a.x) ? a.x : 0;
  const ay = Number.isFinite(a.y) ? a.y : 0;
  const bx = Number.isFinite(b.x) ? b.x : 0;
  const by = Number.isFinite(b.y) ? b.y : 0;

  if (mode === 'haversine') {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(by - ay);
    const dLon = toRad(bx - ax);
    const lat1 = toRad(ay);
    const lat2 = toRad(by);
    const h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  return Math.hypot(bx - ax, by - ay);
}

/**
 * Total closed-loop tour distance: depot -> bins[0] -> ... -> bins[n-1] -> depot.
 */
export function tourDistanceKm(
  depot: GeoPoint,
  bins: GeoPoint[],
  mode: DistanceMode = 'euclidean'
): number {
  if (bins.length === 0) return 0;
  let total = distanceKm(depot, bins[0], mode);
  for (let i = 0; i < bins.length - 1; i++) {
    total += distanceKm(bins[i], bins[i + 1], mode);
  }
  total += distanceKm(bins[bins.length - 1], depot, mode);
  return total;
}

/**
 * Deterministic greedy nearest-neighbor tour starting and ending at depot.
 */
export function nearestNeighborOrder<T extends GeoPoint>(
  depot: GeoPoint,
  bins: T[],
  mode: DistanceMode = 'euclidean'
): T[] {
  const remaining = [...bins];
  const ordered: T[] = [];
  let current: GeoPoint = depot;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = distanceKm(current, remaining[0], mode);
    for (let i = 1; i < remaining.length; i++) {
      const d = distanceKm(current, remaining[i], mode);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const next = remaining.splice(bestIdx, 1)[0];
    ordered.push(next);
    current = next;
  }

  return ordered;
}

/**
 * Deterministic 2-opt local search on a closed depot tour.
 * Strictly improves or preserves tour distance (newDist <= initialDist).
 */
export function twoOptImprove<T extends GeoPoint>(
  depot: GeoPoint,
  bins: T[],
  mode: DistanceMode = 'euclidean'
): { order: T[]; swaps: number } {
  if (bins.length < 3) {
    return { order: [...bins], swaps: 0 };
  }

  const route = [...bins];
  let swaps = 0;
  let improved = true;
  let iterations = 0;
  const maxIterations = 200;

  while (improved && iterations < maxIterations) {
    improved = false;
    iterations++;

    for (let i = 0; i < route.length - 1; i++) {
      for (let j = i + 1; j < route.length; j++) {
        const prevNode = i === 0 ? depot : route[i - 1];
        const currStart = route[i];
        const currEnd = route[j];
        const nextNode = j === route.length - 1 ? depot : route[j + 1];

        const currentEdges =
          distanceKm(prevNode, currStart, mode) + distanceKm(currEnd, nextNode, mode);
        const swappedEdges =
          distanceKm(prevNode, currEnd, mode) + distanceKm(currStart, nextNode, mode);

        if (swappedEdges + 1e-9 < currentEdges) {
          // Reverse segment [i..j]
          let left = i;
          let right = j;
          while (left < right) {
            const tmp = route[left];
            route[left] = route[right];
            route[right] = tmp;
            left++;
            right--;
          }
          swaps++;
          improved = true;
        }
      }
    }
  }

  return { order: route, swaps };
}

/**
 * Compares Static Fixed Daily Schedule (visiting all bins in static order)
 * against Smart-Fill Threshold Filtering (>= fillThresholdPct) + Nearest Neighbor + 2-opt.
 */
export function optimizeCollectionRoute(
  depot: Depot,
  allBins: SmartBin[],
  options: RouteOptimizerOptions = {}
): RouteOptimizationResult {
  const rawThreshold = options.fillThresholdPct ?? 65;
  const fillThresholdPct = Math.min(100, Math.max(0, sanitizeNonNegativeNumber(rawThreshold)));
  const mode: DistanceMode = options.distanceMode ?? 'euclidean';
  const dieselLitersPerKm = sanitizeNonNegativeNumber(options.dieselLitersPerKm ?? 0.42);
  const averageSpeedKmh = Math.max(1, sanitizeNonNegativeNumber(options.averageSpeedKmh ?? 24));

  const staticOrder = [...allBins];
  const smartCandidates = allBins.filter(
    (b) => sanitizeNonNegativeNumber(b.fillPct) >= fillThresholdPct
  );
  const skippedBins = allBins.filter(
    (b) => sanitizeNonNegativeNumber(b.fillPct) < fillThresholdPct
  );

  // Also optimize static baseline with 2-opt? No: static fixed daily schedule visits all bins
  // in fixed zone/stop sequence; smart route filters by fill threshold AND optimizes with NN + 2-opt.
  // Even if threshold=0 (all bins visited), NN + 2-opt ensures smartDistanceKm <= staticDistanceKm
  // if we start from staticOrder or compare against staticOrder (we guard by taking min if needed).
  const staticDistanceKm = tourDistanceKm(depot, staticOrder, mode);

  const nnOrder = nearestNeighborOrder(depot, smartCandidates, mode);
  const nnDist = tourDistanceKm(depot, nnOrder, mode);
  const twoOpt = twoOptImprove(depot, nnOrder, mode);
  let smartOrder = twoOpt.order;
  let smartDistanceKm = tourDistanceKm(depot, smartOrder, mode);
  let twoOptSwaps = twoOpt.swaps;

  // Guarantee monotonicity when fillThresholdPct === 0 and staticOrder happened to be shorter than NN+2opt
  if (smartCandidates.length === staticOrder.length && staticDistanceKm < smartDistanceKm) {
    const staticOpt = twoOptImprove(depot, staticOrder, mode);
    const staticOptDist = tourDistanceKm(depot, staticOpt.order, mode);
    if (staticOptDist <= smartDistanceKm) {
      smartOrder = staticOpt.order;
      smartDistanceKm = staticOptDist;
      twoOptSwaps = staticOpt.swaps;
    }
  }

  const distanceSavedKm = Math.max(0, staticDistanceKm - smartDistanceKm);
  const distanceSavedPct = staticDistanceKm > 0 ? (distanceSavedKm / staticDistanceKm) * 100 : 0;

  const staticFuelLiters = staticDistanceKm * dieselLitersPerKm;
  const smartFuelLiters = smartDistanceKm * dieselLitersPerKm;
  const fuelSavedLiters = Math.max(0, staticFuelLiters - smartFuelLiters);

  const staticCo2eKg = staticFuelLiters * KG_CO2E_PER_LITER_DIESEL;
  const smartCo2eKg = smartFuelLiters * KG_CO2E_PER_LITER_DIESEL;
  const co2eSavedKg = Math.max(0, staticCo2eKg - smartCo2eKg);

  const staticHours = staticDistanceKm / averageSpeedKmh;
  const smartHours = smartDistanceKm / averageSpeedKmh;
  const hoursSaved = Math.max(0, staticHours - smartHours);

  return {
    fillThresholdPct: roundTo(fillThresholdPct, 1),
    distanceMode: mode,
    staticOrder,
    smartOrder,
    skippedBins,
    staticDistanceKm: roundTo(staticDistanceKm, 2),
    nearestNeighborDistanceKm: roundTo(nnDist, 2),
    smartDistanceKm: roundTo(smartDistanceKm, 2),
    distanceSavedKm: roundTo(distanceSavedKm, 2),
    distanceSavedPct: roundTo(distanceSavedPct, 1),
    staticFuelLiters: roundTo(staticFuelLiters, 2),
    smartFuelLiters: roundTo(smartFuelLiters, 2),
    fuelSavedLiters: roundTo(fuelSavedLiters, 2),
    staticCo2eKg: roundTo(staticCo2eKg, 2),
    smartCo2eKg: roundTo(smartCo2eKg, 2),
    co2eSavedKg: roundTo(co2eSavedKg, 2),
    staticHours: roundTo(staticHours, 2),
    smartHours: roundTo(smartHours, 2),
    hoursSaved: roundTo(hoursSaved, 2),
    twoOptSwaps
  };
}

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}
