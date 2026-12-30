// Single place to edit links and asset file names.

export const site = {
  name: "Perpeye",
  title: "Perpeye | Trade On Perpetual Markets, 24/7",
  description: "Join the waitlist for early access to Perpeye and win a $10K trading account.",
  headline: "Trade On Perpetual Markets, 24/7",
  tagline:
    "Join the waitlist for early access to Perpeye, get launch updates, and be among the first to trade perpetuals on the platform.",
  telegramUrl: "https://t.me/+f9ycSCJyVLExNTNk",
  discordUrl: "https://discord.gg/FfksttfBNt",
  xUrl: "https://x.com/Perpeye_xyz",
  xHandle: "@Perpeye_xyz",
  leaderboardPeriod: "Dec 5, 2026 – Present",
};

// If your files are .webp / .jpg / .svg, only change the extension here.
export const assets = {
  background: "/images/background.png",
  logo: "/images/logo.gif",
  topLogo: "/images/toplogo.png",
  // New images you need to drop into /public/images (names are editable here)
  stepWaitlist: "/images/steps/hourglass.png",
  downArrow: "/images/downnarraow.png",
  stepX: "/images/steps/x.png",
  stepTrophy: "/images/steps/trophy.png",
  stepGift: "/images/steps/gift.png",
  gamePreview: "/images/game-preview.png",
  podium: "/images/podium.png",
  leaderProf: "/images/leaderprof.png", // "Total Players" chip icon
  leaderboardGlow: "/images/glow-leaderboard.svg",
  chevron: "/images/icons/chevron-right.svg",
  hyperliquid: "/images/hyperliquid.png",
  announceIcon : '/images/anouce.svg',
  authBackground: "/images/logsinback.png", // change extension here if your file is .jpg/.webp
  authLogo: "/images/proprun.png",
  authIcon: "/images/loginlogo.png",
  avatar: (i: number) => `/images/avatars/avatar-${String(i + 1).padStart(2, "0")}.png`, // /public/avatars/0.png ... 20.png
};


export const AVATAR_COUNT = 21;