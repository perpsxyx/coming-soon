import Image from "next/image";
import Link from "next/link";
import { FaDiscord } from "react-icons/fa6";
import { RiTwitterXLine } from "react-icons/ri";
import SocialButton from "./SocialButton";
import { assets, site } from "@/config/site";

/** Same side margin as the header: 48 Figma units on desktop, 7.5vw on mobile. */
const vars = { ["--u" as string]: "calc(100vw / 1302)" } as React.CSSProperties;

export default function Footer() {
  return (
    <footer style={vars} className="relative z-10 border-t border-[#1f1f1f] px-[7.5vw] pb-8 pt-14 md:px-[calc(var(--u)*48)]">
      <div className="relative mx-auto flex max-w-[1200px] flex-col justify-between gap-10 md:max-w-none md:flex-row">
        <div>
          <Image src={assets.topLogo} alt={site.name} width={0} height={0} sizes="150px" className="h-auto w-[130px]" />
          <p className="mt-6 max-w-[260px] text-[13px] leading-snug text-[#666]">
            The Next Generation Trading Platform. Built For Ambitious Traders With Transparency, Security, And Long-Term Growth In Mind.
          </p>
          <div className="mt-6 flex gap-3">
            <SocialButton href={site.discordUrl} label="Discord"><FaDiscord className="h-[1em] w-[1em]" /></SocialButton>
            <SocialButton href={site.xUrl} label="X"><RiTwitterXLine className="h-[0.8em] w-[0.8em]" /></SocialButton>
          </div>
        </div>

        <nav className="text-[14px] md:absolute md:left-[calc(var(--u)*396)] md:top-0">
          <p className="mb-4 text-[11px] text-[#555]">Insights</p>
          <ul className="space-y-3 text-muted/70 ">
            <li className="hover:text-white"><Link href="/leaderboard">Leaderboard</Link></li>
            <li className="hover:text-white"><Link href="/play">Play PerpRun</Link></li>
            <li className="hover:text-white"><Link href="/game-rules">Giveaway & Game Rules</Link></li>
          </ul>
        </nav>

        <div className="flex items-end gap-2 text-[11px] text-[#555]">
           {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={assets.hyperliquid} alt="Hyperliquid" className="h-4 w-auto md:h-[21px]" />
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-[1200px] border-t border-[#1f1f1f] pt-6 text-[11px] text-[#555] md:max-w-none">
        © {new Date().getFullYear()} Perpeye · Perpetual Trading
      </p>
    </footer>
  );
}

//Final