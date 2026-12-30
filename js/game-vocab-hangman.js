// js/game-vocab-hangman.js
// YarnOrb 英文星 - 詞彙島（毛線吊頸遊戲模組）

(function (global) {
  "use strict";

  const VOWELS = ["A", "E", "I", "O", "U"];
  const QWERTY_ROWS = [
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["Z", "X", "C", "V", "B", "N", "M"]
  ];

  const TIER_BONUS = { easy: 10, medium: 15, hard: 25 };

  function createVocabHangmanEngine(hooks) {
    let pool = [];
    let index = 0;
    let current = null;
    let word = "";
    let lives = 7;
    let guessed = new Set();
    let solved = false;
    let failed = false;

    function normalizeRow(item) {
      if (Array.isArray(item)) {
        return {
          id: null,
          word: String(item[0] || "").toUpperCase(),
          zh: item[1] || "",
          emoji: item[2] || "🧶",
          phonics: item[3] || "",
          grade: item[4] || "P1-P2",
          sentence: item[5] || "",
          category: "",
          raw: item
        };
      }
      const word = String((item && item.word) || "").toUpperCase();
      return {
        id: item && item.id != null ? String(item.id) : null,
        word,
        zh: (item && item.zh) || "",
        emoji: (item && item.emoji) || "🧶",
        phonics: (item && item.phonics) || "",
        grade: (item && item.grade) || "P1-P2",
        sentence: (item && item.sentence) || "",
        category: (item && item.category) || "",
        raw: [word, (item && item.zh) || "", (item && item.emoji) || "🧶", (item && item.phonics) || "", (item && item.grade) || "P1-P2", (item && item.sentence) || ""]
      };
    }

    function configure(wordBank, category, grade, tier, prebuiltItems, opts) {
      const preserveOrder = !!(opts && opts.preserveOrder);
      if (Array.isArray(prebuiltItems) && prebuiltItems.length) {
        let normalized = prebuiltItems.map(normalizeRow).filter((r) => r.word);
        if (category && category !== "ALL") {
          const catFiltered = normalized.filter((r) => r.category === category);
          if (catFiltered.length) normalized = catFiltered;
        }
        pool = preserveOrder ? normalized : [...normalized].sort(() => Math.random() - 0.5);
        index = 0;
        return loadCurrent(tier || "easy");
      }

      const bank = wordBank || {};
      const raw = category === "ALL"
        ? Object.values(bank).flat()
        : (bank[category] || []);
      const normalized = raw.map(normalizeRow).filter((r) => r.word);
      const filtered = grade === "ALL" ? [...normalized] : normalized.filter((item) => item.grade === grade);
      const chosen = filtered.length ? filtered : [...normalized];
      pool = preserveOrder ? chosen : chosen.sort(() => Math.random() - 0.5);
      index = 0;
      return loadCurrent(tier || "easy");
    }

    function loadCurrent(tier) {
      if (!pool.length) {
        current = null;
        word = "";
        return null;
      }
      current = pool[index % pool.length];
      word = String(current.word || "").toUpperCase();
      lives = 7;
      guessed = new Set();
      solved = false;
      failed = false;

      const letters = word.split("");
      if (tier === "easy") {
        if (letters[0] && letters[0] !== "-") guessed.add(letters[0]);
        if (letters.length >= 6 && letters[letters.length - 1] !== "-") {
          guessed.add(letters[letters.length - 1]);
        }
      } else if (tier === "medium") {
        if (letters[0] && letters[0] !== "-") guessed.add(letters[0]);
      }

      return getState();
    }

    function guess(letter, tier) {
      if (!current || solved || failed) return getState();
      const ch = String(letter || "").toUpperCase();
      if (!/^[A-Z]$/.test(ch) || guessed.has(ch)) return getState();

      guessed.add(ch);
      const hit = word.includes(ch);

      if (!hit) {
        lives -= 1;
      }

      const allRevealed = word.split("").every((c) => c === "-" || guessed.has(c));
      if (allRevealed) {
        solved = true;
        const earned = TIER_BONUS[tier] || 10;
        if (global.LPStorage) {
          global.LPStorage.recordIslandSolve("vocab", earned);
        }
        if (hooks && typeof hooks.onSolved === "function") {
          hooks.onSolved({ island: "vocab", id: current.id, word, earned, item: current.raw });
        }
      } else if (lives <= 0) {
        failed = true;
        if (hooks && typeof hooks.onFailed === "function") {
          hooks.onFailed({ island: "vocab", id: current.id, word, item: current.raw });
        }
      }

      return { ...getState(), hit };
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
        category: current ? current.category : "",
        word,
        zh: current ? current.zh : "",
        emoji: current ? current.emoji : "🧶",
        phonics: current ? current.phonics : "",
        grade: current ? current.grade : "P1-P2",
        sentence: current ? current.sentence : "",
        lives,
        maxLives: 7,
        guessed: Array.from(guessed),
        solved,
        failed,
        vowels: VOWELS,
        qwertyRows: QWERTY_ROWS
      };
    }

    return { configure, loadCurrent, guess, next, getState };
  }

  global.LPVocabHangman = { createVocabHangmanEngine };
})(window);
