# OpenCode Learning Lab

Interactive learning app for OpenCode 2.4.5 plus the full evidence-backed guide library.

## Start the app

```powershell
node app/server.mjs
```

Open **http://127.0.0.1:4173**.

The app reads the live OpenCode server, covers all 205 API operations / 89 experimental operations, auto-grades safe labs, and keeps progress locally. See [`app/README.md`](app/README.md).

## Start with the docs

The Markdown source of truth is [`docs/opencode-api/README.md`](docs/opencode-api/README.md). It contains the learning path, feature matrix, changelog archive, and reference material the app renders.

## Safety

- The app binds to `127.0.0.1`.
- Browser API calls are read-only.
- Labs write only `lab-` state and clean it up.
- Model-call lessons require explicit confirmation.
