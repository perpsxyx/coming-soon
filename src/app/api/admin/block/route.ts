import { isAdmin } from "@/lib/admin";
import { blockPlayer, listBlocked, unblockEmail } from "@/lib/blocked";
import { bad, json } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET -> { blocked: [{ email, username, blockedAt }] } */
export async function GET() {
  if (!(await isAdmin())) return bad("Unauthorized", 401);
  return json({ blocked: await listBlocked() });
}

/** POST { query } (email or username) -> block + delete all data + instant logout */
export async function POST(req: Request) {
  if (!(await isAdmin())) return bad("Unauthorized", 401);
  try {
    const body = await req.json().catch(() => null);
    return json({ ok: true, ...(await blockPlayer(body?.query)) });
  } catch (e: any) {
    if (e?.message === "EMPTY") return bad("Enter an email or username.");
    if (e?.message === "NOT_FOUND") return bad("No player with this username.", 404);
    console.error("[admin/block]", e);
    return bad("Server error. Try again.", 500);
  }
}

/** DELETE { email } -> unblock */
export async function DELETE(req: Request) {
  if (!(await isAdmin())) return bad("Unauthorized", 401);
  const body = await req.json().catch(() => null);
  const ok = await unblockEmail(body?.email);
  return ok ? json({ ok: true }) : bad("This email is not blocked.", 404);
}