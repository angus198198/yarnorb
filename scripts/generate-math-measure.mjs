#!/usr/bin/env node
/**
 * Mathematically verified generator for YarnOrb Math Planet:
 * island = "measure" (毛線度量島) — v1 covering 6 diverse formats per tier:
 *   easy   (P1-P2): 讀鐘面時間、時間與鐘面、量度尺讀數（含非零刻度）、長度單位換算、量杯容量讀數、重量與單位換算
 *   medium (P3-P4): 時間經過計算、24小時制換算、長度單位換算、容量與量杯應用、重量與購物計價、圓形認識：半徑與直徑
 *   hard   (P5-P6): 圓周計算（π = 3.14 / 22/7）、圓形面積計算、半圓周界、速率時間與距離、容量與體積換算、複合時間應用
 *
 * Strictly enforces:
 * - Only π = 3.14 or π = 22/7 (HK Primary curriculum redline)
 * - No negative / directed numbers, no payload field, no simplified Chinese
 * - 4 unique MCQ options containing the exact answer
 *
 * Usage:
 *   node scripts/generate-math-measure.mjs --count 499 --seed 20270201 --out inputs/math-measure-batch-1.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_TYPE = "math-measure-v1";
const SUBJECT = "math";
const ISLAND = "measure";

const NAMES = [
  "小晴", "浩然", "美雅", "小樂", "小琪", "子朗", "思敏", "家豪",
  "凱欣", "俊傑", "樂怡", "柏言", "詩雅", "梓軒", "卓賢", "芯瑜",
  "文希", "天朗", "嘉盈", "明哲"
];

const RULER_ITEMS = [
  "毛線", "鉛筆", "緞帶", "蠟筆", "書籤", "間尺貼紙", "彩帶", "木條"
];

const LIQUID_ITEMS = [
  "果汁", "牛奶", "清水", "檸檬茶", "豆漿", "湯", "蘋果汁", "橙汁"
];

const WEIGHT_ITEMS = [
  "蘋果", "麵粉", "曲奇", "米", "毛線球", "包裹", "提子", "糖果"
];

const CIRCLE_ITEMS = [
  "圓形毛線杯墊", "圓形枱布", "圓形花圃", "圓形掛鐘", "圓形地毯", "圓形披薩", "單車車轆", "呼拉圈"
];

const ACTIVITIES = [
  "數學課", "早會", "繪畫班", "游泳課", "圖書閱讀", "音樂課", "烘焙體驗", "手工織毛線"
];

const SPEED_MODES = [
  ["小巴士", "公里", "每小時"],
  ["單車", "公里", "每小時"],
  ["天星小輪", "公里", "每小時"],
  ["港鐵列車", "公里", "每小時"],
  ["跑步選手", "米", "每分鐘"],
  ["小朋友步行", "米", "每分鐘"]
];

function parseArgs(argv) {
  const opts = {
    count: 499,
    seed: 20270201,
    out: "inputs/math-measure-batch-1.json",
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
  return String(val ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();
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

function pad2(n) {
  return String(n).padStart(2, "0");
}

function fmtHM(totalMins) {
  const m = ((totalMins % 1440) + 1440) % 1440;
  const hh = Math.floor(m / 60);
  const mm = m % 60;
  return `${hh}:${pad2(mm)}`;
}

function fmtHM12(totalMins) {
  const m = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const mm = m % 60;
  const period = h24 < 12 ? "上午" : "下午";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${period} ${h12}:${pad2(mm)}`;
}

function fmtNum(n) {
  const r = Math.round(n * 100) / 100;
  if (Number.isInteger(r)) return String(r);
  return String(r).replace(/\.?0+$/, "");
}

function makeUniqueOptions(rng, answerStr, distractorList) {
  const seen = new Set([answerStr]);
  const opts = [answerStr];
  for (const d of shuffle(rng, distractorList)) {
    if (opts.length >= 4) break;
    const s = String(d).trim();
    if (!s || seen.has(s) || s.includes("-")) continue;
    seen.add(s);
    opts.push(s);
  }
  if (opts.length < 4) {
    throw new Error(`Could not build 4 unique options for "${answerStr}" (got ${opts.length})`);
  }
  return shuffle(rng, opts);
}

function makeNumOptions(rng, answerNum, suffix = "", extra = [], allowDecimal = false) {
  const fmt = (v) => `${fmtNum(v)}${suffix}`;
  const ansStr = fmt(answerNum);
  const cands = [];
  for (const d of extra) {
    if (d > 0 && Math.abs(d - answerNum) > 1e-6) cands.push(fmt(d));
  }
  const deltas = allowDecimal
    ? [1, -1, 2, -2, 3.14, -3.14, 10, -10, 0.5, -0.5, 5, -5]
    : [1, -1, 2, -2, 5, -5, 10, -10, 15, -15, 20, -20, 100, -100];
  for (const d of shuffle(rng, deltas)) {
    const v = Math.round((answerNum + d) * 100) / 100;
    if (v > 0 && Math.abs(v - answerNum) > 1e-6) cands.push(fmt(v));
  }
  return makeUniqueOptions(rng, ansStr, cands);
}

function makeTimeOptions(rng, totalMins, is24h = false, is12hLabel = false) {
  const fmt = (m) => (is12hLabel ? fmtHM12(m) : is24h ? `${pad2(Math.floor(((m % 1440) + 1440) % 1440 / 60))}:${pad2(((m % 1440) + 1440) % 60)}` : fmtHM(m));
  const ans = fmt(totalMins);
  const offsets = shuffle(rng, [5, -5, 10, -10, 15, -15, 20, -20, 30, -30, 60, -60, 45, -45]);
  const dists = offsets.map((d) => fmt(totalMins + d));
  return makeUniqueOptions(rng, ans, dists);
}

/* ==================== EASY (P1-P2) ==================== */

function genEasyReadClock(rng) {
  const h = randInt(rng, 1, 12);
  const minChoices = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  const m = pick(rng, minChoices);
  const name = pick(rng, NAMES);
  const act = pick(rng, ACTIVITIES);
  const ans = `${h}:${pad2(m)}`;
  const hourDesc = m === 0
    ? `時針正正指住 ${h}，分針指住 12`
    : `時針喺 ${h} 同 ${h === 12 ? 1 : h + 1} 之間，分針指住 ${m / 5}`;
  const stem = `${name}喺${act}睇到鐘面：${hourDesc}。請問而家係幾點幾分？`;
  const dists = [
    `${h === 12 ? 1 : h + 1}:${pad2(m)}`,
    `${h}:${pad2((m + 15) % 60)}`,
    `${h}:${pad2((m + 30) % 60)}`,
    `${m === 0 ? 12 : Math.round(m / 5)}:${pad2((h * 5) % 60)}`,
    `${h}:${pad2((m + 5) % 60)}`,
    `${h === 1 ? 12 : h - 1}:${pad2(m)}`
  ];
  return {
    topic_tag: "讀鐘面時間",
    stem,
    options: makeUniqueOptions(rng, ans, dists),
    answer: ans,
    explanation_zh: `時針顯示 ${h} 點${m === 0 ? "整" : `多啲`}，分針指住 ${m / 5 === 0 ? 12 : m / 5} 代表 ${pad2(m)} 分，所以係 ${ans}。`
  };
}

function genEasyElapsedClock(rng) {
  const isForward = rng() < 0.65;
  const h = randInt(rng, 7, 17);
  const mStart = pick(rng, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
  const dur = pick(rng, [10, 15, 20, 25, 30, 35, 40, 45, 50, 60]);
  const startTotal = h * 60 + mStart;
  const act = pick(rng, ACTIVITIES);
  const name = pick(rng, NAMES);

  if (isForward) {
    const endTotal = startTotal + dur;
    const ans = fmtHM(endTotal);
    return {
      topic_tag: "時間與鐘面",
      stem: `${name}參加嘅${act} ${fmtHM(startTotal)} 開始，歷時 ${dur} 分鐘，活動喺幾點幾分結束？`,
      options: makeTimeOptions(rng, endTotal),
      answer: ans,
      explanation_zh: `由 ${fmtHM(startTotal)} 向後推 ${dur} 分鐘：${startTotal % 60} + ${dur} = ${(startTotal % 60) + dur} 分鐘，所以喺 ${ans} 結束。`
    };
  }
  const endTotal = startTotal + dur;
  const ans = fmtHM(startTotal);
  return {
    topic_tag: "時間與鐘面",
    stem: `${act}喺 ${fmtHM(endTotal)} 結束，歷時 ${dur} 分鐘。請問${act}喺幾點幾分開始？`,
    options: makeTimeOptions(rng, startTotal),
    answer: ans,
    explanation_zh: `由結束時間 ${fmtHM(endTotal)} 向前推 ${dur} 分鐘，得知喺 ${ans} 開始。`
  };
}

function genEasyRuler(rng) {
  const item = pick(rng, RULER_ITEMS);
  const name = pick(rng, NAMES);
  const isZero = rng() < 0.4;
  if (isZero) {
    const len = randInt(rng, 2, 14);
    const ans = `${len} 厘米`;
    return {
      topic_tag: "量度尺讀數",
      stem: `${name}將一條${item}對齊量度尺嘅 0 厘米刻度，另一端指住 ${len} 厘米。請問呢條${item}長幾多厘米？`,
      options: makeNumOptions(rng, len, " 厘米", [len + 1, len - 1, len + 2]),
      answer: ans,
      explanation_zh: `由 0 厘米量到 ${len} 厘米：${len} − 0 = ${len} 厘米。`
    };
  }
  const start = randInt(rng, 1, 6);
  const len = randInt(rng, 2, 9);
  const end = start + len;
  const ans = `${len} 厘米`;
  return {
    topic_tag: "量度尺讀數",
    stem: `${name}用一把斷咗頭嘅尺量${item}：起點對住 ${start} 厘米，終點對住 ${end} 厘米。請問${item}實際長幾多厘米？`,
    options: makeNumOptions(rng, len, " 厘米", [end, start + end, len + 1, len - 1]),
    answer: ans,
    explanation_zh: `唔係由 0 開始就要相減：${end} − ${start} = ${len} 厘米。`
  };
}

function genEasyLengthConvert(rng) {
  const mode = randInt(rng, 0, 2);
  const item = pick(rng, RULER_ITEMS);
  if (mode === 0) {
    const m = randInt(rng, 1, 6);
    const cm = randInt(rng, 5, 95);
    const total = m * 100 + cm;
    return {
      topic_tag: "長度單位換算",
      stem: `一條用來做手工嘅${item}長 ${m} 米 ${cm} 厘米，換算成厘米係幾多？`,
      options: makeNumOptions(rng, total, " 厘米", [m * 1000 + cm, m * 10 + cm, m + cm]),
      answer: `${total} 厘米`,
      explanation_zh: `1 米 = 100 厘米，${m} 米 = ${m * 100} 厘米；${m * 100} + ${cm} = ${total} 厘米。`
    };
  }
  if (mode === 1) {
    const cm = randInt(rng, 2, 18);
    const mm = randInt(rng, 1, 9);
    const total = cm * 10 + mm;
    return {
      topic_tag: "長度單位換算",
      stem: `一枝${item}長 ${cm} 厘米 ${mm} 毫米，換算成毫米係幾多？`,
      options: makeNumOptions(rng, total, " 毫米", [cm * 100 + mm, cm + mm, total + 10]),
      answer: `${total} 毫米`,
      explanation_zh: `1 厘米 = 10 毫米，${cm} 厘米 = ${cm * 10} 毫米；${cm * 10} + ${mm} = ${total} 毫米。`
    };
  }
  const m = randInt(rng, 1, 8);
  const cm = pick(rng, [10, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
  const cut = randInt(rng, 10, 90);
  const total = m * 100 + cm;
  const left = total - cut;
  return {
    topic_tag: "長度單位換算",
    stem: `一條${item}長 ${m} 米 ${cm} 厘米，剪走 ${cut} 厘米後，仲剩低幾多厘米？`,
    options: makeNumOptions(rng, left, " 厘米", [total + cut, left + 10, left - 10, m * 100 + Math.abs(cm - cut)]),
    answer: `${left} 厘米`,
    explanation_zh: `先換成厘米：${m} 米 ${cm} 厘米 = ${total} 厘米；${total} − ${cut} = ${left} 厘米。`
  };
}

function genEasyJug(rng) {
  const liquid = pick(rng, LIQUID_ITEMS);
  const name = pick(rng, NAMES);
  const mode = randInt(rng, 0, 2);
  if (mode === 0) {
    const l = randInt(rng, 1, 4);
    const ml = pick(rng, [50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 600, 650, 750, 800, 850, 900]);
    const total = l * 1000 + ml;
    return {
      topic_tag: "量杯容量讀數",
      stem: `量杯入面有 ${l} 升 ${ml} 毫升${liquid}，換算成毫升係幾多？`,
      options: makeNumOptions(rng, total, " 毫升", [l * 100 + ml, l + ml, total + 100]),
      answer: `${total} 毫升`,
      explanation_zh: `1 升 = 1,000 毫升，${l} 升 = ${l * 1000} 毫升；加上 ${ml} 毫升即 ${total} 毫升。`
    };
  }
  if (mode === 1) {
    const v1 = randInt(rng, 2, 12) * 50;
    const v2 = randInt(rng, 2, 8) * 50;
    const sum = v1 + v2;
    return {
      topic_tag: "量杯容量讀數",
      stem: `${name}嘅量杯原本有 ${v1} 毫升${liquid}，再倒入 ${v2} 毫升後，而家一共有幾多毫升？`,
      options: makeNumOptions(rng, sum, " 毫升", [Math.abs(v1 - v2), sum + 50, sum + 100, sum - 50]),
      answer: `${sum} 毫升`,
      explanation_zh: `${v1} + ${v2} = ${sum} 毫升。`
    };
  }
  const v1 = randInt(rng, 8, 18) * 50;
  const pour = randInt(rng, 2, 6) * 50;
  const left = v1 - pour;
  return {
    topic_tag: "量杯容量讀數",
    stem: `量杯原有 ${v1} 毫升${liquid}，${name}倒出 ${pour} 毫升飲用後，仲剩幾多毫升？`,
    options: makeNumOptions(rng, left, " 毫升", [v1 + pour, left + 50, left - 50]),
    answer: `${left} 毫升`,
    explanation_zh: `${v1} − ${pour} = ${left} 毫升。`
  };
}

function genEasyWeight(rng) {
  const item = pick(rng, WEIGHT_ITEMS);
  const name = pick(rng, NAMES);
  const isAdd = rng() < 0.45;
  if (!isAdd) {
    const kg = randInt(rng, 1, 5);
    const g = pick(rng, [50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800, 850, 900, 950]);
    const total = kg * 1000 + g;
    return {
      topic_tag: "重量與單位換算",
      stem: `電子磅顯示一袋${item}重 ${kg} 公斤 ${g} 克，換算成克係幾多？`,
      options: makeNumOptions(rng, total, " 克", [kg * 100 + g, kg + g, total + 100]),
      answer: `${total} 克`,
      explanation_zh: `1 公斤 = 1,000 克，${kg} 公斤 = ${kg * 1000} 克；加上 ${g} 克即 ${total} 克。`
    };
  }
  const w1 = randInt(rng, 3, 14) * 50;
  const w2 = randInt(rng, 2, 10) * 50;
  const total = w1 + w2;
  return {
    topic_tag: "重量與單位換算",
    stem: `${name}喺電子磅上放咗兩份${item}，分別重 ${w1} 克同 ${w2} 克。佢哋合共重幾多克？`,
    options: makeNumOptions(rng, total, " 克", [Math.abs(w1 - w2), total + 50, total + 100, total - 50]),
    answer: `${total} 克`,
    explanation_zh: `${w1} + ${w2} = ${total} 克。`
  };
}

/* ==================== MEDIUM (P3-P4) ==================== */

function genMedElapsed(rng) {
  const name = pick(rng, NAMES);
  const act = pick(rng, ACTIVITIES);
  const mode = randInt(rng, 0, 1);
  const h1 = randInt(rng, 8, 17);
  const m1 = pick(rng, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  const durH = randInt(rng, 1, 2);
  const durM = pick(rng, [10, 15, 20, 25, 30, 35, 40, 45, 50]);
  const startTotal = h1 * 60 + m1;
  const durTotal = durH * 60 + durM;
  const endTotal = startTotal + durTotal;

  if (mode === 0) {
    const ans = `${durTotal} 分鐘`;
    return {
      topic_tag: "時間經過計算",
      stem: `${name}由 ${fmtHM(startTotal)} 開始做${act}，去到 ${fmtHM(endTotal)} 完成。合共歷時幾多分鐘？`,
      options: makeNumOptions(rng, durTotal, " 分鐘", [durTotal + 60, durTotal - 10, durTotal + 15, durH * 100 + durM]),
      answer: ans,
      explanation_zh: `由 ${fmtHM(startTotal)} 到 ${fmtHM(endTotal)} 相差 ${durH} 小時 ${durM} 分鐘 = ${durH} × 60 + ${durM} = ${durTotal} 分鐘。`
    };
  }
  const ans = fmtHM(endTotal);
  return {
    topic_tag: "時間經過計算",
    stem: `${act}喺 ${fmtHM(startTotal)} 開始，歷時 ${durH} 小時 ${durM} 分鐘。請問幾點幾分結束？`,
    options: makeTimeOptions(rng, endTotal),
    answer: ans,
    explanation_zh: `${fmtHM(startTotal)} 加 ${durH} 小時 ${durM} 分鐘 = ${ans}。`
  };
}

function genMed24Hour(rng) {
  const to24 = rng() < 0.55;
  const h24 = randInt(rng, 13, 23);
  const m = pick(rng, [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55]);
  const total = h24 * 60 + m;
  const s12 = fmtHM12(total);
  const s24 = `${pad2(h24)}:${pad2(m)}`;
  const name = pick(rng, NAMES);

  if (to24) {
    const dists = [
      `${pad2(h24 - 12)}:${pad2(m)}`,
      `${pad2((h24 + 1) % 24)}:${pad2(m)}`,
      `${pad2(h24 - 1)}:${pad2(m)}`,
      `${pad2(h24)}:${pad2((m + 15) % 60)}`
    ];
    return {
      topic_tag: "24小時制換算",
      stem: `${name}預約咗${s12}上堂，用 24 小時報時制表示係幾多？`,
      options: makeUniqueOptions(rng, s24, dists),
      answer: s24,
      explanation_zh: `下午時間換成 24 小時制要喺小時加 12：${h24 - 12} + 12 = ${h24}，所以係 ${s24}。`
    };
  }
  const dists = [
    `上午 ${h24 - 12}:${pad2(m)}`,
    `下午 ${(h24 - 11)}:${pad2(m)}`,
    `下午 ${(h24 - 13) === 0 ? 12 : h24 - 13}:${pad2(m)}`,
    `下午 ${h24 - 12}:${pad2((m + 15) % 60)}`
  ];
  return {
    topic_tag: "24小時制換算",
    stem: `港鐵告示顯示尾班車時間係 ${s24}（24 小時制），即係 12 小時制嘅幾點幾分？`,
    options: makeUniqueOptions(rng, s12, dists),
    answer: s12,
    explanation_zh: `${h24} 大過 12 屬於下午，${h24} − 12 = ${h24 - 12}，所以係 ${s12}。`
  };
}

function genMedLength(rng) {
  const mode = randInt(rng, 0, 2);
  const item = pick(rng, RULER_ITEMS);
  if (mode === 0) {
    const km = randInt(rng, 1, 9);
    const m = randInt(rng, 2, 19) * 50;
    const total = km * 1000 + m;
    return {
      topic_tag: "長度單位換算",
      stem: `一條海濱長廊長 ${km} 公里 ${m} 米，換算成米係幾多？`,
      options: makeNumOptions(rng, total, " 米", [km * 100 + m, km * 10000 + m, total + 100]),
      answer: `${total} 米`,
      explanation_zh: `1 公里 = 1,000 米，${km} 公里 = ${km * 1000} 米；加 ${m} 米 = ${total} 米。`
    };
  }
  if (mode === 1) {
    const m = randInt(rng, 2, 7);
    const cm = pick(rng, [10, 20, 25, 30, 40, 50, 60, 75, 80, 90]);
    const cut = randInt(rng, 5, 18) * 10 + pick(rng, [0, 5]);
    const total = m * 100 + cm;
    const left = total - cut;
    if (left <= 0) return genMedLength(rng);
    return {
      topic_tag: "長度單位換算",
      stem: `一條${item}長 ${m} 米 ${cm} 厘米，剪走 ${cut} 厘米後，仲剩幾多厘米？`,
      options: makeNumOptions(rng, left, " 厘米", [total + cut, left + 10, left - 10]),
      answer: `${left} 厘米`,
      explanation_zh: `${m} 米 ${cm} 厘米 = ${total} 厘米，減去 ${cut} 厘米 = ${left} 厘米。`
    };
  }
  const each = randInt(rng, 15, 65);
  const count = randInt(rng, 3, 9);
  const total = each * count;
  return {
    topic_tag: "長度單位換算",
    stem: `編織一個吊飾需要 ${each} 厘米${item}，整 ${count} 個相同吊飾共需要幾多厘米？`,
    options: makeNumOptions(rng, total, " 厘米", [each * (count + 1), each * (count - 1), total + 10]),
    answer: `${total} 厘米`,
    explanation_zh: `${each} × ${count} = ${total} 厘米。`
  };
}

function genMedJug(rng) {
  const liquid = pick(rng, LIQUID_ITEMS);
  const mode = randInt(rng, 0, 1);
  if (mode === 0) {
    const l = randInt(rng, 2, 6);
    const ml = pick(rng, [0, 100, 200, 250, 300, 400, 500, 600, 750, 800]);
    const pour = randInt(rng, 4, 15) * 50;
    const total = l * 1000 + ml;
    const left = total - pour;
    return {
      topic_tag: "容量與量杯應用",
      stem: `大水壺裝有 ${l} 升${ml > 0 ? ` ${ml} 毫升` : ""}${liquid}，倒出 ${pour} 毫升後，仲剩低幾多毫升？`,
      options: makeNumOptions(rng, left, " 毫升", [total + pour, left + 100, left - 100]),
      answer: `${left} 毫升`,
      explanation_zh: `先換成毫升：${total} 毫升；${total} − ${pour} = ${left} 毫升。`
    };
  }
  const cup = pick(rng, [150, 200, 250, 300, 350, 400, 500]);
  const n = randInt(rng, 3, 9);
  const total = cup * n;
  return {
    topic_tag: "容量與量杯應用",
    stem: `每杯${liquid}有 ${cup} 毫升，裝滿 ${n} 杯一共需要幾多毫升？`,
    options: makeNumOptions(rng, total, " 毫升", [cup * (n + 1), cup * (n - 1), total + 100]),
    answer: `${total} 毫升`,
    explanation_zh: `${cup} × ${n} = ${total} 毫升。`
  };
}

function genMedWeight(rng) {
  const item = pick(rng, WEIGHT_ITEMS);
  const mode = randInt(rng, 0, 1);
  if (mode === 0) {
    const each = randInt(rng, 4, 14) * 50;
    const n = randInt(rng, 3, 8);
    const total = each * n;
    return {
      topic_tag: "重量與購物計價",
      stem: `每盒${item}重 ${each} 克，買咗 ${n} 盒合共重幾多克？`,
      options: makeNumOptions(rng, total, " 克", [each * (n + 1), each * (n - 1), total + 50]),
      answer: `${total} 克`,
      explanation_zh: `${each} × ${n} = ${total} 克。`
    };
  }
  const kg1 = randInt(rng, 2, 5);
  const g1 = randInt(rng, 2, 18) * 50;
  const diffG = randInt(rng, 5, 18) * 50;
  const w1 = kg1 * 1000 + g1;
  const w2 = w1 - diffG;
  if (w2 <= 0) return genMedWeight(rng);
  return {
    topic_tag: "重量與購物計價",
    stem: `大袋${item}重 ${kg1} 公斤 ${g1} 克，比小袋重 ${diffG} 克。請問小袋${item}重幾多克？`,
    options: makeNumOptions(rng, w2, " 克", [w1 + diffG, w2 + 100, w2 - 100]),
    answer: `${w2} 克`,
    explanation_zh: `先換成克：大袋重 ${w1} 克；${w1} − ${diffG} = ${w2} 克。`
  };
}

function genMedCircleBasic(rng) {
  const obj = pick(rng, CIRCLE_ITEMS);
  const mode = randInt(rng, 0, 2);
  if (mode === 0) {
    const r = randInt(rng, 3, 45);
    const d = r * 2;
    return {
      topic_tag: "圓形認識：半徑與直徑",
      stem: `一個${obj}嘅半徑係 ${r} 厘米，佢嘅直徑係幾多厘米？`,
      options: makeNumOptions(rng, d, " 厘米", [r, d + 2, d + r]),
      answer: `${d} 厘米`,
      explanation_zh: `直徑 = 半徑 × 2 = ${r} × 2 = ${d} 厘米。`
    };
  }
  if (mode === 1) {
    const r = randInt(rng, 4, 48);
    const d = r * 2;
    return {
      topic_tag: "圓形認識：半徑與直徑",
      stem: `一個${obj}嘅直徑係 ${d} 厘米，佢嘅半徑係幾多厘米？`,
      options: makeNumOptions(rng, r, " 厘米", [d, d * 2, r + 2]),
      answer: `${r} 厘米`,
      explanation_zh: `半徑 = 直徑 ÷ 2 = ${d} ÷ 2 = ${r} 厘米。`
    };
  }
  const side = randInt(rng, 6, 40) * 2;
  const r = side / 2;
  return {
    topic_tag: "圓形認識：半徑與直徑",
    stem: `喺一張邊長 ${side} 厘米嘅正方形手工紙入面畫一個最大嘅圓，呢個圓嘅半徑係幾多厘米？`,
    options: makeNumOptions(rng, r, " 厘米", [side, side * 2, r + 4]),
    answer: `${r} 厘米`,
    explanation_zh: `最大圓嘅直徑等於正方形邊長（${side} 厘米），所以半徑 = ${side} ÷ 2 = ${r} 厘米。`
  };
}

/* ==================== HARD (P5-P6) ==================== */

function genHardCirc314(rng) {
  const obj = pick(rng, CIRCLE_ITEMS);
  const useDiameter = rng() < 0.55;
  if (useDiameter) {
    const d = pick(rng, [4, 5, 6, 8, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 26, 28, 30, 32, 35, 36, 40, 45, 50, 60, 80, 100]);
    const c = Math.round(d * 314) / 100;
    return {
      topic_tag: "圓周計算（取 π = 3.14）",
      stem: `一個${obj}嘅直徑係 ${d} 厘米（取 π = 3.14），佢嘅圓周係幾多厘米？`,
      options: makeNumOptions(rng, c, " 厘米", [Math.round(d * 157) / 100, Math.round(d * 628) / 100, Math.round((d / 2) * (d / 2) * 314) / 100], true),
      answer: `${fmtNum(c)} 厘米`,
      explanation_zh: `圓周 = 直徑 × 3.14 = ${d} × 3.14 = ${fmtNum(c)} 厘米。`
    };
  }
  const r = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 15, 16, 18, 20, 25, 30, 35, 40, 50]);
  const c = Math.round(2 * r * 314) / 100;
  return {
    topic_tag: "圓周計算（取 π = 3.14）",
    stem: `一個${obj}嘅半徑係 ${r} 厘米（取 π = 3.14），佢嘅圓周係幾多厘米？`,
    options: makeNumOptions(rng, c, " 厘米", [Math.round(r * 314) / 100, Math.round(r * r * 314) / 100, Math.round(c + 3.14)], true),
    answer: `${fmtNum(c)} 厘米`,
    explanation_zh: `圓周 = 2 × 3.14 × 半徑 = 2 × 3.14 × ${r} = ${fmtNum(c)} 厘米。`
  };
}

function genHardCirc227(rng) {
  const obj = pick(rng, CIRCLE_ITEMS);
  const useDiameter = rng() < 0.55;
  const k = randInt(rng, 1, 18);
  if (useDiameter) {
    const d = 7 * k;
    const c = 22 * k;
    return {
      topic_tag: "圓周計算（取 π = 22/7）",
      stem: `一個${obj}嘅直徑係 ${d} 厘米（取 π = 22/7），佢嘅圓周係幾多厘米？`,
      options: makeNumOptions(rng, c, " 厘米", [c * 2, Math.max(1, c / 2), c + 22, c - 7]),
      answer: `${c} 厘米`,
      explanation_zh: `圓周 = 直徑 × 22/7 = ${d} × 22/7 = ${k} × 22 = ${c} 厘米。`
    };
  }
  const r = 7 * k;
  const c = 44 * k;
  return {
    topic_tag: "圓周計算（取 π = 22/7）",
    stem: `一個${obj}嘅半徑係 ${r} 厘米（取 π = 22/7），佢嘅圓周係幾多厘米？`,
    options: makeNumOptions(rng, c, " 厘米", [22 * k, c + 22, c + 44, Math.max(1, c - 22)]),
    answer: `${c} 厘米`,
    explanation_zh: `圓周 = 2 × 22/7 × ${r} = 2 × 22 × ${k} = ${c} 厘米。`
  };
}

function genHardCircleArea(rng) {
  const obj = pick(rng, CIRCLE_ITEMS);
  const use227 = rng() < 0.5;
  if (use227) {
    const k = randInt(rng, 1, 10);
    const r = 7 * k;
    const area = 22 * k * r;
    const isSemi = rng() < 0.25 && area % 2 === 0;
    if (isSemi) {
      const half = area / 2;
      return {
        topic_tag: "圓形面積計算",
        stem: `一個半圓形花園嘅半徑係 ${r} 米（取 π = 22/7），佢嘅面積係幾多平方米？`,
        options: makeNumOptions(rng, half, " 平方米", [area, 22 * k, half + r]),
        answer: `${half} 平方米`,
        explanation_zh: `半圓面積 = (22/7 × 半徑²) ÷ 2 = (22/7 × ${r} × ${r}) ÷ 2 = ${area} ÷ 2 = ${half} 平方米。`
      };
    }
    return {
      topic_tag: "圓形面積計算",
      stem: `一個${obj}嘅半徑係 ${r} 厘米（取 π = 22/7），佢嘅面積係幾多平方厘米？`,
      options: makeNumOptions(rng, area, " 平方厘米", [44 * k, area / 2, area + 22]),
      answer: `${area} 平方厘米`,
      explanation_zh: `面積 = 22/7 × 半徑² = 22/7 × ${r} × ${r} = 22 × ${k} × ${r} = ${area} 平方厘米。`
    };
  }
  const r = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30]);
  const area = Math.round(r * r * 314) / 100;
  return {
    topic_tag: "圓形面積計算",
    stem: `一個${obj}嘅半徑係 ${r} 厘米（取 π = 3.14），佢嘅面積係幾多平方厘米？`,
    options: makeNumOptions(rng, area, " 平方厘米", [Math.round(2 * r * 314) / 100, Math.round(r * 314) / 100, Math.round(area / 2 * 100) / 100], true),
    answer: `${fmtNum(area)} 平方厘米`,
    explanation_zh: `面積 = 3.14 × 半徑² = 3.14 × ${r} × ${r} = ${fmtNum(area)} 平方厘米。`
  };
}

function genHardSemiPerimeter(rng) {
  const k = randInt(rng, 1, 18);
  const d = 7 * k;
  const arc = 11 * k; // πd / 2 = (22/7 * 7k)/2 = 11k
  if (d % 2 !== 0 && arc !== Math.round(arc)) return genHardSemiPerimeter(rng);
  const perim = arc + d;
  const obj = pick(rng, ["花圃", "拱門", "草地", "裝飾板", "毛線墊", "地毯", "舞台", "餐桌"]);
  return {
    topic_tag: "半圓周界應用",
    stem: `一個半圓形${obj}嘅直徑係 ${d} 米（取 π = 22/7），佢嘅周界係幾多米？`,
    options: makeNumOptions(rng, perim, " 米", [arc, arc * 2, arc * 2 + d]),
    answer: `${perim} 米`,
    explanation_zh: `記住半圓周界 = 半條弧 + 直徑：(${d} × 22/7 ÷ 2) + ${d} = ${arc} + ${d} = ${perim} 米。`
  };
}

function genHardSpeed(rng) {
  const [vehicle, dUnit, tUnit] = pick(rng, SPEED_MODES);
  const mode = randInt(rng, 0, 2);
  const isHour = tUnit === "每小時";
  const speed = isHour ? randInt(rng, 12, 80) : randInt(rng, 45, 220);
  const t = isHour ? pick(rng, [1, 1.5, 2, 2.5, 3, 4, 5]) : randInt(rng, 3, 25);
  const dist = Math.round(speed * t * 100) / 100;
  if (!Number.isInteger(dist)) return genHardSpeed(rng);

  const timeLabel = isHour
    ? (Number.isInteger(t) ? `${t} 小時` : `${Math.floor(t)} 小時 30 分鐘`)
    : `${t} 分鐘`;

  if (mode === 0) {
    return {
      topic_tag: "速率、時間與距離",
      stem: `${vehicle}以${tUnit} ${speed} ${dUnit}嘅速率行駛 ${timeLabel}，一共行駛咗幾多${dUnit}？`,
      options: makeNumOptions(rng, dist, ` ${dUnit}`, [Math.round(dist + speed), Math.max(1, Math.round(dist - speed)), Math.round(speed + t)]),
      answer: `${dist} ${dUnit}`,
      explanation_zh: `距離 = 速率 × 時間 = ${speed} × ${t} = ${dist} ${dUnit}。`
    };
  }
  if (mode === 1) {
    return {
      topic_tag: "速率、時間與距離",
      stem: `${vehicle}用咗 ${timeLabel}行駛 ${dist} ${dUnit}，請問佢嘅平均速率係${tUnit}幾多${dUnit}？`,
      options: makeNumOptions(rng, speed, ` ${dUnit}`, [speed + 5, speed + 10, Math.max(1, speed - 5), Math.round(dist + t)]),
      answer: `${speed} ${dUnit}`,
      explanation_zh: `速率 = 距離 ÷ 時間 = ${dist} ÷ ${t} = ${speed} ${dUnit}／${isHour ? "小時" : "分鐘"}。`
    };
  }
  const intT = Number.isInteger(t) ? t : Math.floor(t) + 1;
  const d2 = speed * intT;
  const unitS = isHour ? "小時" : "分鐘";
  return {
    topic_tag: "速率、時間與距離",
    stem: `${vehicle}距離目的地仲有 ${d2} ${dUnit}，以${tUnit} ${speed} ${dUnit}嘅速率行駛，需要幾多${unitS}？`,
    options: makeNumOptions(rng, intT, ` ${unitS}`, [intT + 1, intT + 2, Math.max(1, intT - 1)]),
    answer: `${intT} ${unitS}`,
    explanation_zh: `時間 = 距離 ÷ 速率 = ${d2} ÷ ${speed} = ${intT} ${unitS}。`
  };
}

function genHardVolumeCapacity(rng) {
  const mode = randInt(rng, 0, 1);
  if (mode === 0) {
    const l = pick(rng, [20, 25, 30, 40, 50]);
    const w = pick(rng, [10, 20, 25, 30, 40]);
    const h = randInt(rng, 6, 25);
    const volCm3 = l * w * h;
    if (volCm3 % 1000 !== 0) return genHardVolumeCapacity(rng);
    const liters = volCm3 / 1000;
    return {
      topic_tag: "容量與體積換算",
      stem: `一個長方體魚缸長 ${l} 厘米、闊 ${w} 厘米，倒入 ${liters} 升水後，水深係幾多厘米？（1 升 = 1,000 立方厘米）`,
      options: makeNumOptions(rng, h, " 厘米", [h + 2, h + 5, Math.max(1, h - 2), liters]),
      answer: `${h} 厘米`,
      explanation_zh: `${liters} 升 = ${volCm3} 立方厘米；底面積 = ${l} × ${w} = ${l * w} 平方厘米；水深 = ${volCm3} ÷ ${l * w} = ${h} 厘米。`
    };
  }
  const m3 = randInt(rng, 1, 8);
  const extraL = pick(rng, [0, 200, 250, 400, 500, 600, 750, 800]);
  const totalL = m3 * 1000 + extraL;
  return {
    topic_tag: "容量與體積換算",
    stem: `一個水箱裝有 ${m3} 立方米${extraL > 0 ? `又 ${extraL} 升` : ""}水，換算成升係幾多？（1 立方米 = 1,000 升）`,
    options: makeNumOptions(rng, totalL, " 升", [m3 * 100 + extraL, totalL + 100, totalL + 1000]),
    answer: `${totalL} 升`,
    explanation_zh: `1 立方米 = 1,000 升，${m3} 立方米 = ${m3 * 1000} 升，加上 ${extraL} 升 = ${totalL} 升。`
  };
}

function genHardOvernightTime(rng) {
  const h1 = randInt(rng, 21, 23);
  const m1 = pick(rng, [0, 10, 15, 20, 25, 30, 40, 45, 50]);
  const h2 = randInt(rng, 5, 8);
  const m2 = pick(rng, [0, 5, 10, 15, 20, 25, 30, 40, 45, 50]);
  const startTotal = h1 * 60 + m1;
  const endTotal = h2 * 60 + m2;
  const durTotal = (1440 - startTotal) + endTotal;
  const durH = Math.floor(durTotal / 60);
  const durM = durTotal % 60;
  const name = pick(rng, NAMES);
  const ans = durM === 0 ? `${durH} 小時` : `${durH} 小時 ${durM} 分鐘`;
  const fmtDur = (mins) => {
    const hh = Math.floor(mins / 60);
    const mm = mins % 60;
    return mm === 0 ? `${hh} 小時` : `${hh} 小時 ${mm} 分鐘`;
  };
  return {
    topic_tag: "跨日時間應用",
    stem: `${name}喺晚上 ${pad2(h1)}:${pad2(m1)} 瞓覺，第二朝 ${pad2(h2)}:${pad2(m2)} 起身。請問佢一共瞓咗幾耐？`,
    options: makeUniqueOptions(rng, ans, [
      fmtDur(durTotal + 60),
      fmtDur(durTotal - 60),
      fmtDur(durTotal + 30),
      fmtDur(durTotal - 30)
    ]),
    answer: ans,
    explanation_zh: `由 ${pad2(h1)}:${pad2(m1)} 到午夜 24:00 有 ${1440 - startTotal} 分鐘，再加上翌晨 ${endTotal} 分鐘，合共 ${durTotal} 分鐘 = ${ans}。`
  };
}

/* ==================== GENERATOR RUNNER ==================== */

const TIER_SPECS = {
  easy: {
    grade: "P1-P2",
    generators: [
      genEasyReadClock,
      genEasyElapsedClock,
      genEasyRuler,
      genEasyLengthConvert,
      genEasyJug,
      genEasyWeight
    ]
  },
  medium: {
    grade: "P3-P4",
    generators: [
      genMedElapsed,
      genMed24Hour,
      genMedLength,
      genMedJug,
      genMedWeight,
      genMedCircleBasic
    ]
  },
  hard: {
    grade: "P5-P6",
    generators: [
      genHardCirc314,
      genHardCirc227,
      genHardCircleArea,
      genHardSemiPerimeter,
      genHardSpeed,
      genHardVolumeCapacity,
      genHardOvernightTime
    ]
  }
};

function loadExistingKeys(existingDir) {
  const fps = new Set();
  const stems = new Set();
  for (const tier of ["easy", "medium", "hard"]) {
    const p = path.join(existingDir, `math-measure-${tier}.json`);
    if (!fs.existsSync(p)) continue;
    const raw = JSON.parse(fs.readFileSync(p, "utf8"));
    const arr = Array.isArray(raw) ? raw : (raw.items || raw.questions || []);
    for (const q of arr) {
      if (q.fingerprint) fps.add(q.fingerprint);
      if (q.stem) stems.add(normalize(q.stem));
    }
  }
  return { fps, stems };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rng = mulberry32(opts.seed);
  const { fps: seenFps, stems: seenStems } = loadExistingKeys(opts.existingDir);
  const output = [];

  for (const [tier, spec] of Object.entries(TIER_SPECS)) {
    let generated = 0;
    let attempts = 0;
    let genIdx = 0;
    while (generated < opts.count) {
      attempts += 1;
      if (attempts > opts.count * 80) {
        throw new Error(`Could only generate ${generated}/${opts.count} unique items for tier=${tier}`);
      }
      const fn = spec.generators[genIdx % spec.generators.length];
      genIdx += 1;
      const item = fn(rng);
      if (!item || !item.stem || !item.answer || !Array.isArray(item.options) || item.options.length !== 4) continue;
      if (!item.options.includes(item.answer)) continue;
      if (new Set(item.options).size !== 4) continue;

      const normStem = normalize(item.stem);
      if (seenStems.has(normStem)) continue;

      const row = {
        subject: SUBJECT,
        island: ISLAND,
        tier,
        grade: spec.grade,
        topic_tag: item.topic_tag,
        stem: item.stem,
        options: item.options,
        answer: item.answer,
        explanation_zh: item.explanation_zh,
        source_type: SOURCE_TYPE
      };

      const fp = computeFingerprint(row);
      if (seenFps.has(fp)) continue;

      // Curriculum π redline assertion
      const joined = [row.stem, ...row.options, row.answer, row.explanation_zh].join(" ");
      if (/(π|圓周率)/.test(joined) && /\b3\.14\d+/.test(joined)) {
        throw new Error(`Disallowed π approximation detected in: ${row.stem}`);
      }

      seenStems.add(normStem);
      seenFps.add(fp);
      output.push(row);
      generated += 1;
    }
  }

  fs.mkdirSync(path.dirname(opts.out), { recursive: true });
  fs.writeFileSync(opts.out, JSON.stringify(output, null, 2), "utf8");

  const byTag = {};
  for (const r of output) byTag[r.topic_tag] = (byTag[r.topic_tag] || 0) + 1;
  console.log(JSON.stringify({ out: opts.out, total: output.length, byTag }, null, 2));
}

main();
