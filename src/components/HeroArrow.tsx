"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { assets } from "@/config/site";

/**
 * Down arrow of the first screen (hero), Figma position: desktop centre x=1210, y=573 of the 1302x708 frame.
 *
 * - It stays exactly in place and never moves with the scroll.
 * - It does NOT follow the visitor to the next sections: as soon as the page is scrolled it fades out,
 *   and it shows again when the visitor is back at the top.
 * - Click => jumps (smooth, see `scroll-behavior` in globals.css) to the next section, #giveaway.
 *
 * public/images/downnarraow.png is 620x620: the real circle is in the middle (~35.5%) with a glow around it,
 * so only the circle is clickable.
 */
export default function HeroArrow({ targetId }: { targetId: string }) {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden={!atTop}
      className={
        "pointer-events-none fixed z-50 transition-opacity duration-200 [--u:calc(100vw/1302)] " +
        (atTop ? "opacity-100 " : "opacity-0 ") +
        // phones
        "bottom-0 right-[-8px] h-[112px] w-[112px] " +
        // desktop (Figma units: 1 unit = 100vw / 1302): box 150, centre x=1210, y=573
        "md:bottom-auto md:right-[calc(var(--u)*17)] md:top-[calc(var(--u)*498)] md:h-[calc(var(--u)*150)] md:w-[calc(var(--u)*150)]"
      }
    >
      <Image src={assets.downArrow} alt="" fill sizes="150px" unoptimized className="object-contain" />
      <a
        href={`#${targetId}`}
        aria-label="Scroll down to the giveaway"
        tabIndex={atTop ? 0 : -1}
        className={
          "absolute left-1/2 top-1/2 h-[35.5%] w-[35.5%] -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8c48a] " +
          (atTop ? "pointer-events-auto" : "pointer-events-none")
        }
      />
    </div>
  );
}

//Hero Arrow