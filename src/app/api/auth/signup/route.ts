import { getDb, PlayerDoc } from "@/lib/mongodb";
import { createSession, clearSession } from "@/lib/session";
import { isBlocked, BLOCKED_MSG } from "@/lib/blocked";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { bad, hasUsername, isEmail, json, normalizeEmail } from "@/lib/http";

export const runtime = "nodejs";
const AVATARS = 21;

const EMAIL_TAKEN = () => bad("This email already has an account. Please log in.", 409, "EMAIL_EXISTS");
const NAME_TAKEN = () => bad("That name is taken. Try another.", 409, "NAME_TAKEN");

/**
 * POST { email, username, avatar } -> creates the player and logs them in for 24 hours.
 * The account is written to the database ONLY here, and only when email + username + avatar are all valid.
 * One email = one account: guaranteed by the unique email index plus the checks below.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    const username = String(body?.username ?? "").trim();
    const avatar = Number(body?.avatar);

    // Validate first, so typos do not burn the rate-limit budget.
    if (!isEmail(email)) return bad("Enter a valid email", 400, "INVALID_EMAIL");
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) return bad("Name: 3-16 letters, numbers or _", 400, "INVALID_NAME");
    if (!Number.isInteger(avatar) || avatar < 0 || avatar >= AVATARS) return bad("Pick an avatar", 400, "INVALID_AVATAR");

    if (!(await rateLimit(`signup:${clientIp(req)}`, 30, 3600))) return bad("Too many tries. Try again later.", 429, "RATE_LIMIT");

    if (await isBlocked(email)) {
      clearSession();
      return bad(BLOCKED_MSG, 403, "BLOCKED");
    }

    const players = (await getDb()).collection<Omit<PlayerDoc, "_id">>("players");
    const now = new Date();

    // 1) Email already used?
    const old = await players.findOne({ email }, { projection: { username: 1 } });
    if (old && hasUsername(old)) return EMAIL_TAKEN();

    try {
      if (old) {
        // 2a) Leftover half-made record (email saved earlier, no username): finish it instead of failing on the duplicate email.
        //     The filter makes sure it is still unfinished, so two parallel signups can never both win.
        const done = await players.updateOne(
          { _id: old._id, $or: [{ username: null }, { username: "" }, { username: { $exists: false } }] },
          { $set: { username, avatar, lastLoginAt: now, lastSeenAt: now } }
        );
        if (done.matchedCount === 0) return EMAIL_TAKEN();
        await createSession(String(old._id));
        return json({ ok: true, username, avatar });
      }

      // 2b) Brand new email: create the account.
      const res = await players.insertOne({
        email, username, avatar,
        xFollowed: false,
        points: 0, level: 1, attempts: 0,
        pointsUpdatedAt: now, // tie-break on the leaderboard: earlier to reach a score ranks higher
        createdAt: now, lastSeenAt: now, lastLoginAt: now,
      });
      await createSession(String(res.insertedId));
      return json({ ok: true, username, avatar });
    } catch (e: any) {
      // Duplicate key: either a parallel request took this email, or the username is taken.
      if (e?.code === 11000) {
        const dupEmail = !!e?.keyPattern?.email || String(e?.message).includes("email_1");
        return dupEmail ? EMAIL_TAKEN() : NAME_TAKEN();
      }
      throw e;
    }
  } catch (e) {
    console.error("[auth/signup]", e);
    return bad("Server is busy. Please try again in a moment.", 503, "SERVER");
  }
}