# Forensic DVI & Age Assessment Workshop — GitHub Pages Package (v9 Final)

Static, mobile-data-friendly workshop platform for 2 Sessions × 14 Stations × 3 Subgroups (`A / B / C`) across 3 rooms (**4–4–6 split**):
- **Room 1 · FMT Demo Room:** Stations `01–04` (40 S1 / 36 S2 · 12 unique OPGs, zero overlap)
- **Room 2 · Pathology Demo Room:** Stations `05–08` (40 S1 / 36 S2 · 12 unique OPGs, zero overlap)
- **Room 3 · Pharmacology Room:** Stations `09–14` (60 S1 / 54 S2 · St 09–12 use OPG 01–12, St 13–14 use OPG 01–06)

## Modules & Finalized Configuration
1. **12 Verified DVI OPGs (`opg01.jpg`–`opg12.jpg`):** All 12 dental-faculty-finalized radiographs and INTERPOL Section 600 keys (including updated OPG-03, OPG-09 DNA=16, and new OPG-11). Session 2 (`opg13.jpg`–`opg24.jpg`) uses the exact same 12 verified films in a shuffled order with distinct AM IDs (`AM-13`–`AM-24`) and subtly differentiated AM crops.
2. **Strict Table Login (`workshop.html`):** Requires a Table QR Slip (`?session=1&station=1&group=A`) or 5-character Table Code + Session Passcode (`MOLAR26` for Session 1, `CANINE26` for Session 2).
3. **100-Point DVI Scoring:** Pink Form 32-tooth charting with **"Mark remaining intact teeth as vig"** (50 pts) + DNA molar selection (20 pts) + AM Yellow Form reconciliation (30 pts).
4. **Faculty-Guided Age Assessment (Tabs 5 & 6):** Mixed/Adolescent (Willems) and Adult (PTR polygon tracer) worksheets guided live by dental faculty (not auto-scored).
5. **Standalone Faculty Console (`faculty.html`):** Direct-URL console protected by Station PINs (`F101`–`F114`) and Coordinator PIN (`2026`).
6. **Printable Table QR Slips (`print-qr-slips.html`):** Open in any browser and tap Print / Save as PDF (A4) for all 84 cut-out desk slips with updated 4–4–6 room headers.
7. **Practice Session-Code Gate (`index.html`, `trainer.html`):** Practice opens only after the student enters the session code announced by room faculty (`MOLAR26` = Session 1, `CANINE26` = Session 2). Faculty PINs also pass. The codes live in `assets/js/dvi-guard.js` (`SESSION_CODES`) and must match `SESSION_PASSCODES` in `assets/js/workshop-data.js`.
8. **Supabase Live Sync (`supabase_setup.sql`, `assets/js/supabase-config.js`, `supabase-test.html`):** Run `supabase_setup.sql` once in the Supabase SQL Editor, paste the Project URL and the *publishable* key into `supabase-config.js`, then open `supabase-test.html` and press **Run test**. The Faculty Console pill shows `Supabase Live`, `Supabase keys not set`, or the exact error.
