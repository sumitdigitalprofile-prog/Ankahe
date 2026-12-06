# Regression report

## Scope and baseline

Ankahe is a React/Vite single-page app backed by Express, signed cookie sessions and Mongoose on MongoDB. The editorial catalogue and archive use bundled data. Registration, publishing, moderation and community interactions hit the real local API. Password recovery uses a disposable SMTP sink. [Initial audit results](evidence/baseline.json)

The baseline found duplicate retry submissions, overflow in two tests, a missing offline-account recovery path and a missing postcard recovery control. Subsequent tests also exposed a WebKit export error. The [bug report](BUG_REPORT.md) records reproduction and changes. The focused audit retests public routes, APIs and the underlying MongoDB records using synthetic data.

## Final results

| Suite | Passed | Failed | Skipped | Evidence |
| --- | ---: | ---: | ---: | --- |
| Chrome desktop regression | 9 | 0 | 0 | [JSON](evidence/regression-desktop-final.json) |
| Chrome Pixel 7 emulation | 7 | 0 | 2 | [JSON](evidence/regression-mobile-final.json) |
| Chrome audit, including API and MongoDB | 20 | 0 | 0 | [JSON](evidence/audit-final.json) |
| Edge, Firefox, WebKit smoke tests | 3 | 0 | 0 | [JSON](evidence/audit-final.json) |
| Node unit tests | 3 | 0 | 0 | `npm run test:unit` |
| Translation postcard test, Chrome desktop and Pixel 7 emulation | 2 | 0 | 0 | [JSON](evidence/postcard-translation-regression.json) |
| Total | 44 | 0 | 2 | 46 configured cases |

No executable suite case was blocked. The two skips intentionally keep the API-oriented social and moderation workflow tests on desktop. Broader staging and physical-device checks were outside the executable suites and remain open. The production build completed successfully. All eight recorded defects had a local fix and verification.

## User journeys

| Journey | Coverage |
| --- | --- |
| Reader | Home, Explore, Virasat, Ghalib original and translations, postcard and download. Registration is covered independently. |
| Writer | Synthetic registration and profile update, publish, edit, comments, saving and deletion. Duplicate publish attempts and relationship cleanup were checked independently through the API and database. |
| Community member | Follow, Following feed, reactions, comments and Library, plus separate sign-in, logout and recovery checks. |
| Guest | Public navigation, gated actions, private Library and ordinary cross-owner API authorization checks. |
| Mobile reader | Pixel 7 emulation and 11 responsive widths. Physical-device navigation, downloads and native share remain unverified. |
| Moderator | Review a synthetic report and hide a poem. Verify ordinary accounts are denied moderation access. |

## Changed files

- API and data integrity in `server/api.ts` and `server/models.ts`.
- Editor, account recovery, feed and postcard UI in `src/pages/Poem.tsx`, `src/lib/state.tsx`, `src/pages/Discovery.tsx`, `src/pages/PostcardStudio.tsx` and `src/styles.css`.
- Script shaping and texture export in `src/lib/postcard.ts` and `public/art/paper.png`.
- Test configuration, dependencies, disposable fixture and checks in `playwright.config.ts`, `package.json`, `package-lock.json`, `.gitignore`, `tests/start-api.mjs` and the four added test files. [Reproduction commands](TEST_CASES.md)
