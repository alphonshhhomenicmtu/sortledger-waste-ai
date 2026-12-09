# SortLedger AI


- **Narrated 1080p Demo (YouTube)**: https://www.youtube.com/watch?v=KxDzU-mpCJE

**Municipal & Campus Smart Waste-Contamination Auditor, Diversion-ROI Calculator & 2-Opt Collection Route Optimizer**

Built for **Arbiter Hacks V1: Rethinking Waste Track**.

## Live Demo & Deck

- **Live Web Console**: https://alphonshhhomenicmtu.github.io/sortledger-waste-ai/
- **8-Slide Pitch Deck (PDF)**: https://alphonshhhomenicmtu.github.io/sortledger-waste-ai/sortledger-deck.pdf

## Why SortLedger AI

Two failures show up on the same route:
1. **Single-Stream MRF Contamination**: A Material Recovery Facility (MRF) load is rejected only when contamination exceeds 12% (film plastic, EPS foam, food-soiled paper, and other non-diverted weight). A rejected load keeps 35% of its recyclable commodity value. One stray lithium battery does not reject the load or zero that value by itself. It raises a critical compactor-fire flag and a per-kilogram surcharge. The load is rejected only if that battery weight pushes the contamination share above 12%.
2. **Static Daily Collection Routes**: Trucks still drive the fixed loop past bins that are half empty, instead of skipping anything under the fill cutoff and taking a shorter path.

SortLedger AI keeps **12-class material auditing**, **2-opt fill-aware routing**, and the **annual fleet budget** in one TypeScript page. No backend. CSV and JSON export follow RFC-4180.

## Architecture

- `src/waste/contaminationAuditor.ts`: Deterministic 12-class material & contamination risk engine (`PET`, `HDPE`, `Aluminum`, `Cardboard`, `Glass`, `Compost`, `E-Waste`, `Battery`, `Film-Plastic`, `Styrofoam`, `Food-Soiled-Paper`, `Mixed-Trash`), computing MRF rejection risk, landfill tipping savings ($/ton), commodity recovery value, and EPA-WARM-inspired CO2e avoided (metric tons).
- `src/waste/routeOptimizer.ts`: Exact Euclidean & Haversine smart-bin route optimizer combining fill-level threshold filtering (`>= 65%`), nearest-neighbor construction, and **2-opt local search** to reduce or preserve route distance (monotonicity guaranteed), diesel liters, and fleet CO2e.
- `src/waste/auditLedger.ts`: Deterministic municipal audit record generator, RFC-4180 CSV/JSON exporter, and annualized fleet budget ROI simulator.
- `src/main.ts`: Interactive dark-emerald sustainability ops console with live bin stream inspector, 2D SVG district route map, and budget simulator.

## Quick Start

```bash
npm install
npm test
npm run build
```

## Verification

- **Unit Tests**: `npm test` (31 Vitest tests covering 12-class conservation on clean & MRF-rejected compost loads, 12.0% boundary, hazard flags, MRF threshold jumps, 2-opt monotonicity, Haversine distance, NaN/negative guards, composition-sensitive audit IDs across equal-weight contaminants, negative ROI scenarios, and RFC-4180 CSV escaping).
- **Production Build**: `npm run build` (`tsc --noEmit && vite build --base=./`).
