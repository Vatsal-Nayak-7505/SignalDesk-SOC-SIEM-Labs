# SignalDesk • SOC SIEM Labs

**28 guided investigations for entry-level security operations analysts.**

SignalDesk is a local practice lab for reading synthetic security events, deciding whether an alert needs escalation and writing a handoff another analyst can use. Each case provides timestamped evidence, investigation questions and a model assessment.

[Case library](SOC-SIEM-Labs/web/cases.js) · [Backend guide](SOC-SIEM-Labs/docs/BACKEND.md) · [Full project guide](SOC-SIEM-Labs/README.md)

## Run the lab

Use **Node.js 24 or newer** with built-in SQLite. From the repository root, run

```sh
cd SOC-SIEM-Labs
npm start
```

Open [SignalDesk](http://127.0.0.1:8787/). The server builds the app on startup. No third-party packages or cloud login are required. Press **Ctrl+C** to stop it.

## First investigation

Open **Exercises → Your first SIEM investigation**. Three SSH events appear on the same host. Which two belong together, and what would you check before escalating?

<details>
<summary>Review the evidence and a sample analyst note</summary>

| Time | Account | Source | Result |
| --- | --- | --- | --- |
| 09:12:04 | maya | 192.0.2.14 | Failure |
| 09:12:18 | maya | 192.0.2.14 | Success |
| 09:12:25 | lee | 192.0.2.30 | Success |

**Analyst note** — Maya signed in to `auth01` 14 seconds after a failed attempt from the same address. Lee’s event involves a different account and source. A password typo could explain Maya’s sequence. Check device history and any available MFA records before deciding whether to escalate.

</details>

Save your reasoning under **Log analysis → Add investigation**. Include what happened, what remains uncertain and the next check.

## Learning path

| Cases | Focus | Example task |
| --- | --- | --- |
| 01–07 | SIEM fundamentals | Identify an event source and spot missing fields. |
| 08–14 | Log analysis | Reconstruct a VPN session and deduplicate forwarded events. |
| 15–21 | Alert triage | Review an MFA rejection and justify a priority decision. |
| 22–28 | Incident response | Verify containment and brief the next shift. |

## Implementation and checks

The HTML, CSS and JavaScript interface includes a dashboard, editable study goals and investigation notes. The [Node.js server](SOC-SIEM-Labs/scripts/local.mjs) saves a single local profile in `data/practice.sqlite`. Keep the lab local and use synthetic data only. The cases are bundled examples with no live SIEM connection.

Run `npm test` in the application folder to check workspace persistence, user isolation, conflicting edits and input validation.

## My role and learning

I’m **Vatsal Nayak**, the student developer behind SignalDesk. I organised the lab around the decisions I want to practise for a SOC Analyst L1 role. The first case illustrates a habit I’m building throughout the project — record the evidence, consider a benign explanation and identify the next piece of information that could change the decision.
