#!/usr/bin/env node
/**
 * Reusable, mathematically verified generator for YarnOrb Math Planet:
 * island = "num-ops" (四式運算島) across easy (P1-P2), medium (P3-P4), hard (P5-P6).
 *
 * Usage:
 *   node scripts/generate-math-num-ops.mjs --count 100 --out inputs/math-num-ops-batch-1.json
 *   node scripts/generate-math-num-ops.mjs --count 500 --seed 20261231 --out inputs/math-num-ops-batch-2.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_TYPE = "math-num-ops-v1";
const SUBJECT = "math";
const ISLAND = "num-ops";

const NAMES = [
  "小晴", "浩然", "美雅", "小樂", "小琪", "子朗", "思敏", "家豪",
  "凱欣", "俊傑", "樂怡", "柏言", "詩雅", "梓軒", "卓賢", "芯瑜",
  "文希", "天朗", "嘉盈", "明哲"
];

const EASY_SHOP_GROUPS = [
  { place: "茶餐廳", items: [["菠蘿包", 8], ["雞尾包", 9], ["蛋撻", 6], ["熱檸茶", 14], ["豆漿", 7], ["三文治", 12]] },
  { place: "學校小賣部", items: [["魚蛋串", 10], ["紙包飲品", 6], ["雪條", 7], ["蛋撻", 6], ["三文治", 12]] },
  { place: "街市生果檔", items: [["蘋果", 5], ["香蕉", 4], ["橙", 6], ["雪梨", 7], ["提子", 12]] },
  { place: "文具店", items: [["擦膠", 5], ["鉛筆", 4], ["間尺", 8], ["貼紙包", 11], ["畫簿", 15], ["水彩筆", 18]] },
  { place: "手作毛線店", items: [["毛線球", 12], ["襟章", 9], ["絲帶", 7], ["鈕扣包", 8], ["毛線扣", 10]] }
];
const TRANSPORT_EASY = ["九巴", "港鐵", "電車", "小巴"];

const PACK_ITEMS = [
  ["盒", "支", "鉛筆"],
  ["袋", "粒", "魚蛋"],
  ["盒", "件", "蛋撻"],
  ["包", "張", "卡通貼紙"],
  ["排", "本", "英文故事書"],
  ["組", "位", "同學"],
  ["束", "枝", "康乃馨"],
  ["盤", "隻", "燒賣"]
];

const MED_ITEMS = [
  ["月餅", "盒", "個"],
  ["蛋撻", "盒", "件"],
  ["運動飲品", "箱", "支"],
  ["手工曲奇", "袋", "塊"],
  ["圖書", "箱", "本"],
  ["貼紙", "包", "張"],
  ["羊毛線球", "籃", "個"],
  ["柑桔", "網", "個"]
];

const HARD_BUY_ITEMS = [
  ["珍珠奶茶", "杯"],
  ["絲帶", "米"],
  ["手工毛線", "卷"],
  ["檸檬茶", "支"],
  ["菠蘿油", "個"],
  ["原子筆", "支"],
  ["筆記簿", "本"],
  ["明信片", "張"]
];

const HARD_FARES = [
  ["港鐵", "程", 48, 125],
  ["電車", "程", 30, 35],
  ["九巴", "程", 45, 118],
  ["天星小輪", "程", 35, 65]
];

function parseArgs(argv) {
  const opts = {
    count: 100,
    seed: 20261230,
    out: "inputs/math-num-ops-batch-1.json",
    existingDir: "data/banks"
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--count" && argv[i + 1]) {
      opts.count = Number(argv[++i]);
    } else if (a === "--seed" && argv[i + 1]) {
      opts.seed = Number(argv[++i]);
    } else if (a === "--out" && argv[i + 1]) {
      opts.out = argv[++i];
    } else if (a === "--existing-dir" && argv[i + 1]) {
      opts.existingDir = argv[++i];
    }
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

function fmtDec(centsOrScaled, scale = 100) {
  const neg = centsOrScaled < 0;
  if (neg) throw new Error(`Negative number generated: ${centsOrScaled}`);
  const abs = Math.abs(Math.round(centsOrScaled));
  if (scale === 100) {
    const whole = Math.floor(abs / 100);
    const frac = abs % 100;
    if (frac === 0) return String(whole);
    if (frac % 10 === 0) return `${whole}.${frac / 10}`;
    return `${whole}.${String(frac).padStart(2, "0")}`;
  }
  if (scale === 10) {
    const whole = Math.floor(abs / 10);
    const frac = abs % 10;
    return frac === 0 ? String(whole) : `${whole}.${frac}`;
  }
  return String(abs);
}

function fmtMoneyCents(cents) {
  if (cents < 0) throw new Error(`Negative money generated: ${cents}`);
  return `$${fmtDec(cents, 100)}`;
}

function makeIntOptions(rng, answer, unit = "", suffix = "", offsets = [-10, -5, -2, -1, 1, 2, 5, 10]) {
  const fmt = (n) => `${unit}${n}${suffix}`;
  const set = new Set([fmt(answer)]);
  const pool = shuffle(rng, offsets);
  for (const d of pool) {
    if (set.size >= 4) break;
    const cand = answer + d;
    if (cand >= 0 && cand !== answer) set.add(fmt(cand));
  }
  let bump = 1;
  while (set.size < 4) {
    const cand = answer + bump * (offsets.some((x) => Math.abs(x) >= 10) ? 10 : 1);
    if (cand >= 0) set.add(fmt(cand));
    bump += 1;
  }
  return shuffle(rng, Array.from(set));
}

function makeMoneyCentsOptions(rng, ansCents, customDeltas = null) {
  const set = new Set([fmtMoneyCents(ansCents)]);
  const deltas = shuffle(rng, customDeltas || [-200, -150, -100, -50, -20, -10, 10, 20, 50, 100, 150, 200]);
  for (const d of deltas) {
    if (set.size >= 4) break;
    const cand = ansCents + d;
    if (cand >= 0 && cand !== ansCents) set.add(fmtMoneyCents(cand));
  }
  let step = 50;
  while (set.size < 4) {
    set.add(fmtMoneyCents(ansCents + step));
    step += 50;
  }
  return shuffle(rng, Array.from(set));
}

function makeDecOptions(rng, ansScaled, scale = 10, suffix = "", customDeltas = null) {
  const fmt = (v) => `${fmtDec(v, scale)}${suffix}`;
  const set = new Set([fmt(ansScaled)]);
  const deltas = shuffle(rng, customDeltas || [-20, -10, -5, -2, -1, 1, 2, 5, 10, 20]);
  for (const d of deltas) {
    if (set.size >= 4) break;
    const cand = ansScaled + d;
    if (cand >= 0 && cand !== ansScaled) set.add(fmt(cand));
  }
  let step = 5;
  while (set.size < 4) {
    set.add(fmt(ansScaled + step));
    step += 5;
  }
  return shuffle(rng, Array.from(set));
}

/* ==================== EASY (P1-P2): within 100, times tables, HK daily life ==================== */
function genEasy(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Two-item addition within 100
    const a = randInt(rng, 12, 58);
    const b = randInt(rng, 11, 99 - a);
    const ans = a + b;
    const itemA = pick(rng, ["貼紙", "波子", "書籤", "彩色筆", "毛線扣", "印章"]);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "100以內加法",
      stem: `${name}原本有 ${a} 個${itemA}，媽媽再送咗 ${b} 個畀佢，${name}依家共有幾多個${itemA}？`,
      options: makeIntOptions(rng, ans, "", " 個", [-11, -10, -1, 1, 2, 10, 11]),
      answer: `${ans} 個`,
      explanation_zh: `把原有的數量加上送的數量：${a} + ${b} = ${ans}（個）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Subtraction within 100
    const total = randInt(rng, 35, 98);
    const used = randInt(rng, 12, total - 5);
    const ans = total - used;
    const [unit, itemName] = pick(rng, [["粒", "糖果"], ["張", "圖卡"], ["支", "粉筆"], ["粒", "積木"], ["個", "氣球"], ["枚", "襟章"]]);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "100以內減法",
      stem: `課室入面有 ${total} ${unit}${itemName}，分派咗 ${used} ${unit}畀同學後，仲剩低幾多${unit}？`,
      options: makeIntOptions(rng, ans, "", ` ${unit}`, [-10, -2, -1, 1, 2, 10]),
      answer: `${ans} ${unit}`,
      explanation_zh: `用總數減去已分派的數量：${total} − ${used} = ${ans}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // HK shopping two items + change from $20 / $50 / $100
    const shop = pick(rng, EASY_SHOP_GROUPS);
    let [n1, p1] = pick(rng, shop.items);
    let [n2, p2] = pick(rng, shop.items);
    while (n2 === n1) [n2, p2] = pick(rng, shop.items);
    const qty1 = randInt(rng, 1, 2);
    const p1Total = p1 * qty1;
    const sum = p1Total + p2;
    const pay = sum <= 20 ? 20 : (sum <= 50 ? 50 : 100);
    const ans = pay - sum;
    const qtyText = qty1 === 1 ? "一份" : ` ${qty1} 份`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "購物加減與找續",
      stem: `${name}喺${shop.place}買咗${qtyText}${n1}（共 $${p1Total}）同一份${n2}（$${p2}），佢畀咗一張 $${pay} 紙幣，應找回幾多錢？`,
      options: makeIntOptions(rng, ans, "$", "", [-10, -5, -2, -1, 1, 2, 5, 10]),
      answer: `$${ans}`,
      explanation_zh: `先計總價：$${p1Total} + $${p2} = $${sum}；再計找續：$${pay} − $${sum} = $${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Times table multiplication (2..9)
    const groups = randInt(rng, 2, 9);
    const per = randInt(rng, 2, 9);
    const ans = groups * per;
    const [cont, unit, item] = pick(rng, PACK_ITEMS);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "表內乘法",
      stem: `每${cont}有 ${per} ${unit}${item}，${name}買咗 ${groups} ${cont}，一共有幾多${unit}${item}？`,
      options: makeIntOptions(rng, ans, "", ` ${unit}`, [-per, -groups, -2, -1, 1, 2, per, groups]),
      answer: `${ans} ${unit}`,
      explanation_zh: `用乘法計算總數：${per} × ${groups} = ${ans}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Exact times-table division (2..9)
    const divisor = randInt(rng, 2, 9);
    const ans = randInt(rng, 2, 9);
    const total = divisor * ans;
    const [cont, unit, item] = pick(rng, PACK_ITEMS);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "表內除法",
      stem: `老師將 ${total} ${unit}${item}平均放落 ${divisor} 個${cont}入面，每${cont}有幾多${unit}${item}？`,
      options: makeIntOptions(rng, ans, "", ` ${unit}`, [-3, -2, -1, 1, 2, 3]),
      answer: `${ans} ${unit}`,
      explanation_zh: `平均分配用除法：${total} ÷ ${divisor} = ${ans}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Transport riders getting off and on within 100
  const bus = pick(rng, TRANSPORT_EASY);
  const start = randInt(rng, 22, 68);
  const off = randInt(rng, 5, Math.min(20, start - 5));
  const on = randInt(rng, 4, 99 - (start - off));
  const ans = start - off + on;
  const stop = pick(rng, ["旺角站", "沙田站", "銅鑼灣站", "觀塘站", "荃灣站", "尖沙咀站", "大埔墟站"]);
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "easy",
    grade: "P1-P2",
    topic_tag: "加減兩步應用",
    stem: `一架${bus}上原本有 ${start} 位乘客，到咗${stop}後有 ${off} 人落車，跟住有 ${on} 人上車。依家車上有幾多位乘客？`,
    options: makeIntOptions(rng, ans, "", " 位", [-10, -4, -2, -1, 1, 2, 4, 10]),
    answer: `${ans} 位`,
    explanation_zh: `先減落車再加登車：${start} − ${off} = ${start - off}，${start - off} + ${on} = ${ans}（位）。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== MEDIUM (P3-P4): multi-digit 4 ops, brackets, multiples, remainders ==================== */
function genMedium(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // 3-digit addition or subtraction
    const isAdd = rng() < 0.5;
    if (isAdd) {
      const a = randInt(rng, 145, 588);
      const b = randInt(rng, 126, 399);
      const ans = a + b;
      const [ev, unit] = pick(rng, [
        ["學校圖書館借出中文書", "本"],
        ["環保回收日收集到膠樽", "個"],
        ["社區中心派發宣傳單張", "張"],
        ["手工課用到彩色貼紙", "張"]
      ]);
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "三位數加減",
        stem: `${ev}：上星期有 ${a} ${unit}，今星期有 ${b} ${unit}，兩個星期一共幾多${unit}？`,
        options: makeIntOptions(rng, ans, "", ` ${unit}`, [-100, -10, -1, 1, 10, 100]),
        answer: `${ans} ${unit}`,
        explanation_zh: `兩週相加：${a} + ${b} = ${ans}（${unit}）。`,
        source_type: SOURCE_TYPE
      };
    }
    const a = randInt(rng, 450, 985);
    const b = randInt(rng, 128, a - 80);
    const ans = a - b;
    const topic = pick(rng, ["手工紙", "閱讀印章", "環保布袋", "練習紙"]);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "三位數加減",
      stem: `學校原本準備咗 ${a} 份${topic}，活動派咗 ${b} 份出去，仲剩低幾多份？`,
      options: makeIntOptions(rng, ans, "", " 份", [-100, -10, -1, 1, 10, 100]),
      answer: `${ans} 份`,
      explanation_zh: `用原有人數／份數減去已派發：${a} − ${b} = ${ans}（份）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // 2-digit x 1-digit or 2-digit x 2-digit
    const a = randInt(rng, 14, 48);
    const b = randInt(rng, 6, 18);
    const ans = a * b;
    const [item, cont, unit] = pick(rng, MED_ITEMS);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "多位數乘法",
      stem: `校運會預備咗 ${b} ${cont}${item}，每${cont}有 ${a} ${unit}，總共有幾多${unit}${item}？`,
      options: makeIntOptions(rng, ans, "", ` ${unit}`, [-a, -b, -10, -4, 4, 10, b, a]),
      answer: `${ans} ${unit}`,
      explanation_zh: `總數等於每${cont}數量乘以${cont}數：${a} × ${b} = ${ans}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Bracketed mixed operation expression
    const subType = randInt(rng, 0, 2);
    if (subType === 0) {
      const a = randInt(rng, 12, 45);
      const b = randInt(rng, 11, 38);
      const c = randInt(rng, 3, 9);
      const ans = (a + b) * c;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "括號混合運算",
        stem: `計算：(${a} + ${b}) × ${c} = ？`,
        options: makeIntOptions(rng, ans, "", "", [-c * 10, -c, -2, 2, c, c * 10]),
        answer: `${ans}`,
        explanation_zh: `先計括號內：${a} + ${b} = ${a + b}；再乘 ${c}：${a + b} × ${c} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    if (subType === 1) {
      const a = randInt(rng, 8, 25);
      const b = randInt(rng, 3, 9);
      const c = randInt(rng, 20, 90);
      const ans = c + a * b;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "四則混合運算",
        stem: `計算：${c} + ${a} × ${b} = ？`,
        options: makeIntOptions(rng, ans, "", "", [(c + a) * b - ans, -10, -a, 10, a]),
        answer: `${ans}`,
        explanation_zh: `先乘除後加減：先計 ${a} × ${b} = ${a * b}，再加 ${c}：${c} + ${a * b} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    const b = randInt(rng, 12, 35);
    const c = randInt(rng, 4, 15);
    const a = randInt(rng, b * c + 10, b * c + 95);
    const ans = a - b * c;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "四則混合運算",
      stem: `計算：${a} − (${b} × ${c}) = ？`,
      options: makeIntOptions(rng, ans, "", "", [-10, -5, -1, 1, 5, 10]),
      answer: `${ans}`,
      explanation_zh: `先計括號內的乘法：${b} × ${c} = ${b * c}；再減：${a} − ${b * c} = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Simple remainder application (full boxes, remainder, or min boxes needed)
    const d = randInt(rng, 4, 9);
    const q = randInt(rng, 6, 18);
    const r = randInt(rng, 1, d - 1);
    const total = q * d + r;
    const [item, cont, unit] = pick(rng, MED_ITEMS);
    const mode = randInt(rng, 0, 2);
    if (mode === 0) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "餘數應用",
        stem: `${name}有 ${total} ${unit}${item}，每 ${d} ${unit}裝滿一${cont}，最多可以裝滿幾${cont}？`,
        options: makeIntOptions(rng, q, "", ` ${cont}`, [-2, -1, 1, 2, 3]),
        answer: `${q} ${cont}`,
        explanation_zh: `${total} ÷ ${d} = ${q} 餘 ${r}，所以最多可以裝滿 ${q} ${cont}。`,
        source_type: SOURCE_TYPE
      };
    }
    if (mode === 1) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "餘數應用",
        stem: `${name}將 ${total} ${unit}${item}每 ${d} ${unit}裝一${cont}，裝滿所有${cont}後仲餘下幾多${unit}？`,
        options: makeIntOptions(rng, r, "", ` ${unit}`, [-2, -1, 1, 2, 3, 4]),
        answer: `${r} ${unit}`,
        explanation_zh: `${total} ÷ ${d} = ${q} 餘 ${r}，所以餘下 ${r} ${unit}。`,
        source_type: SOURCE_TYPE
      };
    }
    const ans = q + 1;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "餘數應用（進一法）",
      stem: `將 ${total} ${unit}${item}全部裝入每${cont}最多放 ${d} ${unit}嘅${cont}內，最少需要幾多${cont}？`,
      options: makeIntOptions(rng, ans, "", ` ${cont}`, [-2, -1, 1, 2, 3]),
      answer: `${ans} ${cont}`,
      explanation_zh: `${total} ÷ ${d} = ${q} 餘 ${r}；餘下的 ${r} ${unit}也要多用 1 ${cont}，共 ${q} + 1 = ${ans}（${cont}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Multiples word problem
    const base = randInt(rng, 12, 48);
    const mult = randInt(rng, 3, 7);
    const askSum = rng() < 0.5;
    if (askSum) {
      const bigger = base * mult;
      const ans = base + bigger;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "倍數應用",
        stem: `甲組收集到 ${base} 枚襟章，乙組收集嘅數量係甲組嘅 ${mult} 倍。兩組一共收集咗幾多枚襟章？`,
        options: makeIntOptions(rng, ans, "", " 枚", [bigger - ans, -base, -5, 5, base]),
        answer: `${ans} 枚`,
        explanation_zh: `先計乙組：${base} × ${mult} = ${bigger}；再相加：${base} + ${bigger} = ${ans}（枚）。`,
        source_type: SOURCE_TYPE
      };
    }
    const bigger = base * mult;
    const diff = bigger - base;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "倍數應用",
      stem: `${name}儲咗 ${base} 粒星星貼紙，弟弟嘅數量係佢嘅 ${mult} 倍。弟弟比${name}多幾多粒？`,
      options: makeIntOptions(rng, diff, "", " 粒", [bigger - diff, -base, -4, 4, base]),
      answer: `${diff} 粒`,
      explanation_zh: `先計弟弟數量：${base} × ${mult} = ${bigger}；再相減：${bigger} − ${base} = ${diff}（粒）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Equal unit price -> buy qtyB
  const unitPrice = randInt(rng, 6, 24);
  const qtyA = randInt(rng, 3, 7);
  let qtyB = randInt(rng, 4, 12);
  while (qtyB === qtyA) qtyB = randInt(rng, 4, 12);
  const totalA = unitPrice * qtyA;
  const ans = unitPrice * qtyB;
  const item = pick(rng, ["練習簿", "毛線球", "環保袋", "鎖匙扣", "貼紙包", "蛋撻"]);
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "medium",
    grade: "P3-P4",
    topic_tag: "單價與乘除混合",
    stem: `買 ${qtyA} 份${item}要付 $${totalA}（每份同價），如果${name}要買 ${qtyB} 份，總共要付幾多錢？`,
    options: makeIntOptions(rng, ans, "$", "", [-unitPrice, -10, -4, 4, 10, unitPrice]),
    answer: `$${ans}`,
    explanation_zh: `先求單價：$${totalA} ÷ ${qtyA} = $${unitPrice}；再計總價：$${unitPrice} × ${qtyB} = $${ans}。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== HARD (P5-P6): decimals, clever laws, averages, multi-step (NO negatives) ==================== */
function genHard(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Decimal Octopus: either transit rides OR shopping with Octopus card
    if (rng() < 0.5) {
      const [mode, unit, minC, maxC] = pick(rng, HARD_FARES);
      const fareCents = randInt(rng, Math.ceil(minC / 1), Math.floor(maxC / 1)) * 10;
      const trips = randInt(rng, 2, 8);
      const spent = fareCents * trips;
      const topup = Math.ceil((spent + 1000) / 5000) * 5000;
      const ans = topup - spent;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "小數四則與八達通",
        stem: `${name}張八達通原本有 $${fmtDec(topup)}，佢搭咗 ${trips} ${unit}${mode}（每${unit}車費 $${fmtDec(fareCents)}），八達通仲剩幾多錢？`,
        options: makeMoneyCentsOptions(rng, ans, [-fareCents, -100, -50, 50, 100, fareCents]),
        answer: fmtMoneyCents(ans),
        explanation_zh: `總車費：$${fmtDec(fareCents)} × ${trips} = $${fmtDec(spent)}；餘額：$${fmtDec(topup)} − $${fmtDec(spent)} = $${fmtDec(ans)}。`,
        source_type: SOURCE_TYPE
      };
    }
    const [item1, u1] = pick(rng, HARD_BUY_ITEMS);
    const priceCents = randInt(rng, 42, 198) * 10; // exact .1.. .9 dollars
    const qty = randInt(rng, 3, 8);
    const topup = Math.ceil((priceCents * qty + 1000) / 5000) * 5000;
    const spent = priceCents * qty;
    const ans = topup - spent;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "小數四則與八達通",
      stem: `${name}張八達通原本有 $${fmtDec(topup)}，佢買咗 ${qty} ${u1}${item1}（每${u1} $${fmtDec(priceCents)}），八達通仲剩幾多錢？`,
      options: makeMoneyCentsOptions(rng, ans, [-priceCents, -100, -50, 50, 100, priceCents]),
      answer: fmtMoneyCents(ans),
      explanation_zh: `總花費：$${fmtDec(priceCents)} × ${qty} = $${fmtDec(spent)}；餘額：$${fmtDec(topup)} − $${fmtDec(spent)} = $${fmtDec(ans)}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Two decimal items + multiplication
    let [n1, u1] = pick(rng, HARD_BUY_ITEMS);
    let [n2, u2] = pick(rng, HARD_BUY_ITEMS);
    while (n2 === n1) [n2, u2] = pick(rng, HARD_BUY_ITEMS);
    const p1 = randInt(rng, 35, 165) * 10; // tenths
    const p2 = randInt(rng, 25, 145) * 10;
    const q1 = randInt(rng, 2, 5);
    const q2 = randInt(rng, 2, 4);
    const ans = p1 * q1 + p2 * q2;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "小數乘加混合應用",
      stem: `${name}買咗 ${q1} ${u1}${n1}（每${u1} $${fmtDec(p1)}）同 ${q2} ${u2}${n2}（每${u2} $${fmtDec(p2)}），一共要付幾多錢？`,
      options: makeMoneyCentsOptions(rng, ans, [-200, -100, -50, -10, 10, 50, 100, 200]),
      answer: fmtMoneyCents(ans),
      explanation_zh: `$${fmtDec(p1)} × ${q1} = $${fmtDec(p1 * q1)}；$${fmtDec(p2)} × ${q2} = $${fmtDec(p2 * q2)}；合計 $${fmtDec(ans)}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Clever calculation laws (distributive / associative)
    const law = randInt(rng, 0, 2);
    if (law === 0) {
      // a * 99 + a = a * 100
      const a = randInt(rng, 13, 87);
      const ans = a * 100;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "巧算律（分配律）",
        stem: `用巧算律計算：${a} × 99 + ${a} = ？`,
        options: makeIntOptions(rng, ans, "", "", [-a, -100, -10, 10, 100, a]),
        answer: `${ans}`,
        explanation_zh: `運用乘法分配律：${a} × 99 + ${a} × 1 = ${a} × (99 + 1) = ${a} × 100 = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    if (law === 1) {
      // a * b + a * c where b + c = 100
      const a = randInt(rng, 12, 48);
      const b = randInt(rng, 22, 78);
      const c = 100 - b;
      const ans = a * 100;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "巧算律（分配律）",
        stem: `用巧算律計算：${a} × ${b} + ${a} × ${c} = ？`,
        options: makeIntOptions(rng, ans, "", "", [-a * 10, -100, -a, a, 100, a * 10]),
        answer: `${ans}`,
        explanation_zh: `抽出公因數 ${a}：${a} × (${b} + ${c}) = ${a} × 100 = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    // 25 * k * 4 or 125 * k * 8
    const use125 = rng() < 0.45;
    if (use125) {
      const k = randInt(rng, 3, 29);
      const ans = k * 1000;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "巧算律（結合律）",
        stem: `用巧算律計算：125 × ${k} × 8 = ？`,
        options: makeIntOptions(rng, ans, "", "", [-1000, -500, -100, 100, 500, 1000]),
        answer: `${ans}`,
        explanation_zh: `先配對 125 × 8 = 1000，再乘 ${k}：1000 × ${k} = ${ans}。`,
        source_type: SOURCE_TYPE
      };
    }
    const k = randInt(rng, 11, 79);
    const ans = k * 100;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "巧算律（結合律）",
      stem: `用巧算律計算：25 × ${k} × 4 = ？`,
      options: makeIntOptions(rng, ans, "", "", [-100, -50, -25, 25, 50, 100]),
      answer: `${ans}`,
      explanation_zh: `先配對 25 × 4 = 100，再乘 ${k}：100 × ${k} = ${ans}。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Exact average (forward or reverse)
    const count = pick(rng, [3, 4, 5]);
    const avg = randInt(rng, 18, 65);
    const targetSum = avg * count;
    const nums = [];
    let rem = targetSum;
    for (let i = 0; i < count - 1; i += 1) {
      const offset = randInt(rng, -12, 12);
      const val = Math.max(5, avg + offset);
      nums.push(val);
      rem -= val;
    }
    if (rem <= 0) {
      // fallback balanced set
      nums.length = 0;
      for (let i = 0; i < count - 1; i += 1) nums.push(avg + (i % 2 === 0 ? 4 : -4));
      rem = targetSum - nums.reduce((s, x) => s + x, 0);
    }
    nums.push(rem);
    const askReverse = rng() < 0.4;
    const unit = pick(rng, ["分鐘", "分", "頁"]);
    const context = unit === "分鐘" ? "溫習時間" : (unit === "分" ? "小測分數" : "閱讀頁數");

    if (askReverse) {
      const known = nums.slice(0, count - 1);
      const knownSum = known.reduce((s, x) => s + x, 0);
      const ans = nums[count - 1];
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "平均數反求",
        stem: `${name}連續 ${count} 次${context}嘅平均數係 ${avg} ${unit}，已知首 ${count - 1} 次分別係 ${known.join("、")} ${unit}，最後一次係幾多 ${unit}？`,
        options: makeIntOptions(rng, ans, "", ` ${unit}`, [-6, -4, -2, 2, 4, 6]),
        answer: `${ans} ${unit}`,
        explanation_zh: `總和：${avg} × ${count} = ${targetSum}；減去已知總和 ${knownSum}：${targetSum} − ${knownSum} = ${ans}（${unit}）。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "平均數計算",
      stem: `${name}連續 ${count} 次${context}分別係 ${nums.join("、")} ${unit}，平均每次係幾多 ${unit}？`,
      options: makeIntOptions(rng, avg, "", ` ${unit}`, [-5, -3, -2, -1, 1, 2, 3, 5]),
      answer: `${avg} ${unit}`,
      explanation_zh: `總和：${nums.join(" + ")} = ${targetSum}；平均數：${targetSum} ÷ ${count} = ${avg}（${unit}）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Multi-step cost sharing among friends (exact integer or half-dollar)
    const friends = pick(rng, [3, 4, 5, 6]);
    const perPersonHalf = randInt(rng, 25, 110); // in 0.5 dollars -> scale 10
    const totalTenths = perPersonHalf * 5 * friends; // 0.5 => 5 tenths
    const part1 = Math.floor((totalTenths / 10) * 0.6) * 10;
    const part2 = totalTenths - part1;
    const ansTenths = totalTenths / friends;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "多步平均分攤",
      stem: `${friends} 位同學一齊搞野餐，買食物用咗 $${fmtDec(part1, 10)}，買飲品同車費合共用咗 $${fmtDec(part2, 10)}。如果大家平均分攤，每人應付幾多錢？`,
      options: makeDecOptions(rng, ansTenths, 10, "", [-20, -10, -5, 5, 10, 20]).map((o) => `$${o}`),
      answer: `$${fmtDec(ansTenths, 10)}`,
      explanation_zh: `總開支：$${fmtDec(part1, 10)} + $${fmtDec(part2, 10)} = $${fmtDec(totalTenths, 10)}；平均每人：$${fmtDec(totalTenths, 10)} ÷ ${friends} = $${fmtDec(ansTenths, 10)}。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Decimal bracketed mixed calculation (exact tenths)
  const aT = randInt(rng, 18, 95); // 1.8 .. 9.5
  const bT = randInt(rng, 11, 68); // 1.1 .. 6.8
  const c = randInt(rng, 2, 6);
  const dT = randInt(rng, 10, 45);
  const useAdd = rng() < 0.55;
  if (useAdd) {
    const prodT = (aT + bT) * c;
    const ansT = prodT + dT;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "小數混合算式",
      stem: `計算：(${fmtDec(aT, 10)} + ${fmtDec(bT, 10)}) × ${c} + ${fmtDec(dT, 10)} = ？`,
      options: makeDecOptions(rng, ansT, 10, "", [-10, -5, -2, -1, 1, 2, 5, 10]),
      answer: fmtDec(ansT, 10),
      explanation_zh: `先計括號：${fmtDec(aT, 10)} + ${fmtDec(bT, 10)} = ${fmtDec(aT + bT, 10)}；再乘 ${c} 得 ${fmtDec(prodT, 10)}；最後加 ${fmtDec(dT, 10)} 得 ${fmtDec(ansT, 10)}。`,
      source_type: SOURCE_TYPE
    };
  }
  const bigT = Math.max(aT, bT) + randInt(rng, 12, 40);
  const smallT = Math.min(aT, bT);
  const prodT = (bigT - smallT) * c;
  const subT = randInt(rng, 5, Math.min(40, prodT - 10));
  const ansT = prodT - subT;
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "hard",
    grade: "P5-P6",
    topic_tag: "小數混合算式",
    stem: `計算：(${fmtDec(bigT, 10)} − ${fmtDec(smallT, 10)}) × ${c} − ${fmtDec(subT, 10)} = ？`,
    options: makeDecOptions(rng, ansT, 10, "", [-10, -5, -2, -1, 1, 2, 5, 10]),
    answer: fmtDec(ansT, 10),
    explanation_zh: `先計括號：${fmtDec(bigT, 10)} − ${fmtDec(smallT, 10)} = ${fmtDec(bigT - smallT, 10)}；再乘 ${c} 得 ${fmtDec(prodT, 10)}；最後減 ${fmtDec(subT, 10)} 得 ${fmtDec(ansT, 10)}。`,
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
  const uniqueOpts = new Set(q.options);
  if (uniqueOpts.size !== 4) throw new Error(`Duplicate options in: ${q.stem} -> ${JSON.stringify(q.options)}`);
  if (!q.options.includes(q.answer)) throw new Error(`Answer not in options: ${q.answer} vs ${JSON.stringify(q.options)}`);

  // Redline: NO negative numbers in answers or options
  for (const opt of q.options) {
    if (/^\s*[-−]|\$\s*[-−]/.test(opt)) {
      throw new Error(`Negative option forbidden: ${opt} in "${q.stem}"`);
    }
  }
  // Redline: NO negative result inside explanation after "="
  if (/=\s*\$?\s*[-−]\s*\d/.test(q.explanation_zh)) {
    throw new Error(`Negative intermediate/final result forbidden in explanation: ${q.explanation_zh}`);
  }
  // Redline: π only 22/7 or 3.14
  const joined = [q.stem, q.answer, q.explanation_zh, ...q.options].join(" ");
  if (/3\.141\d*/.test(joined)) {
    throw new Error(`Forbidden π precision in: ${q.stem}`);
  }
}

function loadExistingFingerprints(existingDir) {
  const fps = new Set();
  const stems = new Set();
  for (const tier of ["easy", "medium", "hard"]) {
    const fp = path.resolve(existingDir, `math-num-ops-${tier}.json`);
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
  const maxAttempts = count * 80;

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

  // Ensure output directory exists
  const outPath = path.resolve(opts.out);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(all, null, 2)}\n`, "utf8");

  const summary = {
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
  };
  console.log(JSON.stringify(summary, null, 2));
}

main();
