# Itachi AI Studio (V82 — Modular GitHub Pages PWA)

Open, modular, client-side web application featuring multi-provider AI chat, Live WYSIWYG Video Editor, Reverse-Engineering Lab (`@rea` + GitHub reference check), Agent Workflow Log, and Reverse-Twin prototype generator.

## Folder Structure (Auditable Modules)
- `index.html` — Clean HTML shell & layout
- `css/main.css`, `css/theme.css` — Separated stylesheets
- `js/vault.js` — Centralized key vault helpers (`mask`, `clearAllStoredKeys`, `isDirectMode`), proxy safety warning, and PWA Service Worker registration
- `js/app-core.js` — Core chat & provider routing (Direct API by default)
- `js/ui-views.js` — Navigation views & settings bindings
- `js/video-editor.js` & `js/video-live-preview.js` — AI Video Editor, live WYSIWYG preview, and ClipDiff cues
- `js/rea-lab.js` & `js/reverse-twin.js` — Static file inspector (`@rea`), GitHub lookup, and Reverse-Twin generator
- `js/agent-log.js` — Live Agent Workflow Log
- `js/knowledge-lab.js`, `js/mini-gpt.js`, `js/re-engine.js`, `js/extensions.js` — Feature modules
- `manifest.json` & `sw.js` — Real PWA install support (no unsigned APK needed)
- `.github/workflows/pages.yml` — Automatic GitHub Pages deployment

## Deploy Free on GitHub Pages (2 Minutes)
1. Create a **public** GitHub repository (e.g., `itachi-ai-studio`).
2. Extract `itachi-ai-v82.zip` and upload all files/folders (`index.html`, `css/`, `js/`, `manifest.json`, `sw.js`, `.github/`, `README.md`, `SECURITY.md`, `LICENSE`) to the `main` branch.
3. Open **Repository Settings → Pages → Source: GitHub Actions**.
4. Your live HTTPS URL (`https://<username>.github.io/itachi-ai-studio/`) will deploy automatically.
5. Open that URL on your phone browser and tap **Add to Home Screen / Install App** to use it as a verified HTTPS PWA instead of an unsigned APK.
