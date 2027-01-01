# Review and acceptance checklist

## Implemented and checked

- [x] Separate evidence-based metrics for employment and consulting.
- [x] Validation for status/type combinations, identifier duplicates, impossible dates, and due date without a next action.
- [x] User-entered strings rendered using textContent, not raw HTML. Tests check literal preservation.
- [x] Backup import parses, validates the entire document before replacement, and prompts before changing local data.
- [x] Reset and delete require confirmation.
- [x] No application runtime dependencies or external asset/network calls in the source markup.
- [x] Unit and entrypoint contract checks run successfully.
- [x] Automated Chrome interaction on Windows, including form errors, reload and backup restore. See EVIDENCE.md.
- [ ] Test keyboard navigation, form errors, import/export and browser persistence in owner’s real browser.
- [ ] Inspect working layout on mobile and desktop; browser-specific storage is not guaranteed.
- [ ] Owner’s individual Codex validation and contest evidence, GitHub publication, hosted/release URL and final submission.

## Known tradeoffs

This is a client-only prototype, deliberately avoiding account, backend, synchronization and external integrations. Browser-local data and exported backups are not encrypted. Evidence fields are user assertions, not independently verified application or contract receipts. No job or project is accepted by the app. If localStorage fails it continues in memory, warns the user and enables export. The date model uses local calendar days and ignores closed or delivered records for active follow-ups. The UI has a responsive design and semantic labels, but actual assistive-technology testing remains outstanding.

## Dashboard review

- [x] Compared exact demo references for each total against expected lists. Checked historic application evidence and separate proposal and confirmation notes.
- [x] Verified a mobile edit to zero, live backup replacement, keyboard return and focus restoration. Checked the register at 390 and 320 CSS pixels.
- [x] Evidence renders as text. Only the chosen metric's evidence appears in the register. Review visible notes before screen sharing.
