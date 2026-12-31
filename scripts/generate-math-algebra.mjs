#!/usr/bin/env node
/**
 * Diverse, mathematically verified generator for YarnOrb Math Planet:
 * island = "algebra" (天平代數島) — v2 with 6 genuinely distinct question formats:
 *   1. Function / Rule Machine (正向 / 逆推)
 *   2. Input–Output Table & Formula Finding (找輸出 / 找通項公式)
 *   3. Visual Growth & Matchstick Patterns (圖形／火柴棒規律)
 *   4. Rich Number Sequences (等差、倍數、平方數、費氏、間隔變化)
 *   5. HK Real-Life Bar-Model & Classic Word Problems (和倍、差倍、年齡、雞兔／單車三輪車、盈虧分物)
 *   6. Curated Balance Scale & Symbol Substitution (~16% share so it stays varied, not repetitive)
 *
 * Strictly enforces:
 * - Positive integer answers (no negative / directed numbers)
 * - 4 unique positive MCQ options
 * - Natural Hong Kong Traditional Chinese wording (no simplified Chinese, no payload)
 *
 * Usage:
 *   node scripts/generate-math-algebra.mjs --count 499 --seed 20270105 --out inputs/math-algebra-batch-2.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_TYPE = "math-algebra-v2";
const SUBJECT = "math";
const ISLAND = "algebra";

const NAMES = [
  "小晴", "浩然", "美雅", "小樂", "小琪", "子朗", "思敏", "家豪",
  "凱欣", "俊傑", "樂怡", "柏言", "詩雅", "梓軒", "卓賢", "芯瑜",
  "文希", "天朗", "嘉盈", "明哲"
];

const SYMBOLS = [
  ["🍎", "⭐"], ["🍓", "🌙"], ["🍀", "🌼"], ["🎈", "💎"], ["🍩", "🧁"],
  ["🍊", "🍒"], ["🐳", "🐚"], ["🎵", "🔔"]
];

const VARS = ["x", "y", "n", "m", "a"];

const BAR_ITEMS = [
  ["貼紙", "張"], ["故事書", "本"], ["毛線球", "個"], ["襟章", "枚"],
  ["波子", "粒"], ["閃卡", "張"], ["色紙", "張"], ["彈珠", "粒"]
];

function parseArgs(argv) {
  const opts = {
    count: 499,
    seed: 20270105,
    out: "inputs/math-algebra-batch-2.json",
    existingDir: "data/banks"
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--count" && argv[i + 1]) opts.count = Number(argv[++i]);
    else if (a === "--seed" && argv[i + 1]) opts.seed = Number(argv[++i]);
    else if (a === "--out" && argv[i + 1]) opts.out = argv[++i];
    else if (a === "--existing-dir" && argv[i + 1]) opts.existingDir = argv[++i];
  }
  if (!Number.isInteger(opts.count) || opts.count <= 0) {
    throw new Error(`Invalid --count value: ${opts.count}`);
  }
  return opts;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle(rng, arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function normalize(val) {
  return String(val ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

function computeFingerprint({ subject, island, tier, grade, stem, answer }) {
  const payload = [
    normalize(subject),
    normalize(island),
    normalize(tier),
    normalize(grade),
    normalize(stem),
    normalize(answer)
  ].join("|");
  return crypto.createHash("sha256").update(payload, "utf8").digest("hex");
}

function makeIntOptions(rng, answer, prefix = "", suffix = "", customDistractors = []) {
  const fmt = (n) => `${prefix}${n}${suffix}`;
  const seen = new Set([answer]);
  const opts = [fmt(answer)];

  for (const cand of shuffle(rng, customDistractors)) {
    if (opts.length >= 4) break;
    const n = Math.round(cand);
    if (n > 0 && !seen.has(n)) {
      seen.add(n);
      opts.push(fmt(n));
    }
  }
  for (const d of shuffle(rng, [-10, -6, -4, -3, -2, -1, 1, 2, 3, 4, 6, 10])) {
    if (opts.length >= 4) break;
    const n = answer + d;
    if (n > 0 && !seen.has(n)) {
      seen.add(n);
      opts.push(fmt(n));
    }
  }
  let bump = 5;
  while (opts.length < 4) {
    const n = answer + bump;
    if (!seen.has(n)) {
      seen.add(n);
      opts.push(fmt(n));
    }
    bump += 5;
  }
  return shuffle(rng, opts);
}

/* ==================== EASY (P1-P2): 6 diverse formats ==================== */
function genEasy(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // 1. Function machine (1-step: +a or ×k, forward OR reverse)
    const isMul = rng() < 0.45;
    const isReverse = rng() < 0.45;
    if (isMul) {
      const k = randInt(rng, 2, 6);
      const inp = randInt(rng, 2, 12);
      const out = inp * k;
      if (isReverse) {
        return {
          subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
          topic_tag: "神奇數字機",
          stem: `神奇數字機規則係「× ${k}」。如果輸出結果係 ${out}，原本輸入嘅數字係幾多？`,
          options: makeIntOptions(rng, inp, "", "", [out - k, inp + 2, Math.max(1, inp - 2), out + k]),
          answer: `${inp}`,
          explanation_zh: `逆向運算：輸出 ${out} 除以 ${k}，輸入 = ${out} ÷ ${k} = ${inp}。`,
          source_type: SOURCE_TYPE
        };
      }
      return {
        subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
        topic_tag: "神奇數字機",
        stem: `神奇數字機規則係「× ${k}」。當輸入 ${inp} 時，會輸出幾多？`,
        options: makeIntOptions(rng, out, "", "", [inp + k, out + k, Math.max(1, out - k), out + 2]),
        answer: `${out}`,
        explanation_zh: `按規則乘以 ${k}：${inp} × ${k} = ${out}。`,
        source_type: SOURCE_TYPE
      };
    }
    const a = randInt(rng, 3, 28);
    const inp = randInt(rng, 4, 48);
    const out = inp + a;
    if (isReverse) {
      return {
        subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
        topic_tag: "神奇數字機",
        stem: `神奇數字機規則係「+ ${a}」。如果輸出結果係 ${out}，原本輸入嘅數字係幾多？`,
        options: makeIntOptions(rng, inp, "", "", [out + a, inp + 3, Math.max(1, inp - 3), inp + 10]),
        answer: `${inp}`,
        explanation_zh: `逆向運算：輸出 ${out} 減去 ${a}，輸入 = ${out} − ${a} = ${inp}。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
      topic_tag: "神奇數字機",
      stem: `神奇數字機規則係「+ ${a}」。當輸入 ${inp} 時，會輸出幾多？`,
      options: makeIntOptions(rng, out, "", "", [Math.max(1, out - 10), out + 2, Math.max(1, out - 2), out + 10]),
      answer: `${out}`,
      explanation_zh: `按規則加上 ${a}：${inp} + ${a} = ${out}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // 2. Simple input-output table (4 columns, find missing output)
    const isMul = rng() < 0.45;
    const start = randInt(rng, 1, 8);
    const xs = [start, start + 1, start + 2, start + 3];
    if (isMul) {
      const k = randInt(rng, 2, 6);
      const b = randInt(rng, 0, 5);
      const ys = xs.map((x) => x * k + b);
      const ruleText = b === 0 ? `× ${k}` : `× ${k} 再 + ${b}`;
      return {
        subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
        topic_tag: "數表找規律",
        stem: `觀察數表規律（輸入 → 輸出）：${xs[0]}→${ys[0]}、${xs[1]}→${ys[1]}、${xs[2]}→${ys[2]}、${xs[3]}→？`,
        options: makeIntOptions(rng, ys[3], "", "", [ys[2] + 1, ys[3] + k, Math.max(1, ys[3] - k), ys[3] + 2]),
        answer: `${ys[3]}`,
        explanation_zh: `規律係「${ruleText}」：${xs[3]} 套用規律得出 ${ys[3]}（每行輸出增加 ${k}）。`,
        source_type: SOURCE_TYPE
      };
    }
    const add = randInt(rng, 3, 22);
    const ys = xs.map((x) => x + add);
    return {
      subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
      topic_tag: "數表找規律",
      stem: `觀察數表規律（輸入 → 輸出）：${xs[0]}→${ys[0]}、${xs[1]}→${ys[1]}、${xs[2]}→${ys[2]}、${xs[3]}→？`,
      options: makeIntOptions(rng, ys[3], "", "", [ys[2] + 2, ys[3] + add, ys[3] + 3, Math.max(1, ys[3] - 2)]),
      answer: `${ys[3]}`,
      explanation_zh: `每個輸出都比輸入多 ${add}：${xs[3]} + ${add} = ${ys[3]}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // 3. Visual dot / block growth pattern
    const start = randInt(rng, 1, 7);
    const step = randInt(rng, 2, 5);
    const askStep = randInt(rng, 4, 6);
    const a1 = start;
    const a2 = start + step;
    const a3 = start + step * 2;
    const ans = start + step * (askStep - 1);
    const obj = pick(rng, ["粒毛線珠", "塊積木", "粒波子", "粒星星", "個圓點"]);
    return {
      subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
      topic_tag: "圖案生長規律",
      stem: `${name}排圖案：第 1 幅有 ${a1} ${obj}，第 2 幅有 ${a2} ${obj}，第 3 幅有 ${a3} ${obj}。按相同規律，第 ${askStep} 幅有幾多${obj}？`,
      options: makeIntOptions(rng, ans, "", ` ${obj.slice(0, 1)}`, [a3 + step, ans + step, Math.max(1, ans - step), ans + 1]),
      answer: `${ans} ${obj.slice(0, 1)}`,
      explanation_zh: `每幅比前一幅多 ${step}：第 ${askStep} 幅 = ${a1} + ${step} × (${askStep} − 1) = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // 4. Number sequence (forward or backward skip counting, missing end or middle)
    const step = randInt(rng, 2, 11);
    const isInc = rng() < 0.65;
    if (isInc) {
      const start = randInt(rng, 2, 36);
      const mid = rng() < 0.35;
      if (mid) {
        const s = [start, start + step, "？", start + step * 3, start + step * 4];
        const ans = start + step * 2;
        return {
          subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
          topic_tag: "數列跳跳珠",
          stem: `找出跳數規律，填補中間空位：${s.join("、")}`,
          options: makeIntOptions(rng, ans, "", "", [ans + step, Math.max(1, ans - step), ans + 1, ans - 1]),
          answer: `${ans}`,
          explanation_zh: `相鄰數字每次增加 ${step}：${start + step} + ${step} = ${ans}。`,
          source_type: SOURCE_TYPE
        };
      }
      const s = [start, start + step, start + step * 2, start + step * 3];
      const ans = start + step * 4;
      return {
        subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
        topic_tag: "數列跳跳珠",
        stem: `找出跳數規律，填入最後一粒數字：${s.join("、")}、？`,
        options: makeIntOptions(rng, ans, "", "", [ans + step, Math.max(1, ans - step), ans + 2, ans - 1]),
        answer: `${ans}`,
        explanation_zh: `每個數都比前一個數多 ${step}：${s[3]} + ${step} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    const end = randInt(rng, 4, 28);
    const s = [end + step * 4, end + step * 3, end + step * 2, end + step];
    return {
      subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
      topic_tag: "數列跳跳珠",
      stem: `倒數找規律，填入最後一粒數字：${s.join("、")}、？`,
      options: makeIntOptions(rng, end, "", "", [end + step, Math.max(1, end - 2), end + 2, end + 1]),
      answer: `${end}`,
      explanation_zh: `每個數都比前一個數少 ${step}：${s[3]} − ${step} = ${end}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // 5. Bar-model story word problem (comparison: more than / total)
    const [item, unit] = pick(rng, BAR_ITEMS);
    const small = randInt(rng, 8, 38);
    const diff = randInt(rng, 4, 24);
    const big = small + diff;
    const total = small + big;
    if (rng() < 0.5) {
      return {
        subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
        topic_tag: "線段圖故事題",
        stem: `${name}有 ${small} ${unit}${item}，弟弟比${name}多 ${diff} ${unit}。兩人一共有幾多${unit}${item}？`,
        options: makeIntOptions(rng, total, "", ` ${unit}`, [big, small + diff, total + diff, Math.max(1, total - diff)]),
        answer: `${total} ${unit}`,
        explanation_zh: `弟弟有 ${small} + ${diff} = ${big}（${unit}）；兩人合共 ${small} + ${big} = ${total}（${unit}）。`,
        source_type: SOURCE_TYPE
      };
    }
    const p1 = pick(rng, ["哥哥", "姐姐", "爸爸", "媽媽"]);
    const kidAge = randInt(rng, 6, 12);
    const gap = p1 === "爸爸" || p1 === "媽媽" ? randInt(rng, 22, 32) : randInt(rng, 3, 9);
    const olderAge = kidAge + gap;
    return {
      subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
      topic_tag: "線段圖故事題",
      stem: `${name}今年 ${kidAge} 歲，${p1}比${name}大 ${gap} 歲。${p1}今年幾多歲？`,
      options: makeIntOptions(rng, olderAge, "", " 歲", [gap, olderAge + 2, Math.max(1, olderAge - 2), olderAge + 10]),
      answer: `${olderAge} 歲`,
      explanation_zh: `${p1}年齡 = ${kidAge} + ${gap} = ${olderAge}（歲）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5 (~16%): Symbol puzzle OR curated simple balance scale
  if (rng() < 0.55) {
    const [s1, s2] = pick(rng, SYMBOLS);
    const v1 = randInt(rng, 3, 22);
    const v2 = randInt(rng, 2, 26);
    const sum1 = v1 * 2;
    const sum2 = v1 + v2;
    return {
      subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
      topic_tag: "圖形規律與填數",
      stem: `如果 ${s1} + ${s1} = ${sum1}，而且 ${s1} + ${s2} = ${sum2}，咁 ${s2} 代表幾多？`,
      options: makeIntOptions(rng, v2, "", "", [v1, v2 + 3, Math.max(1, v2 - 2), v2 + 2]),
      answer: `${v2}`,
      explanation_zh: `兩個 ${s1} 等於 ${sum1}，所以 ${s1} = ${v1}；再減 ${sum2} − ${v1} = ${v2}。`,
      source_type: SOURCE_TYPE
    };
  }
  const k = randInt(rng, 2, 5);
  const x = randInt(rng, 3, 20);
  const total = k * x;
  return {
    subject: SUBJECT, island: ISLAND, tier: "easy", grade: "P1-P2",
    topic_tag: "天平倍數求未知",
    stem: `天平左右平衡：左盤放咗 ${k} 個相同嘅毛線砝碼（每個重 □ 克），右盤重 ${total} 克。每個砝碼重幾多克？`,
    options: makeIntOptions(rng, x, "", " 克", [total - k, x + k, Math.max(1, x - 2), x + 2]),
    answer: `${x} 克`,
    explanation_zh: `${k} × □ = ${total}，所以 □ = ${total} ÷ ${k} = ${x}（克）。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== MEDIUM (P3-P4): 6 diverse formats ==================== */
function genMedium(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // 1. Two-step Function Machine (forward OR reverse!)
    const k = randInt(rng, 2, 6);
    const a = randInt(rng, 2, 18);
    const inp = randInt(rng, 3, 20);
    const isAddFirst = rng() < 0.45;
    const isReverse = rng() < 0.5;
    if (isAddFirst) {
      const out = (inp + a) * k;
      if (isReverse) {
        return {
          subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
          topic_tag: "雙步數字機",
          stem: `雙步數字機規則係「先 + ${a}，再 × ${k}」。如果輸出係 ${out}，原來輸入係幾多？`,
          options: makeIntOptions(rng, inp, "", "", [Math.max(1, out / k), inp + a, Math.max(1, inp - 2), inp + 2]),
          answer: `${inp}`,
          explanation_zh: `倒轉做：${out} ÷ ${k} = ${inp + a}；再減 ${a} 得 ${inp + a} − ${a} = ${inp}。`,
          source_type: SOURCE_TYPE
        };
      }
      return {
        subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
        topic_tag: "雙步數字機",
        stem: `雙步數字機規則係「先 + ${a}，再 × ${k}」。當輸入 ${inp} 時，會輸出幾多？`,
        options: makeIntOptions(rng, out, "", "", [inp * k + a, out + k, Math.max(1, out - k), out + a]),
        answer: `${out}`,
        explanation_zh: `第一步：${inp} + ${a} = ${inp + a}；第二步：${inp + a} × ${k} = ${out}。`,
        source_type: SOURCE_TYPE
      };
    }
    const out = inp * k + a;
    if (isReverse) {
      return {
        subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
        topic_tag: "雙步數字機",
        stem: `雙步數字機規則係「先 × ${k}，再 + ${a}」。如果輸出係 ${out}，原來輸入係幾多？`,
        options: makeIntOptions(rng, inp, "", "", [Math.round((out + a) / k), out - a, inp + 2, Math.max(1, inp - 2)]),
        answer: `${inp}`,
        explanation_zh: `倒轉做：先減 ${a} 得 ${inp * k}；再除以 ${k} 得 ${inp}。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
      topic_tag: "雙步數字機",
      stem: `雙步數字機規則係「先 × ${k}，再 + ${a}」。當輸入 ${inp} 時，會輸出幾多？`,
      options: makeIntOptions(rng, out, "", "", [(inp + a) * k, out + a, Math.max(1, out - a), out + k]),
      answer: `${out}`,
      explanation_zh: `第一步：${inp} × ${k} = ${inp * k}；第二步：${inp * k} + ${a} = ${out}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // 2. Input–Output Table: find missing output OR pick matching rule
    const k = randInt(rng, 2, 6);
    const b = randInt(rng, 1, 12);
    const isSub = rng() < 0.35 && k * 1 >= b;
    const realB = isSub ? -b : b;
    const xs = [1, 2, 3, 4];
    const ys = xs.map((x) => x * k + realB);
    const askRule = rng() < 0.5;
    const fmtRule = (kk, bb) => bb === 0 ? `y = ${kk}x` : (bb > 0 ? `y = ${kk}x + ${bb}` : `y = ${kk}x − ${Math.abs(bb)}`);
    const ansRule = fmtRule(k, realB);

    if (askRule) {
      const distractors = new Set([ansRule]);
      const candidates = [
        fmtRule(k + 1, realB),
        fmtRule(Math.max(1, k - 1), realB),
        fmtRule(k, -realB),
        fmtRule(k, realB + 2),
        fmtRule(k + 1, realB - 1)
      ];
      for (const c of shuffle(rng, candidates)) {
        if (distractors.size < 4) distractors.add(c);
      }
      return {
        subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
        topic_tag: "函數表找公式",
        stem: `觀察輸入 x 與輸出 y 嘅關係：${xs.map((x, i) => `(${x}→${ys[i]})`).join("、")}。以下邊一條公式啱？`,
        options: shuffle(rng, Array.from(distractors)),
        answer: ansRule,
        explanation_zh: `代入 x = 1, 2, 3, 4 驗證：只有 ${ansRule} 得出 ${ys.join("、")}。`,
        source_type: SOURCE_TYPE
      };
    }
    const targetX = randInt(rng, 5, 10);
    const targetY = targetX * k + realB;
    return {
      subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
      topic_tag: "數表找規律",
      stem: `數表規律如下：${xs.map((x, i) => `(${x}→${ys[i]})`).join("、")}。按同樣規律，當輸入係 ${targetX} 時，輸出係幾多？`,
      options: makeIntOptions(rng, targetY, "", "", [targetY + k, Math.max(1, targetY - k), targetX * k, targetY + 2]),
      answer: `${targetY}`,
      explanation_zh: `公式係 ${ansRule}；代入 x = ${targetX} 得 ${targetY}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // 3. Matchstick / connected shape growth pattern (squares: 3n+1, triangles: 2n+1, pentagons: 4n+1)
    const shape = pick(rng, [
      { name: "正方形", step: 3, base: 1 },
      { name: "三角形", step: 2, base: 1 },
      { name: "五邊形", step: 4, base: 1 },
      { name: "六邊形", step: 5, base: 1 },
      { name: "梯形", step: 4, base: 1 }
    ]);
    const n = randInt(rng, 4, 30);
    const c1 = shape.step * 1 + shape.base;
    const c2 = shape.step * 2 + shape.base;
    const c3 = shape.step * 3 + shape.base;
    const ans = shape.step * n + shape.base;
    return {
      subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
      topic_tag: "火柴棒規律",
      stem: `用火柴棒排相連嘅${shape.name}：排 1 個要 ${c1} 枝，排 2 個要 ${c2} 枝，排 3 個要 ${c3} 枝。排 ${n} 個相連嘅${shape.name}要幾多枝？`,
      options: makeIntOptions(rng, ans, "", " 枝", [c1 * n, shape.step * n, ans + shape.step, Math.max(1, ans - shape.step)]),
      answer: `${ans} 枝`,
      explanation_zh: `每多排 1 個${shape.name}多 ${shape.step} 枝：公式 = ${shape.step} × ${n} + ${shape.base} = ${ans}（枝）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // 4. Rich sequences: doubling/tripling, square numbers, Fibonacci-style, increasing step
    const mode = randInt(rng, 0, 3);
    if (mode === 0) {
      const ratio = rng() < 0.65 ? 2 : 3;
      const start = randInt(rng, 2, 8);
      const seq = [start, start * ratio, start * ratio ** 2, start * ratio ** 3];
      const ans = start * ratio ** 4;
      return {
        subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
        topic_tag: "數列跳跳珠",
        stem: `找出倍數規律，填入下一個數字：${seq.join("、")}、？`,
        options: makeIntOptions(rng, ans, "", "", [seq[3] + (seq[3] - seq[2]), ans + ratio, Math.max(1, ans - seq[2]), ans + 10]),
        answer: `${ans}`,
        explanation_zh: `每一項都係前一項嘅 ${ratio} 倍：${seq[3]} × ${ratio} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    if (mode === 1) {
      // Shifted square sequence: (n+k)^2
      const k = randInt(rng, 0, 8);
      const seq = [1, 2, 3, 4].map((i) => (i + k) * (i + k));
      const ans = (5 + k) * (5 + k);
      return {
        subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
        topic_tag: "平方數規律",
        stem: `觀察平方數規律，填入下一個數字：${seq.join("、")}、？`,
        options: makeIntOptions(rng, ans, "", "", [seq[3] + (seq[3] - seq[2]), ans + 2, Math.max(1, ans - 2), (6 + k) * (6 + k)]),
        answer: `${ans}`,
        explanation_zh: `呢組數係 ${1 + k}²、${2 + k}²、${3 + k}²、${4 + k}²，下一個係 ${5 + k}² = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    if (mode === 2) {
      // Fibonacci-style sum sequence
      const a = randInt(rng, 1, 9);
      const b = randInt(rng, a + 1, 14);
      const c = a + b;
      const d = b + c;
      const e = c + d;
      return {
        subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
        topic_tag: "相加數列規律",
        stem: `每項等於前兩項之和，填入最後一格：${[a, b, c, d].join("、")}、？`,
        options: makeIntOptions(rng, e, "", "", [d + (d - c), e + b, Math.max(1, e - a), e + 3]),
        answer: `${e}`,
        explanation_zh: `將最後兩個數相加：${c} + ${d} = ${e}。`,
        source_type: SOURCE_TYPE
      };
    }
    // Increasing difference (+d, +2d, +3d, +4d)
    const start = randInt(rng, 2, 24);
    const step = pick(rng, [1, 2, 3]);
    const s1 = start;
    const s2 = s1 + step;
    const s3 = s2 + step * 2;
    const s4 = s3 + step * 3;
    const ans = s4 + step * 4;
    return {
      subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
      topic_tag: "間隔變化數列",
      stem: `觀察相鄰數字嘅差，填入最後一格：${[s1, s2, s3, s4].join("、")}、？`,
      options: makeIntOptions(rng, ans, "", "", [s4 + step * 3, ans + step, Math.max(1, ans - 2), ans + 2]),
      answer: `${ans}`,
      explanation_zh: `相鄰差依次係 +${step}、+${step * 2}、+${step * 3}，下一步加 ${step * 4}：${s4} + ${step * 4} = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // 5. HK Bar-Model word problems (和倍 / 差倍)
    const [item, unit] = pick(rng, BAR_ITEMS);
    const k = randInt(rng, 2, 5);
    const small = randInt(rng, 6, 36);
    const big = small * k;
    const isSum = rng() < 0.55;
    if (isSum) {
      const total = small + big;
      return {
        subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
        topic_tag: "和倍線段圖應用",
        stem: `${name}同妹妹合共有 ${total} ${unit}${item}，${name}嘅數量係妹妹嘅 ${k} 倍。妹妹有幾多${unit}${item}？`,
        options: makeIntOptions(rng, small, "", ` ${unit}`, [big, Math.round(total / k), small + 3, Math.max(1, small - 3)]),
        answer: `${small} ${unit}`,
        explanation_zh: `妹妹係 1 份，${name}係 ${k} 份，共 ${k + 1} 份；1 份 = ${total} ÷ ${k + 1} = ${small}（${unit}）。`,
        source_type: SOURCE_TYPE
      };
    }
    const diff = big - small;
    return {
      subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
      topic_tag: "差倍線段圖應用",
      stem: `哥哥儲嘅${item}係${name}嘅 ${k} 倍，哥哥比${name}多 ${diff} ${unit}。${name}有幾多${unit}${item}？`,
      options: makeIntOptions(rng, small, "", ` ${unit}`, [big, Math.round(diff / k), small + 4, Math.max(1, small - 2)]),
      answer: `${small} ${unit}`,
      explanation_zh: `相差 ${k} − 1 = ${k - 1} 份等於 ${diff} ${unit}；1 份 = ${diff} ÷ ${k - 1} = ${small}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5 (~16%): Mix of algebraic substitution, emoji puzzle, and occasional balance scale
  const sub = randInt(rng, 0, 2);
  if (sub === 0) {
    const v = pick(rng, VARS);
    const val = randInt(rng, 3, 20);
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 2, 24);
    const ans = a * val + b;
    return {
      subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
      topic_tag: "代數式代入求值",
      stem: `當 ${v} = ${val} 時，求代數式 ${a}${v} + ${b} 嘅值。`,
      options: makeIntOptions(rng, ans, "", "", [a + val + b, a * (val + b), ans + a, Math.max(1, ans - a)]),
      answer: `${ans}`,
      explanation_zh: `代入 ${v} = ${val}：${a} × ${val} + ${b} = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }
  if (sub === 1) {
    const [s1, s2] = pick(rng, SYMBOLS);
    const aVal = randInt(rng, 4, 24);
    const bVal = randInt(rng, 3, 22);
    return {
      subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
      topic_tag: "圖形規律與填數",
      stem: `如果 ${s1} + ${s1} = ${aVal * 2}，而且 ${s1} + ${s2} = ${aVal + bVal}，咁 ${s2} 代表幾多？`,
      options: makeIntOptions(rng, bVal, "", "", [aVal, bVal + 3, Math.max(1, bVal - 3), bVal + 5]),
      answer: `${bVal}`,
      explanation_zh: `${s1} = ${aVal}，所以 ${s2} = ${aVal + bVal} − ${aVal} = ${bVal}。`,
      source_type: SOURCE_TYPE
    };
  }
  const v = pick(rng, VARS);
  const k = randInt(rng, 2, 5);
  const x = randInt(rng, 3, 22);
  const a = randInt(rng, 4, 28);
  const b = k * x + a;
  return {
    subject: SUBJECT, island: ISLAND, tier: "medium", grade: "P3-P4",
    topic_tag: "天平兩步平衡",
    stem: `天平左右平衡：左盤有 ${k} 個相同嘅 ${v} 砝碼加 ${a} 克，右盤總共重 ${b} 克。求 ${v} 嘅值。`,
    options: makeIntOptions(rng, x, "", "", [b - a, x + a, Math.max(1, x - 2), x + 2]),
    answer: `${x}`,
    explanation_zh: `${k}${v} + ${a} = ${b}，先減 ${a} 得 ${k * x}，再除以 ${k} 得 ${v} = ${x}。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== HARD (P5-P6): 6 diverse formats ==================== */
function genHard(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // 1. Reverse 2-step Function Machine (find original input!)
    const a = randInt(rng, 2, 8);
    const b = randInt(rng, 3, 25);
    const inp = randInt(rng, 4, 30);
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      const out = inp * a + b;
      return {
        subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
        topic_tag: "逆推數字機",
        stem: `雙步數字機規則係「先 × ${a}，再 + ${b}」。輸出係 ${out}，請問最初輸入係幾多？`,
        options: makeIntOptions(rng, inp, "", "", [Math.round((out + b) / a), out - b, inp + 2, Math.max(1, inp - 2)]),
        answer: `${inp}`,
        explanation_zh: `逆推：(${out} − ${b}) ÷ ${a} = ${inp * a} ÷ ${a} = ${inp}。`,
        source_type: SOURCE_TYPE
      };
    }
    if (mode === 1) {
      const out = (inp + b) * a;
      return {
        subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
        topic_tag: "逆推數字機",
        stem: `雙步數字機規則係「先 + ${b}，再 × ${a}」。輸出係 ${out}，請問最初輸入係幾多？`,
        options: makeIntOptions(rng, inp, "", "", [Math.max(1, out / a), inp + b, inp + 3, Math.max(1, inp - 3)]),
        answer: `${inp}`,
        explanation_zh: `逆推：${out} ÷ ${a} − ${b} = ${inp + b} − ${b} = ${inp}。`,
        source_type: SOURCE_TYPE
      };
    }
    const d = randInt(rng, 2, 6);
    const q = randInt(rng, 4, 18);
    const realInp = d * q;
    const out = q + b;
    return {
      subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
      topic_tag: "逆推數字機",
      stem: `雙步數字機規則係「先 ÷ ${d}，再 + ${b}」。輸出係 ${out}，請問最初輸入係幾多？`,
      options: makeIntOptions(rng, realInp, "", "", [out * d, q, realInp + d, Math.max(1, realInp - d)]),
      answer: `${realInp}`,
      explanation_zh: `逆推：(${out} − ${b}) × ${d} = ${q} × ${d} = ${realInp}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // 2. General term formula & far prediction (x = 10..25)
    const k = randInt(rng, 2, 9);
    const c = randInt(rng, 1, 15);
    const isSub = rng() < 0.35 && k >= c;
    const realC = isSub ? -c : c;
    const xs = [1, 2, 3, 4];
    const ys = xs.map((x) => k * x + realC);
    const fmtRule = (kk, cc) => cc === 0 ? `y = ${kk}n` : (cc > 0 ? `y = ${kk}n + ${cc}` : `y = ${kk}n − ${Math.abs(cc)}`);
    const targetN = randInt(rng, 10, 25);
    const targetY = k * targetN + realC;
    if (rng() < 0.5) {
      return {
        subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
        topic_tag: "通項預測應用",
        stem: `觀察輸入輸出數表：${xs.map((x, i) => `(${x}→${ys[i]})`).join("、")}。預測當 n = ${targetN} 時，輸出係幾多？`,
        options: makeIntOptions(rng, targetY, "", "", [k * targetN, targetY + k, Math.max(1, targetY - k), targetY + realC]),
        answer: `${targetY}`,
        explanation_zh: `先搵通項公式：${fmtRule(k, realC)}；代入 n = ${targetN}，得 ${targetY}。`,
        source_type: SOURCE_TYPE
      };
    }
    const ansRule = fmtRule(k, realC);
    const set = new Set([ansRule]);
    for (const cand of shuffle(rng, [
      fmtRule(k + 1, realC),
      fmtRule(Math.max(1, k - 1), realC),
      fmtRule(k, -realC),
      fmtRule(k, realC + 3),
      fmtRule(k + 1, realC - 2)
    ])) {
      if (set.size < 4) set.add(cand);
    }
    return {
      subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
      topic_tag: "函數表找公式",
      stem: `數表顯示第 n 項對應數值：${xs.map((x, i) => `(${x}→${ys[i]})`).join("、")}。哪條通項公式正確？`,
      options: shuffle(rng, Array.from(set)),
      answer: ansRule,
      explanation_zh: `公差為 ${k}，且 n = 1 時為 ${ys[0]}，所以通項公式係 ${ansRule}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // 3. Classic HK visual growth patterns (hexagons 5n+1, squares 3n+1, triangles 2n+1, dot-cross 4n+1)
    const shape = pick(rng, [
      { name: "六邊形", step: 5, base: 1 },
      { name: "正方形", step: 3, base: 1 },
      { name: "五邊形", step: 4, base: 1 },
      { name: "十字花紋", step: 4, base: 1 },
      { name: "三角形", step: 2, base: 1 }
    ]);
    const n = randInt(rng, 10, 35);
    const c1 = shape.step + shape.base;
    const c2 = shape.step * 2 + shape.base;
    const c3 = shape.step * 3 + shape.base;
    const ans = shape.step * n + shape.base;
    return {
      subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
      topic_tag: "火柴棒規律",
      stem: `用火柴棒排相連嘅${shape.name}：第 1 幅用 ${c1} 枝，第 2 幅用 ${c2} 枝，第 3 幅用 ${c3} 枝。排第 ${n} 幅需要幾多枝火柴棒？`,
      options: makeIntOptions(rng, ans, "", " 枝", [c1 * n, shape.step * n, ans + shape.step, Math.max(1, ans - shape.step)]),
      answer: `${ans} 枝`,
      explanation_zh: `規律：${shape.step}n + ${shape.base}；代入 n = ${n} 得 ${shape.step} × ${n} + ${shape.base} = ${ans}（枝）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // 4. Classic P5-P6 algebra word problems: 雞兔同籠 (single/triple bikes OR chickens/rabbits), 年齡倍數, 盈虧分物!
    const kind = randInt(rng, 0, 2);
    if (kind === 0) {
      // Chickens & Rabbits / Bikes & Tricycles
      const bikes = randInt(rng, 4, 22);
      const trikes = randInt(rng, 3, 18);
      const total = bikes + trikes;
      const useVehicles = rng() < 0.5;
      if (useVehicles) {
        const wheels = bikes * 2 + trikes * 3;
        const askTri = rng() < 0.5;
        return {
          subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
          topic_tag: "單車與三輪車問題",
          stem: `公園入面有兩輪單車同三輪車共 ${total} 架，數一數一共有 ${wheels} 個車轆。請問${askTri ? "三輪車" : "兩輪單車"}有幾多架？`,
          options: makeIntOptions(rng, askTri ? trikes : bikes, "", " 架", [askTri ? bikes : trikes, total - 1, (askTri ? trikes : bikes) + 2, Math.max(1, (askTri ? trikes : bikes) - 2)]),
          answer: `${askTri ? trikes : bikes} 架`,
          explanation_zh: `假設全部係兩輪車，應有 ${total * 2} 個轆；多出 ${wheels - total * 2} 個轆，所以三輪車 = ${wheels - total * 2} ÷ (3 − 2) = ${trikes} 架，兩輪單車 = ${bikes} 架。`,
          source_type: SOURCE_TYPE
        };
      }
      const legs = bikes * 2 + trikes * 4;
      const askRab = rng() < 0.5;
      return {
        subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
        topic_tag: "雞兔同籠問題",
        stem: `籠入面有雞同兔共 ${total} 隻，數一數一共有 ${legs} 隻腳。請問${askRab ? "兔" : "雞"}有幾多隻？`,
        options: makeIntOptions(rng, askRab ? trikes : bikes, "", " 隻", [askRab ? bikes : trikes, Math.round(legs / 4), (askRab ? trikes : bikes) + 2, Math.max(1, (askRab ? trikes : bikes) - 2)]),
        answer: `${askRab ? trikes : bikes} 隻`,
        explanation_zh: `假設全部係雞，應有 ${total * 2} 隻腳；多出 ${legs - total * 2} 隻腳，所以兔 = (${legs} − ${total * 2}) ÷ 2 = ${trikes} 隻，雞 = ${bikes} 隻。`,
        source_type: SOURCE_TYPE
      };
    }

    if (kind === 1) {
      // Age multiple problem: after t years, parent is k times child
      const k = pick(rng, [2, 3, 4]);
      const futureChild = randInt(rng, 8, 22);
      const t = randInt(rng, 2, 12);
      const childNow = futureChild - t;
      if (childNow <= 2) return genHard(rng, 0);
      const parentNow = futureChild * k - t;
      return {
        subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
        topic_tag: "年齡倍數應用",
        stem: `${name}今年 ${childNow} 歲，爸爸今年 ${parentNow} 歲。幾多年之後，爸爸嘅年齡會係${name}嘅 ${k} 倍？`,
        options: makeIntOptions(rng, t, "", " 年", [t + 2, Math.max(1, t - 2), t + 4, childNow]),
        answer: `${t} 年`,
        explanation_zh: `設 t 年後：${parentNow} + t = ${k}(${childNow} + t)；解得 (${k - 1})t = ${parentNow - k * childNow}，所以 t = ${t} 年。`,
        source_type: SOURCE_TYPE
      };
    }

    // 盈虧問題 (excess & shortage sharing)
    const kids = randInt(rng, 5, 18);
    const a = randInt(rng, 3, 7);
    const b = a + randInt(rng, 1, 3);
    const extra = randInt(rng, 2, kids - 1);
    const total = kids * a + extra;
    const shortage = kids * b - total;
    if (shortage <= 0) return genHard(rng, 1);
    return {
      subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
      topic_tag: "盈虧分物問題",
      stem: `老師將一盒貼紙分畀小朋友：每人分 ${a} 張會多出 ${extra} 張；如果改為每人分 ${b} 張，就會唔夠 ${shortage} 張。請問共有幾多位小朋友？`,
      options: makeIntOptions(rng, kids, "", " 位", [extra + shortage, kids + 2, Math.max(1, kids - 2), kids + 4]),
      answer: `${kids} 位`,
      explanation_zh: `每人多分 ${b - a} 張需要多 ${extra + shortage} 張貼紙，人數 = (${extra} + ${shortage}) ÷ (${b} − ${a}) = ${kids}（位）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // 5. Two-variable expression evaluation (x = p, y = q -> ax + by) OR equation word problem (NO balance mention)
    if (rng() < 0.5) {
      const x = randInt(rng, 2, 16);
      const y = randInt(rng, 2, 16);
      const a = randInt(rng, 2, 8);
      const b = randInt(rng, 2, 8);
      const isAdd = rng() < 0.65 || a * x <= b * y + 1;
      if (isAdd) {
        const ans = a * x + b * y;
        return {
          subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
          topic_tag: "雙變數代入求值",
          stem: `已知 x = ${x}，y = ${y}，求 ${a}x + ${b}y 嘅值。`,
          options: makeIntOptions(rng, ans, "", "", [a * y + b * x, ans + a, Math.max(1, ans - b), (a + b) * (x + y)]),
          answer: `${ans}`,
          explanation_zh: `代入 x = ${x}, y = ${y}：${a} × ${x} + ${b} × ${y} = ${a * x} + ${b * y} = ${ans}。`,
          source_type: SOURCE_TYPE
        };
      }
      const ans = a * x - b * y;
      return {
        subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
        topic_tag: "雙變數代入求值",
        stem: `已知 x = ${x}，y = ${y}，求 ${a}x − ${b}y 嘅值。`,
        options: makeIntOptions(rng, ans, "", "", [a * x + b * y, ans + b, Math.max(1, ans - a), ans + 4]),
        answer: `${ans}`,
        explanation_zh: `代入 x = ${x}, y = ${y}：${a} × ${x} − ${b} × ${y} = ${a * x} − ${b * y} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    const v = pick(rng, VARS);
    const a = randInt(rng, 2, 7);
    const x = randInt(rng, 5, 25);
    const b = randInt(rng, 2, Math.min(12, x - 2));
    const c = a * (x + b);
    return {
      subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
      topic_tag: "括號簡易方程",
      stem: `解方程：${a}(${v} + ${b}) = ${c}，求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [x + b, Math.max(1, x - 2), x + 2, x + b * 2]),
      answer: `${x}`,
      explanation_zh: `兩邊先除以 ${a} 得 ${v} + ${b} = ${x + b}；再減 ${b} 得 ${v} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5 (~16%): Curated balance scale OR dual-symbol substitution
  if (rng() < 0.5) {
    const [s1, s2] = pick(rng, SYMBOLS);
    const aVal = randInt(rng, 4, 24);
    const bVal = randInt(rng, 3, 22);
    const sum1 = aVal + bVal;
    const sum2 = aVal * 2 + bVal;
    return {
      subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
      topic_tag: "雙變數天平代換",
      stem: `兩組天平都平衡：${s1} + ${s2} = ${sum1}，而 ${s1} + ${s1} + ${s2} = ${sum2}。請問 ${s1} 代表幾多？`,
      options: makeIntOptions(rng, aVal, "", "", [bVal, sum1, aVal + 2, Math.max(1, aVal - 2)]),
      answer: `${aVal}`,
      explanation_zh: `兩式相減，多出嚟嗰一個 ${s1} = ${sum2} − ${sum1} = ${aVal}。`,
      source_type: SOURCE_TYPE
    };
  }
  const v = pick(rng, VARS);
  const c = randInt(rng, 1, 4);
  const diff = randInt(rng, 1, 4);
  const a = c + diff;
  const x = randInt(rng, 3, 20);
  const b = randInt(rng, 2, 24);
  const d = b + diff * x;
  return {
    subject: SUBJECT, island: ISLAND, tier: "hard", grade: "P5-P6",
    topic_tag: "雙邊未知數天平",
    stem: `天平左右平衡：左盤係 ${a}${v} + ${b}，右盤係 ${c === 1 ? v : `${c}${v}`} + ${d}。求 ${v} 嘅值。`,
    options: makeIntOptions(rng, x, "", "", [d - b, x + 2, Math.max(1, x - 2), x + diff]),
    answer: `${x}`,
    explanation_zh: `兩邊各減 ${c === 1 ? v : `${c}${v}`} 及 ${b}，得 ${diff === 1 ? v : `${diff}${v}`} = ${d - b}，所以 ${v} = ${x}。`,
    source_type: SOURCE_TYPE
  };
}

function assertQuestionValid(q) {
  if ("payload" in q) throw new Error(`Forbidden payload field in: ${q.stem}`);
  if (!q.stem || !q.stem.trim()) throw new Error("Empty stem");
  if (!q.answer || !q.answer.trim()) throw new Error("Empty answer");
  if (!q.explanation_zh || !q.explanation_zh.trim()) throw new Error("Empty explanation_zh");
  if (!Array.isArray(q.options) || q.options.length !== 4) throw new Error(`Expected 4 options: ${q.stem}`);
  if (new Set(q.options).size !== 4) throw new Error(`Duplicate options: ${q.stem} -> ${JSON.stringify(q.options)}`);
  if (!q.options.includes(q.answer)) throw new Error(`Answer not in options: ${q.answer}`);
  for (const opt of q.options) {
    if (/^\s*[-−]|\$\s*[-−]/.test(opt)) throw new Error(`Negative option forbidden: ${opt}`);
  }
  const joined = [q.stem, q.answer, q.explanation_zh, ...q.options].join(" ");
  if (/买|轩|这|为|发|书|线|积/.test(joined)) throw new Error(`Simplified character detected: ${q.stem}`);
}

function loadSeedFingerprints(existingDir) {
  const fps = new Set();
  const stems = new Set();
  for (const tier of ["easy", "medium", "hard"]) {
    const fp = path.resolve(existingDir, `math-algebra-${tier}.json`);
    if (!fs.existsSync(fp)) continue;
    try {
      const data = JSON.parse(fs.readFileSync(fp, "utf8"));
      for (const item of data.items || []) {
        if (item.source_type === "math-seed") {
          if (item.fingerprint) fps.add(item.fingerprint);
          if (item.stem) stems.add(`${tier}|${normalize(item.stem)}`);
        }
      }
    } catch {}
  }
  return { fps, stems };
}

function generateTier(rng, tier, count, existingFps, existingStems) {
  const items = [];
  const fn = tier === "easy" ? genEasy : (tier === "medium" ? genMedium : genHard);
  let attempts = 0;
  const maxAttempts = count * 160;

  while (items.length < count && attempts < maxAttempts) {
    const variant = items.length % 6;
    attempts += 1;
    const q = fn(rng, variant);
    assertQuestionValid(q);
    const stemKey = `${tier}|${normalize(q.stem)}`;
    const fp = computeFingerprint(q);
    if (existingFps.has(fp) || existingStems.has(stemKey)) continue;
    existingFps.add(fp);
    existingStems.add(stemKey);
    items.push(q);
  }

  if (items.length < count) {
    throw new Error(`Could only generate ${items.length}/${count} unique items for tier=${tier}`);
  }
  return items;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rng = mulberry32(opts.seed);
  const { fps, stems } = loadSeedFingerprints(opts.existingDir);

  const all = [
    ...generateTier(rng, "easy", opts.count, fps, stems),
    ...generateTier(rng, "medium", opts.count, fps, stems),
    ...generateTier(rng, "hard", opts.count, fps, stems)
  ];

  const outPath = path.resolve(opts.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(all, null, 2)}\n`, "utf8");

  const dist = {};
  for (const q of all) dist[q.topic_tag] = (dist[q.topic_tag] || 0) + 1;
  const balanceShare = all.filter((q) => q.stem.includes("天平")).length;
  console.log(JSON.stringify({
    out: opts.out,
    seed: opts.seed,
    total: all.length,
    source_type: SOURCE_TYPE,
    balanceQuestions: balanceShare,
    balancePercent: `${((balanceShare / all.length) * 100).toFixed(1)}%`,
    topicDistribution: dist
  }, null, 2));
}

main();
