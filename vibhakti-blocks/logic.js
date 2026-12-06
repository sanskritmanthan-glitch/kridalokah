"use strict";
// Vibhakti Blocks — the rules of play, kept apart from drawing so a test bot can play every level.
// The tray has 8 rows, one per vibhakti (prathamā … sambodhana), and 8 columns.
// A block may stand only in a row of its own vibhakti; a form shared by several cases (रामौ) fits all of them.
const VB = (() => {
  const ROWS = 8, COLS = 8;
  const VIBH = ["प्रथमा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी", "षष्ठी", "सप्तमी", "सम्बोधनम्"];
  const VAC = ["एकवचनम्", "द्विवचनम्", "बहुवचनम्"];
  const SHAPES = {
    one: [[0, 0]], h2: [[0, 0], [0, 1]], h3: [[0, 0], [0, 1], [0, 2]],
    v2: [[0, 0], [1, 0]], v3: [[0, 0], [1, 0], [2, 0]], sq: [[0, 0], [0, 1], [1, 0], [1, 1]]
  };
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  // Every row (vibhakti) in which this stem shows this exact form, in any vacana.
  function rowsOf(stem, f) {
    const out = [];
    for (let v = 0; v < ROWS; v++) for (let n = 0; n < 3; n++) if (stem.f[v * 3 + n] === f) { out.push(v); break; }
    return out;
  }
  function newGame(cfg, seed) {
    const g = {
      cfg, stems: cfg.stems.map(i => VB_STEMS[i]), r: rng(seed || 7),
      grid: Array.from({ length: ROWS }, () => Array(COLS).fill(null)),
      offer: [], cleared: 0, score: 0, water: 0, waterClock: 0, moves: 0, streak: 0,
      shuffles: 1, mistakes: [], state: "play", lastClear: []
    };
    g.offer = newOffer(g);
    return g;
  }
  function chooseShape(g) {
    const w = g.cfg.shapes, keys = Object.keys(w); let t = g.r() * keys.reduce((a, k) => a + w[k], 0);
    for (const k of keys) { t -= w[k]; if (t <= 0) return k; } return keys[0];
  }
  // A row is a good target if it already holds blocks and lies above the water.
  function chooseRow(g, height) {
    const top = ROWS - g.water - height;
    if (top < 0) return 0;
    const fills = [];
    for (let v = 0; v <= top; v++) fills.push([g.grid[v].filter(Boolean).length + g.r() * 1.5, v]);
    fills.sort((a, b) => b[0] - a[0]);
    return g.r() < .6 ? fills[0][1] : pick(g.r, fills)[1];
  }
  function makePiece(g) {
    for (let tries = 0; tries < 30; tries++) {
      const kind = chooseShape(g), shape = SHAPES[kind], height = Math.max(...shape.map(p => p[0])) + 1;
      const v0 = chooseRow(g, height), vertical = kind[0] === "v" || kind === "sq";
      const stem0 = pick(g.r, g.stems), n0 = pick(g.r, g.cfg.vac);
      const cells = []; let ok = true;
      for (const [dr, dc] of shape) {
        const v = v0 + dr;
        // A tall piece runs down one word's cases; a wide piece gathers different words in one case.
        const stem = vertical && dc === 0 ? stem0 : (kind === "sq" ? (dc ? g.stems[(g.stems.indexOf(stem0) + 1) % g.stems.length] : stem0) : pick(g.r, g.stems));
        const n = vertical ? n0 : pick(g.r, g.cfg.vac);
        const f = stem.f[v * 3 + n];
        if (!f) { ok = false; break; }
        cells.push({ dr, dc, f, stem: stem.n, g: stem.g, rows: rowsOf(stem, f), tile: g.stems.indexOf(stem) % 4 });
      }
      if (ok) return { kind, cells };
    }
    return { kind: "one", cells: [{ dr: 0, dc: 0, f: g.stems[0].f[0], stem: g.stems[0].n, g: g.stems[0].g, rows: [0], tile: 0 }] };
  }
  function canPlace(g, piece, r, c) {
    for (const cell of piece.cells) {
      const rr = r + cell.dr, cc = c + cell.dc;
      if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) return { ok: false, why: "edge" };
      if (rr >= ROWS - g.water) return { ok: false, why: "water" };
      if (g.grid[rr][cc]) return { ok: false, why: "full" };
      if (!cell.rows.includes(rr)) return { ok: false, why: "case", cell, row: rr };
    }
    return { ok: true };
  }
  function fitsAnywhere(g, piece) {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (canPlace(g, piece, r, c).ok) return true;
    return false;
  }
  function newOffer(g) {
    let set = [];
    for (let tries = 0; tries < 40; tries++) {
      set = [makePiece(g), makePiece(g), makePiece(g)];
      if (set.filter(p => fitsAnywhere(g, p)).length >= 2) break;  // at least two of the three always fit
    }
    return set;
  }
  // Place a piece; returns what happened so the page can animate it.
  function place(g, slot, r, c) {
    const piece = g.offer[slot];
    if (!piece) return { ok: false };
    const test = canPlace(g, piece, r, c);
    if (!test.ok) {
      if (test.why === "case") g.mistakes.push({ f: test.cell.f, stem: test.cell.stem, row: test.row, rows: test.cell.rows });
      g.streak = 0;
      return test;
    }
    for (const cell of piece.cells) g.grid[r + cell.dr][c + cell.dc] = { f: cell.f, stem: cell.stem, tile: cell.tile };
    g.moves++; g.score += 10 * piece.cells.length; g.offer[slot] = null;
    const full = [];
    for (let v = 0; v < ROWS; v++) if (g.grid[v].every(Boolean)) full.push(v);
    for (const v of full) g.grid[v] = Array(COLS).fill(null);
    if (full.length) {
      g.streak++; g.cleared += full.length;
      g.score += 100 * full.length * full.length + 50 * (g.streak - 1);
      g.water = Math.max(0, g.water - full.length); g.waterClock = 0;
      g.shuffles = Math.min(3, g.shuffles + 1);  // every cleared row earns a fresh offer
    } else g.streak = 0;
    g.lastClear = full;
    if (g.offer.every(p => !p)) g.offer = newOffer(g);
    if (g.cleared >= g.cfg.goal) g.state = "won";
    else if (!g.offer.some(p => p && fitsAnywhere(g, p))) g.state = g.shuffles > 0 ? "stuck" : "lost";
    return { ok: true, cleared: full };
  }
  function shuffle(g) {
    if (g.shuffles <= 0) return false;
    g.shuffles--; g.offer = newOffer(g);
    g.state = g.offer.some(p => fitsAnywhere(g, p)) ? "play" : "lost";
    return true;
  }
  // The stepwell water rises on a timer; each cleared row pushes it back.
  function tick(g, dt) {
    if (g.state !== "play" || !g.cfg.water) return null;
    g.waterClock += dt;
    if (g.waterClock >= g.cfg.water) {
      g.waterClock = 0; g.water++;
      if (g.water >= (g.cfg.waterMax || 4)) { g.state = "flooded"; return "flooded"; }
      if (!g.offer.some(p => p && fitsAnywhere(g, p))) g.state = g.shuffles > 0 ? "stuck" : "lost";
      return "rise";
    }
    return null;
  }
  return { ROWS, COLS, VIBH, VAC, SHAPES, rng, rowsOf, newGame, canPlace, fitsAnywhere, place, shuffle, tick, newOffer };
})();
if (typeof module !== "undefined") module.exports = VB;
