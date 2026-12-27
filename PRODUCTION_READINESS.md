# Production Readiness Checklist

## Completed Hardening

- **HTTP Hardening**: `X-Powered-By` disabled; standard security headers enforced in both `server.js` and `netlify.toml` (including HSTS in production).
- **Observability**: `X-Request-Id` generation/propagation, structured JSON access logs, and rolling latency metrics (`p50`, `p95`, `p99`, total requests, `4xx`/`5xx` counts) via `GET /api/metrics`.
- **Compression**: Built-in Node `zlib` Brotli/gzip compression for JSON/text responses ≥ 1 KB when `Accept-Encoding` permits it.
- **Abuse Protection**: Configurable sliding-window rate limiting on `/api/*` (`RATE_LIMIT_MAX`, `RATE_LIMIT_WINDOW_MS`) with `Retry-After` headers.
- **Input Validation & Error Handling**: Plain-object and `ALLOWED_ERP_FIELDS` allowlist validation on state mutations; explicit `value` property checks on `PATCH`; clean JSON error responses with no stack traces.
- **Reliability & Operations**: Atomic file writes for `data/erp-store.json`, server timeouts (`requestTimeout`, `headersTimeout`, `keepAliveTimeout`), graceful `SIGTERM`/`SIGINT` shutdown, backup script (`npm run backup`, retains last 10 snapshots), and automated security tests (`npm test`).

## Remaining for Multi-Tenant Production

- **Authentication & RBAC**: Add session/JWT authentication with role-based access control (student, faculty, admin) and per-route authorization checks.
- **Password Hashing**: Store user credentials with Argon2id (or scrypt/bcrypt with tuned cost factors) and enforce account lockout/MFA.
- **Distributed Rate Limiting & Caching**: Replace the in-memory rate-limit map with Redis (or an edge WAF/gateway) so limits stay consistent across replicas.
- **Database High Availability**: Run MongoDB as a replica set with TLS, least-privilege DB users, automated point-in-time backups, and schema validation.
- **Content Security Policy (CSP)**: Define and verify a strict `Content-Security-Policy` header tailored to the built Vite frontend assets.
- **Audit Logging & Alerting**: Persist immutable audit events for state mutations, ship structured logs to a centralized sink, and configure alerts on `5xx` rate and `p95` latency regressions.
- **CI/CD Quality Gates**: Run `npm test`, `npm audit`, and build checks on pull requests.
