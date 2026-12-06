# Security audit

The review used the [OWASP Top 10](https://owasp.org/www-project-top-ten/) as a reference. Scope included defensive source/configuration review and ordinary input, authorization and session checks on disposable data. The assessment did not attempt exploits or contact third-party targets.

- API tests exercised invalid registration, duplicate identities, bad passwords, foreign-origin mutation rejection, logout, absence of private fields, private library access, cross-owner post changes, moderation denial, unrecognized privileged fields in account settings, avatar input validation, and malformed JSON.
- Synthetic database records used bcrypt cost 12. Tests confirmed concurrent relationship writes returned a single interaction and comments, likes and bookmarks were removed after poem deletion.
- Code review confirmed environment-backed signing keys, JWT verification with a server session lookup, cookie expiry, Helmet headers, read/write and auth rate limits, Zod validation, and same-origin checks for mutations.
- The local test cookie had HttpOnly and SameSite=Lax. Source enables Secure for production and requires an HTTPS application origin. Production TLS, HSTS at the edge, cookie behavior and proxy trust still require staging verification.
- React renders poetry and comments as text. No comprehensive adversarial stored/reflected XSS, NoSQL injection, JWT tampering or upload assessment was established.
- [npm advisory output](evidence/npm-audit.json) recorded zero known advisories in the current lockfile. This is an advisory-feed result.
- The tracked environment template has an empty JWT secret. The tracked-file inventory listed no additional `.env*`, `.pem`, `.key` or `.pfx` files. An infrastructure or repository-history secret scan was outside the completed review.

Remaining risks include per-process rate limiting for multi-replica deployments, content-type/size checks without server-side image decoding and normalization, lack of a verified restore exercise, and launch-environment verification. No critical issue was observed within the completed scope. This does not establish a secure deployment.
