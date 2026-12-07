/* eslint-disable @next/next/no-img-element */
import { assets } from "@/config/site";

export default function Announcement() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] items-center gap-[9px] border-l-[3px] border-[#8f7a45] bg-gradient-to-r from-[#2b2516] via-[#1b1912] to-transparent px-[14px] py-3 text-left">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#99804A26] bg-[#3b3322]">
        <img src={assets.announceIcon} alt="" className="h-[18px] w-[18px] object-contain" />
      </span>

      <div className="min-w-0">
        <p className="text-[13px] leading-[17px] text-white">Giveaway Announcement</p>
        <p className="mt-1 text-[11px] leading-[16px] text-[#8a8a8a]">
          Play PerpRun and climb the daily top 100 leaderboard. Each round runs from 6:00 AM UTC to 6:00 AM UTC the
          following day (24 hours). The daily top 3 winners will be announced on Discord and X after each round. Each
          winner will receive a $10K Perpeye trading account after launch, while accounts remain available.
        </p>
      </div>
    </div>
  );
}
































//Final