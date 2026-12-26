# Chitra Nama — Step-by-Step Pencil Sketch & Camera Tracing Studio

Chitra Nama is a lightweight, offline-ready web app built with plain **HTML, CSS, and JavaScript** (no frameworks, no build tools, and no paid APIs).

## Files Included
- `index.html` — App layout (Splash screen, Home, Grid & Steps, Draw with Camera, and bottom navigation).
- `style.css` — Mobile-first light theme styling, responsive layout, buttons, sliders, and camera stage styles.
- `app.js` — All app logic: photo upload, starter templates, progressive Steps 1–6, grid drawing overlay, optional manual circle guide, localStorage history, live rear camera + lightbox mode, torch, lock, flip, and touch drag/pinch/rotate.
- `README.md` — Setup and step-by-step usage guide.

## How to Run
### Option 1: Open Locally (Quick Test)
1. Extract the ZIP folder.
2. Double-click `index.html` to open it in Chrome/Edge.
   - Note: For **rear camera & torch** on Android/iOS, browsers require **HTTPS** (or `localhost`).

### Option 2: Host on Vercel or GitHub Pages (Recommended for Mobile)
1. Create a new GitHub repository and upload `index.html`, `style.css`, `app.js`, and `README.md`.
2. Deploy via **GitHub Pages** (Settings → Pages → `main` branch) or import the repo into **Vercel**.
3. Open the `https://...` link on your phone in Chrome, tap **⋮ → Add to Home screen** to use it like an app.

## Step-by-Step Working Guide
1. **Open Studio:** On the **Chitra Nama** splash screen, tap **Open Studio**.
2. **Choose a Reference:** On **Home**, tap **Upload Photo** to pick your own image, or select a starter portrait template.
3. **Set Up Your Grid (`Grid & Steps` tab):**
   - Pick a grid size: **Off**, **3×3**, **4×4**, **6×6**, or **8×8**.
   - Toggle **Labels A/1** and **Diagonals (X)**, choose a **grid color**, and adjust **Grid Opacity**.
   - Optional: enable **Manual Circle Guide** to drag or tilt (`−5°` / `+5°`) a head proportion circle.
4. **Follow Steps 1–6:**
   - **Step 1:** Copy the same grid lightly onto your paper.
   - **Step 2:** Sketch outer head shape and shoulders using grid squares.
   - **Step 3:** Place eyes and brows at the matching grid intersections.
   - **Step 4:** Mark nose base, mouth line, and chin.
   - **Step 5:** Connect guides into clean pencil contours.
   - **Step 6:** Erase extra grid lines and add final shading.
   - Use **Download PNG** to export a step or **Save Session** to keep it in **Recent Saved Sessions**.
5. **Trace on Paper (`Camera` tab):**
   - Tap **Start Camera** for the live rear camera overlay (or use **BG: Grid / Bright / Warm / Dark** for lightbox tracing).
   - Adjust **Opacity** (`25%` / `50%` / `75%` or slider), toggle **Torch** (on supported mobile browsers), **Grid**, and **Flip H**.
   - Drag, pinch-to-zoom, and rotate to align your reference, then tap **Lock** or **Focus Mode** before sketching.
