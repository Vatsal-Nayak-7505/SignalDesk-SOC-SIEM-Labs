# Understanding the SignalDesk backend

[Back to the project](../README.md)

## Start with the database

Open [the migration](../drizzle/0000_practice_workspaces.sql). Each profile has one row. The primary key identifies the profile, the revision counts successful saves, and the JSON document contains the full workspace. This keeps reads simple. A change to one goal rewrites the entire document.

With the local server running, visit [the workspace endpoint](http://127.0.0.1:8787/api/workspace). A fresh database returns the following response.

```json
{"user":"local-student","revision":0,"state":null}
```

Add a learning goal in the app. Wait for the save message and refresh the endpoint. Find your goal under `state.workspace.tasks`. To inspect the database without printing the notes, run this query in a SQLite viewer connected to `data/practice.sqlite`.

```sql
SELECT user_id, revision, length(workspace_json) AS characters
FROM practice_workspaces;
```

## Follow a save

1. [sync.js](../web/sync.js) caches a tab draft and waits 350 ms after an edit before sending a PUT request.
2. [worker.mjs](../server/worker.mjs) checks identity, origin, JSON content type, body size and basic state structure.
3. Revision zero requests an insert. Later saves update only the row matching both user ID and revision. Bound parameters supply the values.
4. A matching write increments the revision. A stale write returns 409. Download the draft before choosing to discard pending changes.

A minimal first PUT body looks like this. The browser supplies the matching Origin header and the client sets Content-Type to application/json.

```json
{"revision":0,"state":{"start":"2026-12-16","records":{},"activity":{}}}
```

| Status | Meaning |
| --- | --- |
| 200 | Read or save succeeded |
| 400 | Invalid JSON or unsupported workspace structure |
| 401 / 403 | Missing hosted identity or rejected origin |
| 405 / 415 | Unsupported method or content type |
| 409 | Another save changed the revision |
| 413 | Request exceeded 900,000 bytes |
| 503 | Workspace handler encountered a storage or processing error |

## Running safely

- **Local** — The runner binds to 127.0.0.1 and supplies one fixed identity. Anyone who can access that local service shares the profile. Stop the server before copying the SQLite file for backup.
- **Hosted** — Build the Worker, apply the migration once to a new D1 database and bind it as `DB`. The original hosting platform supplies sign-in. An independent deployment needs a trusted gateway that strips incoming identity headers and injects `oai-authenticated-user-id` only after verifying the session. Prevent direct access around that gateway and adapt the sign-in route in the client. Never expose the raw handler with a client-controlled identity.
- **Repository** — Keep personal data, environment files, credentials, generated output and database backups outside version control. The archive contains source and schema only. Hosting settings and existing account records remain separate.
