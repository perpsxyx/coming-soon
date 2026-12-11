import { getDb, PlayerDoc } from "@/lib/mongodb";
import { createSession, clearSession } from "@/lib/session";
import { isBlocked, BLOCKED_MSG } from "@/lib/blocked";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { bad, isEmail, json, normalizeEmail } from "@/lib/http";

export const runtime = "nodejs";

/**
 * POST { email } -> logs an EXISTING player in for 24 hours.
 * Login is strictly read + update of an existing finished account:
 * it never inserts a document, so a wrong/unregistered email can be tried any number of times
 * and nothing is ever stored in the database for it.
 */
export async function POST(req: Request) {
  try {
    if (!(await rateLimit(`login:${clientIp(req)}`, 60, 600))) return bad("Too many tries. Wait a few minutes.", 429, "RATE_LIMIT");
    const body = await req.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    if (!isEmail(email)) return bad("Enter a valid email", 400, "INVALID_EMAIL");
    if (await isBlocked(email)) {
      clearSession();
      return bad(BLOCKED_MSG, 403, "BLOCKED");
    }

    const players = (await getDb()).collection<PlayerDoc>("players");
    const now = new Date();
    // Only match a FINISHED account (username is a non-empty string). No upsert -> can never create a record.
    const p = await players.findOneAndUpdate(
      { email, username: { $type: "string", $ne: "" } },
      { $set: { lastLoginAt: now, lastSeenAt: now } },
      { returnDocument: "after" }
    );
    if (!p) return bad("No account found for this email. Please sign up.", 404, "NOT_FOUND");

    await createSession(String(p._id));
    return json({ ok: true, username: p.username, avatar: p.avatar ?? 0 });
  } catch (e) {
    console.error("[auth/login]", e);
    return bad("Server is busy. Please try again in a moment.", 503, "SERVER");
  }
}