# Test cases and reproduction

Run from the repository root on Node 22 or newer. Playwright creates a disposable MongoDB database, synthetic users, and a local SMTP sink. Set MONGOMS_SYSTEM_BINARY to an installed MongoDB executable if auto-detection fails. Allow localhost connections between the browser, API, MongoDB, and SMTP sink.

1. Install dependencies with npm ci.
2. Run npm run test:unit and npm run build.
3. Run npm run test:audit and npm test.
4. For Firefox and WebKit, set PLAYWRIGHT_BROWSERS_PATH to the absolute path of .qa-browsers, then run npm exec -- playwright install firefox webkit.
5. Run npm exec -- playwright test --project=edge --project=firefox --project=webkit. The Edge and Chrome channels use the installed desktop applications.
6. Run npm audit --json for the dependency advisory check.

Set PLAYWRIGHT_JSON_OUTPUT_FILE and add --reporter=list,json to retain a machine-readable Playwright report.

| Area | Reproducible coverage |
| --- | --- |
| Unicode validation, literal search escaping, stanza divisions | [Node unit tests](../tests/units.test.ts) |
| Auth, duplicate identities, origin checks, logout, no private fields | [API audit](../tests/audit-api.spec.ts) |
| Ownership, private bookmarks, follower lists, concurrent writes, DB deletion cleanup | [API audit](../tests/audit-api.spec.ts) |
| Publication retries, stanza preservation, search | [API audit](../tests/audit-api.spec.ts) |
| Browse, discover, translate, filter, follow, publish, edit, delete, comment, save and share | [Reading](../tests/reading.spec.ts), [workflows](../tests/workflows.spec.ts) |
| Avatar, profile updates, password reset, sign-in, deletion and moderation | [Workflows](../tests/workflows.spec.ts) |
| All requested widths, public routes, keyboard and axe scans | [Browser audit](../tests/audit-browser.spec.ts) |
| Postcard templates, preview equivalence, eligibility and recovery | [Browser audit](../tests/audit-browser.spec.ts) |
| Original plus selected Hindi or English translation, separate line selection, preview/download equivalence | [Reading regression](../tests/reading.spec.ts) |
| Edge, Firefox and WebKit | [Engine smoke tests](../tests/audit-engines.spec.ts) |
| Local timings and read concurrency | [Browser audit](../tests/audit-browser.spec.ts), [measurements](evidence/performance.json) |
