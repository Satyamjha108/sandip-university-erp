import { MongoClient } from "mongodb";
import { createDefaultErpState } from "./erp-seed.js";

const clientCache = new Map();
const STATE_DOC_ID = "global";

export async function getErpDb(uri, dbName = "sandip_erp") {
  if (!clientCache.has(uri)) {
    const client = new MongoClient(uri, {
      serverSelectionTimeoutMS: 3500,
      connectTimeoutMS: 3500,
    });
    const promise = client.connect().then(async (connected) => {
      const db = connected.db(dbName);
      await ensureSeeded(db);
      return { client: connected, db };
    });
    clientCache.set(uri, promise);
  }
  try {
    return await clientCache.get(uri);
  } catch (err) {
    clientCache.delete(uri);
    throw err;
  }
}

async function ensureSeeded(db) {
  const col = db.collection("erp_state");
  const existing = await col.findOne({ _id: STATE_DOC_ID });
  if (!existing) {
    await col.insertOne({
      _id: STATE_DOC_ID,
      ...createDefaultErpState(),
      updatedAt: new Date().toISOString(),
    });
  }
}

export async function readErpState(db) {
  const doc = await db.collection("erp_state").findOne(
    { _id: STATE_DOC_ID },
    { projection: { _id: 0 } }
  );
  if (!doc) {
    const fresh = createDefaultErpState();
    await db.collection("erp_state").insertOne({
      _id: STATE_DOC_ID,
      ...fresh,
      updatedAt: new Date().toISOString(),
    });
    return fresh;
  }
  return doc;
}

export async function updateErpField(db, field, value) {
  const updatedAt = new Date().toISOString();
  await db.collection("erp_state").updateOne(
    { _id: STATE_DOC_ID },
    { $set: { [field]: value, updatedAt } },
    { upsert: true }
  );
  return { ok: true, field, updatedAt };
}

export async function replaceErpState(db, nextState) {
  const updatedAt = new Date().toISOString();
  const payload = { ...createDefaultErpState(), ...nextState, updatedAt };
  await db.collection("erp_state").replaceOne(
    { _id: STATE_DOC_ID },
    { _id: STATE_DOC_ID, ...payload },
    { upsert: true }
  );
  return payload;
}

export async function resetErpState(db) {
  const fresh = createDefaultErpState();
  const updatedAt = new Date().toISOString();
  await db.collection("erp_state").replaceOne(
    { _id: STATE_DOC_ID },
    { _id: STATE_DOC_ID, ...fresh, updatedAt },
    { upsert: true }
  );
  return fresh;
}
