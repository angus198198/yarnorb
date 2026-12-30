// data/preposition-bank.js
// YarnOrb 英文星 - 介詞島題庫（時間、方位、搭配）

(function (global) {
  "use strict";

  global.PREPOSITION_BANK = [
    {
      id: "p-1",
      grade: "P1-P2",
      type: "Place",
      scene: "🧶",
      sentence: "The red yarn ball is ___ the sofa.",
      options: ["under", "at", "during", "until"],
      answer: "under",
      tip: "方位介詞：under 代表「喺……下面」。"
    },
    {
      id: "p-2",
      grade: "P1-P2",
      type: "Time",
      scene: "📅",
      sentence: "Our English lesson starts ___ Monday.",
      options: ["on", "in", "at", "to"],
      answer: "on",
      tip: "指定某一日或星期幾前面用 on。"
    },
    {
      id: "p-3",
      grade: "P3-P4",
      type: "Place",
      scene: "🧸",
      sentence: "The bear sits ___ the cat and the dog.",
      options: ["between", "in", "at", "of"],
      answer: "between",
      tip: "兩者之間用 between。"
    },
    {
      id: "p-4",
      grade: "P3-P4",
      type: "Collocation",
      scene: "🎵",
      sentence: "Please listen ___ your teacher carefully.",
      options: ["to", "on", "at", "for"],
      answer: "to",
      tip: "固定搭配：listen to（聆聽）。"
    },
    {
      id: "p-5",
      grade: "P5-P6",
      type: "Collocation",
      scene: "⭐",
      sentence: "She is very good ___ drawing felt planets.",
      options: ["at", "in", "with", "for"],
      answer: "at",
      tip: "固定搭配：be good at（擅長……）。"
    },
    {
      id: "p-6",
      grade: "P5-P6",
      type: "Time",
      scene: "⏰",
      sentence: "The train leaves ___ 8:15 a.m.",
      options: ["at", "on", "in", "by"],
      answer: "at",
      tip: "具體鐘點時間前面用 at。"
    }
  ];
})(window);
