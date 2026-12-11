import { MongoClient, Db } from "mongodb";

// Serverless: reuse one client across invocations (and hot reloads in dev).
const g = globalThis as unknown as {
  _mongo?: Promise<MongoClient>;
  _indexes?: Promise<void>;
  _indexesRetryAt?: number;
};

/**
 * Lazily connects. If the connection attempt FAILS (flaky network, Atlas hiccup, DNS),
 * the failed promise is dropped so the next request tries again.
 * (Before, a single failed connect was cached forever and every login/signup failed until restart.)
 */
function getClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!g._mongo) {
    const attempt = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    }).connect();
    g._mongo = attempt;
    attempt.catch(() => {
      if (g._mongo === attempt) g._mongo = undefined;
    });
  }
  return g._mongo;
}

export async function getDb(): Promise<Db> {
  const db = (await getClient()).db(process.env.MONGODB_DB || "perpeye");

  // Make sure indexes exist (the unique email index is what guarantees "one email = one account").
  // A failed index build must NOT lock everyone out, and must NOT be cached forever: retry after 60s.
  if (!g._indexes && (g._indexesRetryAt ?? 0) <= Date.now()) {
    g._indexes = ensureIndexes(db).catch((e) => {
      console.error("[mongodb] ensureIndexes failed, will retry in 60s:", e);
      g._indexes = undefined;
      g._indexesRetryAt = Date.now() + 60_000;
    });
  }
  if (g._indexes) await g._indexes;
  return db;
}

export type PlayerDoc = {
  _id: import("mongodb").ObjectId;
  email: string;
  username: string | null;
  avatar: number | null;
  xFollowed: boolean;
  points: number; // cumulative, never resets: game resumes from here
  level: number;
  attempts: number;
  save?: string; // game checkpoint + collected coins (JSON), written at every game over
  pointsUpdatedAt: Date;
  createdAt: Date;
  lastSeenAt: Date;
  lastLoginAt?: Date;
};

export type RunDoc = {
  _id: import("mongodb").ObjectId;
  playerId: import("mongodb").ObjectId;
  startedAt: Date;
  status: "started" | "submitted";
  submittedAt?: Date;
  gained?: number;
};

export type WinnerDoc = {
  _id: import("mongodb").ObjectId;
  round: number;
  rank: number; // 1..3 inside that round
  playerId: import("mongodb").ObjectId;
  email: string;
  username: string;
  avatar: number;
  points: number; // points at the moment of the announcement (before the reset)
  level: number;
  announcedAt: Date;
  forDay?: string; // the (USA time zone) day these winners are for, YYYY-MM-DD
};

async function ensureIndexes(db: Db) {
  await Promise.all([
    db.collection("players").createIndex({ email: 1 }, { unique: true }),
    db.collection("players").createIndex(
      { username: 1 },
      { unique: true, partialFilterExpression: { username: { $type: "string" } } }
    ),
    // leaderboard ordering: highest points first, earliest to reach wins ties
    db.collection("players").createIndex({ points: -1, pointsUpdatedAt: 1 }),
    db.collection("runs").createIndex({ playerId: 1, startedAt: -1 }),
    db.collection("runs").createIndex({ startedAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 7 }),
    db.collection("otps").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("otps").createIndex({ email: 1 }, { unique: true }),
    db.collection("ratelimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("winners").createIndex({ round: 1, rank: 1 }, { unique: true }),
    db.collection("blocked").createIndex({ email: 1 }, { unique: true }), // admin-blocked emails
  ]);
}