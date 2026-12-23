# Vadla Bharath Chary — Developer Portfolio

A futuristic, dark-theme, cinematic developer portfolio built with **HTML5**, **CSS3**, **JavaScript**, **Bootstrap 5**, **GSAP**, and **ScrollTrigger**.

## Project Structure

- `index.html` — Main portfolio structure (Cinematic Intro, Fixed Navbar, Hero, About, Featured Projects, Skills, Break Section, Contact, Mega Footer, Contact Modal)
- `style.css` — Pure black & charcoal editorial design system, silver/white typography, crimson red (`#e50914`) accents, 3D skill flip cards, glitch styles, custom cursor, and responsive breakpoints
- `script.js` — GSAP opening movie-title sequence, 3D ambient hero canvas, custom magnetic cursor, ScrollTrigger text/image masking reveals, break-section kinetic phase switcher, and local contact storage
- `assets/` — Project preview visuals (`project-smartcivic.jpg`, `project-weather.jpg`, `project-capitaliq.jpg`) and monogram (`bharath-logo.png`)
- `my_pic_transparent.png` / `my_pic_dark.png` — Portrait imagery
- `Vadla_Bharath_Chary_CV.pdf` — Downloadable resume file
- `admin.html`, `admin.css`, `admin.js` — Local front-end inquiry portal synced via `localStorage` (`bharath_portal_submissions`)

## How to Run Locally

### Option 1: Local HTTP Server (Recommended)

Open a terminal in the project folder and run either **Node.js** or **Python**:

```bash
npx --yes serve . -l 8080
```

Or with Python:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

### Option 2: VS Code Live Server

1. Open the folder in VS Code.
2. Right-click `index.html` and choose **Open with Live Server** (configured on port `5501` in `.vscode/settings.json`).

### Option 3: Direct File Open

Double-click `index.html` to open it directly in Chrome, Edge, or Firefox. *(Using a local HTTP server is recommended for consistent font/asset loading and `ScrollTrigger` measurements.)*

## Customizing Placeholder Links

Search `index.html` for `js-placeholder-link` and `<!-- Placeholder:` comments to replace:

1. **Project 01 (`IQX24 SMARTCIVIC`)**: Live at `https://vadlabharathchary03-byte.github.io/IQX24-SMARTCIVIC/`
2. **Project 02 (`WEATHER APP`)**: Live at `https://bharath-s-weather-app.vercel.app/`
3. **Project 03 (`CAPITALIQ`)**: Update `#project-capitaliq-live` and `#project-capitaliq-github`
4. **Contact Email**: Update `#contactEmailText` (`mailto:` and display text) if you want a different address.
