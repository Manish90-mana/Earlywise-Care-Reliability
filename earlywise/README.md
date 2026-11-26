<div align="center">

<img src="frontend/public/logo.png" alt="EARLYWISE logo" width="96" />

# EARLYWISE Care Reliability

**Co-Founded by Sivaratri Manish & Sai Naresh**

### MEDSKD Labs

*Healthcare Innovation · Digital Health · Screening-to-Care Reliability*

**Every actionable result gets an owner, a clock, and a verified ending.**

A reliability layer for screening programmes: it makes sure an abnormal result becomes documented care, and shows exactly where and why patients are lost along the way.

[**Live Prototype**](https://earlywisecare.vercel.app) &nbsp;·&nbsp; Future Health Challenge, Challenge 05: *Closing the Screening-to-Care Loop* &nbsp;·&nbsp; Team **MEDSKD Labs**

`Working full-stack prototype` &nbsp; `Synthetic data only` &nbsp; `Not a medical device`

</div>

---

## Founders & Team

EARLYWISE is a healthcare innovation project co-founded and developed under **MEDSKD Labs**, with a focus on improving screening-to-care reliability, patient follow-up, accountability, and healthcare workflow outcomes.

### Co-Founders

**Sivaratri Manish**  
Co-Founder, MEDSKD Labs  
Healthcare Technology · AI/ML · Project Development

**Sai Naresh**  
Co-Founder, MEDSKD Labs  
Product Development · Engineering

Both co-founders collaborate on the development and evolution of EARLYWISE, combining healthcare problem-solving, technology, product design, workflow reliability, and implementation.

### Project Information

| Category | Details |
|---|---|
| Product | EARLYWISE Care Reliability |
| Organization | MEDSKD Labs |
| Co-Founders | Sivaratri Manish & Sai Naresh |
| Project Type | Healthcare Innovation & Digital Health |
| Challenge | Future Health Challenge — Challenge 05 |
| Focus | Closing the Screening-to-Care Loop |
| Status | Working Full-Stack Prototype |
| Live Prototype | [earlywisecare.vercel.app](https://earlywisecare.vercel.app) |
| Data | Synthetic data only |
| Medical Status | Not a medical device |

---

## About This Repository

This is the public showcase of EARLYWISE. It contains the complete web front end (which runs on its own in Mock mode), the documentation, the API contract, the data model and the machine-learning evidence.

The **back-end implementation** (API, audit chain, scheduler, messaging, agent runtime) and the **trained model files** are kept in a private repository. Reviewers who need to inspect them can request read access by opening an issue.

---

## The Problem

Screening only saves lives if an abnormal result turns into care. In practice a result passes through laboratories, screening programmes, primary care, specialists and the patient, and the journey breaks **silently at the handoffs**: a patient is never reached, a referral never becomes an appointment, or nobody knows whose turn it is.

The gap is not a lack of data. It is a lack of three things at every handoff:

| Missing Today | Consequence |
|---|---|
| **A single accountable owner** | Cases wait unseen. Nobody is told that nobody is responsible. |
| **A clock** | Delays are discovered afterwards, if at all. |
| **A verified ending** | A case is "done" when someone stops looking, so programmes cannot say how many results actually became care. |

A fourth gap sits on the patient side: systems record *that* a patient dropped out, almost never *why*.

---

## What EARLYWISE Is

EARLYWISE applies reliability engineering to patient journeys. It does not diagnose, score a patient's clinical risk, or replace any clinical system. It sits across existing systems as the **accountability layer**, and measures one number honestly: of every 100 actionable results, how many ended in documented care or a documented human decision (the **Loop Closure Rate**).

### Three Signature Ideas

**1. Closure Guarantee**

A case ledger where every actionable result has exactly one accountable owner per stage, a service-level clock, and can only be closed by a clinician. The evidence for closure (attendance, care start, teach-back, contact attempts) is *derived by the server from its own records*, not typed in. The system itself can never close a case.

**2. Stall Reason Engine**

When a case stalls, the system asks the patient *why*, in their language and on their preferred channel, with tap-to-answer options. Each of nine reasons triggers a different, human-reviewed response, confirmed through teach-back. Over time this builds a consented, structured record of why people do not complete care.

**3. Leak Autopsy and Decision Latency Map**

A blameless, root-cause view of where loops lose patients, measured as the time between "information exists" and "someone acts on it" at each handoff. A recorded process fix is followed by a before-and-after leak rate, answering "did the fix work?".

---

## How a Case Moves

```mermaid
flowchart TD
    A["1 Result issued"] --> B["2 Patient notified"]
    B --> C["3 Patient acknowledged<br/>(teach-back)"]
    C --> D["4 Clinician reviewed"]
    D --> E["5 Confirmatory testing<br/>(where clinically required)"]
    E --> F["6 Referral made"]
    F --> G["7 Referral accepted"]
    G -->|"rejected: reason required"| F
    G --> H["8 Appointment booked"]
    H --> I["9 Appointment attended"]
    I --> J["10 Care started"]
    J --> K["11 Closed<br/>clinician sign-off + evidence"]
```

Each stage has one owner and a time limit by urgency tier. A clock turns to **Warning at 75%** (the owner is told) and **Breached at 100%** (supervisors are told; urgent cases enter a Human Escalation Queue). Skipping a stage needs a documented reason. Closed is terminal: a reopened loop becomes a new linked case.

### When a Patient Goes Quiet

```mermaid
flowchart TD
    S["Stall detected<br/>clock breach, no acknowledgement, or missed appointment"] --> A1["Attempt 1<br/>patient's preferred channel"]
    A1 --> Q{"Patient responds?"}
    Q -->|yes| R["Patient taps a reason"]
    R --> P["Owner alerted, reason-specific response proposed"]
    P --> D["Coordinator accepts, edits or overrides"]
    Q -->|no| W["Wait (24 h by default)"]
    W --> A2["Attempt 2<br/>other channel"]
    A2 --> Q2{"Still silent?"}
    Q2 -->|yes| H["Human Escalation Queue<br/>documented outcome"]
    Q2 -->|no| R
```

Every attempt, proposal and decision is an audit event.

---

## What Is in the Product

| Area | What It Does |
|---|---|
| **Ledger, queues and clocks** | One ledger of every open loop with owner, stage, clock status and urgency. Queues for unassigned, overdue, rejected, urgent, delayed and escalated cases. A **Referral monitor** shows each referral's wait against its limit. |
| **Verified closure** | Five closure types, each with required evidence. The Close action stays disabled until the evidence is complete. A **Documented-closure assurance** card shows closed-with-evidence versus closed-without-documentation (always zero by construction). |
| **Tamper-evident audit** | Every case event is written in one transaction to a SHA-256 hash chain with a server-side HMAC signature. The case stores the chain head, so truncation is detectable. |
| **Verifiable closure receipt** | A public `/verify/<code>` page re-checks a closed case's chain and signatures live and shows no names, contact details or free text. Auditors and patients can confirm a closure without access to the record. |
| **Patient experience** | A secure single-purpose **Patient Link**, a passwordless **My care** portal (email + one-time code), and a two-way **Telegram bot**. Patients see only their own cases, can change consent, rate confidence (1 to 5), ask a question, and press **Talk to a person** at any time. |
| **Promises and consultations** | Staff record a promise with an owner and a time; the scheduler marks it kept or missed, tells the patient and escalates. Questions on a case carry response clocks (4 h / 24 h / 72 h placeholders). |
| **Reminders and delayed results** | Rule-based reminders at 75% and 100% of a clock (second one on the other channel), appointment reminders, missed-appointment detection, and a "result ordered, still pending" clock with its own escalation. With no consent or no contact route, a message becomes a documented staff call, never a silent skip. |
| **Insight** | Decision Latency Map (median, p90 and leak rate per handoff), blameless Leak Autopsy library, fix-it loop, stall-reason insights, equity view by language and literacy, and an outcomes dashboard. All aggregates under five cases are suppressed. |
| **Retrospective Leak Scan** | Upload a CSV of past results and see where results were lost, handoff by handoff. It runs entirely in the browser; nothing is uploaded. |
| **Case Lab and simulated clock** | Create custom cases (four ready-made stories, a one-case form, or CSV import) and move a simulated clock forward to watch the engine react. The tracking engine is a pure function of (case, time), so the same case at the same moment always gives the same answer. |
| **Multilingual access** | English and Arabic built in with right-to-left layout, plus whole-site machine translation into 13 languages. Machine translation is clearly labelled as not clinically reviewed. |
| **Roles** | Six staff roles (coordinator, patient navigator, nurse, clinician, quality lead, administrator) with rules enforced in the data layer. Administrators see no patient data. No view or endpoint ranks individual clinicians. |

---

## Care Loop Agent

An agent that **proposes the next step for a stalled case; a person approves it.** It looks at a deliberately redacted fact sheet (no names, no contact details, no free text) and picks exactly one tool from a fixed set of six: message the patient, phone the patient, escalate to a clinician, nudge the case owner, ask a supervisor to assign an owner, or wait.

- Works fully **without any language model** (deterministic rules). A model, if configured, can only choose from the same allowed set and tailor wording.
- Urgent cases are always forced to a human; drafted patient messages must pass a safety check; every outbound action goes through the existing consent-checked services.
- The model path degrades safely: if a provider is down, slow, out of budget or returns something malformed, the rule-based plan is kept. Prompts and responses are never logged.
- Every decision (proposed, approved, edited, rejected) becomes one signed audit event. See [`docs/AGENT.md`](docs/AGENT.md).

---

## Interoperability

Each case can be exported as a **pseudonymous FHIR R4 bundle** (workflow data only, no direct identifiers). Deeper integration with screening, laboratory and referral systems is on the roadmap and is designed to start read-only.

---

## Humans Decide: Clinical Boundaries

EARLYWISE is built so that it **cannot** overreach.

- It handles screening *workflow*, not diagnosis. It never recommends treatment, and screening information is always labelled as not a diagnosis.
- Urgency tiers come from the originating screening programme; the platform does not assign clinical urgency.
- Automation may propose, flag and route. It **never closes a case** and never gives clinical advice.
- Urgent and ambiguous cases always go to a qualified human. "Talk to a person" is available at all times.
- The machine-learning service produces a *case attention score about a clock*, never a clinical risk score about a person.
- Prohibited uses: results, stall reasons and latency data must not be used for employment, insurance or disciplinary decisions, or to rank clinicians. The product contains no view that supports this.
- All SLA values are **placeholders** to be set through clinical governance. Nothing here is a regulatory claim.

---

## Privacy and Security by Design

- Minimum necessary data; patient contact details live in a separate record so analytics never touch them.
- Granular, revocable consent. Consent is re-checked immediately before every message, and revoking it is audited.
- Staff alerts carry a case ID and urgency only. Patient links and receipt codes are signed and carry no health data.
- scrypt password hashing, 15-minute access tokens, rotating refresh tokens with reuse detection, account lockout, rate limits on API, sign-in and public endpoints.
- Messages go through an outbox with retries and exponential back-off, so a provider outage never silently loses a message.

---

## Architecture

**[Open the interactive architecture](https://earlywisecare.vercel.app/architecture)**: hover or click any block to see what it does and which rules it keeps, or follow one case step by step from the first result to a closure anyone can verify.

A temporary **Mock | Real** switch lets the same front end run against either an in-browser synthetic engine (no backend needed) or the live API, so the product can be explored with or without infrastructure.

### Technology Stack

| Layer | Stack |
|---|---|
| Front end | React 18, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Framer Motion |
| API | Node.js, Express, TypeScript, Zod validation, Helmet |
| Data | MongoDB (replica set, transactions, append-only audit collection) |
| ML service | FastAPI; scikit-learn (TF-IDF + logistic regression), LightGBM with isotonic calibration and TreeSHAP |
| Messaging | Brevo (email), Telegram Bot API |
| Quality | Automated tests for the tracking engine, sandbox API and agent guardrails run in this repository; back-end suites live in the private implementation |
| Hosting (reference) | Vercel (web), Render (API and ML service), MongoDB Atlas |

---

## Evidence, and How Honest We Are

Everything below was measured on **synthetic data**. It shows the mechanism works, **not** that it improves real-world outcomes. That needs a prospective pilot.

| Claim | What We Can Say | What We Do Not Claim |
|---|---|---|
| **Stall-reason suggestion** from free text | Held-out macro-F1 0.90 against a 0.72 keyword baseline; a more conservative out-of-fold estimate is 0.63. Can abstain; the patient's own tapped reason always wins. | The test set was written by the same author, so 0.90 is optimistic. Mandarin coverage is weak and flagged. Non-English phrases are not native-reviewed. |
| **Case attention score** | Held-out AUROC 0.79 against 0.73 for elapsed time alone. | It learns the synthetic generator and must be re-validated on real data. |
| **Simulation** of loop closure | Deterministic, seeded, with every assumption visible and editable and a sensitivity table. | Only **1 of 20** parameters is literature-calibrated; 19 are placeholders. Depending only on how recovery is modelled, system closure ranges from about **73% to 98%**, so the headline simulated figure is **not** presented as a finding. |
| **Closure evidence** | Enforced by the server and checkable by anyone via the public receipt. | That any given programme's SLA values are clinically appropriate. They are placeholders. |

Model cards, evaluation reports and the data dictionary are in [`docs/ml/`](docs/ml/). No patient text, transcript or audio is ever logged by the ML service, and it calls no external LLM.

---

## Responding to Reviewer Feedback

The review team asked for custom test cases, a deeper follow-up and referral monitor, and documented closure for every case. [`docs/FEEDBACK_RESPONSE.md`](docs/FEEDBACK_RESPONSE.md) maps each request to what changed, where to find it in the app and the code, and a two-minute demo you can follow on the live prototype.

---

## Repository Structure

```text
earlywise/
│
├── frontend/
│   ├── public/
│   │   └── logo.png
│   └── ... Complete React application
│
├── docs/
│   ├── API_REFERENCE.md
│   ├── DATA_MODEL.md
│   ├── AGENT.md
│   ├── FEEDBACK_RESPONSE.md
│   └── ml/
│       └── Model cards, evaluation reports and data dictionary
│
├── backend/       Private implementation
├── ml-service/    Private implementation
│
└── README.md
```

The public repository contains the complete front end and documentation. The backend and trained model files are maintained separately in a private repository.

---

## Known Limits

**Known limits, stated plainly:** all patient, provider and result data are fictional; clocks run in UTC wall-clock time (service calendars and working hours are future work); whole-site translation is machine translation and not clinically reviewed; browser tokens are in `localStorage` in this prototype (production should use httpOnly cookies and a strict content security policy); the ML models are trained on synthetic data and are advisory only.

---

## Project Vision

EARLYWISE aims to strengthen the connection between screening, patient engagement, clinical review, referral coordination, and documented care.

By focusing on accountability, transparent workflows, follow-up reliability, and human-supervised automation, the project explores how digital health platforms can help healthcare teams identify and address gaps in screening-to-care pathways.

**Our vision at MEDSKD Labs is to build technology that makes healthcare workflows more accountable, transparent, and reliable.**

---

## License

Copyright (c) 2026 Sai Naresh and Sivaratri Manish (MEDSKD Labs). **All rights reserved.**

The code is public so reviewers can read and evaluate it. Copying, reusing, modifying or redistributing any part of it needs written permission from both co-founders. See [LICENSE](LICENSE). To ask for permission, open an issue in this repository.

---

<div align="center">

<img src="frontend/public/logo.png" alt="EARLYWISE logo" width="64" />

**EARLYWISE by MEDSKD Labs**

**Co-Founded by Sivaratri Manish & Sai Naresh**

*Healthcare Innovation · Prototype on Synthetic Data · Not a Medical Device*

[Live Prototype](https://earlywisecare.vercel.app)

</div>
