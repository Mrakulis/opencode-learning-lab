# 08. Desktop app: installed beta, official surface, and the shared server

**Decision:** Treat the installed desktop app as a separate client with its own version and update channel. It talks to the same OpenCode server, but its UI labels and workflows are not the TUI's and are not the VS Code extension's. On this machine the installed app is the current stable desktop (2.4.6, updated 2026-12-08 from beta `0.0.0-beta-19723`); the CLI/server baseline was likewise upgraded to 2.4.6 the same day.

**Verified:** 2026-12-08 from Windows application metadata, the installed Electron bundle, official sources, and live window captures (home session list, Settings navigation). Deep flows not driven (diff commenting, built-in browser pane, permission-question cards) remain `UNVERIFIED (UI not inspected)`.

## Learning outcomes

1. Identify the installed desktop build, executable, and update source without guessing.
2. Separate installed-version behavior from current official desktop documentation.
3. Correlate a desktop-created session with the same API and server used by the CLI.

## Installed identity

| Field | Value | Evidence |
| --- | --- | --- |
| Install directory | `%LOCALAPPDATA%\Programs\@opencode-aidesktop` | directory listing |
| Executable | `OpenCode.exe` (stable; beta `OpenCode Beta.exe` removed 2026-12-08) | directory listing |
| File version | `2.4.6` | executable version info |
| Registry display name | `OpenCode 2.4.6` | `HKCU\…\Uninstall` |
| Publisher | `OpenCode` | executable version info |
| Bundled CLI | `resources\opencode-cli.exe`, reports `opencode v2.4.6`; while the app runs, the shared service may be served by `%APPDATA%\ai.opencode.desktop\cli\2.4.6-x64\opencode-cli.exe` | direct `--version`; `/api/info` observed `2.4.6` with desktop running, `2.4.5` after close |
| Update source | `https://opencode.ai/update/api/latest/desktop/opencode/`, channel `latest` | `resources\app-update.yml` |
| Current official desktop | 2.4.6 (2026-12-08) — matches installed | `https://opencode.ai/desktop` changelog and update metadata |
| UI inspected? | Yes — home list + Settings captured 2026-12-08; deep flows not driven | window captures (kept outside docs/) |

This is the **stable-channel** install (updated 2026-12-08 with approval from the former beta `0.0.0-beta-19723`, which was removed). The desktop client (2.4.6) is at parity with the CLI/server baseline (2.4.6); it lists the shared server's sessions correctly, and while it runs the shared service may be served by its bundled CLI (same version). Any further software update requires separate approval, followed by a fresh capture.

## Official desktop surface (upstream source, not installed-version proof)

The official desktop page describes:

- Several agents in parallel, each session in its own tab.
- Diffs with line comments and a built-in browser beside the agent.
- Sessions shared across desktop, terminal, and phone.
- Extensions/plugins with their own sidebar UI.
- Downloads for macOS, Windows x64/ARM64, and Linux.

The official changelog for **v2.4.5** says "New Question UI in Desktop: answer an agent's questions with a click, a number key or by typing your own answer… Turn it off in Settings > Experimental." The installed stable 2.4.6 (which contains 2.4.5) exposes a **Settings → Experimental** page (nav item pixel-verified 2026-12-08); the question-dock interaction itself was not driven.

Now installed (stable 2.4.6): home session list, Automations and Settings navigation, and the Settings pages were pixel-verified. Still `UNVERIFIED (UI not inspected)`: diff line-commenting, the built-in browser pane in-session, parallel-tab switching, and permission/question card layouts.

**Official sources:** `https://opencode.ai/desktop` (parallel agents/tabs, diffs with line comments, built-in browser, cross-device sessions, extensions/plugins) and `https://opencode.ai/changelog/v2.4.6`, `/v2.4.5`, `/v2.4.4`, `/v2.4.3` (media reading + launcher stack, Question UI, pop-out settings, session-ID deep links, automations, themes, background behavior, updates).

## Desktop tutorial surface (official 2.4.5/2.4.6 surface; installed stable)

| Capability | What the official source says | Installed beta |
| --- | --- | --- |
| Parallel agents | Start several agents at once, each session in its own tab; jump between them as they finish | tab bar observed; switching not driven |
| Diffs | Review changes as a diff and comment on any line | `UNVERIFIED (UI not inspected)` |
| Built-in browser | Open the app beside the agent so both see changes land | `UNVERIFIED (UI not inspected)` |
| Cross-device | Start on one device, pick the same session up on desktop, terminal, or phone | verified: home list showed shared-server sessions incl. this session |
| Extensions/plugins | Connect tools, or let OpenCode build plugins with their own sidebar UI | Settings → Extensions nav observed; flow not driven |
| Question UI | 2.4.5: answer by click, number key, or typing; Markdown checked before send; off in **Settings > Experimental** | Settings → Experimental nav observed (2.4.6); dock not driven |
| Automations | 2.4.3/2.4.5: view, pause, resume, delete, and **Run now** | Automations nav observed (2.4.6 home); CRUD not driven |
| Settings/updates | 2.4.3/2.4.4: pop-out settings, theme picker, background/update toggles | verified: Settings pages incl. Notifications/Experimental captured |

Sources are official announcements plus the 2026-12-08 local captures noted above. The tutorial teaches the *workflow*; flows not driven remain marked.

## Progressive desktop lesson

1. **Confirm the build before trusting the UI.** Open the install directory and check `OpenCode Beta.exe` version, or run the bundled CLI's `--version`. Expected here: `0.0.0-beta-19723`.
2. **Start the app.** Launch `OpenCode.exe` (stable 2.4.6; verified 2026-12-08 — a maximized `OpenCode` window; closing a stale restored tab revealed the session-list home).
3. **Choose or confirm the workspace.** The home view groups sessions under **Projects**; after creating or opening a session, confirm the location through the API: `GET /api/session?limit=5` shows `location.directory` (verified).
4. **Connect and authenticate.** The desktop client connects to the shared service on its own (the home list showed live server sessions, including the current one, on 2026-12-08); confirm the endpoint anytime with `opencode service status`.
5. **Create a session and send a prompt.** `UNVERIFIED (UI not inspected)`. The resulting session is server-backed and has a `ses_…` ID.
6. **Run agents in parallel.** Start a second session/agent and switch between them in tabs as they finish (official desktop page). `UNVERIFIED (UI not inspected)`.
7. **Review a diff.** Open the diff, comment on a line, and check that the change lands only after approval. `UNVERIFIED (UI not inspected)`.
8. **Open the built-in browser.** Use it beside the agent and confirm the page updates as work lands. `UNVERIFIED (UI not inspected)`.
9. **Confirm cross-device sharing.** List the session through the API; the desktop, TUI, and phone are clients of the same server store.
10. **Handle an approval.** A permission request pauses the run until the client answers. The API side is verified: `permission.asked` + reply endpoint. The desktop card's exact labels are `UNVERIFIED (UI not inspected)`.
11. **Open settings.** Verified 2026-12-08 on stable 2.4.6: the home sidebar's **Settings** opens a full-page settings view (**Preferences**, **Appearance**, **Notifications**, **Shortcuts**, **Providers**, **Models**, **Extensions**, **Projects**, **Worktrees**, **Server**, **Pairing**, **Browser**, **Experimental**, **About**); the Experimental page itself was not opened.
12. **Update deliberately.** Use the app's update UI or reinstall the official 2.4.6 build only with explicit approval. Do not run an upgrade merely to make a step pass.

## Try it: read-only correlation (verified path)

1. Record the installed build:

```powershell
(Get-Item "$env:LOCALAPPDATA\Programs\@opencode-aidesktop\OpenCode.exe").VersionInfo |
  Select-Object ProductName, FileVersion
```

Expected: `OpenCode`, `2.4.6`.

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

No — it matches the current baseline: stable `2.4.6` (updated 2026-12-08 from beta `0.0.0-beta-19723`; CLI/server upgraded to 2.4.6 the same day). The desktop is a separate client with its own version, now at parity. While the desktop runs, the shared service may be served by its bundled CLI; after it closes, the PATH CLI serves — both 2.4.6, same port and database either way.
</details>

<details>
<summary>Does the desktop app own its own sessions separately from the TUI?</summary>

No, not when both use the shared server. Sessions live in the server store and have API IDs. A private service launched by the app would be a different server process, which is why you should identify the endpoint before correlating.
</details>

<details>
<summary>Why does this guide avoid desktop menu names?</summary>

Home/Settings surfaces were inspected on stable 2.4.6 (2026-12-08). Official changelog labels alone are not proof for flows not driven; unverified labels would be guesses, so they remain marked instead.
</details>

## Cleanup

- Delete any test session by its exact title (for example `desktop-exercise`):

```powershell
$id = (opencode api get "/api/session?search=desktop-exercise" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```
- Quit the desktop app normally (closing its window may leave it in the tray; quit from the tray/menu). If the desktop launched its bundled service, that service stops with the app and the PATH CLI service takes over on next connect; do not kill unrelated OpenCode processes.
- Do not uninstall or upgrade the app as cleanup.
