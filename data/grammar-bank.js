// data/grammar-bank.js
// YarnOrb 英文星 - 詞性句構島題庫（單複數、代名詞、排句）

(function (global) {
  "use strict";

  global.GRAMMAR_BANK = [
    {
      id: "g-1",
      grade: "P1-P2",
      topic: "Pronouns",
      prompt: "揀出正確嘅物主代名詞完成句子：",
      sentence: "This is ___ schoolbag.",
      options: ["my", "me", "I", "mine"],
      answer: "my",
      tip: "名詞 schoolbag 前面需要物主代名詞 my。"
    },
    {
      id: "g-2",
      grade: "P1-P2",
      topic: "Plural Nouns",
      prompt: "揀出正確嘅複數形式：",
      sentence: "There are three ___ on the table.",
      options: ["boxes", "boxs", "box", "boxed"],
      answer: "boxes",
      tip: "以 x 結尾嘅名詞變複數通常加 -es。"
    },
    {
      id: "g-3",
      grade: "P3-P4",
      topic: "Irregular Plural",
      prompt: "揀出正確嘅不規則複數名詞：",
      sentence: "The ___ are playing in the garden.",
      options: ["children", "childs", "childrens", "child"],
      answer: "children",
      tip: "child 嘅複數係 children。"
    },
    {
      id: "g-4",
      grade: "P3-P4",
      topic: "Word Order",
      prompt: "按正確詞序重組句子：",
      sentence: "___",
      tokens: ["likes", "She", "yarn", "red"],
      options: [
        "She likes red yarn.",
        "Likes she red yarn.",
        "She red yarn likes.",
        "Red she likes yarn."
      ],
      answer: "She likes red yarn.",
      tip: "英文基本句序：主語 + 動詞 + 形容詞 + 名詞。"
    },
    {
      id: "g-5",
      grade: "P5-P6",
      topic: "Possessive Pronouns",
      prompt: "揀出正確嘅名詞性物主代名詞：",
      sentence: "That blue sweater is not mine; it is ___.",
      options: ["hers", "her", "she", "herself"],
      answer: "hers",
      tip: "句尾冇名詞時用 hers 代替 her sweater。"
    },
    {
      id: "g-6",
      grade: "P5-P6",
      topic: "Word Order",
      prompt: "按正確詞序重組問句：",
      sentence: "___",
      tokens: ["you", "Did", "finish", "homework"],
      options: [
        "Did you finish homework?",
        "You did finish homework?",
        "Finish did you homework?",
        "Did finish you homework?"
      ],
      answer: "Did you finish homework?",
      tip: "一般過去式疑問句以 Did + 主語 + 動詞原形開頭。"
    }
  ];
})(window);
