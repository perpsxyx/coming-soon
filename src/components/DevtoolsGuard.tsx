"use client";

import { useEffect, useState } from "react";

/**
 * Path: src/components/DevtoolsGuard.tsx
 * Poori app pe: right click, F12, Ctrl/Cmd+Shift+I/J/C/K, Cmd+Opt+I/J/C/U, Ctrl/Cmd+U, Ctrl/Cmd+S band.
 * Agar phir bhi DevTools khul jaye (browser menu se) -> page dhak diya jata hai, /play pe game band ho kar "/" pe bhej diya jata hai.
 * Sirf production me chalta hai (npm run dev me kaam karta rahe). Band karna ho to NEXT_PUBLIC_DEVTOOLS_GUARD=off.
 */
const ON = process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_DEVTOOLS_GUARD !== "off";

export default function DevtoolsGuard() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ON) return;

    const onContext = (e: MouseEvent) => e.preventDefault();
    const onKey = (e: KeyboardEvent) => {
      const c = e.code || "";
      const mod = e.ctrlKey || e.metaKey;
      if (
        e.key === "F12" ||
        (mod && e.shiftKey && ["KeyI", "KeyJ", "KeyC", "KeyK"].includes(c)) ||
        (e.metaKey && e.altKey && ["KeyI", "KeyJ", "KeyC", "KeyU"].includes(c)) ||
        (mod && (c === "KeyU" || c === "KeyS"))
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    document.addEventListener("contextmenu", onContext);
    document.addEventListener("keydown", onKey, true);

    // DevTools band ho to "debugger" kuch nahi karta; khuli ho to wahan ruk jata hai -> time lagta hai -> pakra gaya.
    // new Function isliye ke production build "debugger" statement ko hata deta hai.
    const probe = new Function("debugger") as () => void;
    const check = () => {
      const t = performance.now();
      probe();
      const hit = performance.now() - t > 100;
      setOpen(hit);
      if (hit && window.location.pathname.startsWith("/play")) window.location.replace("/");
    };
    const id = window.setInterval(check, 1000);

    return () => {
      document.removeEventListener("contextmenu", onContext);
      document.removeEventListener("keydown", onKey, true);
      window.clearInterval(id);
    };
  }, []);

  if (!open) return null;
  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 2147483647, background: "#101010", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 24, fontSize: 16 }}
    >
      Developer tools are not allowed on this site. Close them to continue.
    </div>
  );
}