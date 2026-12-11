"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMe, type Me } from "@/lib/authClient";

/**
 * Path: src/components/PlayFlow.tsx
 * /play : no valid 24h session -> login (then back here). Logged in -> the game, FULL PAGE
 * (no frame, no border, no rounded corners), exactly like the Figma.
 */
export default function PlayFlow() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => {
    getMe().then((m) => (m ? setMe(m) : router.replace("/auth/login?next=/play")));
  }, [router]);

  // Admin ne block kiya -> account delete ho jata hai -> session khatam. Har 10s check, foran login page pe.
  useEffect(() => {
    if (!me) return;
    const id = setInterval(async () => {
      try {
        const r = await fetch("/api/auth/session", { credentials: "include", cache: "no-store" });
        if (!r.ok) return; // server busy: is baar skip, player ko bila wajah logout nahi karna
        const d = await r.json();
        if (!d.player) router.replace("/auth/login?next=/play");
      } catch {
        /* network blip: ignore */
      }
    }, 10_000);
    return () => clearInterval(id);
  }, [me, router]);

  if (!me) return <div className="fixed inset-0 bg-[#101010]" />;

  return (
    <iframe
      src="/game/game.html"
      title="PerpRun"
      allow="autoplay; fullscreen"
      className="fixed inset-0 block h-[100dvh] w-screen border-0 bg-[#101010]"
    />
  );
}