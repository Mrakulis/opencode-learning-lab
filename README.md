# OpenCode Learning Lab

[![CI](https://github.com/Mrakulis/opencode-learning-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/Mrakulis/opencode-learning-lab/actions/workflows/ci.yml) [![Sponsor](https://img.shields.io/badge/Sponsor-%E2%9D%A4-ea4aaa)](https://github.com/sponsors/Mrakulis)

Interactive learning app for OpenCode 2.4.6 plus the full evidence-backed guide library.

## Start the app

```powershell
node app/server.mjs
```

Open **http://127.0.0.1:4173**.

Stop it with **Ctrl+C** in that terminal (or close the window). Stopping the Lab only closes its own web server — your OpenCode server and sessions keep running, and leftover `lab-` state is cleaned up on exit. Set `LAB_QUIET=1` before starting to silence the startup line (and skip auto-opening your browser; `LAB_NO_OPEN=1` skips only the browser); if the port is already taken, the Lab says so instead of crashing.

**Sandbox mode (recommended first run):** `powershell -File .\start-lab-sandbox.ps1` starts a throwaway OpenCode server with its own temp home, database, config, and password, runs the Lab against it, and deletes everything on Ctrl+C (add `-Keep` to inspect). Your real sessions, config, and credentials are never touched; model lessons use the sandbox server (add a key inside the sandbox via **BYOK keys** if you want non-free models). Sandbox mode covers the web app; the desktop build always uses your shared service.

The app reads the live OpenCode server, covers all 207 API operations / 91 experimental operations, auto-grades safe labs, and keeps progress locally. See [`app/README.md`](app/README.md).

## Start with the docs

The Markdown source of truth is [`docs/opencode-api/README.md`](docs/opencode-api/README.md). It contains the learning path, feature matrix, changelog archive, and reference material the app renders.

## Safety

- The app binds to `127.0.0.1`.
- Browser API calls are read-only.
- Labs write only `lab-` state and clean it up.
- Model-call lessons require explicit confirmation.

## License & affiliation

Unofficial community learning project. Not affiliated with, sponsored, or endorsed by Anomaly or the OpenCode project. OpenCode is a trademark of its respective owner; this lab is an independent teaching aid that runs against a locally installed OpenCode. Official documentation: https://opencode.ai/docs

Licensed under the MIT License — see [LICENSE](LICENSE). Changelog texts in `docs/opencode-api/changelogs/` are reproduced from anomalyco/opencode under its MIT License; see `docs/opencode-api/changelogs/README.md`.

## Support

This lab is free and maintained in spare time. If it saved you time, you can support development via [GitHub Sponsors](https://github.com/sponsors/Mrakulis) — no amount is expected, and the app works fully without it.
