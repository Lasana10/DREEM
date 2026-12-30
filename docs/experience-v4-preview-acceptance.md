# DREEM V4 — experience validation, 30 December 2026
Parent: V3 preview checkpoint 1535470018b3fdd38848946534eb82b78b0fab5c; branch preview/experience-validation. This is a reversible separate preview, not a production release or comprehensive institutional acceptance. Existing V3 remains intact. V4 has separate fictional localStorage/IndexedDB/cache names. No database migrations, credentials, provider calls, production edits, or additional expenditure.

## Implemented and local evidence
- Role-native V3 workspaces retained; grouped navigation, context links, local work queue, cross-role requests/acceptance/evidence/rework, quick action/search.
- Establishment: structure/class/person readiness, mapped incremental CSV and XLSX register flow, preview/add-only with same/conflict/duplicate/invalid decisions; no silent overwrite. No actual account invitation.
- OneFile: local source preservation with SHA-256 and browser IndexedDB, original view/download, working text/versions, links, role-scoped visibility, independent review, editable document output. Text, CSV, XLSX, DOCX and PDF text extraction; image OCR only if device implements TextDetector, otherwise manual transcription. Do not use real personal records in this rehearsal.
- QR: genuine local encoding, purpose/expiry/revocation, manual reference, native browser camera/image capability where available, independently recorded checks. Guardian requires separate human identity/current authority and never triggers child release. Offline guardian hold.
- Projects/facilities: retain V3 project and financial workflows; asset custody/condition, quantity estimate with assumptions, cash scenario calculation, evidence and work handoffs. No actual expenditure/payment or external messaging.
- Education: retain V3 question studio and existing variations; exact multi-objective paper/guide version, human-authored questions and independent moderation; V4 examples clearly supplementary, not official curriculum. Three original practical learning exercises with local attempt/explanation evidence. Official national curriculum must be obtained and verified; sample does not imply full grade coverage.
- Offline shell: scoped service worker for V4 only; local data, no cross-device synchronization. Lazy PDF parser may need first online use. Browser/device availability and storage limits apply.

## Executable verification
- node scripts/experience-v4-test.cjs — 9/9 deterministic tests (intake safety/idempotence, evidence scope/version, QR expiry/revocation/purpose/hold and human decision, handoff, planning, arithmetic, asset).
- node scripts/experience-v4-ui-test.cjs — JSDOM (not full browser) 450 role-language route render checks, 17 roles, mapped import, local human QR check, OneFile version/role filtering, handoff complete/close, paper moderation, learning exercise. Canvas rendering stubbed for this harness.
- python scripts/experience-v4-qr-test.py — independent ZBar decoding of generated test matrix with Pillow (optional locally installed test tools).
- python scripts/build-experience-v4.py — deterministic assembly from unchanged V3 plus V4 sources. PDF.js 5.6.205 and QR encoder use previously available licensed code (licenses beside assets).
- Production authenticated RBAC/database RLS, synchronized cross-device original storage, ingestion rollback/corrections, device camera/OCR, official curriculum, school-specific controls and real accounting/legal/safeguarding acceptance, full integrations, broader workflow/accessibility and physical pilot testing remain unverified/incomplete. No production claim.
