# 07. Terminal UI: commands, keys, and the shared server

**Decision:** The full-screen TUI is a client of the same background server. Launch it in the project you mean, use the Command Palette (`Ctrl+P`) when a remembered shortcut fails, and read `cli.json` for terminal-only settings. Do not treat a TUI keybinding as an API feature or assume it matches another client.

**Verified:** 2026-12-08 against OpenCode 2.4.6. Installed command/help/config evidence is verified; the home screen was re-verified on 2.4.6 and the session list (`Ctrl+X` `L`) and command palette (`Ctrl+P`) were pixel-verified on 2.4.5 via window captures. Composer send/`@`/`!` flows remain `UNVERIFIED (TUI not driven)` and are otherwise sourced from the official V2 TUI/keybind pages.

## Learning outcomes

1. Launch the TUI in a chosen directory and identify which server and configuration layer own the session.
2. Use the verified navigation, session, model, agent, and diff keys instead of guessing.
3. Correlate a TUI session with the HTTP session list.

## Install identity and launch commands

| Command | Purpose | Evidence |
| --- | --- | --- |
| `opencode` | Start the full-screen TUI in the current directory | `opencode --help` |
| `opencode <directory>` | Start in another project | `opencode --help` arguments |
| `opencode --standalone` | Use a private server instead of the shared background service | `opencode --help` |
| `opencode --server <url>` | Connect to a specific server | `opencode --help` |
| `opencode -c` / `--continue` | Continue the last session | `opencode --help` |
| `opencode -s <id>` / `--session` | Continue a session, or create it if missing | `opencode --help` |
| `opencode --prompt "<text>"` | Start with a prompt | `opencode --help` |
| `opencode --auto` | Auto-approve permissions not explicitly denied | `opencode --help`; use deliberately |
| `opencode mini` | Minimal interactive interface | `opencode mini --help` |
| `opencode run "<text>"` | Non-interactive one-shot | `opencode run --help` |

`opencode --version` printed `opencode v2.4.6` (rechecked after upgrade). `opencode service status` printed `http://127.0.0.1:28894`, the shared server the TUI uses by default.

## Terminal settings

The TUI owns one global file, not the server/project config:

```text
~/.config/opencode/cli.json
```

This machine's file contains `session`, `theme`, `animations`, `diffs`, `tabs`, `prompt`, `attention`, `terminal`, `leader`, `scroll`, and `debug` groups. Notable verified values: `tabs.enabled: true` (legacy boolean; `true` means tabs on), `tabs.scope: "cwd"`, `tabs.layout: "vertical"`, `leader.timeout: 2000`, `theme.name: "matrix"`, `session.thinking: "show"`.

There is no project-local `cli.json`. Settings reload while the TUI runs. Invalid/unknown settings are ignored, so add `$schema` for validation if you edit by hand.

`opencode.json(c)` is a different layer: server/project configuration for providers, agents, permissions, MCP, plugins, and instructions. Editing `cli.json` cannot change model permissions; editing `opencode.json` cannot change keybindings.

## Verified keybindings (official V2 defaults)

| Action | Key |
| --- | --- |
| Leader key | `Ctrl+X` (default; this machine does not override it) |
| Command palette | `Ctrl+P` |
| New session | `Ctrl+X`, then `N` |
| List sessions | `Ctrl+X`, then `L` |
| Recent sessions and projects | `Ctrl+O` |
| Models | `Ctrl+X`, then `M`; cycle recent with `F2` |
| Agents | `Ctrl+X`, then `A`; cycle with `Shift+Tab` |
| Interrupt the current session | `Escape` |
| Undo / redo | `Ctrl+X`, then `U` / `R` |
| External editor | `Ctrl+X`, then `E` |
| Next / previous tab | `Ctrl+Tab` / `Ctrl+Shift+Tab` |
| Close / reopen tab | `Ctrl+X`, then `W` / `Ctrl+Shift+T` |
| Exit | `Ctrl+C` or `Ctrl+D` (also `Ctrl+X`, then `Q`) |

Diff viewer: open with `/diff` (or the command palette), then `d` switches the review scope (**All**, **Committed**, **Uncommitted**, **Last turn**), `n`/`p` moves between files, `m` marks reviewed, `v` toggles split/unified, `q`/`Escape` closes. These defaults come from the official keybind reference.

If a key does nothing, run `Ctrl+P` and search for the action; your `cli.json` may override the default. Do not "fix" it by copying a key from a blog or another version.

## Prompt and command surface (official TUI docs)

- **File context:** type `@` to search files and select one. A line range is allowed: `@src/auth.ts#20-45`.
- **Shell mode:** start an empty prompt with `!` to enter shell mode; `Esc` leaves it without running.
- **Slash commands:** type `/` to list commands. Common ones are `/new`, `/sessions`, `/models`, `/agents`, `/undo`, `/redo`, `/editor`, `/diff`, and `/btw`.
- **Side questions:** `/btw <question>` answers from the session context without adding the exchange to the conversation.
- **Command palette:** `Ctrl+P` lists every action available in the current view, including **Open settings**.
- **Projects:** `Ctrl+O` opens recent sessions and projects; in the session list, `Ctrl+A` switches between this directory and all projects.
- **Tabs:** enabled by default; `Ctrl+Tab` / `Ctrl+Shift+Tab` moves, `Ctrl+X` then `W` closes, `Ctrl+Shift+T` reopens.
- **Models/agents:** `Ctrl+X` then `M` / `A`; `F2` cycles recent models and `Shift+Tab` cycles agents.

Sources: `https://opencode.ai/docs/cli/tui/`, `/cli/commands/`, `/cli/keybinds/`, `/cli/config/`.

## Progressive TUI lesson

1. **Launch in the right directory.** `cd` to the project and run `opencode`, or pass the path: `opencode C:\path\to\project`. The launch directory is the session location.
2. **Send a request.** Type in the composer and press `Enter`. Use `Shift+Enter`, `Ctrl+Enter`, `Alt+Enter`, or `Ctrl+J` for a newline. Type `@` to attach a file (a line range like `@src/auth.ts#20-45` works) and start an empty prompt with `!` for shell mode. `UNVERIFIED (TUI not driven)`.
3. **Start a separate task.** `Ctrl+X` then `N`. Sessions are separate conversations with their own history.
4. **Return to a session.** `Ctrl+X` then `L`, or `Ctrl+O` for recent sessions and projects. In the list, `Ctrl+A` switches between this directory and all projects.
5. **Ask a side question.** `/btw why did the last step fail?` answers without adding the exchange to the transcript.
6. **Choose a model or agent.** `Ctrl+X` then `M` / `A`. These change the server-side session selection; the API exposes `POST /api/session/{id}/model` and `/agent`.
7. **Handle a permission.** A permission prompt waits for a decision. Approve once, approve always, or reject. Rejecting one pending request rejects the other pending requests in that session (official permissions docs).
8. **Review changes.** `/diff`, then `d` to choose the scope. The TUI compares working/branch state through the server's VCS routes.
9. **Use tabs.** `Ctrl+Tab` / `Ctrl+Shift+Tab` moves between open sessions; `Ctrl+X` then `W` closes; `Ctrl+Shift+T` reopens.
10. **Change terminal behavior.** `Ctrl+P` → **Open settings** edits `cli.json`, not the project's `opencode.json`. Verified 2026-12-08: the palette opened (`Search commands`) listing Switch session, Switch model, and Open settings.

## Try it: TUI/server correlation exercise

The TUI cannot be driven by this documentation capture, so the verified path uses the API and asks you to make the visual prediction.

1. Create a disposable, idle session in the lab with the API (no model call, no cost):

```powershell
$lab = Join-Path $env:LOCALAPPDATA 'Temp\opencode-api-lab'
New-Item -ItemType Directory -Force $lab | Out-Null
$body = @{ title = 'tui-correlation'; location = @{ directory = $lab } } | ConvertTo-Json -Compress
$id = (opencode api session.create --data $body | ConvertFrom-Json).data.id
$id
```

2. In the TUI, press `Ctrl+X` then `L` (or `/sessions`) and look for `tui-correlation`. Verified 2026-12-08: the list opened scoped to the launch directory (`Search sessions in opencode-api-lab`) with the API-created session highlighted under Today; the footer showed `all projects ctrl+a`.
3. In another terminal, confirm the same ID:

```powershell
opencode api get "/api/session?search=tui-correlation"
```

4. Run:

```powershell
$id = (opencode api get "/api/session?search=tui-correlation" | ConvertFrom-Json).data[0].id
opencode api delete /api/session/$id
```

Expected evidence: the API returns one session with the title and the lab directory; after deletion, the same query returns `data: []` and the TUI list no longer shows it after refresh. If you cannot drive the TUI, the API half is still a valid demonstration that the session store is server-backed.

## Self-check

<details>
<summary>Does a TUI session live only in the terminal process?</summary>

No. The TUI calls the shared server; the session has an API ID and is visible through `GET /api/session`. Closing the TUI does not delete it. `opencode api delete` does.
</details>

<details>
<summary>Why might a documented default key not work?</summary>

`cli.json` can override any command ID, and the leader key/timeout are configurable. Use `Ctrl+P` to find the action and inspect `keybinds` in `cli.json` before assuming a bug.
</details>

<details>
<summary>Which file holds permissions: <code>cli.json</code> or <code>opencode.json</code>?</summary>

Permissions are server/project configuration in `opencode.json(c)` (or agent files). `cli.json` holds terminal client settings such as theme, tabs, and keybinds.
</details>

## Cleanup

Delete the correlation session with the `$id` from the exercise (`opencode api delete /api/session/$id`), then exit the TUI with `Ctrl+C` (or `Ctrl+X`, then `Q`). Exiting does not delete sessions.
