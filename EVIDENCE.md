# CareerFlow local evidence pack

## Feedback iteration · 1 January 2027

Local clock checkpoints were 14:56:22 +05:30 during source inspection and 14:57:59 +05:30 after final tests. Same Codex session and local environment. No estimate of effort or elapsed development time.

| Stage | Work and verification |
|---|---|
| Understand | Owner asked to see exactly which records support each dashboard total and to verify updates after edits and imports. |
| Plan | Use one membership rule per total. Clear competing filters, retain the selected view on data changes and restore focus on return. |
| Build | core.js shares contributor predicates with stats. index.html and app.js provide keyboard-operable cards, labeled evidence, an empty state and a return control. styles.css stacks rows on phones. |
| Test | 22/22 Node tests passed. Syntax checks passed for app.js and core.js. Chrome passed on index.html and the single-file build. See test-results.txt and browser-results.txt in that order of browser runs. |
| Review | Demo references matched applications BF-201, ND-101, SW-801, interviews BF-201, proposals CA-501, JB-601 and confirmations JB-601. Closing BF-201 reduced interviews from one to zero while applications stayed at three. Import restored BF-201 in place and added fictional DC-421 to proposals and confirmations with distinct notes. Checked mobile editing at 390 px, register width at 320 px and keyboard return. |
| Document | README.md explains overlapping totals and filter behavior. REVIEW.md records checks and privacy considerations. |
| Ship | Generated and exercised dist/CareerFlow.html locally. No publication, push or contest submission. |
| Automate | tests/core.test.cjs checks IDs through edits and backup restoration. tests/browser-smoke.cjs exercises the source and, with --release, the standalone build. No hosted CI run claimed. |

## Windows session on 1 January 2027

Codex (GPT-6 per session instructions). Exact model variant and reasoning effort unavailable. Recorded local clock observations include 14:52:50 +05:30 during baseline testing and 14:54:36 +05:30 after the paired browser runs. These are checkpoints, not a session duration. The assistant performed these checks. The owner subsequently requested clickable totals, evidence references, mobile controls and reconciliation after edits and imports.

| Stage | Work and evidence |
|---|---|
| Understand | Cloned the local bundle at 640e7f8 with seven commits. Read AGENTS.md, README.md and the inherited evidence below. Employment and consulting evidence must stay distinct. |
| Plan | Establish the baseline, fix reproducible failures, verify the offline release, then use owner feedback to choose a feature. |
| Build | 6346f36 normalizes CRLF before embedding scripts and anchors the hidden Actions heading to its scroll container. |
| Test | Windows Node v24.24.0 initially passed 20/21. The standalone file retained script references. Playwright initially failed to resolve. Used the local runtime via NODE_PATH and Chrome via CHROMIUM_PATH. Chrome reached the mobile assertion and failed. After fixes 21/21 passed. Baseline logs are preserved at 5fa9d20. |
| Review | Playwright 1.62.1 with headless Chrome 159.0.8154.113 tested 1440×1000 and 390×844. Measured document width falling from 742 to 390 CSS pixels at phone width. Mobile screenshot inspection still showed horizontal scrolling within the table. No physical phone or assistive technology tested. |
| Document | Updated README.md and REVIEW.md. Results files now describe local runs. Original logs remain in 640e7f8. |
| Ship | Built dist/CareerFlow.html locally and tested it from disk. No push, publication or submission. |
| Automate | Extended tests/browser-smoke.cjs with --release and an export/reset/import round trip. Existing GitHub workflow was not run. |

## Inherited record from 640e7f8

# Build evidence — CareerFlow prototype

**Important:** This is an honest, assistant-produced prototype evidence log, not an official or complete Codex Evidence Pack. The owner’s individual work, review, test execution and actual Codex chats/models/reasoning settings must be documented from their own session. Do not claim the owner completed a stage or earned the reward from this file.

## Project objective

Executive applicants and independent consultants may track leads, drafts, actual submissions, interviews, proposals and engagements across many channels and confuse these counts. CareerFlow uses explicit status and evidence fields, a single deduplicated register and a next-action view. Success criteria: offline runnable application, no personal sample data, accurate separated counts, duplicate prevention, validated backups, reproducible tests and a versioned source history.

## Eight lifecycle stages

| Stage | Actual prototype work | Evidence / outstanding |
|---|---|---|
| Understand | Defined the distinction between opportunities, verified applications, consulting proposals and engagements; prioritized privacy and follow-ups. | README.md; initial local commit. Owner to describe their own problem and intent. |
| Plan | Chose static HTML/CSS/JavaScript, localStorage, pure shared validation logic, and dependency-free Node tests. | AGENTS.md and README.md; owner to review and confirm requirements. |
| Build | Implemented responsive interface, type/status/date/search filtering, CRUD, evidence rules, duplicate checks, JSON backup/restore and reset. | index.html, styles.css, app.js, core.js, git history. |
| Test | Ran 21 Node tests successfully; randomized test executes 100 deterministic cases; wired entrypoint in a minimal DOM contract and verified standalone HTML embeds syntactically valid scripts. JavaScript syntax checked. | test-results.txt; tests/; browser smoke test attempted but failed before any page loaded because the Chromium executable is missing. |
| Review | Reviewed privacy risks, evidence semantics, non-destructive validation, no raw HTML insertion; documented limitations. | REVIEW.md; not an independent reviewer certification. |
| Document | Wrote runnable instructions, testing instructions, privacy notes and contributor guidance. | README.md, AGENTS.md, EVIDENCE.md, REVIEW.md. |
| Ship | Generated standalone HTML and local versioned source archive/repository bundle. | Runnable artifacts; no public URL or GitHub repo created. Owner must test and publish after approval. |
| Automate | Added a GitHub Actions workflow for Node tests and reproducible standalone HTML build script. | .github/workflows/test.yml, scripts/build-release.cjs. Workflow is authored, not executed in GitHub CI. |

## Test environment and results

Cloud execution environment: Node.js v24.24.0, Git 2.56.1, Python 3.12.16. No installation was performed. Tests use Node’s built-in test runner. The optional browser test discovered Playwright, but `/usr/bin/chromium` is a wrapper for an absent binary, and the default Playwright browser is absent. No browser smoke checks or screenshots are claimed. In-memory DOM contract test is not a real browser substitute.

Run:
```sh
node --test tests/*.test.cjs
node --check core.js
node --check app.js
node scripts/build-release.cjs
```

## Session provenance and missing contest-specific fields

- Implementation assistance: one assistant task in a cloud workspace instructed by the coordinating Dot on 1 January 2027, using fictional data only.
- Exact model identity, model reasoning effort, per-response token counts, and complete user-owned Codex conversation transcript were **not available** to this assistant. Do not infer or manufacture them.
- Local commits record genuine incremental file changes; see `git log --oneline --reverse` after cloning the supplied local bundle.
- Owner must independently review/test using their own Codex session, verify official challenge eligibility for assisted work, record their real prompts/outputs/timestamps/model and effort shown in their session, and add actual screenshots/test evidence.
- Public GitHub repository, public release URL and final challenge submission are **not completed**. Owner should review the entire source/commit history/evidence for privacy, and publish only if the official rules permit and they approve.
