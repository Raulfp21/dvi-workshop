# Forensic DVI Workshop — Lightweight GitHub Pages Package

All clinical text, case packets, odontogram codes, AM records, Willems/PTR formulas, coordinates, and faculty PINs are preserved verbatim. Heavy images, Three.js, and the 3D Tooth 36 GLB model have been extracted into `assets/` so every page loads quickly over mobile 4G/5G data.

## Files Included
- `index.html` — Fast landing portal linking to the Trainer and Workshop.
- `trainer.html` — Unified Practice & Guide (OPG FDI, 3D Surfaces, Guided Pink Form, Pubic Symphysis, Hip X-Ray). Three.js, GLTFLoader, `tooth36.glb`, `pubic.html`, and `hip-xray.html` load lazily only when those tabs are clicked.
- `workshop.html` — 10-Table DVI & Age Assessment Workshop (supports `?table=1` through `?table=10` locked URLs).
- `pubic.html` — Standalone Pubic Symphysis Learning Lab.
- `hip-xray.html` — Standalone 3-Stage Hip X-Ray Ossification Pointer.
- `assets/img/`, `assets/js/`, `assets/models/` — Extracted static assets.
- `assets/pm/`, `assets/am/`, `assets/age/` — Drop your real workshop JPEGs here (`t01.jpg`–`t10.jpg`, `am01.jpg`–`am10.jpg`, `t01_mixed.jpg`–`t10_mixed.jpg`, `t01_adult.jpg`–`t10_adult.jpg`).

## Publish on GitHub Pages
1. Create a public GitHub repository (e.g., `dvi-workshop`).
2. Extract this zip and upload/push all files (keeping the `assets/` folder structure and `.nojekyll`).
3. Go to **Settings -> Pages -> Deploy from a branch -> `main` / `/ (root)` -> Save**.
4. Share `https://<username>.github.io/<repo>/` (or direct links like `trainer.html` and `workshop.html?table=1`).
