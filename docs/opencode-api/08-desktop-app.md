# 08. Desktop app: installed beta, official surface, and the shared server

**Decision:** Treat the installed desktop app as a separate client with its own version and update channel. It talks to the same OpenCode server, but its UI labels and workflows are not the TUI's and are not the VS Code extension's. On this machine the installed app is an older beta; the current official desktop build is 2.4.5.

**Verified:** 2026-12-08 from Windows application metadata, the installed Electron bundle, and official sources. The running UI was **not inspected**, so visual labels are marked `UNVERIFIED (UI not inspected)`.

## Learning outcomes

1. Identify the installed desktop build, executable, and update source without guessing.
2. Separate installed-version behavior from current official desktop documentation.
3. Correlate a desktop-created session with the same API and server used by the CLI.

## Installed identity

| Field | Value | Evidence |
| --- | --- | --- |
| Install directory | `%LOCALAPPDATA%\Programs\@opencode-aidesktop` | directory listing |
| Executable | `OpenCode Beta.exe` | directory listing |
| File version | `0.0.0-beta-19723` | executable version info |
| Registry display name | `OpenCode Beta 0.0.0-beta-19723` | `HKCU\…\Uninstall` |
| Publisher | `OpenCode` | executable version info |
| Bundled CLI | `resources\opencode-cli.exe`, reports `opencode v0.0.0-beta-19723` | direct `--version` |
| Update source | `https://opencode.ai/update/api/beta/desktop/opencode/`, channel `latest` | `resources\app-update.yml` |
| Current official desktop | 2.4.5 (2026-12-04) | `https://opencode.ai/desktop` changelog and update metadata |
| UI inspected? | No | capture limitation |

This is a **beta-channel** install. The official 2.4.5 build is a different release line; do not assume the installed beta contains 2.4.5 features or that it will update to them automatically. A software update requires separate approval, followed by a fresh capture.

## Official desktop surface (upstream source, not installed-version proof)

The official desktop page describes:

- Several agents in parallel, each session in its own tab.
- Diffs with line comments and a built-in browser beside the agent.
- Sessions shared across desktop, terminal, and phone.
- Extensions/plugins with their own sidebar UI.
- Downloads for macOS, Windows x64/ARM64, and Linux.

The official changelog for **v2.4.5** says "New Question UI in Desktop: answer an agent's questions with a click, a number key or by typing your own answer… Turn it off in Settings > Experimental." That label belongs to 2.4.5, **not** to the installed `0.0.0-beta-19723` app.

Do not present these upstream features as installed. The installed beta's actual menus and labels are `UNVERIFIED (UI not inspected)`.

**Official sources:** `https://opencode.ai/desktop` (parallel agents/tabs, diffs with line comments, built-in browser, cross-device sessions, extensions/plugins) and `https://opencode.ai/changelog/v2.4.5`, `/v2.4.4`, `/v2.4.3` (Question UI, pop-out settings, session-ID deep links, automations, themes, background behavior, updates).

## Desktop tutorial surface (official 2.4.5, not installed-beta proof)

| Capability | What the official source says | Installed beta |
| --- | --- | --- |
| Parallel agents | Start several agents at once, each session in its own tab; jump between them as they finish | `UNVERIFIED (UI not inspected)` |
| Diffs | Review changes as a diff and comment on any line | `UNVERIFIED (UI not inspected)` |
| Built-in browser | Open the app beside the agent so both see changes land | `UNVERIFIED (UI not inspected)` |
| Cross-device | Start on one device, pick the same session up on desktop, terminal, or phone | Shared-server model; UI unverified |
| Extensions/plugins | Connect tools, or let OpenCode build plugins with their own sidebar UI | `UNVERIFIED (UI not inspected)` |
| Question UI | 2.4.5: answer by click, number key, or typing; Markdown checked before send; off in **Settings > Experimental** | Upstream 2.4.5 only |
| Automations | 2.4.3/2.4.5: view, pause, resume, delete, and **Run now** | Upstream 2.4.5 only |
| Settings/updates | 2.4.3/2.4.4: pop-out settings, theme picker, background/update toggles | Installed-beta labels unverified |

Sources are official announcements, not local runtime proof. The tutorial teaches the *workflow*; the installed beta's exact labels remain unverified.

## Progressive desktop lesson

1. **Confirm the build before trusting the UI.** Open the install directory and check `OpenCode Beta.exe` version, or run the bundled CLI's `--version`. Expected here: `0.0.0-beta-19723`.
2. **Start the app.** Launch `OpenCode Beta.exe`, or use the Start Menu shortcut if one exists. `UNVERIFIED (UI not inspected)`.
3. **Choose or confirm the workspace.** Official material describes sessions and projects, but the workspace-selection label was not inspected. After creating or opening a session, confirm the location through the API: `GET /api/session?limit=5` shows `location.directory`. `UNVERIFIED (UI not inspected)`.
4. **Connect and authenticate.** The desktop client needs an OpenCode server and the same server credentials used by the API. Its connection/authentication UI was not inspected; confirm the endpoint with `opencode service status` and confirm a session through the API. `UNVERIFIED (UI not inspected)`.
5. **Create a session and send a prompt.** `UNVERIFIED (UI not inspected)`. The resulting session is server-backed and has a `ses_…` ID.
6. **Run agents in parallel.** Start a second session/agent and switch between them in tabs as they finish (official desktop page). `UNVERIFIED (UI not inspected)`.
7. **Review a diff.** Open the diff, comment on a line, and check that the change lands only after approval. `UNVERIFIED (UI not inspected)`.
8. **Open the built-in browser.** Use it beside the agent and confirm the page updates as work lands. `UNVERIFIED (UI not inspected)`.
9. **Confirm cross-device sharing.** List the session through the API; the desktop, TUI, and phone are clients of the same server store.
10. **Handle an approval.** A permission request pauses the run until the client answers. The API side is verified: `permission.asked` + reply endpoint. The desktop card's exact labels are `UNVERIFIED (UI not inspected)`.
11. **Open settings.** The official 2.4.5 changelog names **Settings > Experimental** for the new Question UI, but that label belongs to upstream 2.4.5, not the installed beta. The installed beta's settings menu was not inspected: `UNVERIFIED (UI not inspected)`.
12. **Update deliberately.** Use the app's update UI or reinstall the official 2.4.5 build only with explicit approval. Do not run an upgrade merely to make a step pass.

## Try it: read-only correlation (verified path)

1. Record the installed build:

```powershell
(Get-Item "$env:LOCALAPPDATA\Programs\@opencode-aidesktop\OpenCode Beta.exe").VersionInfo |
  Select-Object ProductName, FileVersion
```

Expected: `OpenCode Beta`, `0.0.0-beta-19723`.

2. If the desktop app is running, create a session there and inspect it from the API:

```powershell
opencode api get "/api/session?limit=5" | ConvertFrom-Json |
  ForEach-Object { $_.data | Select-Object id, title, @{ n = 'directory'; e = { $_.location.directory } } }
```

Expected: the desktop session appears with a `ses_…` ID and its `location.directory`. `UNVERIFIED (UI not inspected)` for the desktop-created half; the API half is verified.

3. If you do not want to launch the app, use a read-only predict-and-verify: run the API query now, note the newest session, then launch the desktop app and predict that the same session appears in its list. Do not create a session just to prove the connection.

## Self-check

<details>
<summary>Is the installed desktop app version 2.4.5?</summary>

No. The executable and registry report `0.0.0-beta-19723`, and it updates from the beta desktop channel. The current official desktop release is 2.4.5. They are different builds.
</details>

<details>
<summary>Does the desktop app own its own sessions separately from the TUI?</summary>

No, not when both use the shared server. Sessions live in the server store and have API IDs. A private service launched by the app would be a different server process, which is why you should identify the endpoint before correlating.
</details>

<details>
<summary>Why does this guide avoid desktop menu names?</summary>

The app was not running/inspected during capture. Official 2.4.5 labels are not proof for the installed beta. Unverified labels would be guesses, so they are marked instead.
</details>

## Cleanup

- Delete any test session by its exact title (for example `desktop-exercise`):

```powershell
$id = (opencode api get "/api/session?search=desktop-exercise" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```
- Quit the desktop app normally. If you launched a private service for it, stop that service; do not kill unrelated OpenCode processes.
- Do not uninstall or upgrade the app as cleanup.
