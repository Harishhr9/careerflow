# CareerFlow contributor guide

- Keep this demo dependency-free and usable offline by opening index.html.
- Use fictional organizations, identifiers and evidence; never commit personal CVs, names, emails, private applications, access tokens, screenshots, or client data.
- Preserve employment and consulting status separation. Verified employment submissions need evidence; a consulting proposal is never a job application, and a proposal is never a confirmed paid engagement.
- Every employer + reference pair is unique (case/spacing insensitive). Validate imports atomically. Treat strings as text, not HTML.
- Run `node --test tests/*.test.cjs` before changes are complete, and rerun the browser smoke test if Chromium + Playwright are available (`node tests/browser-smoke.cjs`).
- Record actual tests and limitations. Never invent contest stage names, model identities, evidence or user participation. Do not publish or submit without the owner’s approval.
