# Security & Audit Guide (V82)

## Verifiable Guarantees
1. **Zero Hardcoded Third-Party Proxy:** `DEFAULT_WORKER_URL` is `''` (empty) in `js/app-core.js`. API requests go directly from your browser to the official provider endpoint unless you manually enter your own Cloudflare Worker URL in Settings.
2. **Zero Device Sensor / Pedometer Access:** `DeviceMotionEvent`, `Accelerometer`, and `geolocation` are not used anywhere in the repository (`0` occurrences).
3. **Zero Misleading Telemetry Naming:** Workflow tracking is clearly separated in `js/agent-log.js` (`Agent Workflow Log`).
4. **Centralized Key Vault Helpers:** `js/vault.js` provides `ItachiKeyVault.mask()`, `ItachiKeyVault.isDirectMode()`, and `ItachiKeyVault.clearAllStoredKeys()`.
5. **No Unsigned APK Required:** Install as a standard HTTPS PWA via GitHub Pages (`manifest.json` + `sw.js`).

## Module-by-Module `apiKey` Audit Map
Reviewers do not need to search one giant monolith. Only 3 modules handle provider `apiKey` fields directly:

| Module | Lines | `apiKey` Occurrences |
|---|---:|---:|
| `js/agent-log.js` | 200 | 0 |
| `js/app-core.js` | 8078 | 53 |
| `js/extensions.js` | 4234 | 0 |
| `js/knowledge-lab.js` | 838 | 0 |
| `js/mini-gpt.js` | 508 | 0 |
| `js/re-engine.js` | 1931 | 0 |
| `js/rea-lab.js` | 686 | 0 |
| `js/reverse-twin.js` | 201 | 0 |
| `js/ui-views.js` | 1647 | 19 |
| `js/vault.js` | 75 | 0 |
| `js/video-editor.js` | 495 | 15 |
| `js/video-live-preview.js` | 454 | 0 |

All other modules (`js/knowledge-lab.js`, `js/mini-gpt.js`, `js/re-engine.js`, `js/extensions.js`, `js/rea-lab.js`, `js/video-live-preview.js`, `js/agent-log.js`, `js/reverse-twin.js`, `js/vault.js`) have **0** direct `apiKey` handling.
