"use client";

import { useCallback, useEffect, useState } from "react";

type Row = { rank: number; username: string; email: string; level: number; attempts: number; points: number; xFollowed: boolean };
type Blocked = { email: string; username: string | null; blockedAt: string };
type Win = { round: number; rank: number; username: string; email: string; points: number; level: number; announcedAt: string; day: string };
type Data = {
  totalAccounts: number; reserved: number; remaining: number; ended: boolean; nextRound: number; roundsDone: number;
  totalPlayers: number; playersWithPoints: number; preview: Row[]; top100: Row[]; winners: Win[];
  nextResetAt: string; resetTz: string;
};

const fmt = (n: number) => n.toLocaleString("en-US");
const ord = (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : "3rd");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
/** "YYYY-MM-DD" (the winners' day in USA time) -> "Dec 4, 2026" */
const dayOf = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Text for Discord (usernames only) or for you (with emails). */
function roundText(w: Win[], withEmail: boolean, reserved?: number, total = 100) {
  const r = w[0];
  const lines = [`PerpRun Daily Top 3 - Round ${r.round} (${dayOf(r.day)})`, ""];
  w.forEach((x) => lines.push(`${ord(x.rank)}: ${x.username}${withEmail ? ` (${x.email})` : ""} - ${fmt(x.points)} pts, level ${x.level}`));
  lines.push("", "Each player wins a $10K Perpeye trading account.");
  if (reserved !== undefined) lines.push(`Accounts reserved: ${reserved}/${total}`);
  return lines.join("\n");
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement("textarea");
    t.value = text; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
  }
}

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => { await copy(text); setOk(true); setTimeout(() => setOk(false), 1500); }}
      className="border border-[#99804a]/50 bg-[#99804a]/15 px-3 py-1.5 text-[12px] text-white hover:bg-[#99804a]/30"
    >
      {ok ? "Copied ✓" : label}
    </button>
  );
}

const Card = ({ label, value }: { label: string; value: string }) => (
  <div className="border border-white/10 bg-[#181818] p-4">
    <p className="text-[12px] text-white/50">{label}</p>
    <p className="mt-1 text-2xl text-white">{value}</p>
  </div>
);

/* ---------------- login ---------------- */
function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "otp" | "password">("email");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(step === "email" ? { email } : { email, code }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || "Something went wrong.");
      if (d.done) return onDone();
      setStep(d.step);
    } catch (e2) {
      setErr((e2 as Error).message);
    }
    setBusy(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#101010] px-4">
      <form onSubmit={submit} noValidate className="w-full max-w-[380px] border border-white/10 bg-[#181818] p-6">
        <h1 className="text-xl text-white">Perpeye Admin</h1>
        <p className="mb-5 mt-1 text-[13px] text-white/50">
          {step === "email" ? "Enter the admin email." : step === "otp" ? `We sent a 6 digit code to ${email}.` : "Enter the admin password."}
        </p>
        {step === "email" ? (
          <input type="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Admin email"
            className="h-11 w-full border border-[#2e2e2e] bg-[#1c1c1c] px-4 text-white placeholder:text-[#666] focus:border-[#8f7a45] focus:outline-none" />
        ) : (
          <input type={step === "password" ? "password" : "text"} inputMode={step === "otp" ? "numeric" : undefined} autoFocus value={code}
            onChange={(e) => setCode(e.target.value)} placeholder={step === "otp" ? "6 digit code" : "Password"}
            className="h-11 w-full border border-[#2e2e2e] bg-[#1c1c1c] px-4 text-white placeholder:text-[#666] focus:border-[#8f7a45] focus:outline-none" />
        )}
        <button disabled={busy} className="mt-3 h-11 w-full bg-gradient-to-r from-white via-[#d8ceb4] to-[#8f7a45] text-black disabled:opacity-50">
          {busy ? "Please wait..." : step === "email" ? "Continue" : "Open dashboard"}
        </button>
        {err && <p role="alert" className="mt-3 text-[13px] text-red-400">{err}</p>}
      </form>
    </main>
  );
}

/* ---------------- dashboard ---------------- */
function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<Win[] | null>(null);
  const [blocked, setBlocked] = useState<Blocked[]>([]);
  const [blockQ, setBlockQ] = useState("");
  const [blockMsg, setBlockMsg] = useState("");
  const [blockBusy, setBlockBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard", { credentials: "include", cache: "no-store" });
    if (res.status === 401) return onLogout();
    if (!res.ok) return setErr("Could not load data.");
    setD(await res.json());
  }, [onLogout]);

  const loadBlocked = useCallback(async () => {
    const res = await fetch("/api/admin/block", { credentials: "include", cache: "no-store" });
    if (res.ok) setBlocked((await res.json()).blocked ?? []);
  }, []);

  useEffect(() => { load(); loadBlocked(); }, [load, loadBlocked]);

  /** q = email or username. Block = login/signup/game band + saara data delete + foran logout. */
  async function blockPlayer(q: string) {
    const query = q.trim();
    if (!query || blockBusy) return;
    if (!window.confirm(`Block "${query}"?\n\nThe player is logged out right away, can't log in, sign up or play, and ALL their points/level/progress are deleted. This cannot be undone.`)) return;
    setBlockBusy(true); setBlockMsg("");
    const res = await fetch("/api/admin/block", {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query }),
    });
    const r = await res.json().catch(() => ({}));
    if (res.status === 401) { setBlockBusy(false); return onLogout(); }
    setBlockMsg(res.ok ? `Blocked ${r.username ? `${r.username} (${r.email})` : r.email}.` : r.error || "Failed.");
    if (res.ok) setBlockQ("");
    await Promise.all([load(), loadBlocked()]);
    setBlockBusy(false);
  }

  async function unblock(email: string) {
    if (blockBusy || !window.confirm(`Unblock ${email}? They can sign up again (old data is not restored).`)) return;
    setBlockBusy(true); setBlockMsg("");
    const res = await fetch("/api/admin/block", {
      method: "DELETE", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
    });
    const r = await res.json().catch(() => ({}));
    if (res.status === 401) { setBlockBusy(false); return onLogout(); }
    setBlockMsg(res.ok ? `Unblocked ${email}.` : r.error || "Failed.");
    await loadBlocked();
    setBlockBusy(false);
  }

  async function announce() {
    if (!confirm) { setConfirm(true); setTimeout(() => setConfirm(false), 6000); return; }
    setBusy(true); setErr(""); setConfirm(false);
    const res = await fetch("/api/admin/announce", { method: "POST", credentials: "include" });
    const r = await res.json().catch(() => ({}));
    if (!res.ok) setErr(r.error || "Failed.");
    else setFresh(r.winners);
    await load();
    setBusy(false);
  }

  async function logout() {
    await fetch("/api/admin/auth", { method: "DELETE", credentials: "include" });
    onLogout();
  }

  if (!d) return <div className="min-h-screen bg-[#101010] p-10 text-white/60">{err || "Loading..."}</div>;

  const rounds = Array.from(new Set(d.winners.map((w) => w.round)));

  return (
    <main className="min-h-screen bg-[#101010] px-4 py-8 text-white">
      <div className="mx-auto max-w-[1000px]">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl">Perpeye Admin</h1>
          <div className="flex gap-2">
            <button onClick={load} className="border border-white/15 px-3 py-1.5 text-[12px] hover:bg-white/5">Refresh</button>
            <button onClick={logout} className="border border-white/15 px-3 py-1.5 text-[12px] hover:bg-white/5">Log out</button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Card label="Total players" value={fmt(d.totalPlayers)} />
          <Card label="Players with points" value={fmt(d.playersWithPoints)} />
          <Card label="Accounts reserved" value={`${d.reserved} / ${d.totalAccounts}`} />
          <Card label="Rounds announced" value={String(d.roundsDone)} />
        </div>

        {/* announce */}
        <section className="mt-6 border border-white/10 bg-[#181818] p-5">
          <h2 className="text-lg">Announce daily top 3 (Round {d.nextRound})</h2>
          <p className="mt-1 text-[13px] text-[#47b847]">
            Automatic: the top 3 are announced and reset by themselves every day at 12:00 AM ({d.resetTz}). Next: {new Date(d.nextResetAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })} (your local time). The button below is only for an extra manual round.
          </p>
          {d.ended ? (
            <p className="mt-2 text-[13px] text-[#47b847]">All 100 accounts are reserved. The giveaway has ended.</p>
          ) : (
            <>
              <p className="mt-1 text-[13px] text-white/50">
                Today&apos;s winners are the current top {d.preview.length}. When you announce, each gets one $10K account and ONLY these players are reset to 0 points / level 0.
                {d.remaining < 3 && ` Only ${d.remaining} account(s) left, so only the top ${d.remaining} win.`}
              </p>
              <ol className="mt-3 divide-y divide-white/10 text-[14px]">
                {d.preview.length === 0 && <li className="py-2 text-white/50">No player has points yet.</li>}
                {d.preview.map((p) => (
                  <li key={p.rank} className="flex justify-between gap-3 py-2">
                    <span>{ord(p.rank)} &nbsp;{p.username} <span className="text-white/40">({p.email})</span></span>
                    <span className="text-white/70">{fmt(p.points)} pts · lvl {p.level}</span>
                  </li>
                ))}
              </ol>
              <button
                onClick={announce}
                disabled={busy || d.preview.length === 0}
                className={`mt-4 h-11 px-6 text-black disabled:opacity-40 ${confirm ? "bg-red-400" : "bg-gradient-to-r from-white via-[#d8ceb4] to-[#8f7a45]"}`}
              >
                {busy ? "Announcing..." : confirm ? "Click again to confirm (this resets these players)" : "Announce top 3 & reset them"}
              </button>
            </>
          )}
          {err && <p role="alert" className="mt-3 text-[13px] text-red-400">{err}</p>}

          {fresh && (
            <div className="mt-4 border border-[#47b847]/40 bg-[#47b847]/10 p-4">
              <p className="mb-2 text-[13px] text-[#47b847]">Announced. Copy it and post it on Discord:</p>
              <pre className="whitespace-pre-wrap text-[13px]">{roundText(fresh, false, d.reserved, d.totalAccounts)}</pre>
              <div className="mt-3 flex gap-2">
                <CopyBtn text={roundText(fresh, false, d.reserved, d.totalAccounts)} label="Copy for Discord" />
                <CopyBtn text={roundText(fresh, true)} label="Copy with emails" />
              </div>
            </div>
          )}
        </section>

        {/* downloads */}
        <section className="mt-6 border border-white/10 bg-[#181818] p-5">
          <h2 className="text-lg">Download</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <a href="/api/admin/download?file=top100" className="border border-[#99804a]/50 bg-[#99804a]/15 px-4 py-2 text-[13px] hover:bg-[#99804a]/30">Top 100 players</a>
            <a href="/api/admin/download?file=players" className="border border-[#99804a]/50 bg-[#99804a]/15 px-4 py-2 text-[13px] hover:bg-[#99804a]/30">All players ({fmt(d.totalPlayers)})</a>
            <a href="/api/admin/download?file=winners" className="border border-[#99804a]/50 bg-[#99804a]/15 px-4 py-2 text-[13px] hover:bg-[#99804a]/30">All winners, every day ({d.winners.length}) .txt</a>
            <a href="/api/admin/download?file=winners-csv" className="border border-[#99804a]/50 bg-[#99804a]/15 px-4 py-2 text-[13px] hover:bg-[#99804a]/30">All winners .csv (Excel)</a>
          </div>
        </section>

        {/* block players */}
        <section className="mt-6 border border-white/10 bg-[#181818] p-5">
          <h2 className="text-lg">Block player</h2>
          <p className="mt-1 text-[13px] text-white/50">
            Blocked players are logged out immediately, can&apos;t log in, sign up or play again, and all their points / level / progress are deleted.
          </p>
          <form
            onSubmit={(e) => { e.preventDefault(); blockPlayer(blockQ); }}
            className="mt-3 flex flex-wrap gap-2"
          >
            <input
              value={blockQ}
              onChange={(e) => setBlockQ(e.target.value)}
              placeholder="Email or username"
              className="h-10 min-w-[240px] flex-1 border border-[#2e2e2e] bg-[#1c1c1c] px-3 text-[13px] text-white placeholder:text-[#666] focus:border-[#8f7a45] focus:outline-none"
            />
            <button disabled={blockBusy || !blockQ.trim()} className="h-10 bg-red-500/80 px-5 text-[13px] text-white hover:bg-red-500 disabled:opacity-40">
              {blockBusy ? "Please wait..." : "Block"}
            </button>
          </form>
          {blockMsg && <p className="mt-2 text-[13px] text-white/70">{blockMsg}</p>}
          <h3 className="mt-4 text-[14px] text-white/70">Blocked ({blocked.length})</h3>
          {blocked.length === 0 && <p className="mt-1 text-[13px] text-white/40">No blocked players.</p>}
          <ul className="mt-2 max-h-[260px] divide-y divide-white/5 overflow-auto text-[13px]">
            {blocked.map((b) => (
              <li key={b.email} className="flex items-center justify-between gap-3 py-2">
                <span>
                  {b.username ?? "-"} <span className="text-white/40">({b.email}) · {day(b.blockedAt)}</span>
                </span>
                <button onClick={() => unblock(b.email)} disabled={blockBusy} className="border border-white/15 px-3 py-1 text-[12px] hover:bg-white/5 disabled:opacity-40">
                  Unblock
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* winners history */}
        <section className="mt-6 border border-white/10 bg-[#181818] p-5">
          <h2 className="text-lg">Winners by round</h2>
          {rounds.length === 0 && <p className="mt-2 text-[13px] text-white/50">No round announced yet.</p>}
          {rounds.map((r) => {
            const w = d.winners.filter((x) => x.round === r);
            return (
              <div key={r} className="mt-4 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[14px]">Round {r} <span className="text-white/40">· {dayOf(w[0].day)}</span></p>
                  <div className="flex gap-2">
                    <CopyBtn text={roundText(w, false)} label="Copy for Discord" />
                    <CopyBtn text={roundText(w, true)} label="Copy with emails" />
                  </div>
                </div>
                <ul className="mt-2 text-[13px] text-white/80">
                  {w.map((x) => <li key={x.rank}>{ord(x.rank)} · {x.username} · {x.email} · {fmt(x.points)} pts · lvl {x.level}</li>)}
                </ul>
              </div>
            );
          })}
        </section>

        {/* top 100 */}
        <section className="mt-6 border border-white/10 bg-[#181818] p-5">
          <h2 className="text-lg">Top 100 (live)</h2>
          <div className="mt-3 max-h-[480px] overflow-auto">
            <table className="w-full min-w-[560px] text-left text-[13px]">
              <thead className="sticky top-0 bg-[#181818] text-white/40">
                <tr><th className="py-2">#</th><th>Player</th><th>Email</th><th>Level</th><th>Attempts</th><th className="text-right">Points</th><th></th></tr>
              </thead>
              <tbody>
                {d.top100.map((r) => (
                  <tr key={r.rank} className="border-t border-white/5">
                    <td className="py-2 text-white/50">{r.rank}</td><td>{r.username}</td><td className="text-white/60">{r.email}</td>
                    <td className="text-[#47b847]">{r.level}</td><td>{r.attempts}</td><td className="text-right">{fmt(r.points)}</td>
                    <td className="pl-3 text-right">
                      <button onClick={() => blockPlayer(r.email)} disabled={blockBusy} className="border border-red-500/50 px-2 py-0.5 text-[11px] text-red-300 hover:bg-red-500/20 disabled:opacity-40">
                        Block
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function AdminPage() {
  const [state, setState] = useState<"loading" | "out" | "in">("loading");
  useEffect(() => {
    fetch("/api/admin/auth", { credentials: "include", cache: "no-store" })
      .then((r) => r.json()).then((d) => setState(d.admin ? "in" : "out")).catch(() => setState("out"));
  }, []);
  if (state === "loading") return <div className="min-h-screen bg-[#101010]" />;
  return state === "in" ? <Dashboard onLogout={() => setState("out")} /> : <Login onDone={() => setState("in")} />;
}