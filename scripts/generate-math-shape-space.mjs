#!/usr/bin/env node
/**
 * Reusable, mathematically verified generator for YarnOrb Math Planet:
 * island = "shape-space" (幾何拼砌島 — 面積專題) across easy (P1-P2), medium (P3-P4), hard (P5-P6).
 *
 * Covers worksheet archetypes & traps for parallelogram, triangle, and trapezium:
 * - Parallelograms: direct area (slant trap), inverse base/height, cm/m/mm unit conversion,
 *   base-height multiple relation, perimeter backsolve, composite add/subtract.
 * - Triangles: (b×h)/2, combining into parallelogram, largest triangle in rect/parallelogram,
 *   isosceles perimeter backsolve (with triangle inequality check), grid equal-area reshape.
 * - Trapeziums: (a+b)×h/2, unit conversion, shaded-part decomposition, expand/shrink comparison,
 *   perimeter backsolve (sum of parallel bases), tile/turf unit-price billing.
 *
 * Usage:
 *   node scripts/generate-math-shape-space.mjs --count 100 --seed 20270102 --out inputs/math-shape-space-batch-1.json
 *   node scripts/generate-math-shape-space.mjs --count 399 --seed 20270103 --out inputs/math-shape-space-batch-2.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_TYPE = "math-shape-space-v1";
const SUBJECT = "math";
const ISLAND = "shape-space";

const NAMES = [
  "小晴", "浩然", "美雅", "小樂", "小琪", "子朗", "思敏", "家豪",
  "凱欣", "俊傑", "樂怡", "柏言", "詩雅", "梓軒", "卓賢", "芯瑜",
  "文希", "天朗", "嘉盈", "明哲"
];

const PARA_ITEMS = ["毛線地氈", "手工壁報板", "瓷磚", "花圃", "羊毛氈墊", "展示牌", "卡紙", "草皮"];
const TRI_ITEMS = ["航行小旗", "三角彩旗", "羊毛氈三角墊", "三文治", "風帆模型", "告示牌", "手工摺紙", "三角花槽"];
const TRAP_ITEMS = ["花圃", "壁報板", "手工布塊", "公園草地", "舞台地台", "課室門墊", "瓷磚區", "種植箱"];
const RECT_ITEMS = ["卡紙", "壁報板", "毛線墊", "草地", "長桌枱布", "畫布"];

function parseArgs(argv) {
  const opts = {
    count: 100,
    seed: 20270102,
    out: "inputs/math-shape-space-batch-1.json",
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
  const seenVals = new Set([answer]);
  const opts = [fmt(answer)];

  for (const cand of shuffle(rng, customDistractors)) {
    if (opts.length >= 4) break;
    const n = Math.round(cand);
    if (n > 0 && !seenVals.has(n)) {
      seenVals.add(n);
      opts.push(fmt(n));
    }
  }
  const deltas = shuffle(rng, [-20, -12, -10, -6, -4, -2, -1, 1, 2, 4, 6, 10, 12, 20]);
  for (const d of deltas) {
    if (opts.length >= 4) break;
    const n = answer + d;
    if (n > 0 && !seenVals.has(n)) {
      seenVals.add(n);
      opts.push(fmt(n));
    }
  }
  let bump = 5;
  while (opts.length < 4) {
    const n = answer + bump;
    if (!seenVals.has(n)) {
      seenVals.add(n);
      opts.push(fmt(n));
    }
    bump += 5;
  }
  return shuffle(rng, opts);
}

/* ==================== EASY (P1-P2): foundations, slant trap, combine/split ==================== */
function genEasy(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Parallelogram direct area (with optional slant side trap; slant ALWAYS > height)
    const b = randInt(rng, 4, 16);
    const h = randInt(rng, 3, 12);
    const slant = h + randInt(rng, 1, 5);
    const area = b * h;
    const item = pick(rng, PARA_ITEMS);
    const useTrap = rng() < 0.65;
    const stem = useTrap
      ? `一塊平行四邊形${item}嘅底邊長 ${b} 厘米，對應嘅高係 ${h} 厘米，兩條斜邊各長 ${slant} 厘米。佢嘅面積係幾多平方厘米？`
      : `一塊平行四邊形${item}嘅底係 ${b} 厘米，高係 ${h} 厘米，呢塊${item}嘅面積係幾多平方厘米？`;
    const distractors = [b * slant, (b + h) * 2, Math.floor(area / 2), b + h, area + b];
    const exp = useTrap
      ? `平行四邊形面積 = 底 × 高（唔好用斜邊！）：${b} × ${h} = ${area}（平方厘米）。`
      : `平行四邊形面積 = 底 × 高：${b} × ${h} = ${area}（平方厘米）。`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "平行四邊形面積",
      stem,
      options: makeIntOptions(rng, area, "", " 平方厘米", distractors),
      answer: `${area} 平方厘米`,
      explanation_zh: exp,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Triangle direct area: (b * h) / 2, always exact integer
    let b = randInt(rng, 4, 18);
    let h = randInt(rng, 3, 14);
    if ((b * h) % 2 !== 0) b += 1;
    const area = (b * h) / 2;
    const item = pick(rng, TRI_ITEMS);
    const distractors = [b * h, b + h, area + b, area + h, Math.max(2, area - h)];
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "三角形面積",
      stem: `${name}整咗一塊三角形${item}，底邊長 ${b} 厘米，對應嘅高係 ${h} 厘米。佢嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, area, "", " 平方厘米", distractors),
      answer: `${area} 平方厘米`,
      explanation_zh: `三角形面積 = (底 × 高) ÷ 2 = (${b} × ${h}) ÷ 2 = ${b * h} ÷ 2 = ${area}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Trapezium direct area: (a + b) * h / 2, always exact integer
    const a = randInt(rng, 3, 10);
    const b = a + randInt(rng, 2, 8);
    let h = randInt(rng, 2, 10);
    if (((a + b) * h) % 2 !== 0) h += 1;
    const area = ((a + b) * h) / 2;
    const item = pick(rng, TRAP_ITEMS);
    const distractors = [(a + b) * h, a * h + b, b * h, area + h, Math.max(2, area - a)];
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "梯形面積",
      stem: `一塊梯形${item}嘅上底係 ${a} 厘米，下底係 ${b} 厘米，高係 ${h} 厘米，面積係幾多平方厘米？`,
      options: makeIntOptions(rng, area, "", " 平方厘米", distractors),
      answer: `${area} 平方厘米`,
      explanation_zh: `梯形面積 = (上底 + 下底) × 高 ÷ 2 = (${a} + ${b}) × ${h} ÷ 2 = ${a + b} × ${h} ÷ 2 = ${area}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Combining two identical triangles into a parallelogram OR halving a parallelogram
    let b = randInt(rng, 4, 16);
    let h = randInt(rng, 3, 12);
    if ((b * h) % 2 !== 0) b += 1;
    const triArea = (b * h) / 2;
    const paraArea = b * h;
    if (rng() < 0.5) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "easy",
        grade: "P1-P2",
        topic_tag: "拼合平行四邊形",
        stem: `${name}用兩塊完全相同嘅三角形拼成一個平行四邊形。已知每塊三角形嘅面積係 ${triArea} 平方厘米，拼成嘅平行四邊形面積係幾多平方厘米？`,
        options: makeIntOptions(rng, paraArea, "", " 平方厘米", [triArea, triArea * 4, triArea + 2, Math.max(2, Math.floor(triArea / 2))]),
        answer: `${paraArea} 平方厘米`,
        explanation_zh: `兩塊完全相同嘅三角形拼合後面積相加：${triArea} × 2 = ${paraArea}（平方厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "拼合平行四邊形",
      stem: `將一塊面積係 ${paraArea} 平方厘米嘅平行四邊形${pick(rng, PARA_ITEMS)}，沿對角線剪成兩個完全相同嘅三角形，每個三角形嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, triArea, "", " 平方厘米", [paraArea, paraArea * 2, triArea + 4, Math.max(2, triArea - 4)]),
      answer: `${triArea} 平方厘米`,
      explanation_zh: `沿對角線平分成兩個相等嘅三角形：${paraArea} ÷ 2 = ${triArea}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Simple rectangle / square area or perimeter distinction
    const isSquare = rng() < 0.45;
    if (isSquare) {
      const s = randInt(rng, 3, 15);
      const area = s * s;
      const item = pick(rng, ["羊毛氈杯墊", "正方形卡紙", "手帕", "拼圖地墊", "正方形瓷磚"]);
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "easy",
        grade: "P1-P2",
        topic_tag: "正方形面積",
        stem: `一塊正方形${item}邊長 ${s} 厘米，呢塊${item}嘅面積係幾多平方厘米？`,
        options: makeIntOptions(rng, area, "", " 平方厘米", [s * 4, s * 2, area + s, Math.max(2, area - s)]),
        answer: `${area} 平方厘米`,
        explanation_zh: `正方形面積 = 邊長 × 邊長 = ${s} × ${s} = ${area}（平方厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    const l = randInt(rng, 6, 18);
    const w = randInt(rng, 3, l - 1);
    const area = l * w;
    const item = pick(rng, RECT_ITEMS);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "長方形面積",
      stem: `一塊長方形${item}長 ${l} 厘米、闊 ${w} 厘米，呢塊${item}嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, area, "", " 平方厘米", [(l + w) * 2, l + w, Math.floor(area / 2), area + w]),
      answer: `${area} 平方厘米`,
      explanation_zh: `長方形面積 = 長 × 闊 = ${l} × ${w} = ${area}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Gentle cm <-> mm or m <-> cm conversion for simple parallelogram
  const useMm = rng() < 0.5;
  if (useMm) {
    const bCm = randInt(rng, 3, 12);
    const hMm = randInt(rng, 2, 9) * 10; // exact cm
    const hCm = hMm / 10;
    const area = bCm * hCm;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "easy",
      grade: "P1-P2",
      topic_tag: "面積與單位換算",
      stem: `一塊平行四邊形卡紙嘅底係 ${bCm} 厘米，高係 ${hMm} 毫米（1 厘米 = 10 毫米），佢嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, area, "", " 平方厘米", [bCm * hMm, Math.max(2, bCm + hCm), (bCm + hCm) * 2, area + bCm]),
      answer: `${area} 平方厘米`,
      explanation_zh: `先統一單位：${hMm} 毫米 = ${hCm} 厘米；面積 = ${bCm} × ${hCm} = ${area}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }
  const bM = randInt(rng, 2, 9);
  const hCm = randInt(rng, 2, 8) * 100; // exact m
  const hM = hCm / 100;
  const area = bM * hM;
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "easy",
    grade: "P1-P2",
    topic_tag: "面積與單位換算",
    stem: `一個平行四邊形${pick(rng, ["花圃", "草地", "舞台地台"])}嘅底長 ${bM} 米，高係 ${hCm} 厘米（1 米 = 100 厘米），面積係幾多平方米？`,
    options: makeIntOptions(rng, area, "", " 平方米", [bM * hCm, bM + hM, (bM + hM) * 2, area + bM]),
    answer: `${area} 平方米`,
    explanation_zh: `先統一單位：${hCm} 厘米 = ${hM} 米；面積 = ${bM} × ${hM} = ${area}（平方米）。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== MEDIUM (P3-P4): inverse, conversions, max tri, isosceles, perimeter ==================== */
function genMedium(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Parallelogram inverse: given area & base -> height, OR area & height -> base
    const b = randInt(rng, 6, 24);
    const h = randInt(rng, 4, 18);
    const area = b * h;
    const findHeight = rng() < 0.5;
    const item = pick(rng, PARA_ITEMS);
    if (findHeight) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "平行四邊形反求底高",
        stem: `一塊平行四邊形${item}嘅面積係 ${area} 平方厘米，底邊長 ${b} 厘米，對應嘅高係幾多厘米？`,
        options: makeIntOptions(rng, h, "", " 厘米", [area - b, area * 2 / b, h + 2, Math.max(1, h - 2), b]),
        answer: `${h} 厘米`,
        explanation_zh: `高 = 面積 ÷ 底 = ${area} ÷ ${b} = ${h}（厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "平行四邊形反求底高",
      stem: `一塊平行四邊形${item}嘅面積係 ${area} 平方厘米，高係 ${h} 厘米，呢條高對應嘅底邊長幾多厘米？`,
      options: makeIntOptions(rng, b, "", " 厘米", [area - h, Math.floor(b / 2), b + 3, Math.max(2, b - 3), h]),
      answer: `${b} 厘米`,
      explanation_zh: `底 = 面積 ÷ 高 = ${area} ÷ ${h} = ${b}（厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Parallelogram unit conversion (cm/m/mm, non-trivial)
    const mode = randInt(rng, 0, 1);
    if (mode === 0) {
      // b in m -> cm, h in cm -> answer in cm²
      const bM = randInt(rng, 1, 5);
      const bCm = bM * 100;
      const hCm = randInt(rng, 12, 85);
      const area = bCm * hCm;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "平行四邊形單位換算",
        stem: `一塊平行四邊形壁報板嘅底長 ${bM} 米，高係 ${hCm} 厘米。呢塊壁報板嘅面積係幾多平方厘米？`,
        options: makeIntOptions(rng, area, "", " 平方厘米", [bM * hCm, area / 10, (bCm + hCm) * 2, area + hCm]),
        answer: `${area} 平方厘米`,
        explanation_zh: `統一換算成厘米：${bM} 米 = ${bCm} 厘米；面積 = ${bCm} × ${hCm} = ${area}（平方厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    // b in cm, h in mm -> answer in mm² (or exact cm²)
    const bCm = randInt(rng, 8, 32);
    const hMm = randInt(rng, 3, 18) * 10; // exact cm
    const hCm = hMm / 10;
    const areaCm2 = bCm * hCm;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "平行四邊形單位換算",
      stem: `一塊平行四邊形${pick(rng, PARA_ITEMS)}嘅底係 ${bCm} 厘米，高係 ${hMm} 毫米，佢嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, areaCm2, "", " 平方厘米", [bCm * hMm, Math.floor(areaCm2 / 2), areaCm2 + bCm, (bCm + hCm) * 2]),
      answer: `${areaCm2} 平方厘米`,
      explanation_zh: `統一換算成厘米：${hMm} 毫米 = ${hCm} 厘米；面積 = ${bCm} × ${hCm} = ${areaCm2}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Largest triangle inside rectangle or parallelogram (always half!)
    let l = randInt(rng, 6, 26);
    let w = randInt(rng, 4, 18);
    if ((l * w) % 2 !== 0) l += 1;
    const full = l * w;
    const triArea = full / 2;
    const shape = rng() < 0.5 ? "長方形" : "平行四邊形";
    const item = pick(rng, RECT_ITEMS);
    const dimText = shape === "長方形"
      ? `長 ${l} 厘米、闊 ${w} 厘米`
      : `底 ${l} 厘米、高 ${w} 厘米`;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "最大三角形面積",
      stem: `喺一塊${dimText}嘅${shape}${item}入面，剪出一個面積最大嘅三角形，呢個最大三角形嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, triArea, "", " 平方厘米", [full, Math.floor(triArea / 2), (l + w) * 2, triArea + w]),
      answer: `${triArea} 平方厘米`,
      explanation_zh: `${shape}內最大三角形與原圖等底等高，面積係原圖一半：${l} × ${w} ÷ 2 = ${triArea}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Isosceles triangle perimeter -> find base OR find leg (ALWAYS satisfies triangle inequality 2*leg > base)
    const leg = randInt(rng, 6, 28);
    const maxBase = Math.min(leg * 2 - 2, 34);
    let base = randInt(rng, 4, maxBase);
    if (base === leg) base += base + 2 <= maxBase ? 2 : -2;
    const perim = leg * 2 + base;
    const findBase = rng() < 0.55;
    if (findBase) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "等腰三角形周界推底",
        stem: `一塊等腰三角形${pick(rng, TRI_ITEMS)}嘅周界係 ${perim} 厘米，其中一條腰長 ${leg} 厘米，佢嘅底邊長幾多厘米？`,
        options: makeIntOptions(rng, base, "", " 厘米", [perim - leg, Math.max(2, leg - base), base + 2, base + leg]),
        answer: `${base} 厘米`,
        explanation_zh: `等腰三角形兩條腰一樣長：底邊 = 周界 − 兩條腰 = ${perim} − ${leg} × 2 = ${perim} − ${leg * 2} = ${base}（厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "等腰三角形周界推底",
      stem: `一個等腰三角形嘅周界係 ${perim} 厘米，底邊長 ${base} 厘米，佢每條腰長幾多厘米？`,
      options: makeIntOptions(rng, leg, "", " 厘米", [perim - base, leg + base, leg + 2, Math.max(2, leg - 2)]),
      answer: `${leg} 厘米`,
      explanation_zh: `兩條腰合計 ${perim} − ${base} = ${perim - base}（厘米），每條腰長 ${perim - base} ÷ 2 = ${leg}（厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Trapezium area with unit conversion (cm/m or cm/mm)
    const useMeters = rng() < 0.5;
    if (useMeters) {
      const aM = randInt(rng, 1, 4);
      const bM = aM + randInt(rng, 1, 4);
      const hCm = randInt(rng, 2, 10) * 100; // exact m
      const hM = hCm / 100;
      if (((aM + bM) * hM) % 2 !== 0) {
        const area = ((aM + bM) * (hM + 1)) / 2;
        const newHCm = (hM + 1) * 100;
        return {
          subject: SUBJECT,
          island: ISLAND,
          tier: "medium",
          grade: "P3-P4",
          topic_tag: "梯形單位換算",
          stem: `一個梯形${pick(rng, TRAP_ITEMS)}上底長 ${aM} 米，下底長 ${bM} 米，高係 ${newHCm} 厘米，佢嘅面積係幾多平方米？`,
          options: makeIntOptions(rng, area, "", " 平方米", [(aM + bM) * (hM + 1), area * 10, area + bM, aM * (hM + 1)]),
          answer: `${area} 平方米`,
          explanation_zh: `先換算高：${newHCm} 厘米 = ${hM + 1} 米；面積 = (${aM} + ${bM}) × ${hM + 1} ÷ 2 = ${area}（平方米）。`,
          source_type: SOURCE_TYPE
        };
      }
      const area = ((aM + bM) * hM) / 2;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "medium",
        grade: "P3-P4",
        topic_tag: "梯形單位換算",
        stem: `一個梯形${pick(rng, TRAP_ITEMS)}上底長 ${aM} 米，下底長 ${bM} 米，高係 ${hCm} 厘米，佢嘅面積係幾多平方米？`,
        options: makeIntOptions(rng, area, "", " 平方米", [(aM + bM) * hM, area * 10, area + bM, aM * hM]),
        answer: `${area} 平方米`,
        explanation_zh: `先換算高：${hCm} 厘米 = ${hM} 米；面積 = (${aM} + ${bM}) × ${hM} ÷ 2 = ${area}（平方米）。`,
        source_type: SOURCE_TYPE
      };
    }
    const aCm = randInt(rng, 6, 16);
    const bCm = aCm + randInt(rng, 2, 10);
    let hMm = randInt(rng, 4, 14) * 10;
    let hCm = hMm / 10;
    if (((aCm + bCm) * hCm) % 2 !== 0) {
      hCm += 1;
      hMm = hCm * 10;
    }
    const area = ((aCm + bCm) * hCm) / 2;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "梯形單位換算",
      stem: `一塊梯形手工卡紙上底係 ${aCm} 厘米，下底係 ${bCm} 厘米，高係 ${hMm} 毫米，面積係幾多平方厘米？`,
      options: makeIntOptions(rng, area, "", " 平方厘米", [(aCm + bCm) * hCm, area * 10, area + hCm, bCm * hCm]),
      answer: `${area} 平方厘米`,
      explanation_zh: `先換算高：${hMm} 毫米 = ${hCm} 厘米；面積 = (${aCm} + ${bCm}) × ${hCm} ÷ 2 = ${area}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Perimeter backsolve -> sum of parallel bases of trapezium -> area! (OR parallelogram perimeter backsolve)
  if (rng() < 0.55) {
    const leg1 = randInt(rng, 6, 15);
    const leg2 = randInt(rng, 6, 15);
    const sumBases = randInt(rng, 14, 38);
    let h = randInt(rng, 4, 12);
    if ((sumBases * h) % 2 !== 0) h += 1;
    const perim = sumBases + leg1 + leg2;
    const area = (sumBases * h) / 2;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "medium",
      grade: "P3-P4",
      topic_tag: "梯形周界反推面積",
      stem: `一個梯形${pick(rng, TRAP_ITEMS)}嘅周界係 ${perim} 厘米，兩條腰分別長 ${leg1} 厘米同 ${leg2} 厘米，高係 ${h} 厘米。呢個梯形嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, area, "", " 平方厘米", [sumBases * h, (perim * h) / 2, area + leg1, Math.max(4, area - h)]),
      answer: `${area} 平方厘米`,
      explanation_zh: `上底 + 下底 = 周界 − 兩腰 = ${perim} − ${leg1} − ${leg2} = ${sumBases}（厘米）；面積 = ${sumBases} × ${h} ÷ 2 = ${area}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }
  // Parallelogram perimeter backsolve -> base -> area
  const sideA = randInt(rng, 8, 22); // base
  const sideB = randInt(rng, 6, 16); // slant side
  const h = randInt(rng, 4, sideB - 1);
  const perim = (sideA + sideB) * 2;
  const area = sideA * h;
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "medium",
    grade: "P3-P4",
    topic_tag: "平行四邊形周界反推",
    stem: `一個平行四邊形嘅周界係 ${perim} 厘米，其中一條斜邊長 ${sideB} 厘米，底邊對應嘅高係 ${h} 厘米。呢個平行四邊形嘅面積係幾多平方厘米？`,
    options: makeIntOptions(rng, area, "", " 平方厘米", [sideA * sideB, (perim - sideB * 2) * h, area + sideB, Math.max(4, area - h)]),
    answer: `${area} 平方厘米`,
    explanation_zh: `底邊 = ${perim} ÷ 2 − ${sideB} = ${perim / 2} − ${sideB} = ${sideA}（厘米）；面積 = ${sideA} × ${h} = ${area}（平方厘米）。`,
    source_type: SOURCE_TYPE
  };
}

/* ==================== HARD (P5-P6): multiples, composite, grid reshape, shaded, expand/shrink, billing ==================== */
function genHard(rng, variant) {
  const name = pick(rng, NAMES);

  if (variant === 0) {
    // Parallelogram base-height multiple relation -> area
    const k = randInt(rng, 2, 5);
    const h = randInt(rng, 4, 15);
    const b = h * k;
    const area = b * h;
    const askFromSum = rng() < 0.5;
    if (askFromSum) {
      const sum = b + h;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "底高倍數與面積",
        stem: `一個平行四邊形嘅底係高嘅 ${k} 倍，底同高嘅總和係 ${sum} 厘米。呢個平行四邊形嘅面積係幾多平方厘米？`,
        options: makeIntOptions(rng, area, "", " 平方厘米", [Math.floor(area / 2), h * sum, area + b, Math.max(4, area - h)]),
        answer: `${area} 平方厘米`,
        explanation_zh: `高 = ${sum} ÷ (${k} + 1) = ${h}（厘米），底 = ${h} × ${k} = ${b}（厘米）；面積 = ${b} × ${h} = ${area}（平方厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "底高倍數與面積",
      stem: `一塊平行四邊形${pick(rng, PARA_ITEMS)}嘅高係 ${h} 厘米，底邊長度係高嘅 ${k} 倍，呢塊${pick(rng, ["布塊", "地墊", "卡紙"])}嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, area, "", " 平方厘米", [h * k, Math.floor(area / 2), (b + h) * 2, area + h]),
      answer: `${area} 平方厘米`,
      explanation_zh: `先求底：${h} × ${k} = ${b}（厘米）；面積 = ${b} × ${h} = ${area}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 1) {
    // Composite shape add or subtract (always strictly positive)
    const isSub = rng() < 0.55;
    if (isSub) {
      const l = randInt(rng, 14, 30);
      const w = randInt(rng, 10, 22);
      const outer = l * w;
      let tb = randInt(rng, 4, l - 4);
      let th = randInt(rng, 4, w - 3);
      if ((tb * th) % 2 !== 0) tb += 1;
      const hole = (tb * th) / 2;
      const ans = outer - hole;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "複合圖形面積加減",
        stem: `${name}喺一塊長 ${l} 厘米、闊 ${w} 厘米嘅長方形卡紙入面，剪走咗一個底 ${tb} 厘米、高 ${th} 厘米嘅三角形。淨低部分嘅面積係幾多平方厘米？`,
        options: makeIntOptions(rng, ans, "", " 平方厘米", [outer - tb * th, outer + hole, outer, ans + hole]),
        answer: `${ans} 平方厘米`,
        explanation_zh: `長方形面積 = ${l} × ${w} = ${outer}；剪走三角形 = ${tb} × ${th} ÷ 2 = ${hole}；淨低 = ${outer} − ${hole} = ${ans}（平方厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    // Parallelogram + attached triangle sharing base/side
    const pb = randInt(rng, 10, 24);
    const ph = randInt(rng, 6, 14);
    let tb = randInt(rng, 6, 16);
    if ((tb * ph) % 2 !== 0) tb += 1;
    const pArea = pb * ph;
    const tArea = (tb * ph) / 2;
    const total = pArea + tArea;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "複合圖形面積加減",
      stem: `一個複合圖形由一個平行四邊形（底 ${pb} 厘米、高 ${ph} 厘米）同一個三角形（底 ${tb} 厘米、高 ${ph} 厘米）拼成，總面積係幾多平方厘米？`,
      options: makeIntOptions(rng, total, "", " 平方厘米", [pArea + tb * ph, pArea - tArea, total + ph, (pb + tb) * ph / 2]),
      answer: `${total} 平方厘米`,
      explanation_zh: `平行四邊形 = ${pb} × ${ph} = ${pArea}；三角形 = ${tb} × ${ph} ÷ 2 = ${tArea}；合計 = ${pArea} + ${tArea} = ${total}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 2) {
    // Grid equal-area reshape (等積變形): triangle/parallelogram reshaped to new base -> find new height
    const isTri = rng() < 0.55;
    if (isTri) {
      // Choose b1, h1, b2 so (b1 * h1) divisible by b2 AND b2 !== b1
      const h2 = randInt(rng, 4, 18);
      const b2 = randInt(rng, 5, 22);
      const doubleArea = b2 * h2;
      // pick factor pair (b1, h1) != (b2, h2)
      const candidates = [];
      for (let f = 4; f <= Math.min(28, doubleArea); f += 1) {
        if (doubleArea % f === 0) {
          const other = doubleArea / f;
          if (other >= 4 && other <= 28 && f !== b2 && f !== h2) {
            candidates.push([f, other]);
          }
        }
      }
      if (!candidates.length) return genHard(rng, 0);
      const [b1, h1] = pick(rng, candidates);
      const area = doubleArea / 2;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "方格等積變形",
        stem: `方格紙上有一個底 ${b1} 厘米、高 ${h1} 厘米嘅三角形。如果等積變形做另一個底邊係 ${b2} 厘米嘅三角形（面積不變），新三角形嘅高係幾多厘米？`,
        options: makeIntOptions(rng, h2, "", " 厘米", [Math.max(1, Math.floor(h2 / 2)), h2 * 2, h1, h2 + 3]),
        answer: `${h2} 厘米`,
        explanation_zh: `先求面積：${b1} × ${h1} ÷ 2 = ${area}（平方厘米）；新高 = 面積 × 2 ÷ 新底 = ${area} × 2 ÷ ${b2} = ${h2}（厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    const h2 = randInt(rng, 4, 18);
    const b2 = randInt(rng, 5, 22);
    const area = b2 * h2;
    const candidates = [];
    for (let f = 4; f <= Math.min(28, area); f += 1) {
      if (area % f === 0) {
        const other = area / f;
        if (other >= 4 && other <= 28 && f !== b2 && f !== h2) candidates.push([f, other]);
      }
    }
    if (!candidates.length) return genHard(rng, 1);
    const [b1, h1] = pick(rng, candidates);
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "方格等積變形",
      stem: `將一個底 ${b1} 厘米、高 ${h1} 厘米嘅平行四邊形等積變形（面積不變）為底係 ${b2} 厘米嘅平行四邊形，新嘅高係幾多厘米？`,
      options: makeIntOptions(rng, h2, "", " 厘米", [h1, h2 + 2, Math.max(1, h2 - 2), area]),
      answer: `${h2} 厘米`,
      explanation_zh: `面積 = ${b1} × ${h1} = ${area}（平方厘米）；新高 = ${area} ÷ ${b2} = ${h2}（厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 3) {
    // Trapezium shaded-part decomposition: split along diagonal into 2 triangles (base a vs base b, same height h)
    const a = randInt(rng, 4, 14);
    const b = a + randInt(rng, 4, 16);
    let h = randInt(rng, 4, 14);
    if ((a * h) % 2 !== 0 || (b * h) % 2 !== 0) {
      h = h % 2 === 0 ? h : h + 1;
    }
    const triSmall = (a * h) / 2;
    const triBig = (b * h) / 2;
    const diff = triBig - triSmall;
    const askDiff = rng() < 0.45;
    if (askDiff) {
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "梯形塗色拆解",
        stem: `一個梯形（上底 ${a} 厘米、下底 ${b} 厘米、高 ${h} 厘米）沿對角線分成大、小兩個三角形，較大塗色三角形比白色小三角形面積多幾多平方厘米？`,
        options: makeIntOptions(rng, diff, "", " 平方厘米", [triBig, triSmall, diff * 2, triBig + triSmall]),
        answer: `${diff} 平方厘米`,
        explanation_zh: `大三角形 = ${b} × ${h} ÷ 2 = ${triBig}；小三角形 = ${a} × ${h} ÷ 2 = ${triSmall}；相差 = ${triBig} − ${triSmall} = ${diff}（平方厘米）。`,
        source_type: SOURCE_TYPE
      };
    }
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "梯形塗色拆解",
      stem: `一個梯形上底 ${a} 厘米、下底 ${b} 厘米、高 ${h} 厘米。如果在內剪走一個與上底等底、與梯形等高嘅白色三角形後，淨低塗色部分嘅面積係幾多平方厘米？`,
      options: makeIntOptions(rng, triBig, "", " 平方厘米", [triSmall, triBig + triSmall, b * h, diff]),
      answer: `${triBig} 平方厘米`,
      explanation_zh: `梯形面積 = (${a} + ${b}) × ${h} ÷ 2 = ${triBig + triSmall}；剪走白色三角形 = ${a} × ${h} ÷ 2 = ${triSmall}；塗色面積 = ${triBig}（平方厘米）。`,
      source_type: SOURCE_TYPE
    };
  }

  if (variant === 4) {
    // Trapezium expand / shrink area comparison (ALWAYS asks exact difference > 0)
    const a = randInt(rng, 5, 14);
    const b = a + randInt(rng, 3, 12);
    let h = randInt(rng, 4, 14);
    if (h % 2 !== 0) h += 1;
    const isExpand = rng() < 0.55;
    const delta = randInt(rng, 2, 8) * 2; // even so delta*h/2 is clean integer
    const oldArea = ((a + b) * h) / 2;
    if (isExpand) {
      const newArea = ((a + b + delta) * h) / 2;
      const diff = newArea - oldArea;
      return {
        subject: SUBJECT,
        island: ISLAND,
        tier: "hard",
        grade: "P5-P6",
        topic_tag: "梯形擴建面積比較",
        stem: `一個梯形${pick(rng, TRAP_ITEMS)}原本上底 ${a} 米、下底 ${b} 米、高 ${h} 米。擴建時保持上底同高不變，將下底加長 ${delta} 米，面積比原來增加咗幾多平方米？`,
        options: makeIntOptions(rng, diff, "", " 平方米", [newArea, oldArea, delta * h, diff + h]),
        answer: `${diff} 平方米`,
        explanation_zh: `原來面積 = ${oldArea}，新面積 = (${a} + ${b + delta}) × ${h} ÷ 2 = ${newArea}；增加 = ${newArea} − ${oldArea} = ${diff}（平方米）。`,
        source_type: SOURCE_TYPE
      };
    }
    const maxShrink = Math.min(b - a + 2, b - 2);
    const shrink = Math.min(delta, maxShrink % 2 === 0 ? maxShrink : maxShrink - 1);
    const validShrink = Math.max(2, shrink);
    const newB = b - validShrink;
    const newArea = ((a + newB) * h) / 2;
    const diff = oldArea - newArea;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "梯形縮小面積比較",
      stem: `一塊梯形草地上底 ${a} 米、下底 ${b} 米、高 ${h} 米。若保持上底同高不變，將下底縮短 ${validShrink} 米，面積比原來減少咗幾多平方米？`,
      options: makeIntOptions(rng, diff, "", " 平方米", [newArea, oldArea, validShrink * h, diff + h]),
      answer: `${diff} 平方米`,
      explanation_zh: `原來面積 = ${oldArea}，新面積 = (${a} + ${newB}) × ${h} ÷ 2 = ${newArea}；減少 = ${oldArea} − ${newArea} = ${diff}（平方米）。`,
      source_type: SOURCE_TYPE
    };
  }

  // Variant 5: Tile / turf unit-price billing on trapezium / parallelogram / triangle garden
  const shapeType = randInt(rng, 0, 2);
  const pricePerM2 = pick(rng, [40, 50, 60, 80, 90, 100, 120, 150, 180, 200]);
  const mat = pick(rng, ["草皮", "防滑瓷磚", "木地板", "軟墊"]);

  if (shapeType === 0) {
    const a = randInt(rng, 4, 12);
    const b = a + randInt(rng, 2, 10);
    let h = randInt(rng, 3, 10);
    if (((a + b) * h) % 2 !== 0) h += 1;
    const area = ((a + b) * h) / 2;
    const cost = area * pricePerM2;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "鋪瓷磚單價計費",
      stem: `學校要為一塊梯形${pick(rng, ["花圃", "活動區", "平台"])}（上底 ${a} 米、下底 ${b} 米、高 ${h} 米）鋪設${mat}。已知每平方米費用係 $${pricePerM2}，總費用係幾多錢？`,
      options: makeIntOptions(rng, cost, "$", "", [cost * 2, Math.floor(cost / 2), area * 10, cost + pricePerM2]),
      answer: `$${cost}`,
      explanation_zh: `面積 = (${a} + ${b}) × ${h} ÷ 2 = ${area}（平方米）；總費用 = ${area} × $${pricePerM2} = $${cost}。`,
      source_type: SOURCE_TYPE
    };
  }
  if (shapeType === 1) {
    const b = randInt(rng, 5, 16);
    const h = randInt(rng, 4, 12);
    const area = b * h;
    const cost = area * pricePerM2;
    return {
      subject: SUBJECT,
      island: ISLAND,
      tier: "hard",
      grade: "P5-P6",
      topic_tag: "鋪瓷磚單價計費",
      stem: `一個平行四邊形活動平台嘅底係 ${b} 米、高係 ${h} 米，鋪滿${mat}每平方米要 $${pricePerM2}，一共需要幾多錢？`,
      options: makeIntOptions(rng, cost, "$", "", [Math.floor(cost / 2), cost + pricePerM2 * 2, (b + h) * 2 * pricePerM2, cost + pricePerM2]),
      answer: `$${cost}`,
      explanation_zh: `面積 = ${b} × ${h} = ${area}（平方米）；總費用 = ${area} × $${pricePerM2} = $${cost}。`,
      source_type: SOURCE_TYPE
    };
  }
  let b = randInt(rng, 6, 18);
  let h = randInt(rng, 4, 14);
  if ((b * h) % 2 !== 0) b += 1;
  const area = (b * h) / 2;
  const cost = area * pricePerM2;
  return {
    subject: SUBJECT,
    island: ISLAND,
    tier: "hard",
    grade: "P5-P6",
    topic_tag: "鋪瓷磚單價計費",
    stem: `一塊三角形花園嘅底長 ${b} 米、對應高係 ${h} 米，鋪設${mat}每平方米收費 $${pricePerM2}，全部鋪滿需要幾多錢？`,
    options: makeIntOptions(rng, cost, "$", "", [cost * 2, Math.floor(cost / 2), cost + pricePerM2, b * pricePerM2]),
    answer: `$${cost}`,
    explanation_zh: `面積 = ${b} × ${h} ÷ 2 = ${area}（平方米）；總費用 = ${area} × $${pricePerM2} = $${cost}。`,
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
  if (/3\.141\d*/.test(joined)) throw new Error(`Forbidden π precision: ${q.stem}`);
  if (/[买轩这为发书边块线积]/.test(joined)) throw new Error(`Simplified character detected: ${q.stem}`);
}

function loadExistingFingerprints(existingDir) {
  const fps = new Set();
  const stems = new Set();
  for (const tier of ["easy", "medium", "hard"]) {
    const fp = path.resolve(existingDir, `math-shape-space-${tier}.json`);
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
