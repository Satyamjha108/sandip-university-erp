# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in `sandip-university-erp`, please report it privately to the repository maintainer via GitHub Security Advisories rather than opening a public issue.

## Hardening Measures Implemented

- **HTTP Security Headers**: `server.js` disables `X-Powered-By` and sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`, plus `Strict-Transport-Security` when `NODE_ENV=production`. Matching headers are configured in `netlify.toml`.
- **Rate Limiting**: In-memory sliding-window limiter on `/api/*` (`RATE_LIMIT_MAX`, default `120` requests/minute/IP) returning HTTP `429` with `Retry-After`.
- **Input Validation**: `PUT /api/erp/state` validates a plain non-array JSON object and allowlists keys against `ALLOWED_ERP_FIELDS` to prevent arbitrary key injection and prototype pollution. `PATCH /api/erp/state/:field` validates both the field name and explicit ownership of the `value` property.
- **Error Handling**: Express error middleware returns sanitized JSON payloads without leaking stack traces.
- **Atomic Persistence**: Fallback writes to `data/erp-store.json` use temporary files followed by atomic `renameSync`.
- **Request Tracing & Logging**: `X-Request-Id` propagation/generation with structured JSON request logs and sanitized IDs.

## Known Limitations (Single-Tenant Demo)

This backend currently serves as a single-tenant ERP API without authentication or role-based access control. See [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md) for the checklist required before multi-tenant production deployment.
