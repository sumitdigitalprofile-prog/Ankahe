# Ankahe QA test plan

## Scope

Audit the React/Vite frontend and the Express/Mongoose API from the current checkout. Exercise the published build through an isolated, disposable MongoDB database and a local SMTP sink. Use synthetic readers, writers, and moderators. Keep public deployment and production data outside the test environment.

## Execution

1. Inventory the routes, API handlers, schemas, dependencies, brand assets, and test fixtures.
2. Run the existing desktop and mobile-emulation suites. Add focused regression checks for defects, guard behaviors, validation, rendering, and layout.
3. Exercise public browsing, writer and reader account journeys, moderation, and postcard export through the actual built app.
4. Check layout at the requested widths, keyboard focus, reduced motion, and automated accessibility rules. Capture representative screenshots.
5. Decode generated postcard PNGs, check dimensions and preview equivalence, and inspect samples visually.
6. Record local browser performance and bounded read load. Record environment and limitations with each measurement.
7. Review operational, privacy, copyright, security, and publishing gates. Issue a launch verdict based on evidence.

The security portion uses defensive source/configuration review and normal access-control, session, cookie, and input-validation checks. No production or third-party target receives audit load.

## Evidence

See the reports alongside this plan and the files under [evidence](evidence/). Test commands are in [TEST_CASES.md](TEST_CASES.md).
