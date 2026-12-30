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

    function configure(wordBank, category, grade, tier) {
      const bank = wordBank || {};
      const raw = bank[category] || [];
      const filtered = grade === "ALL" ? [...raw] : raw.filter((item) => item[4] === grade);
      pool = (filtered.length ? filtered : [...raw]).sort(() => Math.random() - 0.5);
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
      word = String(current[0] || "").toUpperCase();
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
          hooks.onSolved({ island: "vocab", word, earned, item: current });
        }
      } else if (lives <= 0) {
        failed = true;
        if (hooks && typeof hooks.onFailed === "function") {
          hooks.onFailed({ island: "vocab", word, item: current });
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
        index,
        total: pool.length,
        item: current,
        word,
        zh: current ? current[1] : "",
        emoji: current ? current[2] : "🧶",
        phonics: current ? current[3] : "",
        grade: current ? current[4] : "P1-P2",
        sentence: current ? current[5] : "",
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
