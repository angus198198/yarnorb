#!/usr/bin/env node
/**
 * Mathematically verified generator for YarnOrb Math Planet:
 * island = "data-model" (數據建模島) — v1 covering 6 diverse formats per tier:
 *   easy   (P1-P2): 象形圖閱讀、象形圖合計、象形圖相差、簡易棒形圖閱讀、正字記數統計、簡單數表比較
 *   medium (P3-P4): 象形圖（以一當多）、棒形圖與相差、複合棒形圖、折線圖讀數、棒形圖合計與推算、頻數統計與比較
 *   hard   (P5-P6): 平均數、已知平均數反求缺失值、圓形圖（百分數）、圓形圖（角度／分數）、折線圖趨勢與變化、加權平均與分組統計
 *
 * Strictly enforces:
 * - Positive integer answers (no negative / directed numbers)
 * - 4 unique MCQ options containing the exact answer
 * - Natural Hong Kong Traditional Chinese wording (no simplified Chinese, no payload)
 *
 * Usage:
 *   node scripts/generate-math-data-model.mjs --count 499 --seed 20270301 --out inputs/math-data-model-batch-1.json
 */

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const SOURCE_TYPE = "math-data-model-v1";
const SUBJECT = "math";
const ISLAND = "data-model";

const NAMES = [
  "小晴", "浩然", "美雅", "小樂", "小琪", "子朗", "思敏", "家豪",
  "凱欣", "俊傑", "樂怡", "柏言", "詩雅", "梓軒", "卓賢", "芯瑜",
  "文希", "天朗", "嘉盈", "明哲"
];

const CAT_THEMES = [
  { title: "最喜歡水果", unit: "位同學", icon: "⭐", items: ["蘋果", "香蕉", "橙", "提子", "士多啤梨"] },
  { title: "上學交通工具", unit: "位同學", icon: "⭐", items: ["巴士", "港鐵", "電車", "渡輪", "小巴"] },
  { title: "最喜歡小食", unit: "位同學", icon: "●", items: ["蛋撻", "菠蘿包", "燒賣", "魚蛋", "雞蛋仔"] },
  { title: "課餘運動投票", unit: "位同學", icon: "⭐", items: ["游泳", "籃球", "羽毛球", "足球", "跑步"] },
  { title: "最喜歡寵物", unit: "位同學", icon: "●", items: ["小貓", "小狗", "兔子", "倉鼠", "金魚"] },
  { title: "最喜歡顏色", unit: "位同學", icon: "⭐", items: ["藍色", "綠色", "黃色", "橙色", "紫色"] },
  { title: "圖書館借閱種類", unit: "本", icon: "●", items: ["英文書", "中文書", "繪本", "科學書", "漫畫書"] },
  { title: "手工毛線顏色", unit: "球", icon: "⭐", items: ["湖水藍", "奶油黃", "珊瑚紅", "鼠尾草綠", "米白色"] }
];

const WEEK_LABELS = ["星期一", "星期二", "星期三", "星期四", "星期五"];
const MONTH_LABELS = ["1月", "2月", "3月", "4月", "5月"];
const HOUR_LABELS = ["8時", "9時", "10時", "11時", "12時"];

function parseArgs(argv) {
  const opts = {
    count: 499,
    seed: 20270301,
    out: "inputs/math-data-model-batch-1.json",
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

function pickDistinct(rng, arr, k) {
  return shuffle(rng, arr).slice(0, k);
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

function makeUniqueOptions(rng, answerStr, distractors) {
  const seen = new Set([answerStr]);
  const opts = [answerStr];
  for (const d of shuffle(rng, distractors)) {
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

function makeNumOptions(rng, answerNum, suffix = "", extra = []) {
  const fmt = (n) => `${n}${suffix}`;
  const ansStr = fmt(answerNum);
  const cands = [];
  for (const d of extra) {
    const v = Math.round(d);
    if (v > 0 && v !== answerNum) cands.push(fmt(v));
  }
  const deltas = shuffle(rng, [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 10, -10, 15, -15, 20, -20]);
  for (const d of deltas) {
    const v = answerNum + d;
    if (v > 0 && v !== answerNum) cands.push(fmt(v));
  }
  return makeUniqueOptions(rng, ansStr, cands);
}

function uniqueInts(rng, n, min, max) {
  const set = new Set();
  let guard = 0;
  while (set.size < n && guard < 200) {
    set.add(randInt(rng, min, max));
    guard += 1;
  }
  return [...set];
}

function formatPairs(cats, vals, unit = "") {
  return cats.map((c, i) => `${c} ${vals[i]}${unit}`).join("、");
}

function unitShort(u) {
  if (u === "位同學") return "位";
  if (u === "本") return "本";
  if (u === "球") return "球";
  return u;
}

/* ==================== EASY (P1-P2) ==================== */

function genEasyPictographRead(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 4);
  const vals = uniqueInts(rng, 4, 2, 9);
  const askMax = rng() < 0.55;
  const targetIdx = askMax
    ? vals.indexOf(Math.max(...vals))
    : vals.indexOf(Math.min(...vals));
  const ans = cats[targetIdx];
  const uLabel = theme.unit === "位同學" ? "粒星" : "個圓點";
  const desc = cats.map((c, i) => `${c} ${vals[i]} ${uLabel}`).join("、");
  const stem = `${theme.title}象形圖中，1 ${uLabel}代表 1 ${theme.unit}：${desc}。${askMax ? "邊一項數量最多？" : "邊一項數量最少？"}`;
  return {
    topic_tag: "象形圖閱讀",
    stem,
    options: shuffle(rng, [...cats]),
    answer: ans,
    explanation_zh: askMax
      ? `比較四項數量：${[...vals].sort((a, b) => b - a).join(" > ")}，所以「${ans}」最多（${vals[targetIdx]} ${unitShort(theme.unit)}）。`
      : `比較四項數量：${[...vals].sort((a, b) => a - b).join(" < ")}，所以「${ans}」最少（${vals[targetIdx]} ${unitShort(theme.unit)}）。`
  };
}

function genEasyPictographSum(rng) {
  const theme = pick(rng, CAT_THEMES);
  const n = rng() < 0.5 ? 3 : 4;
  const cats = pickDistinct(rng, theme.items, n);
  const vals = cats.map(() => randInt(rng, 2, 8));
  const total = vals.reduce((s, v) => s + v, 0);
  const uLabel = theme.unit === "位同學" ? "粒星" : "個圓點";
  const desc = cats.map((c, i) => `${c} ${vals[i]} ${uLabel}`).join("、");
  const su = ` ${unitShort(theme.unit)}`;
  const stem = `${theme.title}象形圖中，1 ${uLabel}代表 1 ${theme.unit}：${desc}。全部一共有幾多${unitShort(theme.unit)}？`;
  return {
    topic_tag: "象形圖合計",
    stem,
    options: makeNumOptions(rng, total, su, [total + 1, total - 1, total + 2, total - 2]),
    answer: `${total}${su}`,
    explanation_zh: `將各項相加：${vals.join(" + ")} = ${total}${su}。`
  };
}

function genEasyPictographDiff(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 4);
  const vals = uniqueInts(rng, 4, 2, 9);
  const [iA, iB] = pickDistinct(rng, [0, 1, 2, 3], 2);
  const big = vals[iA] > vals[iB] ? iA : iB;
  const sml = vals[iA] > vals[iB] ? iB : iA;
  const diff = vals[big] - vals[sml];
  const uLabel = theme.unit === "位同學" ? "粒星" : "個圓點";
  const desc = cats.map((c, i) => `${c} ${vals[i]} ${uLabel}`).join("、");
  const su = ` ${unitShort(theme.unit)}`;
  const stem = `${theme.title}象形圖中，1 ${uLabel}代表 1 ${theme.unit}：${desc}。「${cats[big]}」比「${cats[sml]}」多幾多${unitShort(theme.unit)}？`;
  return {
    topic_tag: "象形圖相差",
    stem,
    options: makeNumOptions(rng, diff, su, [vals[big] + vals[sml], diff + 1, diff + 2]),
    answer: `${diff}${su}`,
    explanation_zh: `${cats[big]}有 ${vals[big]}，${cats[sml]}有 ${vals[sml]}，相差：${vals[big]} − ${vals[sml]} = ${diff}${su}。`
  };
}

function genEasyBarRead(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 4);
  const vals = uniqueInts(rng, 4, 2, 12);
  const idx = randInt(rng, 0, 3);
  const mode = randInt(rng, 0, 1);
  const su = ` ${unitShort(theme.unit)}`;
  const desc = formatPairs(cats, vals, unitShort(theme.unit));

  if (mode === 0) {
    const j = (idx + randInt(rng, 1, 3)) % 4;
    const sum = vals[idx] + vals[j];
    return {
      topic_tag: "簡易棒形圖閱讀",
      stem: `根據${theme.title}棒形圖：${desc}。「${cats[idx]}」同「${cats[j]}」一共有幾多${unitShort(theme.unit)}？`,
      options: makeNumOptions(rng, sum, su, [Math.abs(vals[idx] - vals[j]), sum + 1, sum + 2]),
      answer: `${sum}${su}`,
      explanation_zh: `${cats[idx]}有 ${vals[idx]}，${cats[j]}有 ${vals[j]}，合共：${vals[idx]} + ${vals[j]} = ${sum}${su}。`
    };
  }
  const maxIdx = vals.indexOf(Math.max(...vals));
  const minIdx = vals.indexOf(Math.min(...vals));
  const diff = vals[maxIdx] - vals[minIdx];
  return {
    topic_tag: "簡易棒形圖閱讀",
    stem: `根據${theme.title}棒形圖：${desc}。最多嗰項比最少嗰項多幾多${unitShort(theme.unit)}？`,
    options: makeNumOptions(rng, diff, su, [vals[maxIdx] + vals[minIdx], diff + 1, diff + 2]),
    answer: `${diff}${su}`,
    explanation_zh: `最多係 ${cats[maxIdx]}（${vals[maxIdx]}），最少係 ${cats[minIdx]}（${vals[minIdx]}），相差 ${vals[maxIdx]} − ${vals[minIdx]} = ${diff}${su}。`
  };
}

function genEasyTally(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 3);
  const vals = cats.map(() => randInt(rng, 3, 14));
  const idx = randInt(rng, 0, 2);
  const total = vals.reduce((s, v) => s + v, 0);
  const su = ` ${unitShort(theme.unit)}`;
  const desc = cats.map((c, i) => `${c} ${vals[i]} 票`).join("、");
  const askSum = rng() < 0.55;
  if (askSum) {
    return {
      topic_tag: "正字記數統計",
      stem: `班會用「正」字記數做${theme.title}統計：${desc}。一共有幾多票？`,
      options: makeNumOptions(rng, total, " 票", [total + 5, Math.max(1, total - 5), total + 1]),
      answer: `${total} 票`,
      explanation_zh: `一個「正」字代表 5 票。三項相加：${vals.join(" + ")} = ${total} 票。`
    };
  }
  const full = Math.floor(vals[idx] / 5);
  const rem = vals[idx] % 5;
  const stem = `「正」字記數中，每個「正」字代表 5 票。「${cats[idx]}」有 ${full} 個完整「正」字加 ${rem} 劃，即係幾多票？`;
  return {
    topic_tag: "正字記數統計",
    stem,
    options: makeNumOptions(rng, vals[idx], " 票", [full * 4 + rem, full * 10 + rem, vals[idx] + 1]),
    answer: `${vals[idx]} 票`,
    explanation_zh: `${full} × 5 + ${rem} = ${vals[idx]} 票。`
  };
}

function genEasyTableCompare(rng) {
  const name = pick(rng, NAMES);
  const days = WEEK_LABELS.slice(0, 4);
  const vals = uniqueInts(rng, 4, 2, 12);
  const desc = days.map((d, i) => `${d} ${vals[i]} 本`).join("、");
  const mode = randInt(rng, 0, 1);
  if (mode === 0) {
    const maxI = vals.indexOf(Math.max(...vals));
    return {
      topic_tag: "簡單數表比較",
      stem: `${name}記錄閱讀量（數表）：${desc}。邊一日睇最多書？`,
      options: shuffle(rng, [...days]),
      answer: days[maxI],
      explanation_zh: `比較每日閱讀量：${[...vals].sort((a, b) => b - a).join(" > ")}，所以「${days[maxI]}」最多（${vals[maxI]} 本）。`
    };
  }
  const total = vals.reduce((s, v) => s + v, 0);
  return {
    topic_tag: "簡單數表比較",
    stem: `${name}記錄閱讀量（數表）：${desc}。呢四日一共睇咗幾多本書？`,
    options: makeNumOptions(rng, total, " 本", [total + 2, total - 2, total + 1]),
    answer: `${total} 本`,
    explanation_zh: `${vals.join(" + ")} = ${total} 本。`
  };
}

/* ==================== MEDIUM (P3-P4) ==================== */

function genMedScaledPicto(rng) {
  const theme = pick(rng, CAT_THEMES);
  const scale = pick(rng, [2, 5, 10]);
  const cats = pickDistinct(rng, theme.items, 4);
  const iconCounts = uniqueInts(rng, 4, 2, 8);
  const uLabel = theme.unit === "位同學" ? "粒星" : "個圖案";
  const desc = cats.map((c, i) => `${c} ${iconCounts[i]} ${uLabel}`).join("、");
  const su = ` ${unitShort(theme.unit)}`;
  const mode = randInt(rng, 0, 2);

  if (mode === 0) {
    const idx = randInt(rng, 0, 3);
    const ans = iconCounts[idx] * scale;
    return {
      topic_tag: "象形圖（以一當多）",
      stem: `${theme.title}象形圖中，1 ${uLabel}代表 ${scale} ${theme.unit}：${desc}。「${cats[idx]}」有幾多${unitShort(theme.unit)}？`,
      options: makeNumOptions(rng, ans, su, [iconCounts[idx], ans + scale, Math.max(1, ans - scale)]),
      answer: `${ans}${su}`,
      explanation_zh: `1 ${uLabel}代表 ${scale}，所以 ${iconCounts[idx]} × ${scale} = ${ans}${su}。`
    };
  }
  if (mode === 1) {
    const [iA, iB] = pickDistinct(rng, [0, 1, 2, 3], 2);
    const big = iconCounts[iA] > iconCounts[iB] ? iA : iB;
    const sml = iconCounts[iA] > iconCounts[iB] ? iB : iA;
    const diff = (iconCounts[big] - iconCounts[sml]) * scale;
    return {
      topic_tag: "象形圖（以一當多）",
      stem: `${theme.title}象形圖中，1 ${uLabel}代表 ${scale} ${theme.unit}：${desc}。「${cats[big]}」比「${cats[sml]}」多幾多${unitShort(theme.unit)}？`,
      options: makeNumOptions(rng, diff, su, [iconCounts[big] - iconCounts[sml], diff + scale, (iconCounts[big] + iconCounts[sml]) * scale]),
      answer: `${diff}${su}`,
      explanation_zh: `相差 ${iconCounts[big] - iconCounts[sml]} ${uLabel}，乘返比例 ${scale}：${iconCounts[big] - iconCounts[sml]} × ${scale} = ${diff}${su}。`
    };
  }
  const totalIcons = iconCounts.reduce((s, v) => s + v, 0);
  const ans = totalIcons * scale;
  return {
    topic_tag: "象形圖（以一當多）",
    stem: `${theme.title}象形圖中，1 ${uLabel}代表 ${scale} ${theme.unit}：${desc}。全部一共有幾多${unitShort(theme.unit)}？`,
    options: makeNumOptions(rng, ans, su, [totalIcons, ans + scale, Math.max(1, ans - scale)]),
    answer: `${ans}${su}`,
    explanation_zh: `共有 ${iconCounts.join(" + ")} = ${totalIcons} ${uLabel}，${totalIcons} × ${scale} = ${ans}${su}。`
  };
}

function genMedBarDiff(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 4);
  const vals = uniqueInts(rng, 4, 18, 92);
  const [iA, iB] = pickDistinct(rng, [0, 1, 2, 3], 2);
  const big = vals[iA] > vals[iB] ? iA : iB;
  const sml = vals[iA] > vals[iB] ? iB : iA;
  const diff = vals[big] - vals[sml];
  const su = ` ${unitShort(theme.unit)}`;
  const desc = formatPairs(cats, vals, unitShort(theme.unit));
  return {
    topic_tag: "棒形圖與相差",
    stem: `根據${theme.title}棒形圖：${desc}。「${cats[big]}」比「${cats[sml]}」多幾多${unitShort(theme.unit)}？`,
    options: makeNumOptions(rng, diff, su, [vals[big] + vals[sml], diff + 10, diff - 2]),
    answer: `${diff}${su}`,
    explanation_zh: `${vals[big]} − ${vals[sml]} = ${diff}${su}。`
  };
}

function genMedGroupedBar(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 3);
  const g1 = cats.map(() => randInt(rng, 12, 48));
  const g2 = cats.map(() => randInt(rng, 12, 48));
  const mode = randInt(rng, 0, 1);
  const su = ` ${unitShort(theme.unit)}`;
  const desc = cats.map((c, i) => `${c}（甲班 ${g1[i]}、乙班 ${g2[i]}）`).join("、");

  if (mode === 0) {
    const idx = randInt(rng, 0, 2);
    const sum = g1[idx] + g2[idx];
    return {
      topic_tag: "複合棒形圖",
      stem: `${theme.title}複合棒形圖：${desc}。甲乙兩班揀「${cats[idx]}」一共有幾多${unitShort(theme.unit)}？`,
      options: makeNumOptions(rng, sum, su, [Math.abs(g1[idx] - g2[idx]), sum + 5, sum + 10]),
      answer: `${sum}${su}`,
      explanation_zh: `${cats[idx]}：甲班 ${g1[idx]} + 乙班 ${g2[idx]} = ${sum}${su}。`
    };
  }
  const totals = cats.map((_, i) => g1[i] + g2[i]);
  if (new Set(totals).size !== 3) return genMedGroupedBar(rng);
  const maxI = totals.indexOf(Math.max(...totals));
  return {
    topic_tag: "複合棒形圖",
    stem: `${theme.title}複合棒形圖：${desc}。兩班合計邊一項最多？`,
    options: makeUniqueOptions(rng, cats[maxI], [...cats.filter((_, i) => i !== maxI), "一樣多"]),
    answer: cats[maxI],
    explanation_zh: `各項目兩班合計：${cats.map((c, i) => `${c} ${totals[i]}`).join("、")}，所以「${cats[maxI]}」最多。`
  };
}

function genMedLineRead(rng) {
  const isTemp = rng() < 0.5;
  const labels = isTemp ? HOUR_LABELS : MONTH_LABELS;
  const unit = isTemp ? "°C" : " 毫米";
  const vals = isTemp
    ? labels.map(() => randInt(rng, 16, 33))
    : labels.map(() => randInt(rng, 15, 95));
  if (new Set(vals).size < 4) return genMedLineRead(rng);
  const desc = labels.map((l, i) => `${l} ${vals[i]}${unit}`).join("、");
  const mode = randInt(rng, 0, 1);

  if (mode === 0) {
    const i = randInt(rng, 0, 3);
    const diff = Math.abs(vals[i + 1] - vals[i]);
    if (diff === 0) return genMedLineRead(rng);
    const dir = vals[i + 1] > vals[i] ? "上升咗" : "下跌咗";
    const topic = isTemp ? "氣溫" : "降雨量";
    return {
      topic_tag: "折線圖讀數",
      stem: `根據${topic}折線圖：${desc}。由 ${labels[i]} 到 ${labels[i + 1]} ${dir}幾多？`,
      options: makeNumOptions(rng, diff, unit, [diff + 2, diff + 5, vals[i + 1]]),
      answer: `${diff}${unit}`,
      explanation_zh: `兩點相差：|${vals[i + 1]} − ${vals[i]}| = ${diff}${unit}。`
    };
  }
  const maxV = Math.max(...vals);
  const minV = Math.min(...vals);
  const range = maxV - minV;
  const topic = isTemp ? "氣溫" : "降雨量";
  return {
    topic_tag: "折線圖讀數",
    stem: `根據${topic}折線圖：${desc}。最高同最低相差幾多？`,
    options: makeNumOptions(rng, range, unit, [maxV + minV, range + 3, range + 5]),
    answer: `${range}${unit}`,
    explanation_zh: `最高 ${maxV}${unit}，最低 ${minV}${unit}，相差 ${maxV} − ${minV} = ${range}${unit}。`
  };
}

function genMedBarTotal(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 4);
  const vals = cats.map(() => randInt(rng, 15, 65));
  const total = vals.reduce((s, v) => s + v, 0);
  const su = ` ${unitShort(theme.unit)}`;
  const desc = formatPairs(cats, vals, unitShort(theme.unit));
  return {
    topic_tag: "棒形圖合計與推算",
    stem: `根據${theme.title}棒形圖：${desc}。四項合計一共有幾多${unitShort(theme.unit)}？`,
    options: makeNumOptions(rng, total, su, [total + 10, total - 10, total + 5, total - 5]),
    answer: `${total}${su}`,
    explanation_zh: `${vals.join(" + ")} = ${total}${su}。`
  };
}

function genMedFreqCompare(rng) {
  const days = WEEK_LABELS.slice(0, 4);
  const vals = uniqueInts(rng, 4, 20, 85);
  const target = pick(rng, [35, 40, 45, 50, 55, 60]);
  const count = vals.filter((v) => v >= target).length;
  if (count === 0) return genMedFreqCompare(rng);
  const desc = days.map((d, i) => `${d} ${vals[i]} 本`).join("、");
  return {
    topic_tag: "頻數統計與比較",
    stem: `圖書館借閱棒形圖記錄咗：${desc}。有幾多日嘅借閱量達到或超過 ${target} 本？`,
    options: makeUniqueOptions(rng, `${count} 日`, ["1 日", "2 日", "3 日", "4 日", "0 日"]),
    answer: `${count} 日`,
    explanation_zh: `逐日檢查 >= ${target} 本：符合嘅數值有 ${vals.filter((v) => v >= target).join("、")}，共 ${count} 日。`
  };
}

/* ==================== HARD (P5-P6) ==================== */

function genHardAverage(rng) {
  const n = rng() < 0.55 ? 4 : 5;
  const mean = randInt(rng, 18, 92);
  const offsets = n === 4
    ? (() => {
      const a = randInt(rng, -16, -2);
      const b = randInt(rng, 2, 16);
      const c = randInt(rng, -12, 12);
      return [a, b, c, -(a + b + c)];
    })()
    : (() => {
      const a = randInt(rng, -14, -2);
      const b = randInt(rng, 2, 14);
      const c = randInt(rng, -10, 10);
      const d = randInt(rng, -8, 8);
      return [a, b, c, d, -(a + b + c + d)];
    })();
  const vals = offsets.map((o) => mean + o);
  if (vals.some((v) => v <= 0 || v > 120)) return genHardAverage(rng);
  if (new Set(vals).size < n - 1) return genHardAverage(rng);
  const name = pick(rng, NAMES);
  const kind = pick(rng, [
    ["溫習時間", "分鐘", "日"],
    ["小測分數", "分", "次"],
    ["閱讀頁數", "頁", "日"],
    ["跑步距離", "米", "次"]
  ]);
  const desc = vals.map((v) => `${v} ${kind[1]}`).join("、");
  const total = vals.reduce((s, v) => s + v, 0);
  return {
    topic_tag: "平均數",
    stem: `${name}連續 ${n} ${kind[2]}嘅${kind[0]}分別係 ${desc}，平均每${kind[2]}係幾多？`,
    options: makeNumOptions(rng, mean, ` ${kind[1]}`, [mean + 2, mean - 2, mean + 4, mean - 4]),
    answer: `${mean} ${kind[1]}`,
    explanation_zh: `先加總：${vals.join(" + ")} = ${total}；再除以 ${n}：${total} ÷ ${n} = ${mean} ${kind[1]}。`
  };
}

function genHardMissingAvg(rng) {
  const n = 4;
  const mean = randInt(rng, 60, 90);
  const total = mean * n;
  const v1 = randInt(rng, 52, 95);
  const v2 = randInt(rng, 52, 95);
  const v3 = randInt(rng, 52, 95);
  const missing = total - (v1 + v2 + v3);
  if (missing < 45 || missing > 100) return genHardMissingAvg(rng);
  const name = pick(rng, NAMES);
  const subj = pick(rng, ["數學", "英文", "中文", "常識"]);
  return {
    topic_tag: "已知平均數反求缺失值",
    stem: `${name} ${n} 次${subj}小測嘅平均分係 ${mean} 分，已知前 3 次分別係 ${v1}、${v2}、${v3} 分，第 4 次係幾多分？`,
    options: makeNumOptions(rng, missing, " 分", [missing + 2, missing - 2, mean, missing + 5]),
    answer: `${missing} 分`,
    explanation_zh: `總分 = ${mean} × ${n} = ${total} 分；第 4 次 = ${total} − (${v1} + ${v2} + ${v3}) = ${missing} 分。`
  };
}

function genHardPiePct(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 4);
  const pctSets = [
    [40, 30, 20, 10],
    [35, 25, 25, 15],
    [50, 20, 20, 10],
    [45, 25, 20, 10],
    [40, 25, 20, 15],
    [30, 30, 25, 15],
    [35, 30, 20, 15]
  ];
  const pcts = shuffle(rng, pick(rng, pctSets));
  const total = pick(rng, [80, 100, 120, 160, 200, 240, 300, 400, 500, 600]);
  const mode = randInt(rng, 0, 1);
  const idx = randInt(rng, 0, 3);
  const su = ` ${unitShort(theme.unit)}`;
  const desc = cats.map((c, i) => `${c} ${pcts[i]}%`).join("、");

  if (mode === 0) {
    const val = (total * pcts[idx]) / 100;
    if (!Number.isInteger(val)) return genHardPiePct(rng);
    return {
      topic_tag: "圓形圖（百分數）",
      stem: `調查共訪問咗 ${total} ${theme.unit}，圓形圖顯示：${desc}。揀「${cats[idx]}」嘅有幾多${unitShort(theme.unit)}？`,
      options: makeNumOptions(rng, val, su, [val + 10, Math.max(1, val - 10), pcts[idx]]),
      answer: `${val}${su}`,
      explanation_zh: `${total} × ${pcts[idx]}% = ${total} × ${pcts[idx]} ÷ 100 = ${val}${su}。`
    };
  }
  const j = (idx + 1) % 4;
  const big = pcts[idx] > pcts[j] ? idx : j;
  const sml = pcts[idx] > pcts[j] ? j : idx;
  if (pcts[big] === pcts[sml]) return genHardPiePct(rng);
  const diff = (total * (pcts[big] - pcts[sml])) / 100;
  if (!Number.isInteger(diff)) return genHardPiePct(rng);
  return {
    topic_tag: "圓形圖（百分數）",
    stem: `圓形圖總數係 ${total} ${theme.unit}：${desc}。「${cats[big]}」比「${cats[sml]}」多幾多${unitShort(theme.unit)}？`,
    options: makeNumOptions(rng, diff, su, [pcts[big] - pcts[sml], diff + 10, Math.max(1, diff - 5)]),
    answer: `${diff}${su}`,
    explanation_zh: `百分數差：${pcts[big]}% − ${pcts[sml]}% = ${pcts[big] - pcts[sml]}%；數量差 = ${total} × ${pcts[big] - pcts[sml]}% = ${diff}${su}。`
  };
}

function genHardPieAngle(rng) {
  const theme = pick(rng, CAT_THEMES);
  const cats = pickDistinct(rng, theme.items, 4);
  const angleSets = [
    [180, 90, 60, 30],
    [120, 90, 90, 60],
    [150, 90, 60, 60],
    [144, 72, 72, 72],
    [180, 60, 60, 60],
    [120, 120, 90, 30]
  ];
  const angles = shuffle(rng, pick(rng, angleSets));
  const total = pick(rng, [60, 90, 120, 180, 240, 360, 480]);
  const idx = randInt(rng, 0, 3);
  const val = (total * angles[idx]) / 360;
  if (!Number.isInteger(val)) return genHardPieAngle(rng);
  const su = ` ${unitShort(theme.unit)}`;
  const desc = cats.map((c, i) => `${c} ${angles[i]}°`).join("、");
  return {
    topic_tag: "圓形圖（角度／分數）",
    stem: `圓形圖代表總數 ${total} ${theme.unit}，各扇形圓心角為：${desc}。「${cats[idx]}」佔幾多${unitShort(theme.unit)}？`,
    options: makeNumOptions(rng, val, su, [val + 5, Math.max(1, val - 5), angles[idx]]),
    answer: `${val}${su}`,
    explanation_zh: `成個圓係 360°：${total} × (${angles[idx]} ÷ 360) = ${val}${su}。`
  };
}

function genHardLineTrend(rng) {
  const labels = MONTH_LABELS;
  const vals = labels.map(() => randInt(rng, 18, 92));
  const diffs = [];
  for (let i = 0; i < 4; i += 1) diffs.push(vals[i + 1] - vals[i]);
  const maxRise = Math.max(...diffs);
  if (maxRise <= 3 || diffs.filter((d) => d === maxRise).length !== 1) return genHardLineTrend(rng);
  const bestI = diffs.indexOf(maxRise);
  const unit = pick(rng, ["份", "本", "件", "位"]);
  const item = pick(rng, ["月刊訂閱", "故事書銷量", "手工袋銷量", "參觀人數"]);
  const desc = labels.map((l, i) => `${l} ${vals[i]}${unit}`).join("、");
  const mode = randInt(rng, 0, 1);

  if (mode === 0) {
    const segs = [0, 1, 2, 3].map((i) => `${labels[i]}至${labels[i + 1]}`);
    return {
      topic_tag: "折線圖趨勢與變化",
      stem: `根據${item}折線圖：${desc}。邊一段時間上升得最多？`,
      options: shuffle(rng, [...segs]),
      answer: segs[bestI],
      explanation_zh: `${segs[bestI]} 上升咗 ${vals[bestI + 1]} − ${vals[bestI]} = ${maxRise}${unit}，係升幅最大嘅一段。`
    };
  }
  return {
    topic_tag: "折線圖趨勢與變化",
    stem: `根據${item}折線圖：${desc}。升幅最大嗰一段上升咗幾多${unit}？`,
    options: makeNumOptions(rng, maxRise, ` ${unit}`, [maxRise + 5, Math.max(1, maxRise - 5), vals[bestI + 1]]),
    answer: `${maxRise} ${unit}`,
    explanation_zh: `最大升幅係 ${labels[bestI]}至${labels[bestI + 1]}：${vals[bestI + 1]} − ${vals[bestI]} = ${maxRise} ${unit}。`
  };
}

function genHardWeightedAvg(rng) {
  const n1 = pick(rng, [4, 6, 8, 10, 12, 15, 16, 20]);
  const n2 = pick(rng, [4, 6, 8, 10, 12, 15, 16, 20]);
  if (n1 === n2) return genHardWeightedAvg(rng);
  const a1 = randInt(rng, 32, 88);
  const a2 = randInt(rng, 32, 88);
  if (a1 === a2) return genHardWeightedAvg(rng);
  const totalSum = n1 * a1 + n2 * a2;
  const totalN = n1 + n2;
  if (totalSum % totalN !== 0) return genHardWeightedAvg(rng);
  const avg = totalSum / totalN;
  const unit = pick(rng, [["分數", "分"], ["體重", "公斤"]]);
  const stem = `甲組有 ${n1} 位同學，平均${unit[0]}係 ${a1} ${unit[1]}；乙組有 ${n2} 位同學，平均${unit[0]}係 ${a2} ${unit[1]}。兩組同學合起來嘅平均${unit[0]}係幾多？`;
  const naive = Math.round((a1 + a2) / 2);
  return {
    topic_tag: "加權平均與分組統計",
    stem,
    options: makeNumOptions(rng, avg, ` ${unit[1]}`, [naive !== avg ? naive : avg + 3, avg + 2, Math.max(1, avg - 2)]),
    answer: `${avg} ${unit[1]}`,
    explanation_zh: `總和 = ${n1}×${a1} + ${n2}×${a2} = ${totalSum}；總人數 = ${n1}+${n2} = ${totalN}；平均 = ${totalSum} ÷ ${totalN} = ${avg} ${unit[1]}。`
  };
}

/* ==================== RUNNER ==================== */

const TIER_SPECS = {
  easy: {
    grade: "P1-P2",
    generators: [
      genEasyPictographRead,
      genEasyPictographSum,
      genEasyPictographDiff,
      genEasyBarRead,
      genEasyTally,
      genEasyTableCompare
    ]
  },
  medium: {
    grade: "P3-P4",
    generators: [
      genMedScaledPicto,
      genMedBarDiff,
      genMedGroupedBar,
      genMedLineRead,
      genMedBarTotal,
      genMedFreqCompare
    ]
  },
  hard: {
    grade: "P5-P6",
    generators: [
      genHardAverage,
      genHardMissingAvg,
      genHardPiePct,
      genHardPieAngle,
      genHardLineTrend,
      genHardWeightedAvg
    ]
  }
};

function loadExistingKeys(existingDir) {
  const fps = new Set();
  const stems = new Set();
  for (const tier of ["easy", "medium", "hard"]) {
    const p = path.join(existingDir, `math-data-model-${tier}.json`);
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
      if (attempts > opts.count * 120) {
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
