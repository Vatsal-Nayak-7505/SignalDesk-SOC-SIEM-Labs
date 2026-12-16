# SignalDesk · SOC SIEM Labs

**28 guided investigations · 4 learning stages · 1 persistent analyst workspace**

SignalDesk helps aspiring SOC analysts practise a decision they face on every alert. What does the evidence establish, and what should you check next? Work through synthetic security events, compare your reasoning with a model assessment, and keep investigation notes alongside your progress.

[Quick start](#quick-start) · [First investigation](#first-investigation) · [Backend guide](docs/BACKEND.md) · [Source map](#source-map)

## Quick start

Use **Node.js 24** with built-in SQLite. The project has zero third-party runtime dependencies.

1. Extract the archive and open the folder containing `package.json` in VS Code.
2. Open **Terminal → New Terminal** and run the following commands.

```sh
node --version
node scripts/local.mjs
```

3. Open [SignalDesk on your computer](http://127.0.0.1:8787). Keep the terminal running. Press **Ctrl+C** to stop.

The local server builds the app automatically. Restart it after changing the source. Opening the HTML directly skips the backend.

> **Local mode** uses a single practice profile. Messages mentioning an account refer to the local SQLite file in this mode. No cloud login is required. Keep this server on your own computer and use synthetic data only.

## First investigation

Open **Exercises → Your first SIEM investigation**. Which two events belong together?

```text
09:12:04 auth01 sshd user=maya src=192.0.2.14 result=failure
09:12:18 auth01 sshd user=maya src=192.0.2.14 result=success
09:12:25 auth01 sshd user=lee  src=192.0.2.30 result=success
```

<details>
<summary>Review the analyst's assessment</summary>

Maya’s two events share a host, account and source address. The second attempt succeeded 14 seconds after the first failed. Lee’s login comes from another address and uses another account.

A mistyped password could explain this sequence. Check Maya’s device history and MFA result before escalating. Record the timeline, uncertainty and next check under **Log analysis → Add investigation**.

</details>

## Learning path

| Cases | Focus | Practice outcome |
| --- | --- | --- |
| 01–07 | SIEM fundamentals | Identify event sources and group related records. |
| 08–14 | Log analysis | Reconstruct a timeline across sources. |
| 15–21 | Alert triage | Explain a priority decision and identify missing evidence. |
| 22–28 | Incident response | Document recovery checks and prepare a shift handoff. |

The dashboard tracks activity. The roadmap supports editable goals and deadlines. The study hub links to further reading. All cases use simulated events. Live telemetry collection and automatic detection are outside the scope of this lab.

## How progress is saved

```mermaid
flowchart TD
    A[Browser workspace] --> B[GET or PUT /api/workspace]
    B --> C[Worker handler]
    C --> D{Storage binding}
    D -->|Local| E[Node SQLite adapter]
    D -->|Hosted| F[Cloudflare D1]
    C -->|Stale revision| G[409 Conflict]
    G --> H[Download draft or reopen saved copy]
```

Each save includes the last known revision. If two tabs edit the same workspace, the older save cannot silently overwrite the newer one. [Trace a save from JavaScript to SQL](docs/BACKEND.md).

## Source map

| File | Responsibility |
| --- | --- |
| [web/cases.js](web/cases.js) | Case evidence, questions and model assessments |
| [web/app.js](web/app.js) | Dashboard, navigation and lessons |
| [web/workspace.js](web/workspace.js) | Learning goals and investigation records |
| [web/sync.js](web/sync.js) | Draft recovery, saving and conflict handling |
| [server/worker.mjs](server/worker.mjs) | Workspace API and static asset responses |
| [drizzle/0000_practice_workspaces.sql](drizzle/0000_practice_workspaces.sql) | Database schema |
| [scripts/local.mjs](scripts/local.mjs) | Loopback HTTP server |
| [scripts/database.mjs](scripts/database.mjs) | Local SQLite implementation of the database calls |
| [tests/workspace.test.mjs](tests/workspace.test.mjs) | API behaviour and persistence checks |

## Development

```sh
node --test
node scripts/build.mjs
```

Tests use temporary in-memory databases. The build embeds the web files into `dist/server/index.js`. The hosted Worker needs a trusted authentication gateway and a D1 binding. GitHub Pages alone cannot run this backend.

## Project owner

**[Vatsal Nayak](https://www.linkedin.com/in/vatsal-nayak-021273331/)** · B.Sc. IT (Cybersecurity), Ganpat University  
Career focus — SOC analysis and incident response
