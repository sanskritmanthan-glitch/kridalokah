/* Sūtra Arrows — board layout and rules (no DOM).
   Each gold arrow is one step of a real derivation. An arrow can fly only when
   (1) it is the next step of the derivation and (2) nothing lies on its path.
   Boards are built backwards from the last step, so the correct order always works. */
const SA = (() => {
  const N = 10;
  const DIRS = { r: [0, 1], l: [0, -1], u: [-1, 0], d: [1, 0] };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  // Arrow length in cells from its label.
  function lenFor(label) { const n = [...label.replace(/\s/g, "")].length; return n <= 5 ? 2 : n <= 11 ? 3 : 4; }
  // Cells of an arrow: tail first, head last.
  function body(a) { const [dr, dc] = DIRS[a.dir], out = []; for (let i = 0; i < a.len; i++) out.push([a.r + dr * i, a.c + dc * i]); return out; }
  function head(a) { const b = body(a); return b[b.length - 1]; }
  function path(a) { const [dr, dc] = DIRS[a.dir], [hr, hc] = head(a), out = []; for (let r = hr + dr, c = hc + dc; r >= 0 && r < N && c >= 0 && c < N; r += dr, c += dc) out.push([r, c]); return out; }
  const key = (r, c) => r * N + c;
  function inside(cells) { return cells.every(([r, c]) => r >= 0 && r < N && c >= 0 && c < N); }

  function layout(level, seed, nDecoys) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const r = rng(seed + attempt * 7777), res = tryLayout(level, r, nDecoys);
      if (res) return res;
    }
    throw new Error("no layout");
  }
  function tryLayout(level, rand, nDecoys) {
    const occ = new Map(), placed = [];
    const steps = level.arrows.map((a, i) => ({ ...a, kind: "gold", step: i, len: lenFor(a.state) }));
    // Place from the last step to the first: a step's path must be clear of every later step.
    for (let k = steps.length - 1; k >= 0; k--) {
      const a = steps[k]; let best = null, bestScore = -1;
      for (let t = 0; t < 140; t++) {
        const dir = "rlud"[Math.floor(rand() * 4)], cand = { ...a, dir, r: Math.floor(rand() * N), c: Math.floor(rand() * N) };
        const b = body(cand);
        if (!inside(b) || b.some(([y, x]) => occ.has(key(y, x)))) continue;
        if (path(cand).some(([y, x]) => occ.has(key(y, x)))) continue;
        // Prefer spots that sit across a later arrow's path (the board interlocks),
        // and horizontal arrows, which are easier to read.
        let score = rand();
        const cells = new Set(b.map(([y, x]) => key(y, x)));
        if (placed.some(p => path(p).some(([y, x]) => cells.has(key(y, x))))) score += 1.2;
        if (dir === "r" || dir === "l") score += 0.5;
        if (score > bestScore) { bestScore = score; best = cand; }
      }
      if (!best) return null;
      placed.push(best); body(best).forEach(([y, x]) => occ.set(key(y, x), best));
    }
    // Decoys never fly, so they must lie off every gold path.
    const goldPaths = new Set(placed.flatMap(p => path(p).map(([y, x]) => key(y, x))));
    const pool = level.decoys.slice(); const decoys = [];
    for (let d = 0; d < nDecoys && pool.length; d++) {
      const src = pool.splice(Math.floor(rand() * pool.length), 1)[0];
      const a = { ...src, kind: "decoy", len: lenFor(src.state) };
      let ok = null;
      for (let t = 0; t < 200 && !ok; t++) {
        const cand = { ...a, dir: "rlud"[Math.floor(rand() * 4)], r: Math.floor(rand() * N), c: Math.floor(rand() * N) };
        const b = body(cand);
        if (!inside(b) || b.some(([y, x]) => occ.has(key(y, x)) || goldPaths.has(key(y, x)))) continue;
        ok = cand;
      }
      if (ok) { decoys.push(ok); body(ok).forEach(([y, x]) => occ.set(key(y, x), ok)); }
    }
    const all = placed.concat(decoys);
    all.forEach((a, i) => a.id = i);
    return all;
  }

  function newGame(level, seed, cfg) {
    const arrows = layout(level, seed, cfg.decoys || 0);
    return { level, cfg, arrows, next: 0, hearts: 3, mistakes: [], state: "play",
             time: cfg.time || 0, timeMax: cfg.time || 0, moves: 0, gone: new Set() };
  }
  function blocker(g, a) {
    const live = new Map();
    for (const o of g.arrows) if (!g.gone.has(o.id) && o !== a) body(o).forEach(([y, x]) => live.set(key(y, x), o));
    for (const [y, x] of path(a)) if (live.has(key(y, x))) return { by: live.get(key(y, x)), at: [y, x] };
    return null;
  }
  // Returns {ok, why, ...}. why: "decoy" | "early" | "late" | "blocked".
  function tap(g, id) {
    if (g.state !== "play") return { ok: false, why: "over" };
    const a = g.arrows.find(x => x.id === id); if (!a || g.gone.has(id)) return { ok: false, why: "gone" };
    g.moves++;
    let res;
    // A silver arrow is never a step; a blocked arrow bounces whatever its turn (so a blocked
    // arrow can never be the next step: the board itself is a clue); a free arrow out of turn waits.
    const b = a.kind === "decoy" ? null : blocker(g, a);
    if (a.kind === "decoy") { g.gone.add(id); res = { ok: false, why: "decoy", a }; }
    else if (b) res = { ok: false, why: "blocked", a, ...b };
    else if (a.step !== g.next) res = { ok: false, why: a.step > g.next ? "early" : "late", a, need: g.level.arrows[a.step - 1] };
    else res = { ok: true, a };
    if (res.ok) {
      g.gone.add(id); g.next++;
      if (g.cfg.time) g.time = Math.min(g.timeMax, g.time + (g.cfg.bonus || 5));
      if (g.next === g.level.arrows.length) g.state = "won";
    } else {
      g.hearts--; g.mistakes.push({ why: res.why, state: a.state, code: a.code });
      if (g.hearts <= 0) g.state = "lost";
    }
    return res;
  }
  function tick(g, dt) {
    if (!g.cfg.time || g.state !== "play") return;
    g.time -= dt; if (g.time <= 0) { g.time = 0; g.state = "timeout"; }
  }
  // What a bot (or a hint) would play now.
  function solution(g) { return g.arrows.find(a => a.kind === "gold" && a.step === g.next && !g.gone.has(a.id)); }
  return { N, DIRS, body, head, path, lenFor, newGame, tap, tick, blocker, solution, rng };
})();
if (typeof module !== "undefined") module.exports = SA;
