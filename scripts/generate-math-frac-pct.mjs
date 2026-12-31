#!/usr/bin/env node
/**
 * Reusable, mathematically verified generator for YarnOrb Math Planet:
 * island = "frac-pct" (分數運算島) across easy (P1-P2), medium (P3-P4), hard (P5-P6).
 *
 * Uses exact integer rational arithmetic (gcd/lcm) and scaled integer decimals/cents
 * to guarantee zero floating-point error, zero negative numbers, zero equivalent
 * duplicate options, and natural Hong Kong Traditional Chinese wording.
 *
 * Usage:
 *   node scripts/generate-math-frac-pct.mjs --count 100 --seed 20261231 --out inputs/math-frac-pct-batch-1.json
 *   node scripts/generate-math-frac-pct.mjs --count 399 --seed 20270101 --out inputs/math-frac-pct-batch-2.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_TYPE = "math-frac-pct-v1";
const SUBJECT = "math";
const ISLAND = "frac-pct";

const NAMES = [
  "小晴", "浩然", "美雅", "小樂", "小琪", "子朗", "思敏", "家豪",
  "凱欣", "俊傑", "樂怡", "柏言", "詩雅", "梓軒", "卓賢", "芯瑜",
  "文希", "天朗", "嘉盈", "明哲"
];

const SHARE_ITEMS = [
  ["蛋撻", "個"],
  ["薄餅", "個"],
  ["朱古力排", "排"],
  ["蛋糕", "個"],
  ["菠蘿包", "個"],
  ["蘋果批", "個"],
  ["瑞士卷", "條"],
  ["三文治", "份"],
  ["西瓜", "個"]
];

const LENGTH_ITEMS = [
  ["彩虹毛線", "米"],
  ["紅色絲帶", "米"],
  ["手工麻繩", "米"],
  ["藍白花布", "米"],
  ["綠色冷線", "米"],
  ["金色掛繩", "米"]
];

const LIQUID_ITEMS = [
  ["鮮榨橙汁", "升"],
  ["鮮奶", "升"],
  ["豆漿", "升"],
  ["檸檬茶", "升"],
  ["清水", "升"],
  ["蜜糖水", "升"]
];

const SHOP_ITEMS_HARD = [
  ["書包", "個", "書局"],
  ["波鞋", "對", "運動店"],
  ["冷衫", "件", "時裝店"],
  ["故事書套裝", "套", "書店"],
  ["毛線編織盒", "盒", "手作店"],
  ["水壺", "個", "百貨公司"],
  ["羽絨背心", "件", "服裝店"],
  ["文具禮盒", "盒", "文具店"],
  ["保溫杯", "個", "精品店"],
  ["耳機", "副", "電器店"]
];

const DINING_PLACES = [
  "酒樓", "家庭餐廳", "西餐廳", "日本餐廳", "咖啡店", "點心店", "茶記"
];

const DISCOUNTS = [
  { label: "九折", pct: 90, offPct: 10 },
  { label: "八五折", pct: 85, offPct: 15 },
  { label: "八折", pct: 80, offPct: 20 },
  { label: "七五折", pct: 75, offPct: 25 },
  { label: "七折", pct: 70, offPct: 30 },
  { label: "六折", pct: 60, offPct: 40 },
  { label: "半價", pct: 50, offPct: 50 },
  { label: "九五折", pct: 95, offPct: 5 }
];

function parseArgs(argv) {
  const opts = {
    count: 100,
    seed: 20261231,
    out: "inputs/math-frac-pct-batch-1.json",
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

function gcd(a, b) {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function reduce(num, den) {
  if (den <= 0) throw new Error(`Invalid denominator: ${den}`);
  if (num < 0) throw new Error(`Negative numerator forbidden: ${num}/${den}`);
  if (num === 0) return { n: 0, d: 1 };
  const g = gcd(num, den);
  return { n: num / g, d: den / g };
}

function fmtFrac(num, den, asMixed = true) {
  const r = reduce(num, den);
  if (r.n === 0) return "0";
  if (r.d === 1) return String(r.n);
  if (asMixed && r.n > r.d) {
    const w = Math.floor(r.n / r.d);
    const rem = r.n % r.d;
    return `${w} ${rem}/${r.d}`;
  }
  return `${r.n}/${r.d}`;
}

function fmtDecScaled(val, scale = 100) {
  if (val < 0) throw new Error(`Negative decimal forbidden: ${val}`);
  const abs = Math.round(val);
  if (scale === 10) {
    const w = Math.floor(abs / 10);
    const f = abs % 10;
    return f === 0 ? String(w) : `${w}.${f}`;
  }
  if (scale === 100) {
    const w = Math.floor(abs / 100);
    const f = abs % 100;
    if (f === 0) return String(w);
    if (f % 10 === 0) return `${w}.${f / 10}`;
    return `${w}.${String(f).padStart(2, "0")}`;
  }
  if (scale === 1000) {
    const w = Math.floor(abs / 1000);
    const f = abs % 1000;
    if (f === 0) return String(w);
    return `${w}.${String(f).padStart(3, "0").replace(/0+$/, "")}`;
  }
  return String(abs);
}

function fmtMoneyCents(cents) {
  if (cents < 0) throw new Error(`Negative money forbidden: ${cents}`);
  return `$${fmtDecScaled(cents, 100)}`;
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

function makeUniqueFracOptions(rng, ansN, ansD, unitSuffix = "", asMixed = true, improperOnly = false) {
  const ansRed = reduce(ansN, ansD);
  const keyOf = (n, d) => {
    const r = reduce(n, d);
    return `${r.n}/${r.d}`;
  };
  const labelOf = (n, d) => `${fmtFrac(n, d, improperOnly ? false : asMixed)}${unitSuffix}`;
  const seenKeys = new Set([keyOf(ansRed.n, ansRed.d)]);
  const opts = [labelOf(ansRed.n, ansRed.d)];

  const candidates = [];
  // Plausible numerator/denominator distractors (all > 0)
  for (const dn of [-2, -1, 1, 2, 3]) {
    if (ansN + dn > 0) candidates.push([ansN + dn, ansD]);
  }
  for (const dd of [-2, -1, 1, 2, 3]) {
    if (ansD + dd >= 2 && ansN > 0) candidates.push([ansN, ansD + dd]);
  }
  if (ansRed.n > 0 && ansRed.d > 1 && ansRed.n < ansRed.d) {
    // complement 1 - ans
    candidates.push([ansRed.d - ansRed.n, ansRed.d]);
  }
  // Common swap if improper or proper
  if (improperOnly && ansRed.n > ansRed.d) {
    const w = Math.floor(ansRed.n / ansRed.d);
    const rem = ansRed.n % ansRed.d;
    candidates.push([w * (ansRed.d + 1) + rem, ansRed.d]);
    candidates.push([w * ansRed.d + rem + 1, ansRed.d]);
    candidates.push([w + rem, ansRed.d]);
  }
  // Mixed-number plausible tweaks
  if (asMixed && !improperOnly && ansRed.n > ansRed.d) {
    candidates.push([ansRed.n + ansRed.d, ansRed.d]);
    if (ansRed.n - ansRed.d > 0) candidates.push([ansRed.n - ansRed.d, ansRed.d]);
  }

  for (const [cn, cd] of shuffle(rng, candidates)) {
    if (opts.length >= 4) break;
    if (cn <= 0 || cd <= 1) continue;
    if (improperOnly && cn <= cd) continue;
    const k = keyOf(cn, cd);
    if (seenKeys.has(k)) continue;
    seenKeys.add(k);
    opts.push(labelOf(cn, cd));
  }

  // Deterministic fallback
  let bump = 1;
  while (opts.length < 4) {
    const cn = ansN + bump;
    const cd = ansD;
    const k = keyOf(cn, cd);
    if (!seenKeys.has(k) && (!improperOnly || cn > cd)) {
      seenKeys.add(k);
      opts.push(labelOf(cn, cd));
    }
    bump += 1;
  }

  return shuffle(rng, opts);
}

function makeDecOptions(rng, ansScaled, scale, prefix = "", suffix = "", deltas = null) {
  const fmt = (v) => `${prefix}${fmtDecScaled(v, scale)}${suffix}`;
  const set = new Set([fmt(ansScaled)]);
  const pool = shuffle(rng, deltas || [-20, -10, -5, -2, -1, 1, 2, 5, 10, 20]);
  for (const d of pool) {
    if (set.size >= 4) break;
    const cand = ansScaled + d;
    if (cand >= 0 && cand !== ansScaled) set.add(fmt(cand));
  }
  let step = 1;
  while (set.size < 4) {
    const cand = ansScaled + step * (scale >= 100 ? 10 : 1);
    if (cand >= 0) set.add(fmt(cand));
    step += 1;
  }
  return shuffle(rng, Array.from(set));
}

function makePctOptions(rng, ansTenths, deltas = null) {
  // ansTenths represents percentage * 10 (e.g., 250 -> "25%", 125 -> "12.5%")
  const fmt = (v) => `${fmtDecScaled(v, 10)}%`;
  const set = new Set([fmt(ansTenths)]);
  const pool = shuffle(rng, deltas || [-250, -200, -150, -100, -50, 50, 100, 150, 200, 250]);
  for (const d of pool) {
    if (set.size >= 4) break;
    const cand = ansTenths + d;
    if (cand > 0 && cand <= 2000 && cand !== ansTenths) set.add(fmt(cand));
  }
  let bump = 100;
  while (set.size < 4) {
    const cand = ansTenths + bump;
    if (cand > 0) set.add(fmt(cand));
    bump += 50;
  }
  return shuffle(rng, Array.from(set));
}

/* ==================== EASY (P1-P2): equal parts, same-denom add/sub, tenths decimals ==================== */
function genEasy(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Equal-part fraction identification (lowest terms)
    const den = pick(rng, [2, 3, 4, 5, 6, 8, 9, 10]);
    const validNums = [];
    for (let k = 1; k < den; k += 1) {
      if (gcd(k, den) === 1) validNums.push(k);
    }
    const num = pick(rng, validNums);
    const [item, clf] = pick(rng, SHARE_ITEMS);
    const ans = fmtFrac(num, den);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "認識等分與分數",
      stem: `${name}將一${clf}${item}平均分成 ${den} 份，取走咗 ${num} 份，取走嘅部分佔整體幾分之幾？`,
      options: makeUniqueFracOptions(rng, num, den),
      answer: ans,
      explanation_zh: `整體平均分成 ${den} 份，取出 ${num} 份，寫作最簡分數 ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Remaining fraction after taking k out of d equal parts
    const den = pick(rng, [3, 4, 5, 6, 7, 8, 9, 10]);
    const validTaken = [];
    for (let k = 1; k < den; k += 1) {
      if (gcd(den - k, den) === 1) validTaken.push(k);
    }
    const taken = pick(rng, validTaken);
    const rem = den - taken;
    const [item, clf] = pick(rng, SHARE_ITEMS);
    const ans = fmtFrac(rem, den);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "等分剩餘分數",
      stem: `媽媽將一${clf}${item}平均切成 ${den} 份，${name}食咗 ${taken} 份，仲剩低整體嘅幾分之幾？`,
      options: makeUniqueFracOptions(rng, rem, den),
      answer: ans,
      explanation_zh: `仲剩低 ${den} − ${taken} = ${rem} 份，佔整體嘅 ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Same-denominator addition (proper fraction result < 1)
    const den = pick(rng, [4, 5, 6, 7, 8, 9, 10, 12]);
    const a = randInt(rng, 1, den - 2);
    const b = randInt(rng, 1, den - a - 1);
    const sum = a + b;
    const r = reduce(sum, den);
    const ans = fmtFrac(r.n, r.d);
    const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
    const simpNote = r.d !== den ? `，約至最簡係 ${ans}` : "";
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "同分母分數加法",
      stem: `${name}有 ${a}/${den} ${unit}${item}，哥哥再畀咗 ${b}/${den} ${unit}佢，依家共有幾多${unit}？`,
      options: makeUniqueFracOptions(rng, r.n, r.d, ` ${unit}`),
      answer: `${ans} ${unit}`,
      explanation_zh: `同分母相加，分子相加分母不變：${a}/${den} + ${b}/${den} = ${sum}/${den}${simpNote}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Same-denominator subtraction (positive proper fraction)
    const den = pick(rng, [4, 5, 6, 7, 8, 9, 10, 12]);
    const a = randInt(rng, 2, den - 1);
    const b = randInt(rng, 1, a - 1);
    const diff = a - b;
    const r = reduce(diff, den);
    const ans = fmtFrac(r.n, r.d);
    const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
    const simpNote = r.d !== den ? `，約至最簡係 ${ans}` : "";
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "同分母分數減法",
      stem: `桌上原有 ${a}/${den} ${unit}${item}，${name}用咗 ${b}/${den} ${unit}後，仲剩幾多${unit}？`,
      options: makeUniqueFracOptions(rng, r.n, r.d, ` ${unit}`),
      answer: `${ans} ${unit}`,
      explanation_zh: `同分母相減：${a}/${den} − ${b}/${den} = ${diff}/${den}${simpNote}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Tenths decimal addition or subtraction (HK daily life)
    const isAdd = rng() < 0.5;
    const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
    if (isAdd) {
      const aT = randInt(rng, 2, 38);
      const bT = randInt(rng, 2, 29);
      const ansT = aT + bT;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "easy",
        grade: "P1-P2",
        topic_tag: "十分位小數加法",
        stem: `${name}有 ${fmtDecScaled(aT, 10)} ${unit}${item}，爸爸再買咗 ${fmtDecScaled(bT, 10)} ${unit}，依家一共有幾多${unit}？`,
        options: makeDecOptions(rng, ansT, 10, "", ` ${unit}`, [-10, -5, -2, -1, 1, 2, 5, 10]),
        answer: `${fmtDecScaled(ansT, 10)} ${unit}`,
        explanation_zh: `對齊小數點相加：${fmtDecScaled(aT, 10)} + ${fmtDecScaled(bT, 10)} = ${fmtDecScaled(ansT, 10)}（${unit}）。`,
        source_type: SOURCE_TYPE
      };
    }
    const aT = randInt(rng, 18, 65);
    const bT = randInt(rng, 2, aT - 2);
    const ansT = aT - bT;
    const stem = unit === "米"
      ? `一條${item}原本長 ${fmtDecScaled(aT, 10)} ${unit}，用咗 ${fmtDecScaled(bT, 10)} ${unit}後，仲剩低幾多${unit}？`
      : `一瓶${item}原本有 ${fmtDecScaled(aT, 10)} ${unit}，飲咗 ${fmtDecScaled(bT, 10)} ${unit}後，仲剩低幾多${unit}？`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "十分位小數減法",
      stem,
      options: makeDecOptions(rng, ansT, 10, "", ` ${unit}`, [-10, -5, -2, -1, 1, 2, 5, 10]),
      answer: `${fmtDecScaled(ansT, 10)} ${unit}`,
      explanation_zh: `對齊小數點相減：${fmtDecScaled(aT, 10)} − ${fmtDecScaled(bT, 10)} = ${fmtDecScaled(ansT, 10)}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Simple tenths decimal <-> fraction equivalence (e.g., 0.3 = 3/10, 1.5 = 1 1/2)
  const useWhole = rng() < 0.65;
  const whole = useWhole ? randInt(rng, 1, 5) : 0;
  const t = randInt(rng, 1, 9);
  const totalT = whole * 10 + t;
  const r = reduce(totalT, 10);
  const ans = fmtFrac(r.n, r.d, true);
  const decStr = `${whole}.${t}`;
  const isToFrac = rng() < 0.55;
  const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
  if (isToFrac) {
    const stem = rng() < 0.45
      ? `${name}量得${item}有 ${decStr} ${unit}，化作最簡分數（或帶分數）係幾多${unit}？`
      : `小數 ${decStr} 化作最簡分數${whole > 0 ? "或帶分數" : ""}，係幾多？`;
    const suffix = stem.includes(` ${unit}？`) ? ` ${unit}` : "";
    const exp = whole > 0
      ? `${decStr} = ${whole} + ${t}/10 = ${whole} ${reduce(t, 10).n}/${reduce(t, 10).d}（最簡為 ${ans}）${suffix ? `（${unit}）` : ""}。`
      : `${decStr} 等於十分之 ${t}（${t}/10）${r.d !== 10 ? `，約至最簡係 ${ans}` : ""}。`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "十分位小數化分數",
      stem,
      options: makeUniqueFracOptions(rng, r.n, r.d, suffix, true),
      answer: `${ans}${suffix}`,
      explanation_zh: exp,
      source_type: SOURCE_TYPE
    };
  }
  const fStr = whole > 0 ? `${whole} ${t}/10` : `${t}/10`;
  const stem = unit === "米"
    ? `一條${item}長 ${fStr} ${unit}，用小數表示係幾多${unit}？`
    : `一瓶${item}有 ${fStr} ${unit}，用小數表示係幾多${unit}？`;
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "easy",
    grade: "P1-P2",
    topic_tag: "十分位分數化小數",
    stem,
    options: makeDecOptions(rng, totalT, 10, "", ` ${unit}`, [-10, -3, -2, -1, 1, 2, 3, 10]),
    answer: `${decStr} ${unit}`,
    explanation_zh: `十分之 ${t} 係小數點後第 1 位，所以 ${fStr} = ${decStr}（${unit}）。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== MEDIUM (P3-P4): unlike-denom add/sub, mixed/improper, decimal mul/div ==================== */
function genMedium(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Unlike-denominator fraction addition
    const pairs = [
      [2, 3], [2, 4], [2, 5], [2, 6], [2, 8], [3, 4], [3, 6], [3, 9],
      [4, 5], [4, 6], [4, 8], [4, 10], [5, 10], [6, 8], [6, 12], [8, 12]
    ];
    const [d1, d2] = pick(rng, pairs);
    const n1 = randInt(rng, 1, d1 - 1);
    const n2 = randInt(rng, 1, d2 - 1);
    const r1 = reduce(n1, d1);
    const r2 = reduce(n2, d2);
    if (r1.d === r2.d) {
      // ensure genuinely unlike denominators after reduction
      return genMedium(rng, 1);
    }
    const common = lcm(r1.d, r2.d);
    const sumN = r1.n * (common / r1.d) + r2.n * (common / r2.d);
    const ansRed = reduce(sumN, common);
    const ans = fmtFrac(ansRed.n, ansRed.d, true);
    const isDirect = rng() < 0.5;
    const f1Str = `${r1.n}/${r1.d}`;
    const f2Str = `${r2.n}/${r2.d}`;
    if (isDirect) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "異分母分數加法",
        stem: `計算：${f1Str} + ${f2Str} = ？（答案以最簡分數或帶分數表示）`,
        options: makeUniqueFracOptions(rng, ansRed.n, ansRed.d, "", true),
        answer: ans,
        explanation_zh: `通分為公分母 ${common}：${r1.n * (common / r1.d)}/${common} + ${r2.n * (common / r2.d)}/${common} = ${sumN}/${common}，化簡為 ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "異分母分數加法",
      stem: `${name}上午用咗 ${f1Str} ${unit}${item}，下午再用咗 ${f2Str} ${unit}，全日一共用咗幾多${unit}？`,
      options: makeUniqueFracOptions(rng, ansRed.n, ansRed.d, ` ${unit}`, true),
      answer: `${ans} ${unit}`,
      explanation_zh: `通分至公分母 ${common}：${r1.n * (common / r1.d)}/${common} + ${r2.n * (common / r2.d)}/${common} = ${sumN}/${common} = ${ans}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Unlike-denominator fraction subtraction (result > 0)
    const pairs = [
      [2, 3], [2, 5], [2, 6], [2, 8], [3, 4], [3, 6], [3, 8], [3, 9],
      [4, 5], [4, 6], [4, 8], [4, 10], [5, 10], [6, 8], [6, 12], [8, 12]
    ];
    let [d1, d2] = pick(rng, pairs);
    let n1 = randInt(rng, 1, d1 - 1);
    let n2 = randInt(rng, 1, d2 - 1);
    let r1 = reduce(n1, d1);
    let r2 = reduce(n2, d2);
    if (r1.n * r2.d === r2.n * r1.d) n1 = Math.min(d1 - 1, n1 + 1);
    r1 = reduce(n1, d1);
    if (r1.d === r2.d) {
      d2 = r1.d === 4 ? 3 : 4;
      n2 = 1;
      r2 = reduce(n2, d2);
    }
    if (r1.n * r2.d < r2.n * r1.d) [r1, r2] = [r2, r1];
    if (r1.n * r2.d === r2.n * r1.d) {
      r1 = { n: 5, d: 6 };
      r2 = { n: 1, d: 4 };
    }
    const common = lcm(r1.d, r2.d);
    const aN = r1.n * (common / r1.d);
    const bN = r2.n * (common / r2.d);
    const diffN = aN - bN;
    const ansRed = reduce(diffN, common);
    const ans = fmtFrac(ansRed.n, ansRed.d, true);
    const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
    const stem = unit === "米"
      ? `一條${item}長 ${r1.n}/${r1.d} ${unit}，${name}剪去 ${r2.n}/${r2.d} ${unit}，仲剩低幾多${unit}？（以最簡分數表示）`
      : `一瓶${item}原有 ${r1.n}/${r1.d} ${unit}，${name}倒出 ${r2.n}/${r2.d} ${unit}，仲剩低幾多${unit}？（以最簡分數表示）`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "異分母分數減法",
      stem,
      options: makeUniqueFracOptions(rng, ansRed.n, ansRed.d, ` ${unit}`, true),
      answer: `${ans} ${unit}`,
      explanation_zh: `通分至公分母 ${common}：${aN}/${common} − ${bN}/${common} = ${diffN}/${common} = ${ans}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Improper fraction -> mixed number
    const den = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const whole = randInt(rng, 1, 12);
    const validRems = [];
    for (let r = 1; r < den; r += 1) {
      if (gcd(r, den) === 1) validRems.push(r);
    }
    const rem = pick(rng, validRems);
    const num = whole * den + rem;
    const ans = `${whole} ${rem}/${den}`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "假分數化帶分數",
      stem: `將假分數 ${num}/${den} 化作帶分數，結果係幾多？`,
      options: makeUniqueFracOptions(rng, num, den, "", true, false),
      answer: ans,
      explanation_zh: `${num} ÷ ${den} = ${whole} 餘 ${rem}，所以 ${num}/${den} = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Mixed number -> improper fraction
    const den = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]);
    const whole = randInt(rng, 1, 12);
    const validRems = [];
    for (let r = 1; r < den; r += 1) {
      if (gcd(r, den) === 1) validRems.push(r);
    }
    const rem = pick(rng, validRems);
    const num = whole * den + rem;
    const ans = `${num}/${den}`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "帶分數化假分數",
      stem: `將帶分數 ${whole} ${rem}/${den} 化作假分數，結果係幾多？`,
      options: makeUniqueFracOptions(rng, num, den, "", false, true),
      answer: ans,
      explanation_zh: `分子 = ${whole} × ${den} + ${rem} = ${num}，分母保持 ${den}，所以答案係 ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Decimal multiplication (exact hundredths -> integer/decimal)
    const unitH = randInt(rng, 12, 95) * 10; // 1.2 .. 9.5 (scaled by 100)
    const useHundredths = rng() < 0.45;
    const valH = useHundredths ? randInt(rng, 12, 48) * 25 : unitH; // .25, .50, .75 or tenths
    const qty = randInt(rng, 2, 9);
    const ansH = valH * qty;
    const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
    const isMoney = rng() < 0.4;
    if (isMoney) {
      const priceC = randInt(rng, 25, 185) * 10; // exact tenths of a dollar
      const totalC = priceC * qty;
      const good = pick(rng, ["絲帶", "毛線球", "原子筆", "貼紙包", "蛋撻", "檸檬茶"]);
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "小數乘法",
        stem: `每份${good}賣 ${fmtMoneyCents(priceC)}，${name}買咗 ${qty} 份，總共要付幾多錢？`,
        options: makeDecOptions(rng, totalC, 100, "$", "", [-priceC, -100, -50, 50, 100, priceC]),
        answer: fmtMoneyCents(totalC),
        explanation_zh: `${fmtMoneyCents(priceC)} × ${qty} = ${fmtMoneyCents(totalC)}。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "小數乘法",
      stem: `每份${item}有 ${fmtDecScaled(valH, 100)} ${unit}，${name}準備咗 ${qty} 份，一共有幾多${unit}？`,
      options: makeDecOptions(rng, ansH, 100, "", ` ${unit}`, [-100, -50, -25, 25, 50, 100]),
      answer: `${fmtDecScaled(ansH, 100)} ${unit}`,
      explanation_zh: `${fmtDecScaled(valH, 100)} × ${qty} = ${fmtDecScaled(ansH, 100)}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Exact decimal division (built backward so quotient terminates cleanly)
  const divisor = randInt(rng, 2, 9);
  const quotT = randInt(rng, 12, 85); // 1.2 .. 8.5
  const totalT = quotT * divisor;
  const [item, unit] = pick(rng, rng() < 0.5 ? LENGTH_ITEMS : LIQUID_ITEMS);
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "medium",
    grade: "P3-P4",
    topic_tag: "小數除法",
    stem: `${name}將 ${fmtDecScaled(totalT, 10)} ${unit}${item}平均分成 ${divisor} 份，每份有幾多${unit}？`,
    options: makeDecOptions(rng, quotT, 10, "", ` ${unit}`, [-10, -5, -2, -1, 1, 2, 5, 10]),
    answer: `${fmtDecScaled(quotT, 10)} ${unit}`,
    explanation_zh: `平均分配用除法：${fmtDecScaled(totalT, 10)} ÷ ${divisor} = ${fmtDecScaled(quotT, 10)}（${unit}）。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== HARD (P5-P6): frac/dec/pct conversion, discounts, HK 10% service charge ==================== */
function genHard(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Fraction -> percentage (exact integer% or .5% terminating)
    const dens = [2, 4, 5, 8, 10, 20, 25, 40, 50, 100];
    const d = pick(rng, dens);
    const validNums = [];
    for (let k = 1; k < d; k += 1) {
      if (gcd(k, d) === 1 && (k * 1000) % d === 0) validNums.push(k);
    }
    const n = pick(rng, validNums);
    const pctTenths = (n * 1000) / d;
    const ans = `${fmtDecScaled(pctTenths, 10)}%`;
    const stem = pick(rng, [
      `將分數 ${n}/${d} 化作百分數，等於幾多？`,
      `${name}完成咗一份練習嘅 ${n}/${d}，即係完成咗百分之幾？`,
      `調查顯示有 ${n}/${d} 同學鍾意搭港鐵，轉做百分數係幾多？`,
      `圖書館入面英文書佔 ${n}/${d}，用百分數表示係幾多？`
    ]);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "分數化百分數",
      stem,
      options: makePctOptions(rng, pctTenths, [-200, -100, -50, -25, 25, 50, 100, 200]),
      answer: ans,
      explanation_zh: `把分數乘以 100%：${n}/${d} × 100% = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Percentage -> lowest-terms fraction
    const pctPool = [];
    for (let k = 2; k <= 98; k += 1) {
      if (k !== 50 || rng() < 0.3) pctPool.push(k);
    }
    const p = pick(rng, pctPool);
    const r = reduce(p, 100);
    const ans = fmtFrac(r.n, r.d);
    const stem = pick(rng, [
      `將百分數 ${p}% 化作最簡分數，結果係幾分之幾？`,
      `天氣報告話今日降雨機會係 ${p}%，轉成最簡分數係幾多？`,
      `${name}已完成閱讀計劃嘅 ${p}%，即係完成咗幾分之幾？`,
      `一班同學入面有 ${p}% 參加校隊，化作最簡分數係幾分之幾？`
    ]);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "百分數化最簡分數",
      stem,
      options: makeUniqueFracOptions(rng, r.n, r.d),
      answer: ans,
      explanation_zh: `${p}% = ${p}/100，約去最大公因數 ${gcd(p, 100)} 後得最簡分數 ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Decimal <-> percentage conversion
    const isDecToPct = rng() < 0.55;
    const pctVal = randInt(rng, 2, 165); // 0.02 .. 1.65 (avoid trivial 100%)
    const p = pctVal === 100 ? 125 : pctVal;
    const decStr = fmtDecScaled(p, 100);
    if (isDecToPct) {
      const stem = pick(rng, [
        `將小數 ${decStr} 化作百分數，等於幾多？`,
        `數據表顯示比例係 ${decStr}，用百分數表示係幾多？`,
        `把 ${decStr} 轉寫成百分數，答案係幾多？`
      ]);
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "小數化百分數",
        stem,
        options: makePctOptions(rng, p * 10, [-200, -100, -50, -10, 10, 50, 100, 200]),
        answer: `${p}%`,
        explanation_zh: `小數點向右移 2 位並加上 %：${decStr} × 100% = ${p}%。`,
        source_type: SOURCE_TYPE
      };
    }
    const stem = pick(rng, [
      `將百分數 ${p}% 化作小數，等於幾多？`,
      `把 ${p}% 轉寫成小數，答案係幾多？`,
      `一個比率係 ${p}%，用小數表示應該寫作幾多？`
    ]);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "百分數化小數",
      stem,
      options: makeDecOptions(rng, p, 100, "", "", [-20, -10, -5, -1, 1, 5, 10, 20]),
      answer: decStr,
      explanation_zh: `小數點向左移 2 位並去掉 %：${p}% = ${p} ÷ 100 = ${decStr}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // HK shopping discount (final price or money saved)
    const disc = pick(rng, DISCOUNTS);
    const [item, unit, store] = pick(rng, SHOP_ITEMS_HARD);
    // Original price multiple of $20 so even 5%/15%/75%/85%/95% are exact integers!
    const orig = randInt(rng, 3, 45) * 20;
    const finalPrice = (orig * disc.pct) / 100;
    const saved = orig - finalPrice;
    const askSaved = rng() < 0.35;
    if (askSaved) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "折扣與節省金額",
        stem: `${store}大減價，一${unit}原價 $${orig} 嘅${item}做${disc.label}（即 ${disc.pct}% 售價），比原價平咗幾多錢？`,
        options: makeDecOptions(rng, saved * 100, 100, "$", "", [finalPrice * 100 - saved * 100, -2000, -1000, 1000, 2000]),
        answer: `$${saved}`,
        explanation_zh: `${disc.label}即減價 ${disc.offPct}%：$${orig} × ${disc.offPct}% = $${saved}（折實價 $${finalPrice}）。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "百分率與折扣",
      stem: `${store}減價，一${unit}原價 $${orig} 嘅${item}有${disc.label}優惠（即 ${disc.pct}% 售價），折實後賣幾多錢？`,
      options: makeDecOptions(rng, finalPrice * 100, 100, "$", "", [saved * 100 - finalPrice * 100, -2000, -1000, 1000, 2000]),
      answer: `$${finalPrice}`,
      explanation_zh: `${disc.label}即原價乘以 ${disc.pct}%：$${orig} × ${disc.pct / 100} = $${finalPrice}（平咗 $${saved}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // HK dining 10% service charge (加一服務費)
    const place = pick(rng, DINING_PLACES);
    const isTwoItems = rng() < 0.45;
    if (isTwoItems) {
      const a = randInt(rng, 4, 28) * 10;
      const b = randInt(rng, 3, 22) * 10;
      const sub = a + b;
      const fee = sub / 10;
      const total = sub + fee;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "加一服務費應用",
        stem: `${name}同屋企人喺${place}叫咗主菜 $${a} 同小食飲品 $${b}，帳單另加 10%（加一）服務費，連服務費共要付幾多錢？`,
        options: makeDecOptions(rng, total * 100, 100, "$", "", [-fee * 100, -1000, -500, 500, 1000, fee * 100]),
        answer: `$${total}`,
        explanation_zh: `小計：$${a} + $${b} = $${sub}；加一服務費：$${sub} × 10% = $${fee}；總計：$${sub} + $${fee} = $${total}。`,
        source_type: SOURCE_TYPE
      };
    }
    const bill = randInt(rng, 6, 85) * 10;
    const fee = bill / 10;
    const total = bill + fee;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "加一服務費應用",
      stem: `一家人喺${place}食晚飯，食物總價係 $${bill}，需另加 10% 服務費。埋單總共要付幾多錢？`,
      options: makeDecOptions(rng, total * 100, 100, "$", "", [-fee * 100, -2000, -1000, 1000, 2000]),
      answer: `$${total}`,
      explanation_zh: `服務費：$${bill} × 10% = $${fee}；連服務費總計：$${bill} + $${fee} = $${total}。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Percentage share of a group (part / total * 100%) OR simple percentage increase
  const totals = [20, 25, 40, 50, 80, 100, 200];
  const total = pick(rng, totals);
  const validParts = [];
  for (let p = 2; p < total; p += 1) {
    if ((p * 100) % total === 0 && p !== total / 2) validParts.push(p);
  }
  const part = pick(rng, validParts);
  const pct = (part * 100) / total;
  const ctx = pick(rng, [
    ["位同學", "戴眼鏡"],
    ["本圖書", "係英文書"],
    ["粒毛線球", "係藍色"],
    ["枚襟章", "係金色"],
    ["名報名參加者", "係小學生"]
  ]);
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "hard",
    grade: "P5-P6",
    topic_tag: "百分率佔比應用",
    stem: `一共有 ${total} ${ctx[0]}，其中 ${part} ${ctx[0].slice(0, 1)}${ctx[1]}，佔總數百分之幾？`,
    options: makePctOptions(rng, pct * 10, [-200, -150, -100, -50, 50, 100, 150, 200]),
    answer: `${pct}%`,
    explanation_zh: `${part} ÷ ${total} × 100% = ${pct}%。`,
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
  // Redline: NO negative numbers or irrational markers
  for (const opt of q.options) {
    if (/^\s*[-−]|\$\s*[-−]/.test(opt)) throw new Error(`Negative option forbidden: ${opt}`);
  }
  if (/=\s*\$?\s*[-−]\s*\d/.test(q.explanation_zh)) {
    throw new Error(`Negative result forbidden in explanation: ${q.explanation_zh}`);
  }
  const joined = [q.stem, q.answer, q.explanation_zh, ...q.options].join(" ");
  if (/√|π|3\.141\d*/.test(joined)) throw new Error(`Irrational/pi redline violated: ${q.stem}`);
  if (/[买轩这为发书]/.test(joined)) throw new Error(`Simplified character detected: ${q.stem}`);
}

function loadExistingFingerprints(existingDir) {
  const fps = new Set();
  const stems = new Set();
  for (const tier of ["easy", "medium", "hard"]) {
    const fp = path.resolve(existingDir, `math-frac-pct-${tier}.json`);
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
  const maxAttempts = count * 120;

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
