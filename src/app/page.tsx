import Image from "next/image";
import Header from "@/components/Header";
import { assets, site } from "@/config/site";

// Header may rely on --u (Figma frame width 1302)
const heroVars = { ["--u" as string]: "calc(100vw / 1302)" } as React.CSSProperties;

const TAGLINE =
  "Join the waitlist for early access to Perpeye, get launch updates, and be among the first to trade on-chain perpetuals on the platform.";

export default function Page() {
  return (
    <main className="relative flex h-screen h-[100svh] flex-col overflow-hidden bg-page" style={heroVars}>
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

      {/* Takes the remaining height and centres the content */}
      <section className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-5 pb-[4svh] text-center">
        {/* Logo scales with both width and height */}
        <div className="relative h-[min(92vw,52svh)] w-[min(92vw,52svh)] min-h-0 shrink -translate-x-[6%]">
          <Image
            src={assets.logo}
            alt={`${site.name} logo`}
            fill
            sizes="(max-width: 768px) 92vw, 52vh"
            priority
            unoptimized
            className="object-contain"
          />
        </div>

        <h1 className="mt-[2svh] shrink-0 text-balance text-[clamp(1.5rem,min(8.5vw,4.8svh),4rem)] font-normal leading-[1.15] tracking-[-0.02em] text-white">
          {site.headline}
        </h1>

        <p className="mt-[1.5svh] max-w-[31em] shrink-0 text-balance text-[clamp(0.8rem,min(3.6vw,1.8svh),1.25rem)] leading-relaxed text-[#8a8a8a]">
          {TAGLINE}
        </p>
      </section>
    </main>
  );
}