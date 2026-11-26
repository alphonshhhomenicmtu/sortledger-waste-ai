# SortLedger AI

**Municipal & Campus Smart Waste-Contamination Auditor, Diversion-ROI Calculator & 2-Opt Collection Route Optimizer**

Built for **Arbiter Hacks V1 — Rethinking Waste Track**.

## Live Demo & Deck

- **Live Web Console**: https://alphonshhhomenicmtu.github.io/sortledger-waste-ai/
- **8-Slide Pitch Deck (PDF)**: https://alphonshhhomenicmtu.github.io/sortledger-waste-ai/sortledger-deck.pdf

## Why SortLedger AI

Municipalities and university campuses lose millions annually to two linked operational failures:
1. **Single-Stream MRF Contamination**: Just >12% contamination (film plastic, EPS foam, food-soiled paper) or a single stray lithium battery triggers Material Recovery Facility (MRF) load rejection, wiping out commodity recovery and risking compactor fires.
2. **Static Daily Collection Routes**: Refuse trucks burn diesel visiting half-empty bins on fixed schedules instead of adapting to live bin fill levels and shortest-path routing.

SortLedger AI unifies **12-class material auditing**, **2-opt smart-fill vehicle routing**, and **annualized municipal budget ROI** into a fast, zero-backend TypeScript web console with 1-click RFC-4180 CSV & JSON compliance exports.

## Architecture

- `src/waste/contaminationAuditor.ts`: Deterministic 12-class material & contamination risk engine (`PET`, `HDPE`, `Aluminum`, `Cardboard`, `Glass`, `Compost`, `E-Waste`, `Battery`, `Film-Plastic`, `Styrofoam`, `Food-Soiled-Paper`, `Mixed-Trash`), computing MRF rejection risk, landfill tipping savings ($/ton), commodity recovery value, and EPA-WARM-inspired CO2e avoided (metric tons).
- `src/waste/routeOptimizer.ts`: Exact Euclidean & Haversine smart-bin route optimizer combining fill-level threshold filtering (`>= 65%`), nearest-neighbor construction, and **2-opt local search** to strictly reduce route distance, diesel liters, and fleet CO2e.
- `src/waste/auditLedger.ts`: Deterministic municipal audit record generator, RFC-4180 CSV/JSON exporter, and annualized fleet budget ROI simulator.
- `src/main.ts`: Interactive dark-emerald sustainability ops console with live bin stream inspector, 2D SVG district route map, and budget simulator.

## Quick Start

```bash
npm install
npm test
npm run build
```

## Verification

- **Unit Tests**: `npm test` (25 Vitest assertions covering 12-class conservation, hazard flags, MRF threshold jumps, 2-opt monotonicity, Haversine distance, NaN/negative guards, and CSV escaping).
- **Production Build**: `npm run build` (`tsc --noEmit && vite build --base=./`).
