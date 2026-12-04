# Tamil Kavithai — Backend

Server-side serverless API handlers and security/admin verification scripts.

## Structure

- `api/admin/` — Protected admin endpoints:
  - `login.js` — Password verification (bcrypt), rate limiting, and signed HTTP-only session cookie + CSRF token issuance
  - `logout.js` — Session termination
  - `auth-check.js` — Session verification and CSRF token retrieval
  - `poems.js` — Admin poem creation, update, and deletion via Firebase Admin SDK
  - `categories.js` — Admin category creation via Firebase Admin SDK
- `api/_lib/` — Shared server-side security utilities:
  - `auth.js` — Password hash validation, diagnostics, HMAC session signing, CSRF validation
  - `firebaseAdmin.js` — Firebase Admin SDK initialization and privileged Firestore operations
  - `rateLimit.js` — Login rate limiting and lockout tracking
  - `validation.js` — Server-side input sanitization and schema validation
- `scripts/` — Security & rules verification suites:
  - `test-security.js` — Authentication, session, CSRF, rate-limit, and sanitization tests
  - `test-admin-sdk-failures.mjs` — Firebase Admin SDK failure-mode and CRUD tests
  - `test-firestore-rules.mjs` — Firestore security rules tests (runs against Firestore Emulator)
