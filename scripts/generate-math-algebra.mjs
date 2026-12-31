#!/usr/bin/env node
/**
 * Reusable, mathematically verified generator for YarnOrb Math Planet:
 * island = "algebra" (天平代數島) across easy (P1-P2), medium (P3-P4), hard (P5-P6).
 *
 * Strictly enforces:
 * - Positive integer solutions (no negative / directed numbers)
 * - Exact verified answers and 4 unique positive MCQ options
 * - Natural Hong Kong Traditional Chinese wording (no simplified Chinese, no payload)
 * - Clean structures compatible with js/math-diagrams.js balance-scale SVG rendering
 *
 * Usage:
 *   node scripts/generate-math-algebra.mjs --count 499 --seed 20270104 --out inputs/math-algebra-batch-1.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_TYPE = "math-algebra-v1";
const SUBJECT = "math";
const ISLAND = "algebra";

const NAMES = [
  "小晴", "浩然", "美雅", "小樂", "小琪", "子朗", "思敏", "家豪",
  "凱欣", "俊傑", "樂怡", "柏言", "詩雅", "梓軒", "卓賢", "芯瑜",
  "文希", "天朗", "嘉盈", "明哲"
];

const VARS = ["x", "y", "a", "b", "m", "n"];

const SYMBOLS = [
  ["🍎", "⭐"], ["🍓", "🌙"], ["🍀", "🌼"], ["🎈", "💎"], ["🍩", "🧁"],
  ["🍊", "🍒"], ["🐳", "🐚"], ["🎵", "🔔"]
];

const EASY_COUNT_ITEMS = [
  ["粒波子", "盒"], ["張貼紙", "包"], ["支鉛筆", "袋"], ["個蘋果", "籃"],
  ["粒毛線扣", "盒"], ["塊積木", "袋"], ["粒糖果", "樽"], ["枚襟章", "盒"]
];

const HARD_GOODS = [
  ["天星小輪鎖匙扣", "個", "包裝盒"],
  ["手工毛線球", "個", "編織袋"],
  ["英文故事書", "本", "運費"],
  ["手工曲奇盒", "盒", "絲帶禮盒"],
  ["環保布袋", "個", "印刷費"],
  ["紀念襟章", "枚", "展示架"],
  ["動物公仔", "隻", "禮品袋"],
  ["卡通水壺", "個", "保溫套"]
];

function parseArgs(argv) {
  const opts = {
    count: 499,
    seed: 20270104,
    out: "inputs/math-algebra-batch-1.json",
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
  for (const d of shuffle(rng, [-10, -6, -4, -2, -1, 1, 2, 4, 6, 10])) {
    if (opts.length >= 4) break;
    const n = answer + d;
    if (n > 0 && !seen.has(n)) {
      seen.add(n);
      opts.push(fmt(n));
    }
  }
  let bump = 3;
  while (opts.length < 4) {
    const n = answer + bump;
    if (!seen.has(n)) {
      seen.add(n);
      opts.push(fmt(n));
    }
    bump += 3;
  }
  return shuffle(rng, opts);
}

/* ==================== EASY (P1-P2): balance scale, missing boxes, symbol puzzles, sequences ==================== */
function genEasy(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Balance scale addition: □ + a = b (left pan vs right pan)
    const x = randInt(rng, 4, 42);
    const a = randInt(rng, 5, 38);
    const b = x + a;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "天平加減求未知",
      stem: `天平左右平衡：左盤放咗 □ 同 ${a}，右盤放咗 ${b}。請問 □ 代表幾多？`,
      options: makeIntOptions(rng, x, "", "", [b + a, x + 2, Math.max(1, x - 2), x + 10]),
      answer: `${x}`,
      explanation_zh: `天平兩邊相等：□ + ${a} = ${b}，兩邊同時減去 ${a}，得 □ = ${b} − ${a} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Balance scale equal groups: k × □ = total
    const k = randInt(rng, 2, 5);
    const x = randInt(rng, 3, 24);
    const total = k * x;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "天平倍數求未知",
      stem: `天平左右平衡：左盤放咗 ${k} 個相同嘅毛線砝碼（每個重 □ 克），右盤重 ${total} 克。每個砝碼重幾多克？`,
      options: makeIntOptions(rng, x, "", " 克", [total - k, x + k, Math.max(1, x - 2), x + 2]),
      answer: `${x} 克`,
      explanation_zh: `左盤有 ${k} 個相同砝碼：${k} × □ = ${total}，所以 □ = ${total} ÷ ${k} = ${x}（克）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Symbol substitution: s1 + s1 = 2*v1, s1 + s2 = v1 + v2 -> find s2
    const [s1, s2] = pick(rng, SYMBOLS);
    const v1 = randInt(rng, 3, 22);
    const v2 = randInt(rng, 2, 25);
    const sum1 = v1 * 2;
    const sum2 = v1 + v2;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "圖形規律與填數",
      stem: `如果 ${s1} + ${s1} = ${sum1}，而且 ${s1} + ${s2} = ${sum2}，咁 ${s2} 代表幾多？`,
      options: makeIntOptions(rng, v2, "", "", [v1, sum2 - sum1 > 0 ? sum2 - sum1 : v2 + 3, v2 + 2, Math.max(1, v2 - 2)]),
      answer: `${v2}`,
      explanation_zh: `兩個 ${s1} 合共 ${sum1}，所以 ${s1} = ${v1}；再計 ${s2} = ${sum2} − ${v1} = ${v2}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Simple arithmetic sequence finding next or missing term
    const step = randInt(rng, 2, 12);
    const isInc = rng() < 0.65;
    if (isInc) {
      const start = randInt(rng, 2, 35);
      const seq = [start, start + step, start + step * 2, start + step * 3];
      const ans = start + step * 4;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "easy",
        grade: "P1-P2",
        topic_tag: "數列規律填數",
        stem: `找出數列規律，填入最後一個數字：${seq.join("、")}、？`,
        options: makeIntOptions(rng, ans, "", "", [ans + step, ans - 1, ans + 1, Math.max(1, ans - step)]),
        answer: `${ans}`,
        explanation_zh: `每個數都比前一個數多 ${step}：${seq[3]} + ${step} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    const end = randInt(rng, 5, 25);
    const seq = [end + step * 4, end + step * 3, end + step * 2, end + step];
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "數列規律填數",
      stem: `找出數列規律，填入最後一個數字：${seq.join("、")}、？`,
      options: makeIntOptions(rng, end, "", "", [end + step, Math.max(1, end - 2), end + 2, end + 1]),
      answer: `${end}`,
      explanation_zh: `每個數都比前一個數少 ${step}：${seq[3]} − ${step} = ${end}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Missing box in subtraction word problem or expression
    const [obj, cont] = pick(rng, EASY_COUNT_ITEMS);
    const x = randInt(rng, 10, 52);
    const a = randInt(rng, 4, x - 3);
    const b = x - a;
    if (rng() < 0.5) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "easy",
        grade: "P1-P2",
        topic_tag: "減法求未知數",
        stem: `${cont}入面原本有 □ ${obj}，${name}拎走咗 ${a} 之後仲剩低 ${b}。□ 係幾多？`,
        options: makeIntOptions(rng, x, "", "", [b - a > 0 ? b - a : x + 4, x + 2, Math.max(1, x - 2), x + 10]),
        answer: `${x}`,
        explanation_zh: `□ − ${a} = ${b}，所以 □ = ${b} + ${a} = ${x}。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "減法求未知數",
      stem: `填寫空格：${x} − □ = ${b}，請問 □ 係幾多？`,
      options: makeIntOptions(rng, a, "", "", [x + b, a + 2, Math.max(1, a - 2), a + 10]),
      answer: `${a}`,
      explanation_zh: `用被減數減去差：□ = ${x} − ${b} = ${a}。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Balance both sides addition: a + b = c + □
  const a = randInt(rng, 10, 42);
  const b = randInt(rng, 8, 35);
  const total = a + b;
  const c = randInt(rng, 6, total - 4);
  const ans = total - c;
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "easy",
    grade: "P1-P2",
    topic_tag: "天平兩邊相等",
    stem: `天平左右平衡：左盤係 ${a} + ${b}，右盤係 ${c} + □。請問 □ 應該填幾多？`,
    options: makeIntOptions(rng, ans, "", "", [total, ans + 2, Math.max(1, ans - 2), total + c]),
    answer: `${ans}`,
    explanation_zh: `先計左盤：${a} + ${b} = ${total}；右盤都要等於 ${total}，所以 □ = ${total} − ${c} = ${ans}。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== MEDIUM (P3-P4): 1-step & 2-step balance equations, substitution, sequences ==================== */
function genMedium(rng, variant) {
  const name = pick(rng, NAMES);
  const v = pick(rng, VARS);

  if (variant === 0) {
    // 1-step addition/subtraction equation
    const x = randInt(rng, 12, 95);
    const a = randInt(rng, 7, 55);
    const sub = rng() < 0.45;
    if (sub) {
      const b = x - a > 0 ? x - a : 5;
      const realX = a + b;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "簡易加減方程",
        stem: `解方程：${v} − ${a} = ${b}，求 ${v} 嘅值。`,
        options: makeIntOptions(rng, realX, "", "", [Math.abs(b - a) || realX + 4, realX + 5, Math.max(1, realX - 5), realX + 10]),
        answer: `${realX}`,
        explanation_zh: `兩邊同時加 ${a}：${v} = ${b} + ${a} = ${realX}。`,
        source_type: SOURCE_TYPE
      };
    }
    const b = x + a;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "簡易加減方程",
      stem: `解方程：${v} + ${a} = ${b}，求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [b + a, x + 4, Math.max(1, x - 4), x + 10]),
      answer: `${x}`,
      explanation_zh: `兩邊同時減去 ${a}：${v} = ${b} − ${a} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // 1-step multiplication or division equation
    if (rng() < 0.55) {
      const k = randInt(rng, 2, 12);
      const x = randInt(rng, 5, 36);
      const total = k * x;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "簡易乘除方程",
        stem: `解方程：${k}${v} = ${total}，求 ${v} 嘅值。`,
        options: makeIntOptions(rng, x, "", "", [total - k, x + k, Math.max(1, x - 2), x + 2]),
        answer: `${x}`,
        explanation_zh: `兩邊同時除以 ${k}：${v} = ${total} ÷ ${k} = ${x}。`,
        source_type: SOURCE_TYPE
      };
    }
    const d = randInt(rng, 2, 9);
    const q = randInt(rng, 4, 24);
    const x = d * q;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "簡易乘除方程",
      stem: `解方程：${v} ÷ ${d} = ${q}，求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [Math.max(1, Math.floor(q / d) || q + d), x + d, Math.max(1, x - d), q + d]),
      answer: `${x}`,
      explanation_zh: `兩邊同時乘以 ${d}：${v} = ${q} × ${d} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Visual two-step balance scale: k*x + a = b
    const k = randInt(rng, 2, 5);
    const x = randInt(rng, 3, 22);
    const a = randInt(rng, 4, 30);
    const b = k * x + a;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "天平兩步平衡",
      stem: `天平左右平衡：左盤有 ${k} 個相同嘅 ${v} 砝碼加 ${a} 克，右盤總共重 ${b} 克。求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [b - a, x + a, Math.max(1, x - 2), x + 2]),
      answer: `${x}`,
      explanation_zh: `列方程：${k}${v} + ${a} = ${b}；先減 ${a} 得 ${k}${v} = ${k * x}；再除以 ${k} 得 ${v} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Algebraic expression evaluation (substitution)
    const val = randInt(rng, 3, 18);
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 2, 25);
    const isAdd = rng() < 0.6 || a * val <= b + 2;
    if (isAdd) {
      const ans = a * val + b;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "代數式代入求值",
        stem: `當 ${v} = ${val} 時，求 ${a}${v} + ${b} 嘅值。`,
        options: makeIntOptions(rng, ans, "", "", [a + val + b, a * (val + b), ans + a, Math.max(1, ans - a)]),
        answer: `${ans}`,
        explanation_zh: `代入 ${v} = ${val}：${a} × ${val} + ${b} = ${a * val} + ${b} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    const ans = a * val - b;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "代數式代入求值",
      stem: `當 ${v} = ${val} 時，求 ${a}${v} − ${b} 嘅值。`,
      options: makeIntOptions(rng, ans, "", "", [a * val + b, ans + b, ans + 3, Math.max(1, ans - 3)]),
      answer: `${ans}`,
      explanation_zh: `代入 ${v} = ${val}：${a} × ${val} − ${b} = ${a * val} − ${b} = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Pattern sequences: doubling, arithmetic with larger step, or increasing step
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      // Multiplying by 2 or 3
      const ratio = rng() < 0.6 ? 2 : 3;
      const start = randInt(rng, 2, 7);
      const seq = [start, start * ratio, start * ratio ** 2, start * ratio ** 3];
      const ans = start * ratio ** 4;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "數列規律填數",
        stem: `找出倍數數列嘅規律，填入下一個數：${seq.join("、")}、？`,
        options: makeIntOptions(rng, ans, "", "", [seq[3] + (seq[3] - seq[2]), ans + ratio, Math.max(1, ans - seq[2]), ans + 10]),
        answer: `${ans}`,
        explanation_zh: `每一項都係前一項嘅 ${ratio} 倍：${seq[3]} × ${ratio} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    if (mode === 1) {
      // Arithmetic sequence with missing middle term
      const start = randInt(rng, 8, 55);
      const step = randInt(rng, 5, 19);
      const seq = [start, start + step, "？", start + step * 3, start + step * 4];
      const ans = start + step * 2;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "數列規律填數",
        stem: `找出規律，求「？」代表嘅數字：${seq.join("、")}`,
        options: makeIntOptions(rng, ans, "", "", [ans + step, Math.max(1, ans - step), ans + 2, Math.max(1, ans - 2)]),
        answer: `${ans}`,
        explanation_zh: `公差係 ${step}（每項增加 ${step}）：${start + step} + ${step} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    // Increasing step (+1, +2, +3, +4 -> +5)
    const start = randInt(rng, 1, 25);
    const s1 = start;
    const s2 = s1 + 2;
    const s3 = s2 + 4;
    const s4 = s3 + 6;
    const ans = s4 + 8;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "數列規律填數",
      stem: `觀察間隔變化，填入下一個數：${[s1, s2, s3, s4].join("、")}、？`,
      options: makeIntOptions(rng, ans, "", "", [s4 + 6, s4 + 7, ans + 2, Math.max(1, ans - 2)]),
      answer: `${ans}`,
      explanation_zh: `相鄰差依次係 +2、+4、+6，下一步加 8：${s4} + 8 = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Word problem -> 1-step equation
  const [obj, cont] = pick(rng, EASY_COUNT_ITEMS);
  const orig = randInt(rng, 12, 65);
  const added = randInt(rng, 6, 38);
  const total = orig + added;
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "medium",
    grade: "P3-P4",
    topic_tag: "簡易算式求未知數",
    stem: `${cont}入面原有若干${obj}，${name}再放入 ${added} 之後共有 ${total}。設原有 ${v}，${v} 係幾多？`,
    options: makeIntOptions(rng, orig, "", "", [total + added, orig + 3, Math.max(1, orig - 3), orig + 10]),
    answer: `${orig}`,
    explanation_zh: `列方程：${v} + ${added} = ${total}，兩邊同時減去 ${added} 得 ${v} = ${orig}。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== HARD (P5-P6): multi-step, brackets, both-sides balance, decimals/fracs, substitution ==================== */
function genHard(rng, variant) {
  const name = pick(rng, NAMES);
  const v = pick(rng, VARS);

  if (variant === 0) {
    // Two-step linear equation: a*x + b = c OR a*x - b = c
    const a = randInt(rng, 2, 9);
    const x = randInt(rng, 4, 28);
    const b = randInt(rng, 5, 45);
    const isAdd = rng() < 0.55 || a * x <= b + 2;
    if (isAdd) {
      const c = a * x + b;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "兩步一元一次方程",
        stem: `天平平衡方程：${a}${v} + ${b} = ${c}，求 ${v} 嘅值。`,
        options: makeIntOptions(rng, x, "", "", [Math.round((c + b) / a), c - b, x + 2, Math.max(1, x - 2)]),
        answer: `${x}`,
        explanation_zh: `先減 ${b} 得 ${a}${v} = ${a * x}；再除以 ${a} 得 ${v} = ${x}。`,
        source_type: SOURCE_TYPE
      };
    }
    const c = a * x - b;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "兩步一元一次方程",
      stem: `天平平衡方程：${a}${v} − ${b} = ${c}，求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [Math.max(1, Math.round((c - b) / a)), c + b, x + 3, Math.max(1, x - 3)]),
      answer: `${x}`,
      explanation_zh: `先加 ${b} 得 ${a}${v} = ${a * x}；再除以 ${a} 得 ${v} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Bracketed equation: a(x + b) = c OR a(x - b) = c
    const a = randInt(rng, 2, 7);
    const x = randInt(rng, 6, 26);
    const b = randInt(rng, 2, Math.min(12, x - 2));
    const isAdd = rng() < 0.55;
    if (isAdd) {
      const c = a * (x + b);
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "括號簡易方程",
        stem: `解方程：${a}(${v} + ${b}) = ${c}，求 ${v} 嘅值。`,
        options: makeIntOptions(rng, x, "", "", [x + b, x + b * 2, Math.max(1, x - 2), x + 2]),
        answer: `${x}`,
        explanation_zh: `兩邊先除以 ${a} 得 ${v} + ${b} = ${x + b}；再減 ${b} 得 ${v} = ${x}。`,
        source_type: SOURCE_TYPE
      };
    }
    const c = a * (x - b);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "括號簡易方程",
      stem: `解方程：${a}(${v} − ${b}) = ${c}，求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [x - b, Math.max(1, x - 2), x + b, x + 3]),
      answer: `${x}`,
      explanation_zh: `兩邊先除以 ${a} 得 ${v} − ${b} = ${x - b}；再加 ${b} 得 ${v} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Variables on BOTH sides of balance scale: a*x + b = c*x + d (a > c, d > b)
    const c = randInt(rng, 1, 4);
    const diff = randInt(rng, 1, 4);
    const a = c + diff;
    const x = randInt(rng, 3, 20);
    const b = randInt(rng, 2, 24);
    const d = b + diff * x;
    const leftExpr = `${a}${v} + ${b}`;
    const rightExpr = c === 1 ? `${v} + ${d}` : `${c}${v} + ${d}`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "雙邊未知數天平",
      stem: `天平左右平衡：左盤係 ${leftExpr}，右盤係 ${rightExpr}。求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [d - b, x + 2, Math.max(1, x - 2), x + diff]),
      answer: `${x}`,
      explanation_zh: `兩邊各減 ${c === 1 ? v : `${c}${v}`} 及 ${b}，得 ${diff === 1 ? v : `${diff}${v}`} = ${d - b}，所以 ${v} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Fraction-coefficient equation: x/d + b = c
    const d = randInt(rng, 2, 8);
    const q = randInt(rng, 3, 18);
    const x = d * q;
    const b = randInt(rng, 4, 28);
    const c = q + b;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "分數係數簡易方程",
      stem: `解方程：${v}/${d} + ${b} = ${c}，求 ${v} 嘅值。`,
      options: makeIntOptions(rng, x, "", "", [c * d, q, x + d, Math.max(1, x - d)]),
      answer: `${x}`,
      explanation_zh: `先減 ${b} 得 ${v}/${d} = ${q}；再乘 ${d} 得 ${v} = ${q} × ${d} = ${x}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // HK real-life linear equation word problem
    const [good, unit, feeName] = pick(rng, HARD_GOODS);
    const qty = randInt(rng, 2, 8);
    const price = randInt(rng, 12, 68);
    const fee = randInt(rng, 6, 30);
    const total = qty * price + fee;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "一元一次方程應用",
      stem: `${good}每${unit}賣 $${v}，${name}買咗 ${qty} ${unit}再加 $${fee} ${feeName}合共付咗 $${total}。求 ${v} 嘅值。`,
      options: makeIntOptions(rng, price, "", "", [Math.round((total + fee) / qty), total - fee, price + 4, Math.max(1, price - 4)]),
      answer: `${price}`,
      explanation_zh: `列方程：${qty}${v} + ${fee} = ${total}；先減 ${fee} 得 ${qty}${v} = ${qty * price}；再除以 ${qty} 得 ${v} = ${price}。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Two-variable balance substitution (2*A + B = s2, A + B = s1 -> find A or B)
  const [s1, s2] = pick(rng, SYMBOLS);
  const aVal = randInt(rng, 4, 24);
  const bVal = randInt(rng, 3, 22);
  const sum1 = aVal + bVal;
  const sum2 = aVal * 2 + bVal;
  const findFirst = rng() < 0.5;
  if (findFirst) {
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "雙變數天平代換",
      stem: `兩組天平都平衡：${s1} + ${s2} = ${sum1}，而 ${s1} + ${s1} + ${s2} = ${sum2}。請問 ${s1} 代表幾多？`,
      options: makeIntOptions(rng, aVal, "", "", [bVal, sum1, aVal + 2, Math.max(1, aVal - 2)]),
      answer: `${aVal}`,
      explanation_zh: `兩式相減，多出嚟嘅一個 ${s1} 等於 ${sum2} − ${sum1} = ${aVal}。`,
      source_type: SOURCE_TYPE
    };
  }
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "hard",
    grade: "P5-P6",
    topic_tag: "雙變數天平代換",
    stem: `兩組天平都平衡：${s1} + ${s2} = ${sum1}，而 ${s1} + ${s1} + ${s2} = ${sum2}。請問 ${s2} 代表幾多？`,
    options: makeIntOptions(rng, bVal, "", "", [aVal, sum1, bVal + 3, Math.max(1, bVal - 3)]),
    answer: `${bVal}`,
    explanation_zh: `兩式相減得 ${s1} = ${sum2} − ${sum1} = ${aVal}；再代入第一式得 ${s2} = ${sum1} − ${aVal} = ${bVal}。`,
    source_type: SOURCE_TYPE
  };
}

function assertQuestionValid(q) {
  if ("payload" in q) throw new Error(`Forbidden payload field in: ${q.stem}`);
  if (!q.stem || !q.stem.trim()) throw new Error("Empty stem");
  if (!q.answer || !q.answer.trim()) throw new Error("Empty answer");
  if (!q.explanation_zh || !q.explanation_zh.trim()) throw new Error("Empty explanation_zh");
  if (!Array.isArray(q.options) || q.options.length !== 4) {
    throw new Error(`Expected 4 options for: ${q.stem}`);
  }
  if (new Set(q.options).size !== 4) {
    throw new Error(`Duplicate options in: ${q.stem} -> ${JSON.stringify(q.options)}`);
  }
  if (!q.options.includes(q.answer)) {
    throw new Error(`Answer not in options: ${q.answer} vs ${JSON.stringify(q.options)}`);
  }
  for (const opt of q.options) {
    if (/^\s*[-−]|\$\s*[-−]/.test(opt)) throw new Error(`Negative option forbidden: ${opt}`);
  }
  if (/=\s*\$?\s*[-−]\s*\d/.test(q.explanation_zh)) {
    throw new Error(`Negative result forbidden in explanation: ${q.explanation_zh}`);
  }
  const joined = [q.stem, q.answer, q.explanation_zh, ...q.options].join(" ");
  if (/[买轩这为发书线积盘衡]/.test(joined) && /买|轩|这|为|发|书|线|积/.test(joined)) {
    throw new Error(`Simplified character detected: ${q.stem}`);
  }
}

function loadExistingFingerprints(existingDir) {
  const fps = new Set();
  const stems = new Set();
  for (const tier of ["easy", "medium", "hard"]) {
    const fp = path.resolve(existingDir, `math-algebra-${tier}.json`);
    if (!fs.existsSync(fp)) continue;
    try {
      const data = JSON.parse(fs.readFileSync(fp, "utf8"));
      for (const item of data.items || []) {
        if (item.fingerprint) fps.add(item.fingerprint);
        if (item.stem) stems.add(`${tier}|${normalize(item.stem)}`);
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
  const { fps, stems } = loadExistingFingerprints(opts.existingDir);

  const all = [
    ...generateTier(rng, "easy", opts.count, fps, stems),
    ...generateTier(rng, "medium", opts.count, fps, stems),
    ...generateTier(rng, "hard", opts.count, fps, stems)
  ];

  const outPath = path.resolve(opts.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(all, null, 2)}\n`, "utf8");

  console.log(JSON.stringify({
    out: opts.out,
    seed: opts.seed,
    perTier: opts.count,
    total: all.length,
    source_type: SOURCE_TYPE,
    byTier: {
      easy: all.filter((x) => x.tier === "easy").length,
      medium: all.filter((x) => x.tier === "medium").length,
      hard: all.filter((x) => x.tier === "hard").length
    }
  }, null, 2));
}

main();
