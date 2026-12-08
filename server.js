import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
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
const PORT = process.env.PORT || 3458;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/sandip_erp";

const DATA_DIR = path.join(__dirname, "data");
const STORE_PATH = path.join(DATA_DIR, "erp-store.json");
const DIST_DIR = path.join(__dirname, "dist");

fs.mkdirSync(DATA_DIR, { recursive: true });
app.use(express.json({ limit: "4mb" }));

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
}

function readFallback() {
  if (!fs.existsSync(STORE_PATH)) {
    const fresh = createDefaultErpState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), "utf8");
    return fresh;
  }
  try {
    return { ...createDefaultErpState(), ...JSON.parse(fs.readFileSync(STORE_PATH, "utf8")) };
  } catch {
    const fresh = createDefaultErpState();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fresh, null, 2), "utf8");
    return fresh;
  }
}

function writeFallback(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
}

async function resolveDb() {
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
  const { value } = req.body || {};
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
  const db = await resolveDb();
  if (db) {
    const state = await replaceErpState(db, req.body || {});
    return res.json({ state, database: "mongodb" });
  }
  const next = { ...createDefaultErpState(), ...(req.body || {}) };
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

app.listen(PORT, async () => {
  const db = await resolveDb();
  console.log(
    `Sandip ERP Node.js Server running at http://localhost:${PORT} (DB: ${db ? "MongoDB" : "JSON fallback"})`
  );
});
