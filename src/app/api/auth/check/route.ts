import { getDb } from "@/lib/mongodb";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { bad, hasUsername, isEmail, json, normalizeEmail } from "@/lib/http";
import { isBlocked, BLOCKED_MSG } from "@/lib/blocked";

export const runtime = "nodejs";

/**
 * POST { email } -> { exists: boolean }
 * Read-only: it NEVER writes anything. The landing page / auth screen uses it to decide
 * "known email -> login" or "new email -> signup".
 */
export async function POST(req: Request) {
  try {
    if (!(await rateLimit(`check:${clientIp(req)}`, 60, 600))) return bad("Too many tries. Wait a few minutes.", 429, "RATE_LIMIT");
    const body = await req.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    if (!isEmail(email)) return bad("Enter a valid email", 400, "INVALID_EMAIL");
    if (await isBlocked(email)) return bad(BLOCKED_MSG, 403, "BLOCKED"); // blocked email: no login, no signup

    const found = await (await getDb())
      .collection("players")
      .findOne({ email }, { projection: { username: 1 } });
    // Only a finished account (has a username) counts as existing. Half-made ones are treated as "new".
    return json({ exists: hasUsername(found) });
  } catch (e) {
    console.error("[auth/check]", e);
    return bad("Server is busy. Please try again in a moment.", 503, "SERVER");
  }
}