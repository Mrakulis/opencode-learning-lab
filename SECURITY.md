# Security policy

## Reporting a vulnerability

Please report suspected vulnerabilities privately via GitHub's private vulnerability reporting on this repository (**Security → Report a vulnerability**). Do not open a public issue for security reports, and do not include secrets (API keys, service passwords, session transcripts) in any report.

## Supported versions

Only the latest `main` is supported, on a best-effort basis. Security fixes land in documentation/code updates rather than backported releases.

## Scope notes

- The web app binds to `127.0.0.1` only. Do not expose it to a network: it proxies authenticated access to your local OpenCode server.
- API keys entered in **BYOK keys** are forwarded to your local OpenCode server's credential vault and are never stored, logged, or displayed by the Lab. Prefer revoking and rotating any key that may have been shared.
- Guide 02 covers safe exposure of the OpenCode server itself (loopback by default; think carefully before binding beyond it).
