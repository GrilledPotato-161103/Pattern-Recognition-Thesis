# Collaborative PDF Review Workbench (`review-ui/`)

Shared online review UI for reviewing compiled LaTeX PDFs (`pdf/report.pdf`, `pdf/presentation.pdf`) with public workspaces, 3-part highlight threads, per-user cookies & activity undo/redo, a client-side asset compiler engine, and 3s event bundling / 5s auto-sync.

## Architecture Highlights

- **Client-Side Asset Puller & Webpage Compiler (`public/engine/compiler.js`)**: Pulls `/api/assets/manifest`, fetches versioned CSS, HTML templates, vendored PDF.js, and modular JS sources, and compiles the webpage DOM dynamically in the browser.
- **PDF Viewer & Highlighting**: Renders compiled PDFs with selectable text-layer highlighting and optional Box Highlight mode (for equations/figures). Clicking any highlight jumps to and focuses its thread in the Comment Monitor (and vice-versa).
- **3-Part Thread Card**:
  1. **Header (2 sides)**: Left toggle bar (`Color`, `Erase` — owner only); Right `Resolved` symbol + toggleable `Changes overview` body.
  2. **Body**: Quoted passage + page jump, root comment, chronological responses, and open reply form (any reviewer can participate).
  3. **Footer**: Canonical code `{user}:{position}:{time-created}` with click-to-copy.
- **Strict Ownership Enforcement**: Public shared workspaces allow any reviewer to view and reply in any thread, while edit, recolor, resolve, erase, and undo/redo operations are enforced strictly for the author (verified via cryptographic `ownerToken` hash on the backend).
- **3s Bundling & 5s Auto-Update**: Client batches outgoing events into 3-second bundles (`POST /api/workspaces/{ws}/events/bundle`), backend groups events into 3-second windows (`GET /api/workspaces/{ws}/events/pull`), and the Comment Monitor auto-refreshes every 5 seconds plus offers a manual **Reload** button. Every update saves the reviewer's phase, viewer state, and compact activity log into the `pr_review_state` client cookie.

## Run Locally

```powershell
# Windows (PowerShell)
.\review-ui\start.ps1 -Port 8080
# Open http://127.0.0.1:8080
```

```bash
# Linux / macOS
./review-ui/start.sh
```

Share a specific public workspace by URL:
`http://<host>:8080/?workspace=pattern-recognition-thesis&doc=report.pdf`

## Host Online (Docker / Render / Railway / Fly.io)

Build from the **repository root** so both `review-ui/` and `pdf/` are included:

```bash
docker build -f review-ui/Dockerfile -t thesis-review-ui .
docker run -p 8080:8080 -v review_data:/app/review-ui/data thesis-review-ui
```

Mount a persistent volume to `/app/review-ui/data` so the SQLite workspace database persists across restarts.
