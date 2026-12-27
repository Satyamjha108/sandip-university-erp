import crypto from "crypto";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import zlib from "zlib";
import { ALLOWED_ERP_FIELDS, createDefaultErpState } from "./lib/erp-seed.js";
import {
  getErpDb,
  readErpState,
  replaceErpState,
  resetErpState,
  updateErpField,
} from "./lib/erp-mongo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.disable("x-powered-by");

const PORT = Number(process.env.PORT ?? 3458);
const IS_PRODUCTION = process.env.NODE_ENV === "production";
const MONGODB_URI =
  process.env.MONGODB_URI !== undefined
    ? process.env.MONGODB_URI
    : "mongodb://127.0.0.1:27017/sandip_erp";

const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);
const RATE_LIMIT_MAX = Math.max(1, Number(process.env.RATE_LIMIT_MAX || 120));
const COMPRESSION_THRESHOLD_BYTES = 1024;
const LATENCY_WINDOW_SIZE = 1000;

const DATA_DIR = path.join(__dirname, "data");
const STORE_PATH = path.join(DATA_DIR, "erp-store.json");
const DIST_DIR = path.join(__dirname, "dist");

fs.mkdirSync(DATA_DIR, { recursive: true });

// Metrics state
const metrics = {
  totalRequests: 0,
  status4xx: 0,
  status5xx: 0,
  latenciesMs: [],
};

function recordLatency(durationMs) {
  if (metrics.latenciesMs.length >= LATENCY_WINDOW_SIZE) {
    metrics.latenciesMs.shift();
  }
  metrics.latenciesMs.push(durationMs);
}

function percentile(sortedValues, p) {
  if (sortedValues.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sortedValues.length) - 1;
  return Number(sortedValues[Math.max(0, Math.min(idx, sortedValues.length - 1))].toFixed(2));
}

function isPlainObject(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function sanitizeErpPayload(body) {
  const sanitized = {};
  for (const key of Object.keys(body)) {
    if (ALLOWED_ERP_FIELDS.has(key)) {
      sanitized[key] = body[key];
    }
  }
  return sanitized;
}

// Security headers middleware
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (IS_PRODUCTION) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
});

// Request ID + structured JSON logging + latency tracking
app.use((req, res, next) => {
  const incomingId = req.get("x-request-id");
  const requestId =
    typeof incomingId === "string" && /^[a-zA-Z0-9._-]{1,128}$/.test(incomingId.trim())
      ? incomingId.trim()
      : crypto.randomUUID();
  req.requestId = requestId;
  res.setHeader("X-Request-Id", requestId);

  const startedAt = process.hrtime.bigint();
  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    metrics.totalRequests += 1;
    if (res.statusCode >= 400 && res.statusCode < 500) {
      metrics.status4xx += 1;
    } else if (res.statusCode >= 500) {
      metrics.status5xx += 1;
    }
    recordLatency(durationMs);

    const logEntry = {
      level: res.statusCode >= 500 ? "error" : "info",
      timestamp: new Date().toISOString(),
      requestId,
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Number(durationMs.toFixed(2)),
      ip: req.ip || req.socket?.remoteAddress || "unknown",
    };
    console.log(JSON.stringify(logEntry));
  });

  next();
});

// Built-in Brotli/gzip compression for JSON/text responses >= 1KB
app.use((req, res, next) => {
  if (req.method === "HEAD") return next();
  const acceptEncoding = (req.get("accept-encoding") || "").toLowerCase();
  const encoding = acceptEncoding.includes("br")
    ? "br"
    : acceptEncoding.includes("gzip")
      ? "gzip"
      : null;

  if (!encoding) return next();

  const originalEnd = res.end.bind(res);
  res.end = (chunk, encodingArg, callback) => {
    if (res.headersSent || res.statusCode === 204 || res.statusCode === 304) {
      return originalEnd(chunk, encodingArg, callback);
    }
    if (res.getHeader("Content-Encoding") || !chunk) {
      return originalEnd(chunk, encodingArg, callback);
    }

    const contentType = String(res.getHeader("Content-Type") || "");
    const isCompressible = /^(application\/json|text\/)/i.test(contentType);
    if (!isCompressible) {
      return originalEnd(chunk, encodingArg, callback);
    }

    const buffer = Buffer.isBuffer(chunk)
      ? chunk
      : Buffer.from(chunk, typeof encodingArg === "string" ? encodingArg : "utf8");

    if (buffer.length < COMPRESSION_THRESHOLD_BYTES) {
      return originalEnd(buffer, undefined, callback);
    }

    const compressed =
      encoding === "br"
        ? zlib.brotliCompressSync(buffer)
        : zlib.gzipSync(buffer);

    res.setHeader("Content-Encoding", encoding);
    const vary = res.getHeader("Vary");
    res.setHeader("Vary", vary ? `${vary}, Accept-Encoding` : "Accept-Encoding");
    res.setHeader("Content-Length", compressed.length);
    return originalEnd(compressed, undefined, callback);
  };

  next();
});

// Sliding-window in-memory rate limiter on /api/*
const rateLimitBuckets = new Map();
const rateLimitCleanupTimer = setInterval(() => {
  const cutoff = Date.now() - RATE_LIMIT_WINDOW_MS;
  for (const [ip, timestamps] of rateLimitBuckets.entries()) {
    const active = timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      rateLimitBuckets.delete(ip);
    } else {
      rateLimitBuckets.set(ip, active);
    }
  }
}, Math.max(RATE_LIMIT_WINDOW_MS, 10_000));
rateLimitCleanupTimer.unref();

app.use("/api", (req, res, next) => {
  const ip = req.ip || req.socket?.remoteAddress || "unknown";
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const existing = rateLimitBuckets.get(ip) || [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= RATE_LIMIT_MAX) {
    const oldest = active[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    res.setHeader("Retry-After", String(retryAfterSec));
    rateLimitBuckets.set(ip, active);
    return res.status(429).json({
      error: "Too many requests",
      retryAfterSeconds: retryAfterSec,
      requestId: req.requestId,
    });
  }

  active.push(now);
  rateLimitBuckets.set(ip, active);
  next();
});

app.use(express.json({ limit: "4mb" }));

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

function writeFallback(data) {
  const tmpPath = `${STORE_PATH}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    if (fs.existsSync(tmpPath)) {
      try {
        fs.unlinkSync(tmpPath);
      } catch {
        // Ignore cleanup errors
      }
    }
    throw err;
  }
}

function readFallback() {
  if (!fs.existsSync(STORE_PATH)) {
    const fresh = createDefaultErpState();
    writeFallback(fresh);
    return fresh;
  }
  try {
    return { ...createDefaultErpState(), ...JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) };
  } catch {
    const fresh = createDefaultErpState();
    writeFallback(fresh);
    return fresh;
  }
}

async function resolveDb() {
  if (!MONGODB_URI) return null;
  try {
    const { db } = await getErpDb(MONGODB_URI);
    return db;
  } catch {
    return null;
  }
}

app.get("/api/health", async (_req, res) => {
  const db = await resolveDb();
  res.json({
    ok: true,
    service: "sandip-university-erp",
    runtime: "nodejs-express",
    database: db ? "mongodb" : "json-fallback",
  });
});

app.get("/api/metrics", (_req, res) => {
  const sorted = [...metrics.latenciesMs].sort((a, b) => a - b);
  res.json({
    ok: true,
    uptimeSeconds: Number(process.uptime().toFixed(2)),
    requests: {
      total: metrics.totalRequests,
      status4xx: metrics.status4xx,
      status5xx: metrics.status5xx,
    },
    latencyMs: {
      p50: percentile(sorted, 50),
      p95: percentile(sorted, 95),
      p99: percentile(sorted, 99),
      samples: sorted.length,
    },
    rateLimit: {
      windowMs: RATE_LIMIT_WINDOW_MS,
      max: RATE_LIMIT_MAX,
    },
  });
});

app.get("/api/erp/state", async (_req, res) => {
  const db = await resolveDb();
  if (db) {
    const state = await readErpState(db);
    return res.json({ state, database: "mongodb" });
  }
  return res.json({ state: readFallback(), database: "json-fallback" });
});

app.patch("/api/erp/state/:field", async (req, res) => {
  const { field } = req.params;
  if (!ALLOWED_ERP_FIELDS.has(field)) {
    return res.status(400).json({ error: `Unsupported ERP field: ${field}` });
  }
  if (!isPlainObject(req.body) || !Object.prototype.hasOwnProperty.call(req.body, "value")) {
    return res.status(400).json({ error: "Request body must be a JSON object with a 'value' property" });
  }
  const { value } = req.body;
  const db = await resolveDb();
  if (db) {
    const result = await updateErpField(db, field, value);
    return res.json({ ...result, database: "mongodb" });
  }
  const current = readFallback();
  current[field] = value;
  writeFallback(current);
  return res.json({ ok: true, field, database: "json-fallback" });
});

app.put("/api/erp/state", async (req, res) => {
  if (!isPlainObject(req.body)) {
    return res.status(400).json({ error: "Request body must be a plain JSON object" });
  }
  const sanitized = sanitizeErpPayload(req.body);
  const db = await resolveDb();
  if (db) {
    const state = await replaceErpState(db, sanitized);
    return res.json({ state, database: "mongodb" });
  }
  const next = { ...createDefaultErpState(), ...sanitized };
  writeFallback(next);
  return res.json({ state: next, database: "json-fallback" });
});

app.post("/api/erp/reset", async (_req, res) => {
  const db = await resolveDb();
  if (db) {
    const state = await resetErpState(db);
    return res.json({ state, database: "mongodb" });
  }
  const fresh = createDefaultErpState();
  writeFallback(fresh);
  return res.json({ state: fresh, database: "json-fallback" });
});

app.use((req, res, next) => {
  if (req.method !== "GET" || req.path.startsWith("/api/")) return next();
  const indexHtml = path.join(DIST_DIR, "index.html");
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml);
  }
  return next();
});

// Clean JSON error handler without leaking stack traces
app.use((err, req, res, _next) => {
  let status = 500;
  let message = "Internal server error";

  if (err?.type === "entity.parse.failed" || (err instanceof SyntaxError && err?.status === 400)) {
    status = 400;
    message = "Invalid JSON payload";
  } else if (err?.type === "entity.too.large") {
    status = 413;
    message = "Payload too large";
  } else if (Number.isInteger(err?.status) && err.status >= 400 && err.status < 600) {
    status = err.status;
    message = status >= 500 ? "Internal server error" : err.message || "Request failed";
  }

  console.error(
    JSON.stringify({
      level: "error",
      timestamp: new Date().toISOString(),
      requestId: req.requestId || null,
      status,
      error: err?.message || "Unknown error",
    })
  );

  if (res.headersSent) return;
  res.status(status).json({
    error: message,
    requestId: req.requestId,
  });
});

const server = app.listen(PORT, async () => {
  const address = server.address();
  const actualPort = typeof address === "object" && address ? address.port : PORT;
  const db = await resolveDb();
  console.log(
    `Sandip ERP Node.js Server running at http://localhost:${actualPort} (DB: ${db ? "MongoDB" : "JSON fallback"})`
  );
});

server.requestTimeout = 30_000;
server.headersTimeout = 35_000;
server.keepAliveTimeout = 65_000;

let isShuttingDown = false;
function shutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  clearInterval(rateLimitCleanupTimer);
  console.log(JSON.stringify({ level: "info", timestamp: new Date().toISOString(), event: "shutdown", signal }));
  const forceExit = setTimeout(() => process.exit(1), 10_000);
  forceExit.unref();
  server.close(() => {
    clearTimeout(forceExit);
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
