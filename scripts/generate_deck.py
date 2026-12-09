import os
from pathlib import Path
from reportlab.lib.pagesizes import landscape, letter
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas

PAGE_W, PAGE_H = landscape(letter)  # 792 x 612 pt

BG_DARK = HexColor("#06110e")
BG_CARD = HexColor("#0e241d")
BORDER = HexColor("#1e4639")
EMERALD = HexColor("#10b981")
EMERALD_BRIGHT = HexColor("#34d399")
AMBER = HexColor("#f59e0b")
ROSE = HexColor("#f43f5e")
SKY = HexColor("#38bdf8")
TEXT_MAIN = HexColor("#ecfdf5")
TEXT_MUTED = HexColor("#93b8aa")


def draw_slide_chrome(c: canvas.Canvas, slide_num: int, total: int, kicker: str, title: str):
    c.setFillColor(BG_DARK)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    # Top accent bar
    c.setFillColor(EMERALD)
    c.rect(0, PAGE_H - 6, PAGE_W, 6, fill=1, stroke=0)

    # Kicker
    c.setFillColor(EMERALD_BRIGHT)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(48, PAGE_H - 42, kicker.upper())

    # Title
    c.setFillColor(TEXT_MAIN)
    c.setFont("Helvetica-Bold", 24)
    c.drawString(48, PAGE_H - 74, title)

    # Divider
    c.setStrokeColor(BORDER)
    c.setLineWidth(1)
    c.line(48, PAGE_H - 90, PAGE_W - 48, PAGE_H - 90)

    # Footer
    c.setFillColor(TEXT_MUTED)
    c.setFont("Helvetica", 9)
    c.drawString(48, 24, "SortLedger AI  |  Arbiter Hacks V1: Rethinking Waste Track")
    c.drawRightString(PAGE_W - 48, 24, f"Slide {slide_num} / {total}")


def draw_card(c: canvas.Canvas, x: float, y: float, w: float, h: float, title: str, body_lines: list[str], accent=EMERALD):
    c.setFillColor(BG_CARD)
    c.setStrokeColor(BORDER)
    c.setLineWidth(1)
    c.roundRect(x, y, w, h, 8, fill=1, stroke=1)

    c.setFillColor(accent)
    c.rect(x, y + h - 4, w, 4, fill=1, stroke=0)

    c.setFillColor(TEXT_MAIN)
    c.setFont("Helvetica-Bold", 13)
    c.drawString(x + 16, y + h - 28, title)

    c.setFillColor(TEXT_MUTED)
    c.setFont("Helvetica", 10.5)
    cy = y + h - 50
    for line in body_lines:
        c.drawString(x + 16, cy, line)
        cy -= 17


def build_deck(out_path: str):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    c = canvas.Canvas(out_path, pagesize=landscape(letter))
    total = 8

    # Slide 1: Cover
    c.setFillColor(BG_DARK)
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
    c.setFillColor(EMERALD)
    c.rect(0, PAGE_H - 8, PAGE_W, 8, fill=1, stroke=0)

    c.setFillColor(BG_CARD)
    c.setStrokeColor(EMERALD)
    c.roundRect(48, PAGE_H - 130, 170, 32, 6, fill=1, stroke=1)
    c.setFillColor(EMERALD_BRIGHT)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(62, PAGE_H - 118, "RETHINKING WASTE TRACK")

    c.setFillColor(TEXT_MAIN)
    c.setFont("Helvetica-Bold", 42)
    c.drawString(48, PAGE_H - 205, "SortLedger AI")

    c.setFillColor(EMERALD_BRIGHT)
    c.setFont("Helvetica-Bold", 18)
    c.drawString(48, PAGE_H - 242, "Smart Waste-Contamination Auditor, Diversion-ROI & 2-Opt Route Optimizer")

    c.setFillColor(TEXT_MUTED)
    c.setFont("Helvetica", 13)
    c.drawString(48, PAGE_H - 282, "Turning municipal & campus recycling streams from MRF rejection liabilities into verified climate & budget savings.")

    draw_card(c, 48, 95, 215, 130, "12-Class Audit Engine", [
        "PET, HDPE, Aluminum, OCC,",
        "Glass, Compost, E-Waste,",
        "Battery, Film, Foam, Soiled,",
        "and Mixed Trash modeling."
    ], EMERALD)
    draw_card(c, 288, 95, 215, 130, "2-Opt Smart Routing", [
        "Fill-threshold filtering (>=65%)",
        "+ Nearest-Neighbor + 2-opt",
        "local search cuts diesel",
        "mileage & fleet CO2e."
    ], SKY)
    draw_card(c, 528, 95, 216, 130, "Zero-NaN Compliance", [
        "RFC-4180 CSV & JSON audit",
        "ledgers + annualized municipal",
        "budget ROI simulator.",
        "31/31 Vitest assertions pass."
    ], AMBER)
    c.setFillColor(TEXT_MUTED)
    c.setFont("Helvetica", 9.5)
    c.drawString(48, 30, "Arbiter Hacks V1  |  github.com/alphonshhhomenicmtu/sortledger-waste-ai")
    c.drawRightString(PAGE_W - 48, 30, "Slide 1 / 8")
    c.showPage()

    # Slide 2: The Problem
    draw_slide_chrome(c, 2, total, "01 / Problem Statement", "Why Municipal & Campus Recycling Loses Money Today")
    draw_card(c, 48, 305, 335, 180, "1. MRF Contamination Rejection Cliffs", [
        "Single-stream loads exceeding ~12% contamination",
        "(plastic film, EPS foam, food-soiled paper) face",
        "steep MRF surcharges and 65%+ recovery loss.",
        "",
        "One stray lithium battery in a compactor truck",
        "creates an immediate thermal/fire hazard."
    ], ROSE)
    draw_card(c, 409, 305, 335, 180, "2. Blind Static Daily Collection Routes", [
        "Fixed daily truck schedules service bins that are",
        "only 20-40% full, burning 0.42 L/km of diesel",
        "and unnecessary crew hours.",
        "",
        "Without 2-opt path optimization, overlapping",
        "cross-district loops inflate fleet emissions."
    ], AMBER)
    draw_card(c, 48, 85, 696, 185, "3. Disconnected Spreadsheets Hide True Diversion ROI", [
        "Sustainability officers track tonnage in one sheet, tipping fees in another, and fleet fuel in a third.",
        "SortLedger AI unifies contamination risk, commodity recovery ($/ton), EPA-WARM CO2e factors,",
        "and 2-opt collection routing into one deterministic, auditable decision engine."
    ], EMERALD)
    c.showPage()

    # Slide 3: 12-Class Material & Hazard Engine
    draw_slide_chrome(c, 3, total, "02 / Core Engine", "Deterministic 12-Class Contamination & CO2e Auditor")
    draw_card(c, 48, 100, 220, 385, "Clean Divertible Streams", [
        "• Aluminum ($1,480/t, 9.11 tCO2e)",
        "• HDPE #2 ($420/t, 0.87 tCO2e)",
        "• PET #1 ($310/t, 1.13 tCO2e)",
        "• Cardboard ($115/t, 3.12 tCO2e)",
        "• Glass ($28/t, 0.28 tCO2e)",
        "• Compost ($18/t, 0.56 tCO2e)",
        "",
        "Full tipping-fee savings ($68/t)",
        "when contamination <= 12%."
    ], EMERALD)
    draw_card(c, 286, 100, 220, 385, "MRF Contaminants & MSW", [
        "• Film-Plastic (disc tangler)",
        "• EPS Styrofoam (non-MRF)",
        "• Food-Soiled Paper (grease)",
        "• Mixed-Trash (residual MSW)",
        "",
        "Triggers sorting surcharge >5%",
        "and MRF rejection cliff >12%,",
        "cutting recyclable recovery",
        "efficiency down to 35%."
    ], AMBER)
    draw_card(c, 524, 100, 220, 385, "Critical Hazard Flagging", [
        "• Battery (CRITICAL):",
        "  Flags thermal/fire risk +",
        "  $150 base + $18/kg surcharge.",
        "",
        "• E-Waste (HIGH):",
        "  Flags toxic heavy metals +",
        "  $75 base + $6/kg surcharge.",
        "",
        "All inputs guarded against",
        "NaN, Infinity & negatives."
    ], ROSE)
    c.showPage()

    # Slide 4: 2-Opt Smart-Fill Route Optimizer
    draw_slide_chrome(c, 4, total, "03 / Vehicle Routing", "Smart-Fill Filtering + 2-Opt Local Search")
    draw_card(c, 48, 290, 335, 195, "Algorithmic Pipeline", [
        "1. Filter bins by fill level >= threshold (default 65%).",
        "2. Construct initial tour via Nearest-Neighbor.",
        "3. Apply 2-opt edge-swap local search until",
        "   zero crossing edges remain.",
        "4. Supports Euclidean (km) & Haversine (lat/lon)."
    ], SKY)
    draw_card(c, 409, 290, 335, 195, "Verified 12-Bin District Benchmark", [
        "• Static Daily Route: 44.27 km (all 12 bins)",
        "• Smart-Fill (>=65%) + 2-Opt: 32.00 km (8 bins)",
        "• Distance Saved: 12.27 km (27.7% reduction)",
        "• Diesel Saved: 5.15 L/run (13.81 kg CO2e)",
        "• Strict monotonicity: smart <= nn <= static."
    ], EMERALD)
    draw_card(c, 48, 85, 696, 175, "Why 2-Opt Matters for Municipal Fleets", [
        "Heavy refuse trucks average ~0.42 L diesel/km (2.68 kg CO2e/L). Eliminating 27.7% of wasted",
        "collection mileage across a 14-truck fleet (260 days/yr) cuts 18,746 L of diesel and",
        "50.3 metric tons of tailpipe CO2e annually before counting landfill diversion savings."
    ], EMERALD_BRIGHT)
    c.showPage()

    # Slide 5: Interactive Web Console
    draw_slide_chrome(c, 5, total, "04 / Product Experience", "Dark-Emerald Sustainability Ops Console")
    draw_card(c, 48, 100, 335, 385, "Live Bin Stream Inspector", [
        "• Instant preset switching:",
        "  - North Campus Single-Stream",
        "  - Residence Hall Move-Out Spike",
        "  - Downtown Commercial Corridor",
        "",
        "• Adjust any of the 12 material weights",
        "  in kg and watch MRF rejection alerts,",
        "  hazard banners, net load value, and",
        "  CO2e avoided update in real time."
    ], EMERALD)
    draw_card(c, 409, 100, 335, 385, "2D District Map & Budget Simulator", [
        "• Interactive Fill-Threshold Slider (0-95%)",
        "  redraws the 2D SVG district map live,",
        "  contrasting Static Daily (dashed) vs",
        "  2-Opt Smart Route (emerald solid).",
        "",
        "• Annualized Municipal ROI Simulator:",
        "  Tune fleet size, tipping fee, diesel,",
        "  crew hourly rate, and platform cost",
        "  with 1-click CSV & JSON export."
    ], SKY)
    c.showPage()

    # Slide 6: Municipal ROI & Impact
    draw_slide_chrome(c, 6, total, "05 / Climate & Budget Impact", "Quantified Municipal ROI (14-Truck Fleet Simulation)")
    draw_card(c, 48, 295, 220, 190, "Annual Diversion Value", [
        "Tipping + Commodity:",
        "$1,168,476 / yr",
        "",
        "Driven by aluminum,",
        "OCC cardboard, and",
        "avoided $68/t tipping."
    ], EMERALD)
    draw_card(c, 286, 295, 220, 190, "Fleet Fuel & Labor", [
        "Fuel + Crew Saved:",
        "$100,089 / yr",
        "",
        "27.7% route reduction",
        "frees crew hours for",
        "targeted bin audits."
    ], SKY)
    draw_card(c, 524, 295, 220, 190, "Climate Impact", [
        "Total CO2e Avoided:",
        "8,534 tCO2e / yr",
        "",
        "Combines EPA-WARM",
        "material recovery +",
        "tailpipe diesel cuts."
    ], EMERALD_BRIGHT)
    draw_card(c, 48, 85, 696, 180, "Zero-Backend Auditability", [
        "Every simulation produces a deterministic Audit ID (e.g., SL-XXXXXXXX) and exports",
        "RFC-4180 compliant CSV and structured JSON ledgers for municipal finance, ESG",
        "reporting, and state waste-diversion grant compliance."
    ], AMBER)
    c.showPage()

    # Slide 7: Engineering & Verification
    draw_slide_chrome(c, 7, total, "06 / Engineering Rigor", "TypeScript Architecture & 31-Test Vitest Suite")
    draw_card(c, 48, 100, 335, 385, "Clean Modular Codebase", [
        "• src/waste/contaminationAuditor.ts",
        "  12-class engine, hazard flags, MRF cliffs.",
        "",
        "• src/waste/routeOptimizer.ts",
        "  Euclidean + Haversine, NN + 2-opt.",
        "",
        "• src/waste/auditLedger.ts",
        "  RFC-4180 CSV, JSON, ROI simulator.",
        "",
        "• Strict TypeScript (tsc --noEmit) + Vite."
    ], EMERALD)
    draw_card(c, 409, 100, 335, 385, "31/31 Automated Vitest Proofs", [
        "• Weight & share conservation across",
        "  all 12 material classes.",
        "• Battery/E-Waste hazard & penalty jumps.",
        "• 2-opt uncrossing & monotonicity proofs.",
        "• Haversine Earth-arc distance checks.",
        "• NaN, Infinity, & negative input guards.",
        "• Composition-sensitive Audit IDs & CSV.",
        "• Headless Chrome QA: 0px mobile overflow."
    ], SKY)
    c.showPage()

    # Slide 8: Roadmap & Links
    draw_slide_chrome(c, 8, total, "07 / Next Steps & Links", "Deployment, Open-Source Repo & Next Milestones")
    draw_card(c, 48, 270, 335, 215, "Near-Term Roadmap", [
        "• Edge ultrasonic bin-fill MQTT ingestion",
        "  for live campus compactor telemetry.",
        "• Camera-based MRF tipping-floor",
        "  classification feeding into SortLedger.",
        "• Multi-depot Capacitated VRP (CVRP)",
        "  with truck payload weight constraints."
    ], EMERALD)
    draw_card(c, 409, 270, 335, 215, "Live Artifacts", [
        "• GitHub Repo (MIT):",
        "  alphonshhhomenicmtu/sortledger-waste-ai",
        "• Live Web Console:",
        "  alphonshhhomenicmtu.github.io/",
        "  sortledger-waste-ai/",
        "• Deck PDF: .../sortledger-deck.pdf"
    ], SKY)
    draw_card(c, 48, 85, 696, 155, "Thank You | SortLedger AI", [
        "Cleaner recycling streams. Shorter collection routes. Verifiable municipal ROI.",
        "Ready to deploy on any campus or city waste district today."
    ], EMERALD_BRIGHT)
    c.showPage()

    c.save()


if __name__ == "__main__":
    out_pdf = Path(__file__).resolve().parent.parent / "docs" / "sortledger-deck.pdf"
    build_deck(str(out_pdf))
    print(f"Generated {out_pdf}")
