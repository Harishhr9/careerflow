# CareerFlow
## Executive career & consulting tracker

An offline-first, privacy-conscious mini-app for tracking senior career opportunities and consulting leads. It brings scattered applications, referrals, proposals and follow-ups together without inflating the count of verified submissions.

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
