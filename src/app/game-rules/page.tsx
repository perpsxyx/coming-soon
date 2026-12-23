// Path: src/app/game-rules/page.tsx  (new file)  ->  opens at /game-rules
import Image from "next/image";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import GoldButton from "@/components/GoldButton";
import Footer from "@/components/Footer";
import { assets, site } from "@/config/site";

export const metadata = { title: "Game Rules | Perpeye" };

const U = (n: number) => `calc(var(--u) * ${n})`;

/** Content of PerpRun_Game_Rules.pdf. Edit the text here; the layout below does not need to change. */
const INTRO =
  "Perpeye is giving away 100 trading accounts worth $10,000 each, for a total of $1 million in trading accounts. Every 24 hours, we’ll announce the daily top 3 players on the Perpeye Discord server. You can earn more than one account during the giveaway.";

type Block =
  | { type: "p"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "example"; text: string }
  | { type: "xlink"; before: string; after: string };

const SECTIONS: { title: string; blocks: Block[] }[] = [
  {
    title: "How to enter",
    blocks: [
      {
        type: "steps",
        items: [
          "Join the Perpeye waitlist with your email address.",
          "Follow @Perpeye_xyz on X.",
          "Play PerpRun to earn points, reach higher levels, and climb the leaderboard.",
        ],
      },
      { type: "p", text: "Entry is free. No purchase is required." },
    ],
  },
  {
    title: "PerpRun Game Rules",
    blocks: [
      {
        type: "steps",
        items: [
          "Keep your spaceship in the air. On mobile, tap to climb. On desktop, hold the Spacebar to climb and release it to descend. Keep your ship above the floor.",
          "Dodge fireballs and destroy enemies. Avoid incoming fireballs. When an enemy ship appears, your spaceship fires automatically. Line up your shots to destroy it.",
          "Collect Perpeye coins. Each coin you collect adds to your score.",
          "Watch for level flags. When you complete a level, a flag appears and a notification confirms your progress.",
          "Retry after game over. Select Retry to continue from where your run ended.",
          "Pick up where you left off. If you close the game, sign back in with the same email address to resume your saved progress.",
          "Your leaderboard position is determined by your level and points. For example, if two players reach Level 500, the player with the higher number of points will rank higher on the leaderboard.",
        ],
      },
    ],
  },
  {
    title: "Daily Round Schedule",
    blocks: [
      {
        type: "p",
        text: "Each 24-hour round runs from 6:00 AM UTC to 6:00 AM UTC the following day.",
      },
    ],
  },
  {
    title: "How the daily top 3 are decided",
    blocks: [
      {
        type: "p",
        text: "Each round lasts 24 hours. The leaderboard shows the top 100 players. Your position when the round ends determines your final rank for that day.",
      },
      {
        type: "p",
        text: "At the end of each round, we’ll announce the daily top 3 players on Discord. Each of those players earns one $10K Perpeye trading account, while accounts are available.",
      },
      {
        type: "example",
        text: "For example, if you reach 2nd place during the day but finish 4th when the round ends, you keep your points and level and can continue playing in the next round.",
      },
    ],
  },
  {
    title: "Whose points and levels reset?",
    blocks: [
      {
        type: "p",
        text: "After we announce the daily top 3 on Discord, only those three players have their points and levels reset to zero. To compete again, they start from 0 points at level 0.",
      },
      { type: "p", text: "Everyone else keeps their points and level." },
      {
        type: "example",
        text: "For example, if you finish 4th with 8,000 points at level 12, you enter the next round with 8,000 points at level 12.",
      },
    ],
  },
  {
    title: "Inactivity & Fair Play Policy",
    blocks: [
      {
        type: "p",
        text: "If you remain inactive for more than 2 days or play briefly just to maintain your participation without genuinely competing, your points, attempts, and level will be reset to zero. Such behavior is considered unfair to dedicated players who invest their time and effort.",
      },
    ],
  },
  {
    title: "Can you earn more than one account?",
    blocks: [
      {
        type: "p",
        text: "Yes, you can win a maximum of two $10K trading accounts per player.",
      },
      {
        type: "p",
        text: "If you start again from zero and finish in the daily top 3 in a later round, we’ll announce your name on Discord again and reserve another $10K account for you, subject to availability.",
      },
      {
        type: "example",
        text: "For example, if you finish 1st on Monday and 3rd on Tuesday after starting from zero, you’ll earn two separate $10K trading accounts.",
      },
      {
        type: "p",
        text: "Once you reach the two-account limit, you’ll no longer be eligible for additional rewards.",
      },
    ],
  },
  {
    title: "When can you claim your account?",
    blocks: [
      {
        type: "p",
        text: "We reserve your account when we announce your name among the daily top 3 on Discord. You can claim each account you earn after Perpeye launches.",
      },
      { type: "xlink", before: "We’ll share the launch date on X at ", after: "." },
    ],
  },
  {
    title: "When does the giveaway end?",
    blocks: [
      {
        type: "p",
        text: "The giveaway ends once all 100 accounts have been reserved. Each account a repeat recipient earns counts toward that total.",
      },
      {
        type: "example",
        text: "If three accounts are awarded in each of the first 33 rounds, that leaves one account for round 34. We’ll still announce the daily top 3 on Discord, and the 1st-place player will receive the final $10K account.",
      },
    ],
  },
  {
    title: "How Long Will the Giveaway Run?",
    blocks: [{ type: "p", text: "The $1M Trading Account Giveaway will run for 34 days." }],
  },

  {
    title: "Participation Limit & Fair Play",
    blocks: [
      {
        type: "p",
        text: "Each player may participate up to two times. Using different email addresses to bypass this limit and win additional accounts will be considered cheating. Violators will be denied access to their giveaway accounts after launch.",
      },
    ],
  },
  {
    title: "Giveaway Account Payout Policy",
    blocks: [
      {
        type: "p",
        text: "All $10,000 giveaway accounts are subject to a maximum payout of 3%.",
      },
    ],
  },

  {
    title: "Maximum Payout Limit Free Trading Accounts",
    blocks: [
      {
        type: "p",
        text: "All free trading accounts awarded through Perpeye giveaways are subject to a maximum payout limit of 3% of the initial account size per payout request. These accounts include only one funded phase, with no additional funded cycles or account renewals.",
      },
      {
        type: "example",
        text: "For example, a $10,000 free trading account has a maximum payout limit of $300 per request.",
      },
      {
        type: "p",
        text: "This rule applies exclusively to free giveaway accounts and does not apply to purchased trading accounts. All other applicable trading and payout rules remain in effect.",
      },
    ],
  },


];

const BODY = "text-[14px] leading-[21px] text-[#8a8a8a] md:text-[length:calc(var(--u)*14)] md:leading-[calc(var(--u)*21)]"; // same as the home page tagline

function renderBlock(b: Block, i: number) {
  switch (b.type) {
    case "p":
      return (
        <p key={i} className={BODY}>
          {b.text}
        </p>
      );
    case "steps":
      return (
        <ol key={i} className="space-y-3 md:space-y-[calc(var(--u)*12)]">
          {b.items.map((item, n) => (
            <li key={item} className="flex items-start gap-3 md:gap-[calc(var(--u)*14)]">
              <span className="mt-[1px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#8f7a45] text-[12px] font-medium text-black md:h-[calc(var(--u)*24)] md:w-[calc(var(--u)*24)] md:text-[length:calc(var(--u)*12)]">
                {n + 1}
              </span>
              <span className={BODY.replace("text-[#8a8a8a]", "text-[#d6d6d6]")}>{item}</span>
            </li>
          ))}
        </ol>
      );
    case "example":
      return (
        <p
          key={i}
          className={`border-l-[3px] border-[#8f7a45] bg-gradient-to-r from-[#2b2516] via-[#1b1912] to-transparent px-4 py-3 md:px-[calc(var(--u)*18)] md:py-[calc(var(--u)*14)] ${BODY.replace("text-[#8a8a8a]", "text-[#b9b2a0]")}`}
        >
          {b.text}
        </p>
      );
    case "xlink":
      return (
        <p key={i} className={BODY}>
          {b.before}
          <a href={site.xUrl} target="_blank" rel="noopener noreferrer" className="text-[#d8c48a] underline-offset-4 hover:underline">
            {site.xHandle}
          </a>
          {b.after}
        </p>
      );
  }
}

/**
 * Same look as the leaderboard page (light rays, logo, back button, dark page, gold accents).
 * --u = 1 Figma px (Figma frame 1292 wide). Phones: 1px. md+: scales with the screen (never below 0.8px).
 */
export default function GameRulesPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-page [--u:1px] md:[--u:max(0.8px,calc(100vw/1292))]">
      {/* light rays */}
      <div aria-hidden className="fade-bottom pointer-events-none absolute inset-x-0 top-0">
        <Image src={assets.background} alt="" width={0} height={0} sizes="100vw" priority className="h-[38vh] w-full object-cover object-top md:h-auto" />
      </div>

      {/* logo only */}
      <header className="absolute left-0 top-0 z-10 px-4 pt-6 md:px-0 md:pl-[calc(var(--u)*75)] md:pt-[calc(var(--u)*25)]">
        <Link href="/" className="inline-block">
          <Image src={assets.topLogo} alt={site.name} width={0} height={0} sizes="150px" priority className="h-auto w-[100px] md:w-[calc(var(--u)*104)]" />
        </Link>
      </header>

      <section
        className="relative z-10 mx-auto px-4 pb-20 pt-24 md:px-0 md:pt-[calc(var(--u)*112)]"
        style={{ width: "min(calc(var(--u) * 820), 100%)" }}
      >
        {/* back button (left) */}
        <div>
          <Link
            href="/"
            aria-label="Back"
            className="flex items-center justify-center border border-white/10 bg-[#1f1f1f] text-white"
            style={{ width: 42, height: 42 }}
          >
            <FiArrowLeft size={26} strokeWidth={1.5} />
          </Link>
        </div>

        {/* title */}
        <div className="mt-6 text-center md:mt-[calc(var(--u)*-8)]">
          <p className="text-[13px] text-[#b89c5a]/70 md:text-[length:calc(var(--u)*14)] md:leading-[calc(var(--u)*20)]">$1M Trading Account Giveaway</p>
          <h1 className="mt-2 text-[2rem] font-normal leading-none tracking-[-0.02em] text-white md:mt-[calc(var(--u)*8)] md:text-[length:calc(var(--u)*38.7)] md:leading-[calc(var(--u)*45)]">
            PerpRun Game Rules
          </h1>
          <p className={`mx-auto mt-5 max-w-[680px] md:mt-[calc(var(--u)*20)] md:max-w-none ${BODY}`}>{INTRO}</p>
        </div>

        {/* rules */}
        <div className="mt-10 space-y-5 md:mt-[calc(var(--u)*44)] md:space-y-[calc(var(--u)*20)]">
          {SECTIONS.map((s, idx) => (
            <article
              key={s.title}
              className="border border-[#1f1f1f] bg-[#161616] px-5 py-6 md:px-[calc(var(--u)*32)] md:py-[calc(var(--u)*30)]"
            >
              <h2 className="flex items-baseline gap-3 text-[1.25rem] font-normal tracking-[-0.01em] text-white md:gap-[calc(var(--u)*14)] md:text-[length:calc(var(--u)*21.5)] md:leading-[calc(var(--u)*28)]">
                <span className="text-[#b89c5a]">{idx + 1}.</span>
                {s.title}
              </h2>
              <div className="mt-4 space-y-4 md:mt-[calc(var(--u)*16)] md:space-y-[calc(var(--u)*16)]">{s.blocks.map(renderBlock)}</div>
            </article>
          ))}
        </div>

        {/* Play PerpRun: same button as the game section on the home page */}
        <div className="mt-12 flex justify-center md:mt-[calc(var(--u)*56)]">
          <GoldButton
            href="/play"
            variant="white"
            className="!h-10 !px-3 !text-[12px] leading-none md:[--u:calc(100vw/1302)] md:!h-[calc(var(--u)*39)] md:!w-[calc(var(--u)*173)] md:!gap-[calc(var(--u)*7)] md:!px-0 md:!text-[length:calc(var(--u)*12.5)] [&>span]:shrink-0 md:[&>span]:!h-[calc(var(--u)*16)] md:[&>span]:!w-[calc(var(--u)*16)] md:[&>span>svg]:!h-[calc(var(--u)*10)] md:[&>span>svg]:!w-[calc(var(--u)*10)]"
          >
            Play PerpRun
          </GoldButton>
        </div>
      </section>

      <Footer />
    </main>
  );
}