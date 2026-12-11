import { ObjectId } from "mongodb";
import { getDb, PlayerDoc } from "./mongodb";
import { normalizeEmail } from "./http";

export const BLOCKED_MSG = "This account has been blocked.";

export type BlockedDoc = {
  _id?: ObjectId;
  email: string;
  username: string | null;
  blockedAt: Date;
};

export type BlockedRow = { email: string; username: string | null; blockedAt: string };

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** true -> is email ko login / signup / game sab band. */
export async function isBlocked(email: string): Promise<boolean> {
  const e = normalizeEmail(email);
  if (!e) return false;
  return !!(await (await getDb()).collection<BlockedDoc>("blocked").findOne({ email: e }, { projection: { _id: 1 } }));
}

/**
 * Block by email OR username.
 * 1) email "blocked" list me jati hai (dobara signup / login kabhi nahi hoga)
 * 2) player ka record (points, level, attempts, save) + uski runs delete -> leaderboard se bhi gayab
 * 3) record delete hone se uska 24h session foran bekaar (har API 401 deti hai) -> game se bahar
 * Winners history (jo accounts pehle reserve ho chuke) ko nahi chheda jata.
 */
export async function blockPlayer(query: string): Promise<{ email: string; username: string | null; deleted: boolean }> {
  const q = String(query ?? "").trim();
  if (!q) throw new Error("EMPTY");
  const db = await getDb();
  const players = db.collection<PlayerDoc>("players");

  let p: PlayerDoc | null = null;
  let email = "";
  if (q.includes("@")) {
    email = normalizeEmail(q);
    p = await players.findOne({ email });
  } else {
    p =
      (await players.findOne({ username: q })) ??
      (await players.findOne({ username: { $regex: `^${escapeRe(q)}$`, $options: "i" } }));
    if (!p) throw new Error("NOT_FOUND");
    email = p.email;
  }

  // Pehle block list (taake beech me koi login/signup na ho sake), phir data delete.
  await db.collection<BlockedDoc>("blocked").updateOne(
    { email },
    { $set: { email, username: p?.username ?? null, blockedAt: new Date() } },
    { upsert: true }
  );

  if (p) {
    await db.collection("runs").deleteMany({ playerId: p._id });
    await players.deleteOne({ _id: p._id });
  }
  await db.collection("otps").deleteMany({ email });
  return { email, username: p?.username ?? null, deleted: !!p };
}

/** Unblock: email phir se signup kar sakti hai (purana data wapas nahi aata, naya account banega). */
export async function unblockEmail(email: string): Promise<boolean> {
  const e = normalizeEmail(email);
  const r = await (await getDb()).collection<BlockedDoc>("blocked").deleteOne({ email: e });
  return r.deletedCount > 0;
}

export async function listBlocked(): Promise<BlockedRow[]> {
  const docs = await (await getDb()).collection<BlockedDoc>("blocked").find().sort({ blockedAt: -1 }).limit(1000).toArray();
  return docs.map((d) => ({ email: d.email, username: d.username ?? null, blockedAt: d.blockedAt.toISOString() }));
}