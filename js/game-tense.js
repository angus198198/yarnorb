// js/game-tense.js
// YarnOrb 英文星 - 時態島互動引擎

(function (global) {
  "use strict";

  function createTenseEngine(hooks) {
    let pool = [];
    let index = 0;
    let current = null;
    let clueChecked = false;
    let answered = null;
    let solved = false;

    function configure(bank, grade) {
      const list = Array.isArray(bank) ? bank : [];
      const filtered = grade === "ALL" ? [...list] : list.filter((q) => q.grade === grade);
      pool = (filtered.length ? filtered : [...list]).sort(() => Math.random() - 0.5);
      index = 0;
      return loadCurrent();
    }

    function loadCurrent() {
      if (!pool.length) return null;
      current = pool[index % pool.length];
      clueChecked = false;
      answered = null;
      solved = false;
      return getState();
    }

    function confirmClue() {
      clueChecked = true;
      return getState();
    }

    function submitOption(choice) {
      if (!current || solved) return getState();
      answered = choice;
      const correct = choice === current.answer;
      if (correct) {
        solved = true;
        const earned = clueChecked ? 15 : 10;
        if (global.LPStorage) {
          global.LPStorage.recordIslandSolve("tense", earned);
        }
        if (hooks && typeof hooks.onSolved === "function") {
          hooks.onSolved({ island: "tense", earned, item: current });
        }
      }
      return { ...getState(), correct };
    }

    function next() {
      if (!pool.length) return null;
      index = (index + 1) % pool.length;
      return loadCurrent();
    }

    function getState() {
      return {
        index,
        total: pool.length,
        item: current,
        clueChecked,
        answered,
        solved
      };
    }

    return { configure, loadCurrent, confirmClue, submitOption, next, getState };
  }

  global.LPTenseGame = { createTenseEngine };
})(window);
