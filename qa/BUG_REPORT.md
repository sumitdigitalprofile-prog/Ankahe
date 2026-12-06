# Bug report

The original build failed 5 of 20 audit checks. Two checks independently observed the same overflow. [Baseline results](evidence/baseline.json)

| ID | Severity | Area | Reproduction and actual result | Expected | Root cause and change |
| --- | --- | --- | --- | --- | --- |
| QA-01 | P1 | Publishing | Retry an ordinary synthetic publication using the same client ID. Each retry returned a different poem ID. | One publication and stable ID. | [Editor](../src/pages/Poem.tsx), [API](../server/api.ts), and [model](../server/models.ts) now retain a client ID and use an atomic upsert with a per-author partial unique index. |
| QA-02 | P2 | Responsive | Open Home or Explore at 320 px with an existing community author. The scrollable page reached 322 px. | No horizontal overflow. | The author block in the [poem header](../src/styles.css) now shrinks and wraps inside its flex row. |
| QA-03 | P2 | Account gate | Interrupt the local session check and navigate to Write. The app redirected to sign-in. | Explain the interruption and offer retry. | [Account state](../src/lib/state.tsx) now distinguishes an unavailable session check from a signed-out session. |
| QA-04 | P2 | Postcard | Block the paper texture request. The preview failed without a recovery control. | Explain the failure, disable download, offer a retry. | [Studio](../src/pages/PostcardStudio.tsx) now offers a retry and clearer preview failure feedback. |
| QA-05 | P2 | Postcard multilingual rendering | Review the old canvas and publish Hindi, Urdu and English lines together. The declared language determined one base direction and one preloaded face. | Shape each line using the faces and direction it needs. | [Postcard renderer](../src/lib/postcard.ts) now preloads faces by script, uses a fallback stack, and chooses direction by the first letter of each line. |
| QA-06 | P2 | Feed stability | Load Home with populated test data. CLS measured 0.1624 at baseline. | Meet the requested CLS target of 0.10. | [Feed](../src/pages/Discovery.tsx) reserves initial loading space. A metric-adjusted fallback in [styles](../src/styles.css) limits reflow during the editorial font swap. Final local CLS was 0.0066. [Measurements](PERFORMANCE_REPORT.md) |
| QA-07 | P2 | Search | Query a community poem title with ordinary punctuation and extra between-word spaces. The old query required exact spacing. | Match regardless of between-word spacing and treat punctuation literally. | [Search](../server/api.ts) now accepts varying whitespace. |
| QA-08 | P1 | WebKit postcard export | Open the Ghalib postcard in Playwright WebKit. Font and texture loads succeeded, then `canvas.toBlob()` raised `SecurityError`. | Show the preview and allow a PNG download. | [Renderer](../src/lib/postcard.ts) now uses a same-origin [rasterized paper tile](../public/art/paper.png). [Initial engine run](evidence/engines.json) |

All eight fixes passed focused local verification. The final browser audit covers QA-01 through QA-05, QA-07 and QA-08. The final performance sample verifies QA-06 on the Windows Chrome profile. Evidence uses synthetic records. [Final regression report](REGRESSION_REPORT.md)
