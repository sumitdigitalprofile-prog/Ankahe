# Postcard test report

The audit renders all four templates for both Hindi and Urdu in square 1080 × 1080 and Story 1080 × 1920. It checks PNG dimensions and compares each downloaded buffer with the live canvas export. Additional checks cover stanza selection, empty selection, upload-free fallback, public eligibility, a failed texture fetch, and in-place preview recovery.

| Template | Hindi square | Urdu Story |
| --- | --- | --- |
| The Forgotten Letter | [PNG](evidence/postcard-hi-1-square.png) | [PNG](evidence/postcard-ur-1-story.png) |
| The Literary Gazette | [PNG](evidence/postcard-hi-2-square.png) | [PNG](evidence/postcard-ur-2-story.png) |
| Midnight Ink | [PNG](evidence/postcard-hi-3-square.png) | [PNG](evidence/postcard-ur-3-story.png) |
| Pressed Memories | [PNG](evidence/postcard-hi-4-square.png) | [PNG](evidence/postcard-ur-4-story.png) |

The [mixed Hinglish proof](evidence/postcard-mixed-hinglish.png) contains Devanagari conjuncts, Urdu and English. The remaining eight combinations are in the evidence folder. Visual inspection covered sample output for standalone Hindi and Urdu, mixed-script shaping, attribution and source details. In the mixed proof the terminal full stop follows the overall right-to-left paragraph direction, placing it to the left of the English run. Native sharing delivery, download cancellation, low-memory hardware, slow network profiles, and review by a native-reader panel remain unverified.

An in-app browser walkthrough selected Midnight Ink and Story format and deselected the second Ghalib stanza. The preview updated and Download PNG was enabled. Actual download bytes and dimensions come from the automated browser runs.

All 16 Chrome template, language and size combinations passed. The separate Urdu square smoke test passed on Edge, Firefox and WebKit. Pillow verified the PNG structure and decoded all 20 saved exports, including the mixed-script proof. The final WebKit output was also visually inspected. [WebKit PNG](evidence/engine-webkit-urdu.png), [final browser results](evidence/audit-final.json)

Urdu originals can now be exported with the stored Hindi or English translation. The studio can include the original, select translated lines independently, and keeps the download disabled if the selection is empty. Both desktop Chrome and Pixel 7 emulation passed checks for the preview and downloaded bytes, Hindi and English translations, original inclusion toggle, translation-only story, and poems without a translation selector. [Translation proof](evidence/postcard-urdu-with-hindi-translation.png), [focused results](evidence/postcard-translation-regression.json)
