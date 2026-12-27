import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.join(__dirname, "..");
const STORE_PATH = path.join(ROOT_DIR, "data", "erp-store.json");

let serverProc;
let baseUrl;
let originalStoreExisted = false;
let originalStoreContent = null;

function waitForServerStart(proc) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Timed out waiting for server to start"));
    }, 10_000);

    let buffer = "";
    const onData = (chunk) => {
      buffer += chunk.toString("utf8");
      const match = buffer.match(/running at (http:\/\/localhost:\d+)/);
      if (match) {
        clearTimeout(timer);
        proc.stdout.off("data", onData);
        resolve(match[1]);
      }
    };

    proc.stdout.on("data", onData);
    proc.once("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}: ${buffer}`));
    });
  });
}

before(async () => {
  if (fs.existsSync(STORE_PATH)) {
    originalStoreExisted = true;
    originalStoreContent = fs.readFileSync(STORE_PATH);
  }

  serverProc = spawn(process.execPath, ["server.js"], {
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      PORT: "0",
      NODE_ENV: "production",
      MONGODB_URI: "",
      RATE_LIMIT_MAX: "12",
      RATE_LIMIT_WINDOW_MS: "60000",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  baseUrl = await waitForServerStart(serverProc);
});

after(async () => {
  if (serverProc && serverProc.exitCode === null) {
    const exited = new Promise((resolve) => serverProc.once("exit", resolve));
    serverProc.kill("SIGTERM");
    await exited;
  }

  if (originalStoreExisted) {
    fs.writeFileSync(STORE_PATH, originalStoreContent);
  } else if (fs.existsSync(STORE_PATH)) {
    fs.unlinkSync(STORE_PATH);
  }
});

test("sets security headers, disables x-powered-by, and propagates X-Request-Id", async () => {
  const res = await fetch(`${baseUrl}/api/health`, {
    headers: { "X-Request-Id": "test-req-id-001" },
  });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-frame-options"), "DENY");
  assert.equal(res.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.equal(res.headers.get("permissions-policy"), "camera=(), microphone=(), geolocation=()");
  assert.match(res.headers.get("strict-transport-security") || "", /max-age=31536000/);
  assert.equal(res.headers.get("x-request-id"), "test-req-id-001");

  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(body.service, "sandip-university-erp");
  assert.equal(body.runtime, "nodejs-express");
  assert.equal(body.database, "json-fallback");
});

test("generates X-Request-Id when omitted", async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const requestId = res.headers.get("x-request-id");
  assert.ok(requestId && requestId.length >= 8);
});

test("rejects unsupported ERP field on PATCH with 400", async () => {
  const res = await fetch(`${baseUrl}/api/erp/state/notAllowedField`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value: [] }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /Unsupported ERP field/);
});

test("rejects PATCH without explicit value property with 400", async () => {
  const res = await fetch(`${baseUrl}/api/erp/state/courses`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ wrongKey: [] }),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /value/);
});

test("rejects non-object PUT /api/erp/state payload with 400", async () => {
  const res = await fetch(`${baseUrl}/api/erp/state`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(["invalid"]),
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /plain JSON object/);
});

test("strips disallowed keys on PUT /api/erp/state", async () => {
  const res = await fetch(`${baseUrl}/api/erp/state`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: '{"courses":[],"injectedField":"bad","__proto__":{"polluted":true}}',
  });
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.database, "json-fallback");
  assert.equal(Object.prototype.hasOwnProperty.call(body.state, "injectedField"), false);
  assert.equal(({}).polluted, undefined);
});

test("exposes rolling latency metrics including p95 on GET /api/metrics", async () => {
  const res = await fetch(`${baseUrl}/api/metrics`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.ok, true);
  assert.equal(typeof body.requests.total, "number");
  assert.equal(typeof body.requests.status4xx, "number");
  assert.equal(typeof body.requests.status5xx, "number");
  assert.equal(typeof body.latencyMs.p50, "number");
  assert.equal(typeof body.latencyMs.p95, "number");
  assert.equal(typeof body.latencyMs.p99, "number");
  assert.ok(body.requests.total >= 6);
  assert.ok(body.requests.status4xx >= 3);
});

test("enforces sliding-window rate limit with 429 and Retry-After", async () => {
  let saw429 = false;
  for (let i = 0; i < 15; i += 1) {
    const res = await fetch(`${baseUrl}/api/health`);
    if (res.status === 429) {
      saw429 = true;
      const retryAfter = Number(res.headers.get("retry-after"));
      assert.ok(Number.isFinite(retryAfter) && retryAfter >= 1);
      break;
    }
  }
  assert.equal(saw429, true, "expected rate limiter to return HTTP 429");
});
