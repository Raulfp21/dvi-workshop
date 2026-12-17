# Forensic DVI Workshop — Updated Lightweight GitHub Pages Package

All clinical text, case packets, odontogram codes, AM records, Willems/PTR formulas, coordinates, and faculty PINs (`F101`–`F114` for the 14 stations, Coordinator `2026`) are preserved verbatim.

## What's New in This Update
- **Sequential 8-Step Practice (`trainer.html`):**
  1. **Learn OPG** (tap at least 1 tooth in each quadrant Q1–Q4)
  2. **Test FDI** (cutoff ≥ 4/6; retry if below)
  3. **DVI OPG** (abnormal findings inspection only — no practice assessment gate)
  4. **3D Surfaces** (cutoff ≥ 4/5 first-try; retry if below)
  5. **Pink Form Guide** (chart abnormal teeth 48, 38, 47, 36 first, then use **"Mark remaining 12 intact teeth as vig"**)
  6. **Hip X-Ray (≤ 20–22y)** — 8 ossification centres list + single-highlight zoomable adult X-ray, 3-stage comparison (Not Appeared / Appeared Not Fused / Fused) on 1–2 centres, Appearance & Fusion age table, and Rule of Age Determination
  7. **Age > 20–22y Concept Bridge** — transition to Pubic Symphysis & adult dental methods (Gustafson's, RDT, PTR)
  8. **Pubic Symphysis Express** — Articular Face & 4 Margins, 6-phase slider, Tap-the-Region (≥ 4/5) + 3 OSPE spotters (≥ 2/3)
- **Live Workshop (`workshop.html` Tab 2):** Added **"Mark remaining intact teeth as vig"** button with 1-click Undo.
- **Locking, Faculty Override & Exit Guard (`assets/js/dvi-guard.js`):**
  - Live Workshop and standalone `pubic.html` / `hip-xray.html` stay locked on `index.html` and direct URLs (express mode skips the lock only when embedded inside `trainer.html`) until Practice is 100% complete or unlocked via Faculty PIN (`F101`–`F114` or `2026`).
  - Browser reload/close (`beforeunload`) + Android back-swipe (`popstate`) confirmation warnings, switched off automatically once Practice is complete.
  - Unified `localStorage` progress store (`dvi26_progress_v1`) with a ready `DVI_SUPABASE_SYNC` hook for Supabase integration.
