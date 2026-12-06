# MongoDB Atlas deployment

Vercel serves the built Vite website and routes `/api/*` to the Express function in `api/index.ts`. Accounts and community content are stored in the MongoDB database selected by `MONGODB_URI`. Each warm function worker reuses its connection pool, including concurrent initialization. The editorial catalogue is bundled with the app.

## Atlas

1. Sign in to MongoDB Atlas and select or create the Ankahe project and cluster. Review the selected tier and price before provisioning.
2. Create an application database user with read/write access scoped to the `ankahe` database. This user is separate from website reader accounts.
3. Under Network Access, allow the deployment server's outbound IP addresses. Add a temporary entry for your workstation only if checking the connection locally.
4. Open Connect, choose Drivers, and copy the application connection string into the hosting provider's private `MONGODB_URI` setting. Specify `/ankahe` before the query string. Percent-encode special characters in the database password.
5. Run `npm run db:check` from an environment containing that setting. It connects and pings without creating collections or test records. Starting the app creates the collection indexes it needs.

## Vercel hosting

Create or select the Vercel project and import the reviewed GitHub branch. Review the account plan and any charges before creating services. The current local changes must reach the selected branch before a Git-based deployment can use them.

| Setting | Value |
| --- | --- |
| Repository | `sumitdigitalprofile-prog/Ankahe` |
| Branch | Select a reviewed branch containing the current local changes. |
| Framework | Vite |
| Runtime | Select Node.js 22.x in project settings. |
| Install command | `npm ci --include=dev` |
| Build command | `npm run build` |
| Output directory | `dist` |
| API entry | `api/index.ts`, configured by `vercel.json` |
| Health path | `/api/health` |
| Website address | Use the assigned HTTPS Vercel URL or a verified custom domain. |

Enter the values in [production.env.example](production.env.example) through Vercel's private environment settings for the intended deployment environment. Set `APP_ORIGIN` to the exact HTTPS website origin with no trailing slash, then redeploy after changing environment values. A preview URL needs its own matching origin. Generate `JWT_SECRET` with a password manager or `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and store it privately. On Vercel, the application trusts one platform proxy and uses the client IP from Vercel's overwritten `X-Forwarded-For` header for both API and authentication rate limits. IPv6 keys use the rate limiter's subnet grouping. Traditional Node deployments can use `TRUST_PROXY=1` for a verified single-proxy setup. The function receives the same `/api/*` paths used by the browser. Vercel serves the built static files and client-route fallback separately.

Configure SMTP and a verified sender for password recovery. SMTP port 25 is blocked by Vercel. Confirm support for your provider's authenticated SMTP endpoint. Choose a function region near the Atlas cluster after reviewing region availability. Atlas network access needs the deployment's outbound IPs or an approved networking configuration.

The existing application rate limits are per worker. Multiple Vercel workers have independent counters. A deployment-wide limit requires shared storage or platform controls before relying on global quotas.

## Preparation status

The production build passed locally. Ten existing desktop workflows passed through the Vercel handler export using disposable MongoDB and SMTP services. Three API and database checks passed through the conventional Node entry, including concurrent writes and retry safety. `npm run db:check` successfully pinged the disposable database. [Handler results](../qa/evidence/vercel-handler-regression.json), [API results](../qa/evidence/atlas-preparation-api-regression.json)

The account session available during setup displayed the Atlas sign-in page. An Atlas cluster connection, a Vercel project and email credentials are still needed. The deployed routing and persistent Atlas storage remain unverified until those services are connected.

## Live deployment follow-up

The website at `https://ankahe-seven.vercel.app` serves the frontend. Its API returned HTTP 500 and the supplied Vercel logs showed `MongooseServerSelectionError`. Database reachability remains unresolved. Confirm the Atlas IP access list and the production connection configuration before verifying registration.

The same logs showed rate limiter proxy-header warnings. The proxy configuration fix passed the production build, four Node checks including a proxy regression, and three authentication/database checks through the local Vercel handler. These used disposable data. [API regression](../qa/evidence/vercel-proxy-api-regression.json)

## Local verification

Run `npm run build` and `npm run db:check` with the private Atlas setting. The existing Playwright tests can also exercise the function export locally using `ANKAHE_TEST_SERVERLESS=1` and the disposable test database. This covers the handler and its database initialization. Vercel routing, network access, TLS and email delivery still require a real preview deployment.

## Verify after deployment

- Confirm `/api/health` responds successfully and inspect startup logs without publishing credentials.
- Use a clearly labeled deployment test account to register, sign in, publish and save a poem. Restart the web service, then verify the same account and poem remain available.
- Request a recovery email and complete the link on the HTTPS website. Confirm the sender and delivery with the intended email provider.
- Check protected actions, moderation access, Hindi and Urdu postcards, and translations on physical phones.
- Configure database backups and verify restoration, and confirm monitoring and rollback access. Complete the outstanding rights and privacy review in [production readiness](../qa/PRODUCTION_READINESS.md).

## Sources

[Atlas connection setup](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/), [Vercel Vite deployment](https://vercel.com/docs/frameworks/frontend/vite), [Vercel function limits](https://vercel.com/docs/functions/limitations).
