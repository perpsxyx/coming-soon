/**
 * PerpBridge: include in public/game/index.html BEFORE your game.js
 *   <script src="/game/perpbridge.js"></script>
 *
 * The game runs on the same domain (iframe), so the login cookie is sent automatically.
 *
 *   const state = await PerpBridge.load();          // { points, level, attempts } -> start HUD from here
 *   const run   = await PerpBridge.startRun();      // call when the ship launches (a new attempt)
 *   ... player plays ...
 *   const saved = await PerpBridge.endRun(pointsEarnedThisRun, levelReached); // call on game over
 *   // saved = { points, level, attempts }  (new totals, show them in the HUD)
 */
(function () {
  // Devtools shortcuts / right click bhi game iframe ke andar block (iframe ke key events parent tak nahi jate).
  if (location.hostname !== "localhost" && location.hostname !== "127.0.0.1") {
    document.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    document.addEventListener("keydown", function (e) {
      var c = e.code || "", mod = e.ctrlKey || e.metaKey;
      if (
        e.key === "F12" ||
        (mod && e.shiftKey && ["KeyI", "KeyJ", "KeyC", "KeyK"].indexOf(c) > -1) ||
        (e.metaKey && e.altKey && ["KeyI", "KeyJ", "KeyC", "KeyU"].indexOf(c) > -1) ||
        (mod && (c === "KeyU" || c === "KeyS"))
      ) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    // Game sirf /play ke andar (iframe) chale. Seedha /game/game.html khola to /play pe bhejo (wahan bhi guard hai).
    if (window.top === window) { location.replace("/play"); return; }

    // DevTools khulte hi (menu se bhi) game band: "debugger" sirf DevTools khuli ho to rukta hai.
    var probe = new Function("debugger");
    setInterval(function () {
      var t = performance.now();
      probe();
      if (performance.now() - t > 100) {
        try { window.top.location.replace("/"); } catch (e) { location.replace("/"); }
      }
    }, 1000);
  }

  var runId = null;
  var runP = null; // pending startRun() so a very fast game over still finds its runId

  async function call(url, body) {
    var res = await fetch(url, body === undefined ? { credentials: "include" } : {
      method: "POST", credentials: "include", keepalive: true, // keepalive: the save still arrives if the player jumps to the leaderboard right away
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    var data = await res.json().catch(function () { return {}; });
    if (res.status === 401) { window.top.location.href = "/play"; throw new Error("Not signed in"); }
    if (!res.ok) throw new Error(data.error || "Request failed");
    return data;
  }

  window.PerpBridge = {
    load: function () { return call("/api/game/state"); },
    startRun: function () {
      runId = null;
      runP = call("/api/game/start", {}).then(function (d) { runId = d.runId; return d; });
      return runP;
    },
    endRun: async function (gained, level, save) {
      if (runP) { try { await runP; } catch (e) { /* handled below */ } }
      if (!runId) throw new Error("startRun() was not called");
      var id = runId; runId = null;
      return call("/api/game/submit", { runId: id, gained: Math.floor(gained), level: Math.floor(level), save: save });
    },
  };
})();