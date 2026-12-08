# OpenCode Learning Lab (Tauri desktop app)

A Rust + Tauri 2 shell around the same learning UI as `../app`. It uses the system webview instead of bundling Chromium, and talks to the local OpenCode server directly.

Unofficial community project; not affiliated with or endorsed by Anomaly/OpenCode. See the root README for license and attribution.

## What is in the box

- Rust backend: reads `~/.config/opencode/service.json`, proxies authenticated HTTP, forwards SSE events, and stores progress in the app-data directory.
- Web UI: the 37-lesson course, glossary, API catalog, changelogs, docs index, feature matrix, and guides from `../app`.
- Three client skins (TUI, desktop, VS Code) with the real palettes; client lessons switch automatically.
- Bundled data: `ui/data/` is generated from `../app` and `../docs/opencode-api/` before each build.
- No Node runtime in the installed app. Node 22 is only needed on the build machine.

## Run it locally

You need Rust stable, Node 22 for the data step, and the webview packages Tauri expects: WebView2 on Windows, `webkit2gtk` on Linux.

```powershell
cd desktop
npm install
npm run data
npm run tauri dev
```

To refresh only the bundled data:

```powershell
npm run data
```

## Build an installer

```powershell
cd desktop
npm run build
```

`npm run data` regenerates the bundled data and copies `app.js`, `app.css`, and `index.html` from `../app/public`. Edit the web app copy, not `desktop/ui`, or the next build will overwrite it. `backend.js`, `platform.js`, and `lessons.js` are desktop-specific and stay in `desktop/ui`; `lesson-defs.js` is generated from `app/lib/lesson-defs.mjs`.

Installers land in `src-tauri/target/release/bundle/`. That directory is the big one, so `desktop/.gitignore` keeps it out of the repo. If D: is tight, send Cargo's cache somewhere else:

```powershell
$env:CARGO_TARGET_DIR="$env:LOCALAPPDATA\Temp\opencode\tauri-target"
npm run build
```

The app source and bundled data are under 1 MB. Nearly all the disk use is the Rust build cache.

## Release builds

`.github/workflows/release.yml` builds Windows, macOS (arm64 and x64), and Linux installers when you push a version tag, then uploads them to a GitHub release. Push the repo, create a tag like `v0.1.0`, and let Actions do the rest. Unsigned builds work; the operating systems will just warn about them. Release builds also generate `src-tauri/licenses.html` with cargo-about (accepted-license list in `src-tauri/about.toml`) and bundle it into the installers as the third-party license notices. For local builds, regenerate it first: `cd desktop/src-tauri && cargo about generate about.hbs -o licenses.html` (requires `cargo install cargo-about --features cli`).

For a clean macOS install, sign and notarize with an Apple Developer ID. For Windows SmartScreen, sign the NSIS installer. Both need your own certificates, not more code.

## Update checks

At build time the workflow bakes the repository name from CI into `OPENCODE_LAB_UPDATE_REPO`. The Settings page asks the GitHub releases API whether a newer tag exists and, if so, shows the download link with a copy button. It does not replace the app on disk. Silent installs would need Tauri's updater plugin and a signing key.

To point at a different host, set `OPENCODE_LAB_UPDATE_REPO=owner/repo` during the build and publish releases there.

## Rust commands

| Command | Purpose |
| --- | --- |
| `lab_dir` | Create and return the temporary lab directory |
| `service_info` | Read `service.json` and call `/api/info` |
| `oc_request` | Authenticated request, `/api/*` only |
| `progress_read` / `progress_write` | Progress JSON in app-data |
| `start_events` / `stop_events` | SSE proxy emitted as `oc-event` |
| `app_version` | Build version |
| `check_update` | Compare the build against the latest GitHub release |
