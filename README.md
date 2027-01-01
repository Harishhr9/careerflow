# CareerFlow
## Executive career & consulting tracker

An offline-first, privacy-conscious mini-app for tracking senior career opportunities and consulting leads. It brings scattered applications, referrals, proposals and follow-ups together without inflating the count of verified submissions.

**Core differentiator:** a lead, referral or drafted CV never counts as a submitted job. An application only contributes to the employment KPI when submission evidence exists; consultant proposals and confirmed engagements have separate evidence fields and totals. Closed records preserve their historical evidence for truthful reporting.

**Run:** Unzip the release and open `index.html` in a recent desktop browser. No installation, sign-in, backend or internet connection is required.

- Filter by employment / consulting, status, next-action urgency or search text.
- Add and edit opportunities, record a reference and a next step, and mark verified applications or confirmed consulting engagements with an evidence note.
- The dashboard separately counts employment submissions, interview pipeline, consulting proposals and confirmed consulting engagements.
- Company + reference are unique regardless of case or redundant spaces.
- Store records in the current browser using localStorage when supported. Export your backup as JSON; import restores the entire set after validation. The sample records are fictional.
- Use the "Reset demo" control to restore the original fictional records. Confirm destructive actions. Back up any real records first.

### Run tests
```sh
node --test tests/*.test.cjs
```

Optional browser smoke test (requires locally installed Chromium and Playwright; no application dependency):
```sh
node tests/browser-smoke.cjs
```

### Privacy and limitations
No analytics, network calls or third-party resources. The app does not send messages, submit applications or provide financial/legal advice. Local browser data is **not encrypted** and may be accessible to other users of the same browser profile. Backups can contain whatever you entered; review before sharing. Browser file-origin persistence varies; use export/import as a backup. No account sync. Browser smoke tests on this system do not establish universal device support. See EVIDENCE.md for documented work and outstanding competition submission evidence.

### Standalone build and repository history
```sh
node scripts/build-release.cjs
```
This creates `dist/CareerFlow.html`, an offline single-file release. The supplied local Git bundle can be cloned without a network connection:

```sh
git clone CareerFlow-history.bundle CareerFlow-repo
cd CareerFlow-repo
git log --oneline --reverse
node --test tests/*.test.cjs
```

Public GitHub setup and challenge submission are not performed by this prototype. Review the source and commit history first. Only if you decide to publish, create a new public repository using your own signed-in GitHub account, add its verified URL as a remote, and push the branch. Validate the runnable release in your own browser and create an actual public release URL. Document your own Codex steps accurately; do not pass this assistant's work off as your individually completed challenge evidence.

### Browser regression checks

Use a test environment where Node can resolve Playwright. Set CHROMIUM_PATH to your local Chrome or Chromium executable if needed. From the repository root run

```sh
node tests/browser-smoke.cjs
node scripts/build-release.cjs
node tests/browser-smoke.cjs --release
```

Each run uses an isolated browser context with fictional records. It writes ignored desktop and mobile screenshots locally. The release check opens the generated HTML directly from disk.

### Check a dashboard total

Select any of the four pipeline cards to see its full list of contributors. This clears previous search and filters. Each row shows the opportunity reference and the relevant evidence note. Use **Return to overview** to restore the full register and move keyboard focus back to the card.

An interview or offer also counts as a verified application. Closing it removes it from the interview pipeline while preserving the application receipt. Consulting proposals and confirmations show separate evidence. A confirmed engagement can exist without a proposal. Totals can overlap, so adding them together does not give the number of unique opportunities.
