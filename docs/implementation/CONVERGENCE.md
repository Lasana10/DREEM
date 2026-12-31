# DREEM unified acceptance register · 31 December 2026
Baseline main 941db48. Preview 2363e25 retained separately. Original application remains authoritative. The existing requirements ledger and 31 December comparative audit remain cumulative. All entries below are pre-production.

|Mandate|Implementation and evidence|Open acceptance|
|---|---|---|
|1–5, 11, 20, 22|Original CommunicationsWorkspace and ProjectDesk use WorkingCopy for editable source preview, copy, text download and isolated print. Same publish and approval path. Clipboard fallback tested.|Authenticated mobile and desktop roles, class audience, school-specific publication controls, Word output and full visual convergence.|
|6–8, 10, 12–13, 26|Original guarded admission, learner OneFile and configuration retained. V4 evidence and intake functions remain preview only.|Approved update, source version and rollback across real memberships. External activation pending.|
|9, 21, 29|Field sheets use per-sheet working text, explicit JSON export and reopen, restore, copy and print. Blank templates only. Versioned shell falls back on server outages. Original teacher, gate and driver queues unchanged.|Real disconnected restart, sync conflicts, shared devices, camera and guardian tests. No new sensitive local store.|
|14–17, 24–25|Ten supplementary bilingual sheets retained. No new official curriculum claim.|Map authorised sources, verify question coverage, interventions, practice progression and staff development.|
|18–19, 23|Local project output separates scenarios from postings and approvals. Original finance custody preserved.|Assignments, budget approval through reconciliation, planning constraints and accounting review.|
|2, 27–28, 30–35|APEX doctor verified 23 sources. Reuse React, browser APIs, existing jsdom and cache. Zero new dependencies. No change to DB, secrets or providers.|No new language adopted without benchmark. Remaining work includes governance, regulatory review, authenticated staging, recovery, physical pilot and commercial acceptance.|

Run npm run check and node scripts/field-recovery.cjs. Local baseline with changes passed 240 tests across 65 files, lint, build and four static contracts. Build reports chunks above 500 kB. Field tests use JSDOM and simulated network responses. Browser and deployment evidence must be recorded separately. Revert application commit and redeploy prior build for rollback. Keep exported originals. Next verify field editing on staging, then exercise draft output with authenticated test roles and verify offline queues against isolated school records.

## Education and staging evidence
Cloudflare preview 35f16b30 built successfully at 209c1d236d4fb791e5fddc335f7016570ca06417. PR 91 targets main. Question Box now requires teacher alignment confirmation for the displayed variation, resets on variant/skill/language/range change and supports transferring the exact question, guide, answer, score, language and source into the original editable form. Changing an existing prompt's objective requires confirmation. Stale explicit selection no longer silently maps to the first available objective. Original independent review remains. Practice and question editor tests passed (11 across three files, including 240 generated combinations checked algorithmically). Coverage is limited to four supplementary skills. Manual edits still require teacher review. No official curriculum certification.

Browser acceptance extension · 35f16b30 live interaction verified sheet editing and switching with synthetic text. The Playwright check now attempts offline navigation, edit, download, reload, reopen, viewport overflow and online return for 320, 390 and 1280 px widths. Check the actual workflow conclusion before acceptance. A browser reload does not simulate a device power cycle.

## Establish · CSV reconciliation
The original LearnerMigrationPreflight accepts custom source columns for ID, full name and class. Manual mapping projects only these three fields, rejects repeated column selection and uneven rows, and invalidates stale comparisons. First valid records are visible for local review. Import rechecks the reviewer and active school against the comparison before the existing registry checks. Existing school RPC, explicit confirmation and 200-new-pupil limit retained. Tests use synthetic rows with reordered columns, leading zeros, quotes, omitted private column and changed mapping. Seven focused tests pass. No real records imported. This does not address server-side context races or implement updates, rollback, XLSX or document extraction.

## Cache rotation
Local full suite passed 243 tests in 67 files. Inspection of the built service worker at d72af2e identified a static cache key caused by a mismatched build marker. Restored the expected marker, made the build reject a missing marker and verified a content-derived key in dist/sw.js. Local production build and field recovery passed after correction. Use the subsequent deployment for offline acceptance.

## Search resource use
Workspace search now retains only the requested top results while scanning. Stable score and title ordering is preserved, including ties. Focused scale tests cover 10,000 records and invalid limits. No dependencies added. Latest staging and CI evidence should be checked against the branch head before release.

### Learner search handoff
Workspace search now opens the learner directory filtered by the selected learner's matricule or name. Directory requests ignore stale responses when the query changes. A component test covers the handoff and response ordering. Other record kinds still navigate to their workspace rather than a specific record.

### OneFile, contextual workflow and offline durability
Search now selects the exact admission or care record in the existing role-authorised workspace. If the selected record is absent, the decision form no longer substitutes another record. OneFile selection and response are committed together; late or mismatched responses cannot replace the currently selected learner. Related guardian, assessment and transport queries use only linked IDs, deduplicate references and skip empty relations. Mocked database and interaction tests cover those boundaries; the extra lookup phase trades one network round trip for bounded data transfer and reduced exposure of unrelated records. No RLS or database changes.

Offline writes now acknowledge transaction completion, reject transaction aborts and emit replay receipts only after local removal commits. Blocked, conflicting and quarantined operations are not automatically resubmitted; review or an authorised correction remains necessary. Tests model transaction abort and quarantine with an IndexedDB stub. Browser/device persistence, cross-tab concurrency and actual server reconciliation remain open. Prior staging is recoverable by redeploying the previous build. No production mutation or new dependencies.
