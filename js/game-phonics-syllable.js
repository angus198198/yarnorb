// js/game-phonics-syllable.js
// YarnOrb 英文星 - 拼讀音節島（Phonics 音節拼圖模組）

(function (global) {
  "use strict";

  const VOWELS = ["A", "E", "I", "O", "U"];
  const TIER_BONUS = { easy: 10, medium: 15, hard: 25 };
  const DISTRACTOR_POOL = [
    "ING", "ED", "ER", "TION", "AL", "LY", "IC", "OUS", "FUL", "LESS",
    "BA", "BE", "BI", "BO", "BU", "CA", "DE", "FA", "GA", "LA", "MA", "NA", "PA", "RA", "SA", "TA",
    "AN", "EN", "IN", "ON", "UN", "AR", "OR", "UR", "ET", "IT", "OT", "AT"
  ];

  function buildSegments(word, phonicsStr) {
    const clean = String(word || "").replace(/-/g, "").toUpperCase();
    const parts = String(phonicsStr || "")
      .split("-")
      .map((p) => p.replace(/[^A-Za-z]/g, "").toUpperCase())
      .filter(Boolean);

    if (parts.length >= 2 && parts.join("") === clean) return parts;
    if (clean.length <= 4) return [clean];
    const mid = Math.ceil(clean.length / 2);
    return [clean.slice(0, mid), clean.slice(mid)];
  }

  function getVowelHint(seg) {
    const found = String(seg || "").split("").filter((c) => VOWELS.includes(c));
    return found.length ? `母音：${found.join("、")}` : "輔音音節";
  }

  function createPhonicsSyllableEngine(hooks) {
    let pool = [];
    let index = 0;
    let current = null;
    let targetParts = [];
    let placed = [];
    let tiles = [];
    let wrongSlot = -1;
    let solved = false;

    function flattenBank(wordBank, grade) {
      const bank = wordBank || {};
      const all = [];
      Object.keys(bank).forEach((cat) => {
        (bank[cat] || []).forEach((row) => {
          if (grade === "ALL" || row[4] === grade) {
            all.push(row);
          }
        });
      });
      return (all.length ? all : Object.values(bank).flat()).sort(() => Math.random() - 0.5);
    }

    function normalizeRow(item) {
      if (Array.isArray(item)) {
        return {
          id: null,
          word: String(item[0] || "").toUpperCase(),
          zh: item[1] || "",
          emoji: item[2] || "🔤",
          phonics: item[3] || "",
          parts: null,
          grade: item[4] || "P1-P2",
          sentence: item[5] || "",
          raw: item
        };
      }
      const word = String((item && item.word) || "").toUpperCase();
      const parts = item && Array.isArray(item.parts) && item.parts.length >= 2
        ? item.parts.map((p) => String(p || "").toUpperCase()).filter(Boolean)
        : null;
      return {
        id: item && item.id != null ? String(item.id) : null,
        word,
        zh: (item && item.zh) || "",
        emoji: (item && item.emoji) || "🔤",
        phonics: (item && item.phonics) || (parts ? parts.join("-") : ""),
        parts,
        grade: (item && item.grade) || "P1-P2",
        sentence: (item && item.sentence) || "",
        raw: [word, (item && item.zh) || "", (item && item.emoji) || "🔤", (item && item.phonics) || "", (item && item.grade) || "P1-P2", (item && item.sentence) || ""]
      };
    }

    function configure(wordBank, grade, tier, prebuiltItems, opts) {
      const preserveOrder = !!(opts && opts.preserveOrder);
      if (Array.isArray(prebuiltItems) && prebuiltItems.length) {
        const normalized = prebuiltItems.map(normalizeRow).filter((r) => r.word);
        pool = preserveOrder ? normalized : [...normalized].sort(() => Math.random() - 0.5);
        index = 0;
        return loadCurrent(tier || "easy");
      }

      const raw = flattenBank(wordBank, grade || "ALL").map(normalizeRow).filter((r) => r.word);
      pool = preserveOrder ? raw : raw.sort(() => Math.random() - 0.5);
      index = 0;
      return loadCurrent(tier || "easy");
    }

    function loadCurrent(tier) {
      if (!pool.length) return null;
      current = pool[index % pool.length];
      solved = false;
      wrongSlot = -1;

      const word = String(current.word || "").toUpperCase();
      const phonics = String(current.phonics || "");
      targetParts = current.parts && current.parts.join("") === word
        ? [...current.parts]
        : buildSegments(word, phonics);
      placed = new Array(targetParts.length).fill(null);

      if (tier === "easy" && targetParts.length >= 2) {
        placed[0] = { id: "preset-0", text: targetParts[0], locked: true };
      }

      const dCount = tier === "easy" ? 1 : tier === "medium" ? 2 : 3;
      const usedSet = new Set(targetParts);
      const distractors = [];
      for (let i = 0; i < DISTRACTOR_POOL.length && distractors.length < dCount; i++) {
        const cand = DISTRACTOR_POOL[i];
        if (!usedSet.has(cand) && !distractors.includes(cand)) {
          distractors.push(cand);
        }
      }

      const rawTiles = [];
      targetParts.forEach((seg, idx) => {
        const locked = tier === "easy" && targetParts.length >= 2 && idx === 0;
        rawTiles.push({ id: `ok-${idx}-${seg}`, text: seg, used: locked });
      });
      distractors.forEach((seg, idx) => {
        rawTiles.push({ id: `no-${idx}-${seg}`, text: seg, used: false });
      });
      tiles = rawTiles.sort(() => Math.random() - 0.5);

      return getState();
    }

    function pickTile(tileId, tier) {
      if (!current || solved) return { ...getState(), status: "idle" };
      const tile = tiles.find((t) => t.id === tileId);
      if (!tile || tile.used) return { ...getState(), status: "idle" };

      const slotIdx = placed.findIndex((p) => p === null);
      if (slotIdx === -1) return { ...getState(), status: "idle" };

      const expected = targetParts[slotIdx];
      if (tile.text === expected) {
        tile.used = true;
        placed[slotIdx] = { id: tile.id, text: tile.text, locked: false };
        wrongSlot = -1;

        if (placed.every(Boolean)) {
          solved = true;
          const earned = TIER_BONUS[tier] || 10;
          if (global.LPStorage) {
            global.LPStorage.recordIslandSolve("phonics", earned);
          }
          if (hooks && typeof hooks.onSolved === "function") {
            hooks.onSolved({ island: "phonics", id: current.id, word: current.word, earned, item: current.raw });
          }
          return { ...getState(), status: "completed", spokenSeg: tile.text };
        }
        return { ...getState(), status: "hit", slotIdx, spokenSeg: tile.text };
      }

      wrongSlot = slotIdx;
      return { ...getState(), status: "miss", slotIdx, spokenSeg: tile.text };
    }

    function returnSlot(slotIdx) {
      if (solved) return getState();
      const item = placed[slotIdx];
      if (!item || item.locked) return getState();
      const t = tiles.find((x) => x.id === item.id);
      if (t) t.used = false;
      placed[slotIdx] = null;
      wrongSlot = -1;
      return getState();
    }

    function clearWrongSlot() {
      wrongSlot = -1;
      return getState();
    }

    function next(tier) {
      if (!pool.length) return null;
      index = (index + 1) % pool.length;
      return loadCurrent(tier || "easy");
    }

    function getState() {
      return {
        id: current ? current.id : null,
        index,
        total: pool.length,
        item: current ? current.raw : null,
        word: current ? String(current.word).toUpperCase() : "",
        zh: current ? current.zh : "",
        emoji: current ? current.emoji : "🔤",
        phonics: current ? current.phonics : "",
        grade: current ? current.grade : "P1-P2",
        sentence: current ? current.sentence : "",
        targetParts: [...targetParts],
        placed: placed.map((p) => (p ? { ...p } : null)),
        tiles: tiles.map((t) => ({ ...t, vowelHint: getVowelHint(t.text), hasVowel: t.text.split("").some((c) => VOWELS.includes(c)) })),
        wrongSlot,
        solved
      };
    }

    return { configure, loadCurrent, pickTile, returnSlot, clearWrongSlot, next, getState };
  }

  global.LPPhonicsSyllable = { createPhonicsSyllableEngine, buildSegments, getVowelHint };
})(window);
