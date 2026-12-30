// data/tense-bank.js
// YarnOrb 英文星 - 時態島題庫（P1-P6 分層）

(function (global) {
  "use strict";

  global.TENSE_BANK = [
    {
      id: "t-p1-1",
      grade: "P1-P2",
      tense: "Present Continuous",
      clue: "Look!",
      sentence: "Look! The puppy ___ on the wool mat.",
      options: ["is sleeping", "sleeps", "slept", "will sleep"],
      answer: "is sleeping",
      tip: "見到 Look! 代表動作正在發生，用 am/is/are + -ing。"
    },
    {
      id: "t-p1-2",
      grade: "P1-P2",
      tense: "Simple Present",
      clue: "every morning",
      sentence: "I ___ a glass of milk every morning.",
      options: ["drink", "am drinking", "drank", "will drink"],
      answer: "drink",
      tip: "日常習慣配搭 I，用動詞原形 drink。"
    },
    {
      id: "t-p3-1",
      grade: "P3-P4",
      tense: "Simple Present (3rd sg)",
      clue: "every day",
      sentence: "Amy ___ her teeth before bedtime every day.",
      options: ["brushes", "brush", "brushed", "is brushing"],
      answer: "brushes",
      tip: "主語係第三人稱單數 Amy，動詞尾加 -es。"
    },
    {
      id: "t-p3-2",
      grade: "P3-P4",
      tense: "Simple Past",
      clue: "yesterday",
      sentence: "Yesterday, Tom ___ to the science museum.",
      options: ["went", "go", "goes", "is going"],
      answer: "went",
      tip: "Yesterday 屬過去時間，go 嘅不規則過去式係 went。"
    },
    {
      id: "t-p5-1",
      grade: "P5-P6",
      tense: "Future Tense",
      clue: "tomorrow",
      sentence: "We ___ a picnic at the peak tomorrow.",
      options: ["will have", "had", "have", "are having"],
      answer: "will have",
      tip: "tomorrow 表示將來計劃，可用 will + 動詞原形。"
    },
    {
      id: "t-p5-2",
      grade: "P5-P6",
      tense: "Present Perfect",
      clue: "already",
      sentence: "Leo has ___ finished his English homework.",
      options: ["already", "yesterday", "tomorrow", "now"],
      answer: "already",
      tip: "has/have + 過去分詞多配搭 already / yet / just。"
    }
  ];
})(window);
