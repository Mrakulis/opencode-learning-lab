# 06 — VS Code sidebar by Mrakulis: hands-on

**Decision:** Use the installed extension `mrakulis.opencode2-vscode-gui` when you want the same server-backed sessions drawn in a VS Code sidebar. It is an independent client built on `@opencode/client` 2.x, not a fork and not the official OpenCode terminal extension. It depends on a separately installed `opencode` CLI.

**Identity verified locally:** 2026-12-08 from `package.json`, `.vsixmanifest`, and `code --list-extensions --show-versions`. **Interactive UI not driven or inspected**, so UI steps below are marked `UNVERIFIED (UI not inspected)`; manifest, command IDs, settings, and publisher documentation are verified.

## Learning outcomes

1. Identify the exact extension, its publisher, version, and compatibility boundary.
2. Explain how `server.mode` chooses between the extension's own service and the shared one.
3. Correlate a sidebar session with the same server-backed `ses_…` ID used by the API.

## Verified identity

| Field | Value |
| --- | --- |
| Extension ID | `mrakulis.opencode2-vscode-gui` |
| Display name | `OpenCode Sidebar Chat: Agent GUI` |
| Publisher | `Mrakulis` (manifest), lowercase in the ID |
| Version | `1.24.9` (matches the current Marketplace listing) |
| Install directory | `$env:USERPROFILE\.vscode\extensions\mrakulis.opencode2-vscode-gui-1.24.9` |
| VS Code engine | `^1.96.0`; Node `>=22` |
| Repository field | `null` (proprietary; Marketplace says source is not available) |
| View container | `opencode2`, title **OpenCode**, activity-bar icon |
| View | `opencode2.sidebar`, type `webview`, name **OpenCode** |
| CLI dependency | `opencode` 2.x; README says the V1 `opencode-ai` install cannot be driven by this extension |

The publisher's README and Marketplace listing say it is built on `@opencode/client` 2.x and compatible with “newer or older service versions” in the 2.x line. `@opencode/client` is **not installed locally**; the extension bundles its client.

## Contributed commands (exact IDs and titles)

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

Marketplace descriptions add detail: **New Session** creates and selects a fresh session; **Refresh** reconnects and resyncs; **Show Extension Server URL** shows the companion server's address; **Restart Background Service** forces a new service connection.

## Settings that change connection behavior

| Setting | Default | Meaning |
| --- | --- | --- |
| `opencode2.server.mode` | `own` | `own` starts a hidden service; `discover` finds a running one |
| `opencode2.server.autoStart` | `false` | Start the shared service when none is healthy |
| `opencode2.server.baseUrl` | empty | Explicit server URL |
| `opencode2.cliPath` | empty | CLI path/command; empty tries `opencode`, then legacy `opencode2` |
| `opencode2.permissions.mode` | `askFirst` | `askFirst` or `autoAllow` |
| `opencode2.models.default` | `opencode/big-pickle` | Default model for new sessions |
| `opencode2.composer.sendKey` | `enter` | `enter` or `ctrlEnter` |
| `opencode2.ui.density` | `compact` | `compact` or `comfortable` |
| `opencode2.ui.chatWidth` | `wide` | `comfortable`, `wide`, or `full` |

Changing `server.mode` to `discover` makes the sidebar attach to the same background service the CLI and API use. Keeping `own` creates a hidden service owned by the extension, which is still a server-backed session store, just a different process.

## Progressive sidebar lesson

This lesson assumes you completed guides 01–03, so you can correlate the sidebar with the architecture, auth, and session contracts.

1. **Open the intended workspace.** Use **File → Open Folder** for the project. New sessions use the open folder as their location. The sidebar header shows the folder and git branch (publisher README).
2. **Open the view.** Click the **OpenCode** icon in the activity bar, or run **OpenCode: Focus Sidebar** from the Command Palette. `UNVERIFIED (UI not inspected)`.
3. **Connect.** If no service is healthy, click **Start OpenCode** in the sidebar, run **OpenCode: Restart Background Service**, or enable `server.autoStart`. These labels come from the publisher README and command list; `UNVERIFIED (UI not inspected)`.
4. **Create a session.** Run **OpenCode: New Session** or click the new-session control. `UNVERIFIED (UI not inspected)`.
5. **Send a prompt.** Type in the composer. `/` is commands/skills, `@` attaches files, and the `?` menu holds the rest (publisher README). `UNVERIFIED (UI not inspected)`.
6. **Review a tool call.** Tool cards show input and result; a diff appears before it is written, and an approval card waits for your answer (publisher README).
7. **Correlate with the API.** The sidebar session has a real `ses_…` ID. Confirm it through `GET /api/session` and `GET /api/session/{id}/message`.

Every sidebar step above is a client workflow. The public contract is still the HTTP API; the extension's private companion server is not public API.

## Try it — read-only correlation (verified path)

Because the UI could not be inspected in this environment, use the API side as the verified half and predict what the sidebar should show:

```powershell
opencode api get "/api/session?limit=5" | ConvertFrom-Json |
  ForEach-Object { $_.data | Select-Object id, title, @{ n = 'directory'; e = { $_.location.directory } } }
```

Expected: the newest sessions on the server, each with a `ses_…` ID and its `location.directory`. To scope to the open folder, add `&directory=<absolute-folder>`. In a working sidebar, the same IDs should appear in its session list. `UNVERIFIED (UI not inspected)` for the visual half.

If you are at a VS Code window, perform this non-destructive visual step and record what you see:

1. Run **OpenCode: Focus Sidebar**.
2. Run **OpenCode: Refresh**.
3. Open the sessions drawer and compare the top title/ID with the API output above.

Expected UI evidence (publisher README, not locally tested): the OpenCode view gains focus, the session list refreshes, and the newest session title matches. Do **not** create a session merely to prove the connection; `Refresh` is non-destructive.

## Self-check

<details>
<summary>Is this extension the official OpenCode VS Code extension?</summary>

No. It is an independent project by Mrakulis. The official extension opens the CLI in a split terminal; this one draws a sidebar GUI. Both can drive the same OpenCode server, but their features are not evidence of each other.
</details>

<details>
<summary>Which server is the sidebar using when <code>server.mode</code> is <code>discover</code>?</summary>

The already-running shared service, normally `http://127.0.0.1:28894` on Windows. With `own`, the extension starts a hidden service of its own. Use **OpenCode: Show Extension Server URL** or `opencode service status` to identify the endpoint.
</details>

<details>
<summary>Why does the Marketplace “Troubleshooting” text mention <code>/api/status</code>?</summary>

That path is not in the 2.4.5 OpenAPI document. Treat the extension's troubleshooting snippet as publisher prose, not a verified endpoint. Use `opencode api get /api/info` or `GET /api/session/active` instead.
</details>

## Cleanup

- If you created a session for the exercise, title it `sidebar-exercise`, then delete it:

```powershell
$id = (opencode api get "/api/session?search=sidebar-exercise" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```
- If you started an extension-owned service and do not want it, run **OpenCode: Restart Background Service** or stop the service from the CLI. Do not uninstall the extension as cleanup.
- No repository files are modified by **Refresh** or **Focus Sidebar**.
