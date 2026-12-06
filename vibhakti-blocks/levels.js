"use strict";
// Vibhakti Blocks — 60 levels in 8 stages. Each level: stems, vacanas, piece shapes, rows to clear,
// whether the rows glow as a hint, and (from the middle of each stage) how fast the stepwell water rises.
const VB_LEVELS = (() => {
  const idx = (n, g) => VB_STEMS.findIndex(s => s.n === n && (g === undefined || s.g === g));
  const S = names => names.map(x => Array.isArray(x) ? idx(x[0], x[1]) : idx(x));
  const stages = [
    { name: "अकारान्तः पुंलिङ्गः", en: "a-stems, masculine", stems: S(["राम"]), count: 8 },
    { name: "इकारान्ताः उकारान्ताः", en: "i- and u-stems", stems: S(["हरि", "गुरु", "राम"]), count: 8 },
    { name: "स्त्रीलिङ्गम्", en: "Feminine stems", stems: S(["रमा", "मति", "नदी", "धेनु", "वधू"]), count: 8 },
    { name: "नपुंसकलिङ्गम्", en: "Neuter stems", stems: S(["फल", "वारि", "मधु"]), count: 6 },
    { name: "ऋकारान्ताः", en: "ṛ-stems", stems: S(["पितृ", "मातृ"]), count: 6 },
    { name: "हलन्ताः", en: "Consonant stems", stems: S(["राजन्", "आत्मन्", "भगवत्", "मरुत्", "वाच्", "सरित्", "नामन्", "मनस्", "जगत्"]), count: 8 },
    { name: "सर्वनामानि", en: "Pronouns", stems: S(["सर्व", ["तद्", 0], ["तद्", 1], ["तद्", 2], "इदम्", "यद्", ["किम्", 0], ["किम्", 1], "अस्मद्", "युष्मद्"]), count: 8 },
    { name: "मिश्रम्", en: "All mixed", stems: VB_STEMS.map((_, i) => i), count: 8 }
  ];
  const levels = [];
  stages.forEach((st, si) => {
    for (let i = 0; i < st.count; i++) {
      // Large stages move a window of up to four stems along, so every stem appears.
      let stems = st.stems;
      if (stems.length > 4) {
        const k = si === 7 ? 4 : 3, start = (i * (si === 7 ? 5 : 2)) % stems.length;
        stems = Array.from({ length: k }, (_, j) => st.stems[(start + j * (si === 7 ? 7 : 1)) % st.stems.length]);
        stems = [...new Set(stems)];
      }
      const shapes = i < 2 ? { one: 4, h2: 1 } : i < 4 ? { one: 3, h2: 2, v2: 1 } : i < 6 ? { one: 2, h2: 2, h3: 1, v2: 2 } : { one: 1, h2: 2, h3: 2, v2: 2, v3: 1, sq: 1 };
      levels.push({
        n: levels.length + 1, stage: si, stageName: st.name, stageEn: st.en, stems,
        vac: si === 0 && i < 3 ? [0] : [0, 1, 2], shapes,
        goal: Math.min(6, 2 + Math.floor(i / 2) + Math.floor(si / 3)),
        hint: i < 4,
        water: si >= 1 && i >= 4 ? Math.max(22, 46 - si * 2 - i * 2) : null, waterMax: 4
      });
    }
  });
  return { stages, levels };
})();
if (typeof module !== "undefined") module.exports = VB_LEVELS;
