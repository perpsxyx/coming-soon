import Image from "next/image";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { assets, site } from "@/config/site";
import { getDb } from "@/lib/mongodb";
import { isBlocked } from "@/lib/blocked";
import { rateLimit } from "@/lib/rateLimit";
import { isEmail, normalizeEmail } from "@/lib/http";

// Header may rely on --u (Figma frame width 1302)
const heroVars = { ["--u" as string]: "calc(100vw / 1302)" } as React.CSSProperties;

const TAGLINE =
  "Join the waitlist for early access to Perpeye, get launch updates, and be among the first to trade on-chain perpetuals on the platform.";

const MESSAGES: Record<string, string> = {
  ok: "You’re on the waitlist!",
  exists: "You’re already on the waitlist!",
  invalid: "Enter a valid email",
  limit: "Too many tries. Try again later.",
  error: "Something went wrong. Please try again.",
};

/** Sirf email players collection main save hoti hai. Koi login / signup / redirect to other page nahi. */
async function joinWaitlist(formData: FormData) {
  "use server";

  const email = normalizeEmail(formData.get("email"));
  if (!isEmail(email)) redirect("/?waitlist=invalid");

  let status = "ok";
  try {
    const h = headers();
    const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";

    if (!(await rateLimit(`waitlist:${ip}`, 30, 3600))) status = "limit";
    else if (!(await isBlocked(email))) {
      const now = new Date();
      // $setOnInsert: pehle se mojood player ka data bilkul change nahi hota.
      // Default fields is liye ke baad main normal signup is record ko complete kar sake.
      const res = await (await getDb()).collection("players").updateOne(
        { email },
        {
          $setOnInsert: {
            email, username: null, avatar: null,
            xFollowed: false, points: 0, level: 1, attempts: 0,
            pointsUpdatedAt: now, createdAt: now, lastSeenAt: now,
          },
        },
        { upsert: true }
      );
      if (res.upsertedCount === 0) status = "exists";
    }
  } catch (e: any) {
    // 11000 = same email aik hi waqt main dobara aayi, yani already saved
    if (e?.code === 11000) status = "exists";
    else {
      console.error("[waitlist]", e);
      status = "error";
    }
  }
  redirect(`/?waitlist=${status}`);
}

export default function Page({ searchParams }: { searchParams: { waitlist?: string } }) {
  const status = searchParams.waitlist ?? "";
  const message = Object.hasOwn(MESSAGES, status) ? MESSAGES[status] : "";

  return (
    <main className="relative flex min-h-screen min-h-[100svh] flex-col overflow-hidden bg-page" style={heroVars}>
      {/* Light rays */}
      <div aria-hidden className="fade-bottom pointer-events-none absolute inset-x-0 top-0">
        <Image
          src={assets.background}
          alt=""
          width={0}
          height={0}
          sizes="100vw"
          priority
          className="h-[38vh] w-full object-cover object-top md:h-auto"
        />
      </div>

      <div className="relative z-20 w-full shrink-0">
        <Header />
      </div>

      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-[3svh] text-center">
        {/* --s = GIF size. GIF ke upar khali jagah hai, is liye box ki height 0.82 aur image upar shift. */}
        <div className="pointer-events-none relative h-[calc(var(--s)*0.82)] w-[var(--s)] shrink-0 [--s:min(108vw,62svh)] md:[--s:min(90vw,72svh)]">
          <div className="absolute left-[calc(var(--s)*0.05)] top-[calc(var(--s)*-0.12)] h-[calc(var(--s)*0.9)] w-[calc(var(--s)*0.9)] -translate-x-[3%]">
            <Image
              src={assets.logo}
              alt={`${site.name} logo`}
              fill
              sizes="(max-width: 768px) 108vw, 72vh"
              priority
              unoptimized
              className="object-contain"
            />
          </div>
        </div>

        <h1 className="mt-[1.5svh] text-balance text-[clamp(1.75rem,min(8.5vw,5.2svh),4rem)] font-normal leading-[1.15] tracking-[-0.02em] text-white">
          {site.headline}
        </h1>

        <p className="mt-[1.5svh] max-w-[31em] text-balance text-[clamp(0.875rem,min(3.8vw,2svh),1.25rem)] leading-relaxed text-[#8a8a8a]">
          {TAGLINE}
        </p>

        <form action={joinWaitlist} className="mt-[2.5svh] flex w-full max-w-[507px] flex-col gap-3 sm:flex-row sm:gap-2">
          <input
            type="email"
            name="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="Enter your email"
            aria-label="Email"
            className="h-12 w-full flex-none border border-[#2e2e2e] bg-[#1c1c1c] px-5 text-[16px] text-white placeholder:text-[#666] focus:border-[#8f7a45] focus:outline-none sm:flex-1 sm:text-[14px]"
          />
          <button
            type="submit"
            className="inline-flex h-12 flex-none items-center justify-center gap-2 whitespace-nowrap bg-gradient-to-r from-white via-[#d8ceb4] to-[#8f7a45] px-8 text-[14px] text-black transition-opacity hover:opacity-90"
          >
            Join the waitlist
            <span aria-hidden className="flex h-5 w-5 items-center justify-center rounded-full bg-black text-[12px] text-white">→</span>
          </button>
        </form>

        {message && (
          <>
            <style>{"@keyframes waitlist-hide{to{opacity:0;visibility:hidden}}"}</style>
            {/* key: har submit pe naya element, taake 3s wala timer dobara chalay */}
            <p
              key={Date.now()}
              role="status"
              style={{ animation: "waitlist-hide 0.3s ease 3s forwards" }}
              className={`mt-3 text-[14px] ${status === "ok" || status === "exists" ? "text-[#d8ceb4]" : "text-red-400"}`}
            >
              {message}
            </p>
          </>
        )}
      </section>
    </main>
  );
}