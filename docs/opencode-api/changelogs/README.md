# OpenCode V2 changelog archive

Official OpenCode changelogs from **v2.2.0 through v2.4.6**, copied from the official RSS feed. Use this archive as the feature benchmark for the guide; the canonical page is https://opencode.ai/changelog and each file links to its release. The v2.4.6 entry is installed for all clients (CLI/server upgraded to 2.4.6 on 2026-12-08; see REFRESH-HISTORY). The pre-v2.2 beta line is documented separately in [`beta/`](beta/README.md).

- **Source:** https://opencode.ai/changelog.xml (retrieved 2026-12-08)
- **License of reproduced texts:** MIT (upstream `anomalyco/opencode`); canonical pages at https://opencode.ai/changelog — this archive is a convenience copy for offline study.
- **Raw source:** [`source/changelog.xml`](source/changelog.xml); beta metadata: [`source/beta-latest.json`](source/beta-latest.json)
- **Coverage:** 18 published V2 changelog entries (v2.2.0–v2.4.6)
- **Beta line:** `v0.0.0-beta-*` builds exist in `anomalyco/opencode-beta`; their release bodies are only `beta` and contain no feature notes. See [`beta/`](beta/README.md).
- **Gap:** [`GAP-v2.0-v2.1.md`](GAP-v2.0-v2.1.md) records the unpublished range.
- **Not present:** `v2.0.x` and `v2.1.x` are not published at `https://opencode.ai/changelog/v2.0.0` or `v2.1.0` (both return 404). The public archive starts at `v2.2.0`; do not invent entries for the missing range.
- **Fidelity:** files are converted from the official RSS HTML. The canonical page remains the source of truth; some RSS math formatting is lossy (for example `$.$` instead of `$…$`).

| Version | Date | Title | Changelog |
| --- | --- | --- | --- |
| v2.4.6 | 2026-12-08 | Audio and video file reading | [v2.4.6.md](v2.4.6.md) |
| v2.4.5 | 2026-12-04 | MCP Servers Survive Dropped Connections | [v2.4.5.md](v2.4.5.md) |
| v2.4.4 | 2026-12-03 | Custom Model Responses in HTTP Hooks | [v2.4.4.md](v2.4.4.md) |
| v2.4.3 | 2026-11-29 | Automations in Desktop | [v2.4.3.md](v2.4.3.md) |
| v2.4.2 | 2026-11-26 | GPT-6.2 System Prompt | [v2.4.2.md](v2.4.2.md) |
| v2.4.1 | 2026-11-23 | macOS 12 Session Fix | [v2.4.1.md](v2.4.1.md) |
| v2.4.0 | 2026-11-23 | Built-In Desktop Browser | [v2.4.0.md](v2.4.0.md) |
| v2.3.2 | 2026-11-18 | GPT-6.2 Prompt Caching | [v2.3.2.md](v2.3.2.md) |
| v2.3.1 | 2026-11-18 | Timed-Out Shell Commands Keep Running | [v2.3.1.md](v2.3.1.md) |
| v2.3.0 | 2026-11-13 | Background Subagents by Default | [v2.3.0.md](v2.3.0.md) |
| v2.2.7 | 2026-11-10 | GitHub Copilot Auto | [v2.2.7.md](v2.2.7.md) |
| v2.2.6 | 2026-11-06 | Shared MCP Connections | [v2.2.6.md](v2.2.6.md) |
| v2.2.5 | 2026-10-30 | Worktree and Shell Mode Shortcuts | [v2.2.5.md](v2.2.5.md) |
| v2.2.4 | 2026-10-30 | Persistent Desktop Terminals | [v2.2.4.md](v2.2.4.md) |
| v2.2.3 | 2026-10-30 | Use Claude Code in OpenCode | [v2.2.3.md](v2.2.3.md) |
| v2.2.2 | 2026-10-29 | Image Generation by Default | [v2.2.2.md](v2.2.2.md) |
| v2.2.1 | 2026-10-29 | Keep Working Toward a Goal | [v2.2.1.md](v2.2.1.md) |
| v2.2.0 | 2026-10-27 | Create, install and share Desktop plugins (experimental) | [v2.2.0.md](v2.2.0.md) |

## Benchmark use

1. Read the version range between the last documented build and the new build.
2. For each entry, map it to a feature matrix row (core, experimental, client).
3. Confirm the feature in the live schema or client before marking it installed-verified.
4. Add new versions to this archive from the RSS feed; never edit old entries.

See [`../FEATURE-MATRIX.md`](../FEATURE-MATRIX.md) and [`../LATEST-FEATURES.md`](../LATEST-FEATURES.md).

