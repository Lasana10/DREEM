# DREEM requirements ledger

This ledger distinguishes product implementation from connection, verification and production proof. A capability is never marked production-proven merely because code or schema exists.

| ID | Capability | DREEM implementation state | Remaining production evidence |
|---|---|---|---|
| DREEM-FINANCE-001 | Verified Money Trail | Payment identity, protected recording, allocation, receipt, confirmation token, cashier custody, independent review, deposit and settlement screens/commands implemented | Apply/verify migrations on DREEM production; complete bursar → accountant → family E2E with real school evidence |
| DREEM-FINANCE-002 | Provider-neutral payment rails | Rail catalogue, authority-controlled school configuration UI/RPC, merchant-reference validation and provider-neutral collection model implemented | Configure real school merchant accounts; implement/verify each official provider's signed callback contract with sandbox/live credentials |
| DREEM-FINANCE-003 | Cash chain of custody | Cash collection, till closure, independent review, approved-cash selection, deposit batch and independent settlement confirmation have operational screens and database commands | Real two-person cash-office proof on production data |
| DREEM-FINANCE-004 | Parent payment witness | Expiring one-time acknowledgement RPC, public no-login confirm/dispute page, durable SMS acknowledgement-link dispatch and provider retry state implemented | Configure DREEM_APP_URL and SMS provider; prove sent → confirm/dispute → finance evidence end to end |
| DREEM-ACCESS-001 | Institution and role isolation | Institutional positions/scopes, legacy migration bridge, explicit-zero authority preservation, family self-service separation and position access preview implemented | Apply/verify migrations; run cross-school and every-role RLS matrix on the DREEM production project |
| DREEM-OFFLINE-001 | Offline-resilient operations | IndexedDB outbox, scoped replay, payload digests, retry/backoff, idempotency dedupe and conflicting-evidence rejection implemented for supported offline commands | Device disconnect/reconnect tests, duplicate replay test and conflict-resolution browser proof. Final money settlement remains server-authoritative rather than silently finalizing offline |
| DREEM-ACADEMICS-001 | Verified academic delivery | Teaching ownership, timetable controls, lesson plans, assessment moderation, report snapshots and role-native academic workspaces implemented; automated quality gate covered | Two-person author/reviewer browser proof plus family report access on production |
| DREEM-TRANSPORT-001 | Consent-controlled school transport | Guardian consent, routes/stops, vehicles/drivers, assignments, dispatch, Driver workspace, journey events, pickup-circle authorization and Gate verification implemented | Transport-manager/driver/family/gate role matrix and a live journey proof |
| DREEM-NOTIFY-001 | Durable communications | Announcement delivery queue, Resend email adapter, provider-neutral SMS/WhatsApp webhooks, authority-aware dispatcher and worker trigger implemented | Provider credentials and real delivery receipts on DREEM production |
| DREEM-BACKUP-001 | Multi-lane school backup | R2/B2 signed S3 snapshot + restore checks and real OneDrive Microsoft Graph snapshot transfer implemented; job evidence stored in backup_jobs | Configure DREEM worker credentials, R2/B2/OneDrive destination credentials and execute/restore-test real school snapshots |
| DREEM-PROD-001 | Isolated production foundation | Repository and deployment configuration point to DREEM Supabase project `vlukkucwtfmfgpzvjyvd`; TSIDEK references removed from production runbooks/configuration touched by deployment | Connect that DREEM project to the available Supabase tooling, run migrations/advisors, deploy Edge Functions and complete production browser verification |
| DREEM-WORKER-001 | Integration worker | Current worker code includes backup adapters and notification dispatcher delegation | Render production is behind repository history and must be redeployed from current `main`, then health/integration endpoints verified |

## Release vocabulary

- **Vision** — agreed outcome only.
- **Implemented** — code/schema exists and passes repository quality gates.
- **Connected** — required live infrastructure and credentials are configured.
- **Verified** — automated and role-based end-to-end checks pass against the intended environment.
- **Production-proven** — the live deployment completed the workflow with controlled real-world evidence.

## Release rule

A workflow is not finished merely because CI is green. DREEM production certification requires an identifiable owner, state transition, handoff, timestamp/audit evidence, positive authorization test, negative authorization test and—where an external provider is involved—provider evidence.

## Graceland continuation · 22 December 2026

Baseline ba2d079 (driver scope, PR 89). Branch dreem/pilot-production. Use this ledger for subsequent batches. Inputs include the 18 December Graceland–DREEM Acquisition and Pilot Register and the 32-section continuation mandate. The prior 21-section discussion was not independently recovered in full. Preserve all earlier gates above.

| Area | Implemented in this branch | Evidence still needed |
|---|---|---|
| 6, 26 | CSV preflight rejects ambiguous aliases and repeated new names. Prioritises conflicts before clipping displayed issues. Existing verified new-pupil RPC unchanged. | Authenticated replay and cross-school denial. Review changed records manually. No automatic overwrite, rollback, Office, PDF or OCR pipeline added. |
| 7–12 | Question bank teacher form uses active assigned objectives. Two maths and two reading templates, 240 bilingual variants in total. E04/E06 support prompts use teacher-selected evidence. Drafts reuse moderation and approved paper snapshots. No pupil information leaves the form for generation. | Heads verify class, subject, source page, year and translation. Selection is manual. Duplicate warning covers loaded items only. No persisted intervention or delayed check yet. Verify independent review, edits and exact saved guide with two accounts. |
| 13–19, 23–25, 29 | Teacher Home links ten public, blank bilingual print sheets in field.html. Includes guided play, paired work, home task, coaching, visit log, facilities round, project finance worksheet and evidence review. Camera policy allows same-origin user permission requests. | Local procedure approval and physical rehearsal. Test actual scanner and visitor controls. Templates confer no authority. Project workflow, role assignments, reconciliation, policy execution and OneFile history remain open. |
| 21, 25 | Versioned service worker caches entry assets and resources, keeps private navigations out of the home cache, detects missing entry assets. | First installation needs connectivity. Verify Cloudflare redirects, update across releases, authenticated queue replay and offline gate denial on devices. |
| 1–5, 20, 22, 27–28, 30–32 | Existing React/Vite, Cloudflare and dedicated Supabase design retained. No new runtime dependencies, secrets, database changes or paid calls. | Role-native UX, full localisation, opportunities, provider contracts, live permissions matrix, legal review, deployment and institutional outcomes remain open. |

Academic source catalogue for review: [eBASE Cameroon](https://ebaselearning.org/resources/curriculum-policy-documents) lists Class 1–2, 3–4, 5–6 and Niveau 1, CE1–2, CM1–2. Verify editions and nursery sources with both heads. All new activities are supplementary. Do not publish identifiable records on these public sheets.

Repeat with npm ci and npm run check. For controlled browser proof run python scripts/field-offline-smoke.py with Playwright, Chromium (CHROMIUM_PATH) and pdftotext. Synthetic checks only. Keep the large entry chunk under review.

Next engineering step: use the current approved outcome ID and existing academic follow-up record to persist independent, assisted, absent or unobserved evidence with review date and correction history. Verify assignment and institution isolation with synthetic roles before connecting OneFile. Keep approvals separate from teaching prompts. Record median preparation time, absent count and independent delayed task results before deciding whether to expand.

Controlled evidence on 22 December: npm run check passed (234 tests, lint, UX, realism, convergence, PTA, TypeScript and Vite). Chromium passed server shutdown, cached sign-in, 360/768/1280 px sheet widths, ten A4 pages, single pupil sheet without staff guide and missing-script fallback. Main bundle 919 kB before gzip. Production root returned DREEM HTML only. No authenticated or field acceptance.

### Continuation from 376c88d · PR 90

- Release dependency audit failed remotely for React Router and ws. Updated the locked versions. Local production audit returned zero vulnerabilities. Development tooling requires separate review.
- Care now appends optional active class objective ID, observation and editable action to the existing learning support case summary or progress note. Review date required when used. Existing case authority applies. Controlled component test covers assisted response and missing date. Verify real school role isolation and OneFile retrieval before claiming live evidence. Structured longitudinal reporting and year-specific mapping remain open.
- Action Centre finance users can compare quotes and simulate budgets with outstanding obligations and receipts. Validated local JSON drafts and iCalendar export. Test cases cover malformed imports, negative balances and calendar escaping. No server approvals, spending, settlement or provider delivery. Next connect validated drafts to scoped project membership, versioned decisions and existing financial evidence.
- Full original acceptance gates remain open until separately verified. No database changes in this revision.
