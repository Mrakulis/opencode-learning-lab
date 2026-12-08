# 06. VS Code sidebar by Mrakulis: source-verified hands-on

**Decision:** Use the installed extension `mrakulis.opencode2-vscode-gui` when you want the same server-backed sessions drawn in a VS Code sidebar. It is an independent client built on `@opencode/client` 2.x, not a fork and not the official OpenCode terminal extension.

**Evidence:** installed manifest at `~/.vscode/extensions/mrakulis.opencode2-vscode-gui-1.24.9/package.json` plus the supplied read-only source tree at `D:\_Code\Opencode2 VS Code Extention` (version 1.24.9, with an `Unreleased` changelog section). The source proves layout, labels, commands, settings, and shortcuts; the live UI was driven on 2026-12-08 (secondary sidebar expanded via **OpenCode: Focus Sidebar**; header status, tool feed, composer chips, and Steer/Queue pixel-verified) — drawer contents and the `?` menu remain source-verified.

**Source-vs-installed warning:** the installed 1.24.9 manifest has **18 commands**; the source tree at the same version contains **20** (`opencode2.cycleAgent` and `opencode2.focusComposer` are source-only in the Unreleased work). The three keybindings are the same in both. Teach the installed 18; treat source-only commands as upcoming, not available.

## Learning outcomes

1. Identify the exact extension, version, source boundary, and command set that is actually installed.
2. Navigate the real layout: header, `?` menu, composer, sessions drawer, approval dock, and drawers.
3. Correlate a sidebar session with the server-backed `ses_…` ID used by the API.

## Verified identity

| Field | Value |
| --- | --- |
| Extension ID | `mrakulis.opencode2-vscode-gui` |
| Display name | `OpenCode Sidebar Chat: Agent GUI` |
| Publisher | `Mrakulis` (manifest), lowercase in the ID |
| Installed version | `1.24.9` |
| Source tree | `D:\_Code\Opencode2 VS Code Extention`, version 1.24.9, read-only |
| Engine | VS Code `^1.96.0`; Node `>=22` |
| View container | `opencode2`, title **OpenCode**, activity-bar icon |
| View | `opencode2.sidebar`, type `webview`, name **OpenCode** |
| CLI dependency | `opencode` 2.x; the V1 `opencode-ai` install is not supported |

## Source-verified layout

```text
┌─────────────────────────────────────────────────────────────────────┐
│ Header: Sessions ▸ title ✎ │ Ready/Working/Offline │ follow-ups │ + │ ? │
├─────────────────────────────────────────────────────────────────────┤
│ Feed: user/assistant transcript, tool cards, inline forms, diffs   │
├─────────────────────────────────────────────────────────────────────┤
│ Dock: pending permission cards (Enter / A / D / Esc)                │
├─────────────────────────────────────────────────────────────────────┤
│ Composer: model chip · agent chip · attachments · prompt · send/stop│
│ Status: cost · tokens · cache% · context meter · running tools      │
└─────────────────────────────────────────────────────────────────────┘
  Drawers open over the panel: Sessions, Inbox, Timeline, Plans,
  Schedules, Artifacts, Instructions, Worktrees, Environment, Terminal,
  Shell, Models, Providers, MCP, Saved permissions, Themes, Usage,
  Companion, Subagents.
```

### Header

- **Sessions** button opens the session drawer.
- The session title is inline-editable: double-click it or click the pencil; Enter saves, Escape cancels.
- Live state reads **Ready**, **Working**, or **Offline** with a status dot.
- A badge appears when the active session has waiting follow-ups.
- A microphone appears only when `opencode2.voice.enabled` is on.
- **+** creates a new session.
- The **Mobile & Companion** pill opens the companion panel.
- The **?** button opens the action menu.

### The `?` menu (exact source groups)

| Group | Items |
| --- | --- |
| **session** | New session · Copy transcript · Fork session · Timeline. · Compact session · Retry last prompt · Undo last turn · Redo reverted turn · Discard staged revert · Export session. · Import session. |
| **review** | Follow-ups. · Working changes · Against a branch. · Since a commit. · Plan checklist. · Scheduled prompts. · Artifacts. |
| **workspace** | Instructions. · Worktrees. · Environment. · Terminal. · Shell. |
| **configure** | Models. · Providers. · MCP servers. · Saved permissions. · Open config file · VS Code settings · Reload configuration |
| **appearance** | Themes. |
| **service** | Restart background service · Reconnect only · Usage. · Mobile & Companion. · Tip Jar. |

**Cause of the common trap:** the theme picker and reasoning control moved out of the menu into **Themes.**, because a six-row palette list made the menu grow every release; the menu now carries one row that opens the drawer.

### Composer

- `/` opens commands and skills; the extension loads the server's command/skill catalog.
- `@` searches files, config references, agents, and skills.
- `?` opens the action menu.
- The model chip opens **Session settings** with **Model**, **Reasoning**, and **Permissions** tabs.
- The agent chip opens the agent picker.
- `opencode2.composer.sendKey` chooses Enter or Ctrl+Enter.
- **Steer** vs **Queue** controls whether a follow-up interrupts or waits.
- Attachments support images and text previews; the send/stop control reflects the active run.

### Sessions drawer

- Grouping: **Recent** (newest first), **Projects** (one group per project folder; the open folder is pinned first), **Activity** (Today, Yesterday, last 7 days, older).
- Scope chips: **this folder** / **all projects**, plus **archived (N)**.
- Search is server-side (`session.search`) and the archived scope is searched separately.
- Row actions include fork, archive/restore, export/import, rename, delete, and pin.
- `Ctrl+K` (Cmd+K on macOS) opens the session switcher with search focused.

### Approvals and forms

- Pending permissions collect in the bottom **Dock**.
- The active card is outlined; **Enter** allows once, **A** allows always when the request can be saved, **D** or **Esc** rejects. The keys follow the focused card.
- A permission with file changes offers **Review** to open a native side-by-side diff before anything is written.
- Forms render inline in the transcript and are answered there.
- **Allow always** writes project-scoped saved rules; it never overrides a configured deny.

### Status strip

Under the composer: session cost, token totals, cache share, context meter, model tooltip, and a background-work control when tools are running. Clicking the usage cluster opens the **Usage** drawer (tokens, cost, streaks, tool reliability).

## Keybindings (installed and source agree)

| Command | Key |
| --- | --- |
| Focus Sidebar | `Ctrl+Shift+Alt+O` |
| Toggle Sidebar | `Ctrl+Shift+Alt+I` |
| New Session | `Ctrl+Shift+Alt+N` |

Source `Unreleased` also adds in-panel shortcuts `Ctrl+.` / `Ctrl+Shift+.` (next/previous agent), `Ctrl+/` (focus composer), and `Ctrl+M` (new session). They are **not** in the installed 1.24.9 manifest; do not teach them as available until the installed build exposes them.

## Commands (installed set)

| Command ID | Title |
| --- | --- |
| `opencode2.focus` | OpenCode: Focus Sidebar |
| `opencode2.toggle` | OpenCode: Toggle Sidebar |
| `opencode2.copySelection` | OpenCode: Copy Selection |
| `opencode2.openPanel` | OpenCode: Open in Editor Tab |
| `opencode2.newSession` | OpenCode: New Session |
| `opencode2.refresh` | OpenCode: Refresh |
| `opencode2.restartService` | OpenCode: Restart Background Service |
| `opencode2.openTerminal` | OpenCode: Open Terminal |
| `opencode2.installCli` | OpenCode: Install CLI |
| `opencode2.checkCliUpdate` | OpenCode: Check CLI Updates |
| `opencode2.showExtensionServerUrl` | OpenCode: Show Extension Server URL |
| `opencode2.restartExtensionServer` | OpenCode: Restart Extension Server |
| `opencode2.companionServer` | OpenCode: Start Companion Server |
| `opencode2.removeLoginItem` | OpenCode: Remove Start-at-Login Item |
| `opencode2.stopCompanion` | OpenCode: Stop Companion Server |
| `opencode2.askSelection` | OpenCode: Ask About Selection |
| `opencode2.attachSelection` | OpenCode: Attach Selection |
| `opencode2.openVoice` | OpenCode: Open Voice Session |

Source-only additions in the local tree: `opencode2.cycleAgent` (Switch Agent) and `opencode2.focusComposer` (Focus Composer). Mark them `UNVERIFIED (installed build)`.

## Settings that change the lesson

| Setting | Default | Meaning |
| --- | --- | --- |
| `opencode2.server.mode` | `own` | `own` starts a hidden service; `discover` attaches to a running one |
| `opencode2.server.autoStart` | `false` | Start the shared service when none is healthy |
| `opencode2.server.baseUrl` | empty | Explicit server URL |
| `opencode2.cliPath` | empty | CLI path/command; empty tries `opencode`, then legacy `opencode2` |
| `opencode2.permissions.mode` | `askFirst` | `askFirst` or `autoAllow` |
| `opencode2.models.default` | `opencode/big-pickle` | Default model for new sessions |
| `opencode2.composer.sendKey` | `enter` | `enter` or `ctrlEnter` |
| `opencode2.ui.showReasoning` | `collapsed` | `hide`, `collapsed`, or `expanded` |
| `opencode2.ui.density` | `compact` | `compact` or `comfortable` |
| `opencode2.ui.chatWidth` | `wide` | `comfortable`, `wide`, or `full` |
| `opencode2.editor.includeDiagnostics` | `true` | Include compiler/linter reports for a selected range |
| `opencode2.editor.sendImmediately` | `false` | Send **Ask About Selection** immediately instead of staging it |

The full manifest has **43** settings. The source's `?` menu and drawer labels above are the layout authority; the installed extension is the availability authority.

## Progressive sidebar lesson

This assumes guides 01–03. Every label below is source-verified; the live appearance is not.

1. **Open the workspace.** Use **File → Open Folder**. The header shows the folder and git branch.
2. **Open the view.** Click the **OpenCode** activity-bar icon, run **OpenCode: Focus Sidebar**, or use `Ctrl+Shift+Alt+O`.
3. **Read the header.** Confirm the title, **Ready/Working/Offline** state, follow-up badge, **+**, and **?**.
4. **Open Sessions.** Click the **Sessions** button or `Ctrl+K`. Compare **Recent**, **Projects**, and **Activity**; switch **this folder** / **all projects**; open the **archived** scope.
5. **Create a session.** Click **+** or run **OpenCode: New Session** (`Ctrl+Shift+Alt+N`).
6. **Inspect the composer.** Type `/` for commands/skills and `@` for files/agents/skills. Open the model chip and confirm the **Model / Reasoning / Permissions** tabs.
7. **Open the `?` menu.** Visit each group: **session**, **review**, **workspace**, **configure**, **appearance**, and the service rows.
8. **Review a tool call.** Open a tool card, then a diff. Use the **Review** action on a permission with file changes before allowing it.
9. **Answer a permission.** Confirm the card outline; use **Enter**, **A**, **D**, or **Esc**. Note which card is active.
10. **Correlate with the API.** The header's session has a `ses_…` ID. Confirm it through `GET /api/session?search=…` and `GET /api/session/{id}/message`.

## Try it: read-only source/UI correlation

The API side is verified; the UI half is source-verified but not visually exercised.

```powershell
opencode api get "/api/session?limit=5" | ConvertFrom-Json |
  ForEach-Object { $_.data | Select-Object id, title, @{ n = 'directory'; e = { $_.location.directory } } }
```

Expected: the newest sessions with `ses_…` IDs and `location.directory`.

Then, in the sidebar:

1. Run **OpenCode: Focus Sidebar**.
2. Open **Sessions** and switch **Recent → Projects → Activity**.
3. Compare the top row's ID and title with the API output.
4. Open **? → Usage.** and confirm the status strip's model/cost/context reading correlates.

Expected evidence: the same session ID appears in the drawer and API; **Usage.** opens the usage drawer; no state is created by `Focus Sidebar`, `Refresh`, or opening drawers. Visual half partially verified 2026-12-08: the expanded sidebar showed the live server session (Working status, tool-call feed, composer with agent/model chips and Steer/Queue); drawer contents remain source-verified.

## Self-check

<details>
<summary>Why does the installed build have 18 commands while the source tree shows 20?</summary>

The local source tree includes `Unreleased` work: `cycleAgent` and `focusComposer` are not in the installed 1.24.9 manifest. Teach the installed 18; mark the source-only two as upcoming.
</details>

<details>
<summary>Where did the theme picker go?</summary>

It moved into the **Themes.** drawer reachable from the `?` menu's **appearance** group. The menu row opens the drawer; the palettes and reasoning display live there.
</details>

<details>
<summary>Which keys answer a permission?</summary>

Enter allows once; **A** allows always when the request can be saved; **D** or **Esc** rejects. The active card is outlined, and the keys follow that card. Typing in a text field is never treated as a shortcut.
</details>

<details>
<summary>Why does the source say "source not available" on the Marketplace?</summary>

The Marketplace listing describes the published package; the local source tree was supplied separately for read-only inspection. Do not publish or redistribute its code; this guide uses it only for verified UI labels and behavior.
</details>

## Cleanup

- If you created a session for the exercise, title it `sidebar-exercise`, then delete it:

```powershell
$id = (opencode api get "/api/session?search=sidebar-exercise" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```

- Close drawers with Escape or the drawer close control. **Focus Sidebar**, **Refresh**, and opening drawers modify no repository files.
- If you started an extension-owned service and do not want it, run **OpenCode: Restart Background Service** or stop the service from the CLI. Do not uninstall the extension.
