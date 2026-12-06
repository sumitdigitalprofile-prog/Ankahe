# Ankahe (अनकहे)

<img src="assets/brand/ankahe-wordmark.png" alt="Ankahe calligraphic wordmark" width="280">

Read. Feel. Write. Share.

Ankahe is a literary social platform for Hindi, Urdu, English, and Hinglish writing. The reading room and Virasat archive are public. An account unlocks publishing, following, comments, likes, and a private library. Readers can create attributed postcards from eligible poems without an account. Urdu posts can carry Hindi and English translations alongside the original. Writers can supply translations directly in the editor.

## Local development

Prerequisites are Node.js 22.12 or newer, npm, and a running MongoDB instance.

1. Run `npm ci`.
2. Copy `.env.example` to `.env`. Set `MONGODB_URI` and generate a unique `JWT_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
3. Run `npm run dev:api` in one terminal and `npm run dev` in another.
4. Open [localhost:5173](http://localhost:5173/). Vite forwards `/api` to Express.

Vite can serve the original editorial poems, public-domain excerpts, Virasat, and their postcard previews on its own. The Express API and MongoDB enable community features.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret for session signing, at least 32 random characters. |
| `APP_ORIGIN` | Exact frontend origin used for mutation requests and recovery links. |
| `PORT`, `HOST` | API bind address and port. Use `0.0.0.0` when required by the hosting platform. |
| `SMTP_URL`, `MAIL_FROM` | SMTP transport and verified sender for password recovery. |
| `MODERATOR_USERNAME` | Existing active account to promote when the API starts. |
| `TRUST_PROXY` | Set to `1` when the service is behind exactly one trusted proxy. |
| `VITE_PUBLIC_URL` | Optional URL printed on postcards. Otherwise the current origin is used. |

## Project structure

- `src/pages/` contains the feed, discovery, archive, profiles, editor, account pages, and studio.
- `src/components/` contains the shared navigation and reading UI. `src/styles.css` defines Tailwind theme tokens and editorial layouts.
- `src/data/poetry.ts` contains the editorial catalogue and source links. Community content and activity are stored in MongoDB.
- `src/lib/postcard.ts` renders four layouts with Canvas 2D and the bundled web fonts. It fits complete lines into 1080 × 1080 and 1080 × 1920 PNGs.
- `server/` contains the REST API, Mongoose schemas, input validation, cookie-backed JWT sessions, and moderation.
- `tests/` contains Playwright reading, download, and account workflow checks.

## Checks

`npm run check` type-checks the frontend and backend. `npm run build` also compiles the static site and API. `npm test` builds both and runs the Playwright suite against an isolated MongoDB instance. It uses installed Google Chrome and detects MongoDB 8.0 on Windows. Set `MONGOMS_SYSTEM_BINARY` to a different local MongoDB executable if needed.

## Hosting

For Vercel with MongoDB Atlas, use the [deployment setup](deploy/README.md). The repository includes a Vercel API entry, frontend routing configuration, private environment template, and `npm run db:check` to verify database connectivity.

Build with `npm run build`. Set production environment variables, including `NODE_ENV=production` and the HTTPS `APP_ORIGIN`, then run `npm start` from the repository root. Express serves both `dist/` and the API. If the frontend and backend are hosted separately, proxy `/api` through the public frontend origin to preserve the session and origin checks.

Before a public launch, configure persistent MongoDB and test SMTP delivery against your domain. Review the starter policies and rights records for your launch jurisdictions, and verify native image sharing on supported devices. Privacy-focused analytics are deferred until launch.

## Editorial sources and assets

- **Brand.** The supplied Ankahe wordmark, square icon, and Virasat heritage logo are preserved in [assets/brand](assets/brand/). The site serves smaller WebP copies.
- **Editorial photograph.** The Unsent Letter still life was generated for Ankahe. The prompt describes an ivory handwritten letter and envelopes on a dark oxblood book beside a brass-nib fountain pen, with warm oblique light and no readable writing. [WebP](public/art/unsent-letter.webp)
- **Mirza Ghalib.** Original Urdu ghazal excerpt; modern translations are excluded. [Rekhta transcription](https://www.rekhta.org/ghazals/dil-e-naadaan-tujhe-huaa-kyaa-hai-mirza-ghalib-ghazals?lang=ur) · [Public-domain historical photograph](https://commons.wikimedia.org/wiki/File:Mirza_Ghalib_(circa_1860-1869).jpg)
- **Rabindranath Tagore.** Excerpt from the poet’s own English Gitanjali, first published in 1912. [Source text and edition](https://en.wikisource.org/wiki/Gitanjali/35) · [Public-domain 1909 portrait](https://commons.wikimedia.org/wiki/File:Rabindranath_Tagore_in_1909.jpg)
- **Kabir.** [Recommended public-domain edition](https://www.gutenberg.org/ebooks/6519) · [Public-domain late-18th-century painting](https://commons.wikimedia.org/wiki/File:Painting_of_the_mystic-poet_Kabir_weaving_and_preaching_to_an_audience_seated_on_a_terrace_outside_a_hermitage,_Oudh,_probably_Lucknow_or_Faizabad,_circa_late-18th_century.jpg)
- **Virasat.** Each entry links to its literary source. For profiles without cleared works, the archive publishes a factual biography and source links.
