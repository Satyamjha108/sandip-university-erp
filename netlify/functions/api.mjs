import { getStore } from "@netlify/blobs";
import { ALLOWED_ERP_FIELDS, createDefaultErpState } from "../../lib/erp-seed.js";

const STORE_NAME = "sandip-erp-state-v1";
const STATE_KEY = "global-erp-state";

async function getBlobState() {
  const store = getStore({ name: STORE_NAME, consistency: "strong" });
  const data = await store.get(STATE_KEY, { type: "json" });
  if (data && typeof data === "object") {
    return { store, state: { ...createDefaultErpState(), ...data } };
  }
  const fresh = createDefaultErpState();
  await store.setJSON(STATE_KEY, fresh);
  return { store, state: fresh };
}

async function getActiveBackend() {
  const mongoUri = Netlify.env.get("MONGODB_URI");
  if (mongoUri) {
    try {
      const mongo = await import("../../lib/erp-mongo.js");
      const { db } = await mongo.getErpDb(mongoUri);
      return { kind: "mongodb", db, mongo };
    } catch (err) {
      console.error("MongoDB connection failed, falling back to Netlify Blobs:", err.message);
    }
  }
  return { kind: "netlify-blobs" };
}

export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api/, "") || "/";
  const method = req.method.toUpperCase();

  try {
    if (method === "GET" && path === "/health") {
      const backend = await getActiveBackend();
      return Response.json({
        ok: true,
        service: "sandip-university-erp",
        runtime: "netlify-nodejs-functions",
        database: backend.kind,
      });
    }

    if (method === "GET" && path === "/erp/state") {
      const backend = await getActiveBackend();
      if (backend.kind === "mongodb") {
        const state = await backend.mongo.readErpState(backend.db);
        return Response.json({ state, database: "mongodb" });
      }
      const { state } = await getBlobState();
      return Response.json({ state, database: "netlify-blobs" });
    }

    const fieldMatch = path.match(/^\/erp\/state\/([^/]+)$/);
    if (method === "PATCH" && fieldMatch) {
      const field = decodeURIComponent(fieldMatch[1]);
      if (!ALLOWED_ERP_FIELDS.has(field)) {
        return Response.json({ error: `Unsupported ERP field: ${field}` }, { status: 400 });
      }
      const { value } = await req.json();
      const backend = await getActiveBackend();
      if (backend.kind === "mongodb") {
        const result = await backend.mongo.updateErpField(backend.db, field, value);
        return Response.json({ ...result, database: "mongodb" });
      }
      const { store, state } = await getBlobState();
      state[field] = value;
      await store.setJSON(STATE_KEY, state);
      return Response.json({ ok: true, field, database: "netlify-blobs" });
    }

    if (method === "PUT" && path === "/erp/state") {
      const nextBody = await req.json();
      const backend = await getActiveBackend();
      if (backend.kind === "mongodb") {
        const state = await backend.mongo.replaceErpState(backend.db, nextBody);
        return Response.json({ state, database: "mongodb" });
      }
      const { store } = await getBlobState();
      const merged = { ...createDefaultErpState(), ...nextBody };
      await store.setJSON(STATE_KEY, merged);
      return Response.json({ state: merged, database: "netlify-blobs" });
    }

    if (method === "POST" && path === "/erp/reset") {
      const backend = await getActiveBackend();
      if (backend.kind === "mongodb") {
        const state = await backend.mongo.resetErpState(backend.db);
        return Response.json({ state, database: "mongodb" });
      }
      const store = getStore({ name: STORE_NAME, consistency: "strong" });
      const fresh = createDefaultErpState();
      await store.setJSON(STATE_KEY, fresh);
      return Response.json({ state: fresh, database: "netlify-blobs" });
    }

    return Response.json({ error: "Not found" }, { status: 404 });
  } catch (err) {
    console.error("ERP API error:", err);
    return Response.json({ error: err.message || "Server error" }, { status: 500 });
  }
};

export const config = {
  path: ["/api/*"],
};
