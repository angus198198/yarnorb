/**
 * YarnOrb Math Planet — Inline SVG Diagram Renderer
 * Generates crisp, proportional, yarn-styled SVG reference diagrams for:
 *   - shape-space (幾何拼砌島): area, perimeter, composite & grid-reshape diagrams
 *   - algebra (天平代數島): function machines, I/O tables, matchstick/dot growth
 *     patterns, bar models, number sequences, classic word-problem cards, & balance scales
 *   - measure (毛線度量島): analog clocks, rulers, circles/semicircles, measuring jugs,
 *     scales, timelines, speed roads, & fish tank capacity diagrams
 *   - data-model (數據建模島): pictographs, bar & grouped bar charts, tally charts,
 *     line charts, pie charts (% & angles), average bars, & weighted mean cards
 *
 * Zero external requests, zero database changes, and never leaks the final answer.
 */
(function (global) {
  "use strict";

  const C = {
    bg: "#fffaf0",
    border: "#d8c8ae",
    grid: "#ece1cc",
    tealFill: "#d2edf2",
    tealDeep: "#9ad1dc",
    tealStroke: "#2b6770",
    goldFill: "#fae09c",
    goldStroke: "#b07b18",
    mintFill: "#d6edd4",
    mintStroke: "#4d8248",
    coral: "#c96249",
    coralSoft: "#fbe6e0",
    text: "#4d392a",
    textSoft: "#7b624d",
    white: "#fffdf7"
  };

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function lbl(x, y, text, opts = {}) {
    const size = opts.size || 13;
    const fill = opts.fill || C.text;
    const anchor = opts.anchor || "middle";
    const weight = opts.weight || 700;
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="central" font-family="'Noto Sans TC','Fredoka',sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" stroke="${C.bg}" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${esc(text)}</text>`;
  }

  function rightAngle(x, y, dx, dy, s = 8) {
    const sx = dx >= 0 ? s : -s;
    const sy = dy >= 0 ? s : -s;
    return `<path d="M ${x + sx} ${y} L ${x + sx} ${y + sy} L ${x} ${y + sy}" fill="none" stroke="${C.coral}" stroke-width="1.8"/>`;
  }

  function tickMark(x1, y1, x2, y2, len = 6) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const d = Math.hypot(dx, dy) || 1;
    const nx = (-dy / d) * len;
    const ny = (dx / d) * len;
    return `<line x1="${(mx - nx).toFixed(1)}" y1="${(my - ny).toFixed(1)}" x2="${(mx + nx).toFixed(1)}" y2="${(my + ny).toFixed(1)}" stroke="${C.coral}" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  function wrapSvg(inner, w = 360, h = 192, defs = "", title = "圖形參考") {
    return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}" class="math-svg-diagram" xmlns="http://www.w3.org/2000/svg">
      <defs>${defs}</defs>
      <rect x="2" y="2" width="${w - 4}" height="${h - 4}" rx="16" fill="${C.bg}" stroke="${C.border}" stroke-width="2" stroke-dasharray="6 4"/>
      ${inner}
    </svg>`;
  }

  function gridDefs(id = "yoGrid", step = 18) {
    return `<pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse">
      <path d="M ${step} 0 L 0 0 0 ${step}" fill="none" stroke="${C.grid}" stroke-width="1"/>
    </pattern>`;
  }

  function unitShort(u) {
    if (!u) return "";
    if (u.includes("平方厘米")) return "cm²";
    if (u.includes("平方米")) return "m²";
    if (u.includes("毫米")) return "mm";
    if (u.includes("厘米")) return "cm";
    if (u.includes("米")) return "m";
    return u;
  }

  function numUnit(val, unitWord) {
    return `${val} ${unitShort(unitWord)}`.trim();
  }

  /* Extract pairs like "12 厘米", "150 毫米", "5 米", "210 平方厘米" */
  function matchVal(stem, regex) {
    const m = stem.match(regex);
    return m ? { n: Number(m[1]), u: unitShort(m[2] || "") } : null;
  }

  /* ---------- Shape Renderers ---------- */
  function svgParallelogram({ baseText, heightText, slantText, areaText, titleText, fill = C.tealFill, showTile = false, extraBadge = "" }) {
    const defs = showTile ? gridDefs("paraTile", 16) : "";
    const skew = 42;
    const x1 = 92;
    const y1 = 148;
    const x2 = 282;
    const x3 = x2 + skew;
    const x4 = x1 + skew;
    const yTop = 50;
    const hx = x4; // altitude drops from top-left vertex straight down onto base

    const poly = `${x1},${y1} ${x2},${y1} ${x3},${yTop} ${x4},${yTop}`;
    let inner = `<polygon points="${poly}" fill="${fill}" stroke="${C.tealStroke}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (showTile) {
      inner += `<polygon points="${poly}" fill="url(#paraTile)" stroke="none"/>`;
    }
    // Height dashed line
    inner += `<line x1="${hx}" y1="${yTop}" x2="${hx}" y2="${y1}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
    inner += rightAngle(hx, y1, 1, -1, 9);

    if (areaText) inner += lbl((x1 + x3) / 2 + 12, (yTop + y1) / 2, areaText, { size: 13.5, fill: C.tealStroke });
    if (baseText) inner += lbl((x1 + x2) / 2, y1 + 19, `底 ${baseText}`, { size: 13 });
    if (heightText) inner += lbl(hx + 8, (yTop + y1) / 2 + (areaText ? 22 : 0), `高 ${heightText}`, { size: 12.5, fill: C.coral, anchor: "start" });
    if (slantText) inner += lbl((x1 + x4) / 2 - 10, (yTop + y1) / 2 - 6, `斜邊 ${slantText}`, { size: 12, fill: C.textSoft, anchor: "end" });
    if (titleText) inner += lbl(180, 24, titleText, { size: 12.5, fill: C.textSoft });
    if (extraBadge) {
      inner += `<rect x="242" y="13" width="102" height="24" rx="12" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.6"/>`;
      inner += lbl(293, 25, extraBadge, { size: 11.5, fill: C.text });
    }
    return wrapSvg(inner, 360, 192, defs, "平行四邊形參考圖");
  }

  function svgTriangle({ baseText, heightText, legText, equalTicks = false, titleText, showTile = false, extraBadge = "", fill = C.tealFill }) {
    const defs = showTile ? gridDefs("triTile", 16) : "";
    const ax = 78;
    const ay = 148;
    const bx = 282;
    const by = 148;
    const cx = equalTicks ? 180 : 196;
    const cy = 44;

    let inner = `<polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="${fill}" stroke="${C.tealStroke}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (showTile) inner += `<polygon points="${ax},${ay} ${bx},${by} ${cx},${cy}" fill="url(#triTile)" stroke="none"/>`;
    if (heightText) {
      inner += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${ay}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
      inner += rightAngle(cx, ay, 1, -1, 9);
      inner += lbl(cx + 8, (cy + ay) / 2 + 4, `高 ${heightText}`, { size: 12.5, fill: C.coral, anchor: "start" });
    }
    if (equalTicks) {
      inner += tickMark(ax, ay, cx, cy, 7);
      inner += tickMark(bx, by, cx, cy, 7);
    }
    if (legText) {
      inner += lbl((ax + cx) / 2 - 14, (ay + cy) / 2 - 4, `腰 ${legText}`, { size: 12.5, fill: C.tealStroke, anchor: "end" });
      inner += lbl((bx + cx) / 2 + 14, (by + cy) / 2 - 4, `腰 ${legText}`, { size: 12.5, fill: C.tealStroke, anchor: "start" });
    }
    if (baseText) inner += lbl((ax + bx) / 2, ay + 19, `底 ${baseText}`, { size: 13 });
    if (titleText) inner += lbl(180, 23, titleText, { size: 12.5, fill: C.textSoft });
    if (extraBadge) {
      inner += `<rect x="242" y="12" width="102" height="24" rx="12" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.6"/>`;
      inner += lbl(293, 24, extraBadge, { size: 11.5, fill: C.text });
    }
    return wrapSvg(inner, 360, 192, defs, "三角形參考圖");
  }

  function svgTrapezium({ topText, botText, heightText, leftLeg, rightLeg, titleText, mode = "normal", showTile = false, extraBadge = "", extText = "" }) {
    const defs = showTile ? gridDefs("trapTile", 16) : "";
    const yTop = titleText ? 60 : 52;
    const yBot = 152;
    const xBL = mode === "expand" ? 56 : 74;
    const xBR = mode === "expand" ? 216 : (mode === "shrink" ? 290 : 286);
    const xTL = mode === "expand" ? 96 : 124;
    const xTR = mode === "expand" ? 196 : 236;

    let inner = "";
    if (mode === "shaded") {
      // Split diagonally: big lower triangle (gold shaded) + upper small triangle (white)
      inner += `<polygon points="${xBL},${yBot} ${xBR},${yBot} ${xTR},${yTop}" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
      inner += `<polygon points="${xBL},${yBot} ${xTR},${yTop} ${xTL},${yTop}" fill="${C.white}" stroke="${C.tealStroke}" stroke-width="2" stroke-linejoin="round"/>`;
      inner += `<polygon points="${xBL},${yBot} ${xBR},${yBot} ${xTR},${yTop} ${xTL},${yTop}" fill="none" stroke="${C.tealStroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
      inner += lbl((xBL + xBR + xTR) / 3, (yBot + yBot + yTop) / 3 + 6, "塗色部分", { size: 11.5, fill: C.goldStroke });
    } else if (mode === "expand") {
      const extR = xBR + 76;
      inner += `<polygon points="${xBL},${yBot} ${xBR},${yBot} ${xTR},${yTop} ${xTL},${yTop}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
      inner += `<polygon points="${xBR},${yBot} ${extR},${yBot} ${xTR},${yTop}" fill="${C.mintFill}" stroke="${C.mintStroke}" stroke-width="2.2" stroke-dasharray="6 4" stroke-linejoin="round"/>`;
      inner += lbl((xBR + extR) / 2, yBot + 19, extText || "+擴建", { size: 12, fill: C.mintStroke });
      inner += lbl((xBR + extR + xTR) / 3, (yBot + yTop) / 2 + 12, "新增", { size: 11.5, fill: C.mintStroke });
    } else if (mode === "shrink") {
      const newBR = xBR - 68;
      inner += `<polygon points="${xBL},${yBot} ${xBR},${yBot} ${xTR},${yTop} ${xTL},${yTop}" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="2" stroke-dasharray="6 4" stroke-linejoin="round"/>`;
      inner += `<polygon points="${xBL},${yBot} ${newBR},${yBot} ${xTR},${yTop} ${xTL},${yTop}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
      inner += lbl((newBR + xBR) / 2, yBot + 19, extText || "−縮短", { size: 12, fill: C.coral });
      inner += lbl((newBR + xBR + xTR) / 3, (yBot + yTop) / 2 + 10, "減少", { size: 11, fill: C.coral });
    } else {
      inner += `<polygon points="${xBL},${yBot} ${xBR},${yBot} ${xTR},${yTop} ${xTL},${yTop}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.6" stroke-linejoin="round"/>`;
      if (showTile) inner += `<polygon points="${xBL},${yBot} ${xBR},${yBot} ${xTR},${yTop} ${xTL},${yTop}" fill="url(#trapTile)" stroke="none"/>`;
    }

    const hx = mode === "shaded" ? xBL - 14 : xTL;
    if (mode === "shaded") {
      inner += `<line x1="${hx}" y1="${yTop}" x2="${xTL}" y2="${yTop}" stroke="${C.border}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
      inner += `<line x1="${hx}" y1="${yBot}" x2="${xBL}" y2="${yBot}" stroke="${C.border}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
      inner += `<line x1="${hx}" y1="${yTop}" x2="${hx}" y2="${yBot}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
      inner += rightAngle(hx, yBot, 1, -1, 8);
    } else {
      inner += `<line x1="${hx}" y1="${yTop}" x2="${hx}" y2="${yBot}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
      inner += rightAngle(hx, yBot, 1, -1, 9);
    }

    if (topText) inner += lbl((xTL + xTR) / 2, yTop - 16, topText, { size: 12.5 });
    if (botText) inner += lbl((xBL + xBR) / 2, yBot + 19, botText, { size: 12.5 });
    if (heightText) {
      if (mode === "shaded") {
        inner += lbl(hx - 6, (yTop + yBot) / 2, `高 ${heightText}`, { size: 11.5, fill: C.coral, anchor: "end" });
      } else {
        inner += lbl(hx + 7, (yTop + yBot) / 2, `高 ${heightText}`, { size: 12, fill: C.coral, anchor: "start" });
      }
    }
    if (leftLeg) inner += lbl((xBL + xTL) / 2 - 12, (yTop + yBot) / 2, leftLeg, { size: 11.5, fill: C.textSoft, anchor: "end" });
    if (rightLeg) inner += lbl((xBR + xTR) / 2 + 12, (yTop + yBot) / 2, rightLeg, { size: 11.5, fill: C.textSoft, anchor: "start" });
    if (titleText) inner += lbl(180, 18, titleText, { size: 12, fill: C.textSoft });
    if (extraBadge) {
      inner += `<rect x="242" y="10" width="104" height="24" rx="12" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.6"/>`;
      inner += lbl(294, 22, extraBadge, { size: 11.5, fill: C.text });
    }
    return wrapSvg(inner, 360, 192, defs, "梯形參考圖");
  }

  function svgRectOrSquare({ isSquare, wText, hText, maxTri = false, perimeterOnly = false }) {
    const x = isSquare ? 124 : 84;
    const y = 46;
    const w = isSquare ? 112 : 192;
    const h = 104;
    let inner = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C.tealFill}" stroke="${perimeterOnly ? C.goldStroke : C.tealStroke}" stroke-width="${perimeterOnly ? 3.8 : 2.6}" rx="2"/>`;
    if (maxTri) {
      inner += `<polygon points="${x},${y + h} ${x + w},${y + h} ${x + w * 0.56},${y}" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
      inner += lbl(x + w * 0.52, y + h * 0.64, "最大三角形", { size: 12, fill: C.goldStroke });
    }
    inner += rightAngle(x, y + h, 1, -1, 8);
    if (isSquare) {
      if (wText) {
        inner += tickMark(x, y, x + w, y, 5);
        inner += tickMark(x, y + h, x + w, y + h, 5);
        inner += tickMark(x, y, x, y + h, 5);
        inner += tickMark(x + w, y, x + w, y + h, 5);
        inner += rightAngle(x + w, y + h, -1, -1, 8);
        inner += rightAngle(x, y, 1, 1, 8);
        inner += rightAngle(x + w, y, -1, 1, 8);
        inner += lbl(x + w / 2, y + h + 19, `邊長 ${wText}`, { size: 13 });
      } else {
        inner += lbl(180, y + h + 19, "觀察呢塊正方形杯墊嘅邊同角", { size: 12.5, fill: C.textSoft });
      }
    } else {
      if (wText) inner += lbl(x + w / 2, y + h + 19, `${perimeterOnly ? "長" : "長"} ${wText}`, { size: 13 });
      if (hText) inner += lbl(x + w + 12, y + h / 2, `闊 ${hText}`, { size: 12.5, anchor: "start" });
      if (perimeterOnly) inner += lbl(180, 24, "沿四條邊圍一圈（周界）", { size: 12, fill: C.goldStroke });
    }
    return wrapSvg(inner, 360, 192, "", isSquare ? "正方形參考圖" : "長方形參考圖");
  }

  function svgMaxTriInParallelogram(bText, hText) {
    const skew = 36;
    const x1 = 88;
    const y1 = 148;
    const x2 = 272;
    const x3 = x2 + skew;
    const x4 = x1 + skew;
    const yTop = 50;
    let inner = `<polygon points="${x1},${y1} ${x2},${y1} ${x3},${yTop} ${x4},${yTop}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
    inner += `<polygon points="${x1},${y1} ${x2},${y1} ${x4 + 78},${yTop}" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
    inner += `<line x1="${x4}" y1="${yTop}" x2="${x4}" y2="${y1}" stroke="${C.coral}" stroke-width="2" stroke-dasharray="5 4"/>`;
    inner += rightAngle(x4, y1, 1, -1, 8);
    inner += lbl(180, 23, "平行四邊形內最大三角形（等底等高）", { size: 11.8, fill: C.textSoft });
    inner += lbl((x1 + x2) / 2, y1 + 19, `底 ${bText}`, { size: 13 });
    inner += lbl(x4 - 8, (yTop + y1) / 2, `高 ${hText}`, { size: 12, fill: C.coral, anchor: "end" });
    inner += lbl(192, 114, "最大三角形", { size: 11.5, fill: C.goldStroke });
    return wrapSvg(inner, 360, 192, "", "平行四邊形內最大三角形參考圖");
  }

  function svgCombineParallelogram(mode, valText) {
    const x1 = 86;
    const y1 = 148;
    const x2 = 248;
    const skew = 40;
    const x3 = x2 + skew;
    const x4 = x1 + skew;
    const yTop = 52;
    let inner = `<polygon points="${x1},${y1} ${x2},${y1} ${x3},${yTop}" fill="${C.goldFill}" stroke="${C.tealStroke}" stroke-width="2.3" stroke-linejoin="round"/>`;
    inner += `<polygon points="${x1},${y1} ${x3},${yTop} ${x4},${yTop}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.3" stroke-linejoin="round"/>`;
    inner += `<line x1="${x1}" y1="${y1}" x2="${x3}" y2="${yTop}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="6 4"/>`;
    if (mode === "combine") {
      inner += lbl(180, 24, "兩塊相同三角形拼成平行四邊形", { size: 12, fill: C.textSoft });
      inner += lbl(152, 82, valText, { size: 11.5, fill: C.tealStroke });
      inner += lbl(224, 124, valText, { size: 11.5, fill: C.goldStroke });
    } else {
      inner += lbl(180, 24, `整個平行四邊形 ${valText}，沿對角線平分`, { size: 12, fill: C.textSoft });
      inner += lbl(152, 82, "?", { size: 15, fill: C.tealStroke });
      inner += lbl(224, 124, "?", { size: 15, fill: C.goldStroke });
    }
    return wrapSvg(inner, 360, 192, "", "拼合平行四邊形參考圖");
  }

  function svgComposite(stem) {
    const isSub = stem.includes("剪走");
    const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
    if (isSub && nums.length >= 4) {
      const [l, w, tb, th] = nums;
      const rx = 74;
      const ry = 58;
      const rw = 212;
      const rh = 96;
      let inner = `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.5"/>`;
      // Triangle cut-out inside (wide base for crisp inner label clearance)
      const tx1 = rx + 42;
      const tx2 = rx + rw - 42;
      const midX = (tx1 + tx2) / 2;
      const ty = ry + 14;
      inner += `<polygon points="${tx1},${ry + rh} ${tx2},${ry + rh} ${midX},${ty}" fill="${C.white}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
      inner += `<line x1="${midX}" y1="${ty}" x2="${midX}" y2="${ry + rh}" stroke="${C.coral}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
      inner += rightAngle(midX, ry + rh, 1, -1, 7);
      inner += lbl(180, 19, "剪走白色三角形，求餘下塗色面積", { size: 12, fill: C.textSoft });
      inner += lbl(rx + rw / 2, ry - 14, `長 ${l} cm`, { size: 12 });
      inner += lbl(rx - 10, ry + rh / 2, `闊 ${w} cm`, { size: 12, anchor: "end" });
      inner += lbl(midX, ry + rh + 18, `剪走底 ${tb} cm`, { size: 11.5, fill: C.coral });
      inner += lbl(midX + 6, ry + rh - 14, `高 ${th} cm`, { size: 10.5, fill: C.coral, anchor: "start" });
      return wrapSvg(inner, 360, 192, "", "複合圖形剪去三角形參考圖");
    }
    if (nums.length >= 4) {
      const [pb, ph, tb] = nums;
      const x1 = 56;
      const y1 = 148;
      const x2 = 196;
      const skew = 30;
      const yTop = 54;
      const x3 = x2 + skew;
      const x4 = x1 + skew;
      const x5 = x2 + 84;
      let inner = `<polygon points="${x1},${y1} ${x2},${y1} ${x3},${yTop} ${x4},${yTop}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
      inner += `<polygon points="${x2},${y1} ${x5},${y1} ${x3},${yTop}" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.4" stroke-linejoin="round"/>`;
      inner += `<line x1="${x4}" y1="${yTop}" x2="${x4}" y2="${y1}" stroke="${C.coral}" stroke-width="2" stroke-dasharray="5 4"/>`;
      inner += rightAngle(x4, y1, 1, -1, 8);
      inner += lbl(180, 22, "平行四邊形 + 三角形 拼成複合圖形", { size: 12, fill: C.textSoft });
      inner += lbl((x1 + x2) / 2, y1 + 19, `底 ${pb} cm`, { size: 12 });
      inner += lbl((x2 + x5) / 2 + 6, y1 + 19, `底 ${tb} cm`, { size: 12, fill: C.goldStroke });
      inner += lbl(x4 + 7, (yTop + y1) / 2, `高 ${ph} cm`, { size: 11.5, fill: C.coral, anchor: "start" });
      return wrapSvg(inner, 360, 192, "", "複合圖形拼合參考圖");
    }
    return "";
  }

  function svgGridReshape(stem) {
    const isTri = stem.includes("三角形");
    const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
    if (nums.length < 3) return "";
    const [b1, h1, b2] = nums;
    const defs = gridDefs("reshapeGrid", 16);
    let inner = `<rect x="14" y="34" width="332" height="130" rx="10" fill="url(#reshapeGrid)" stroke="${C.border}" stroke-width="1.4"/>`;
    inner += lbl(180, 19, "等積變形（前後面積相等）", { size: 12, fill: C.textSoft });

    if (isTri) {
      inner += `<polygon points="30,142 146,142 74,56" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
      inner += `<line x1="74" y1="56" x2="74" y2="142" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      inner += rightAngle(74, 142, 1, -1, 6);
      inner += lbl(88, 156, `底 ${b1} cm`, { size: 11.5 });
      inner += lbl(80, 129, `高 ${h1} cm`, { size: 10.5, fill: C.coral, anchor: "start" });

      inner += lbl(178, 98, "→", { size: 22, fill: C.goldStroke });

      inner += `<polygon points="208,142 332,142 252,52" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
      inner += `<line x1="252" y1="52" x2="252" y2="142" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      inner += rightAngle(252, 142, 1, -1, 6);
      inner += lbl(270, 156, `新底 ${b2} cm`, { size: 11.5 });
      inner += lbl(258, 120, "新高 ?", { size: 11, fill: C.coral, anchor: "start" });
    } else {
      inner += `<polygon points="28,142 118,142 140,62 50,62" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
      inner += `<line x1="50" y1="62" x2="50" y2="142" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      inner += lbl(74, 156, `底 ${b1} cm`, { size: 11.5 });
      inner += lbl(56, 104, `高 ${h1} cm`, { size: 10.5, fill: C.coral, anchor: "start" });

      inner += lbl(178, 98, "→", { size: 22, fill: C.goldStroke });

      inner += `<polygon points="208,142 310,142 330,68 228,68" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
      inner += `<line x1="228" y1="68" x2="228" y2="142" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      inner += lbl(258, 156, `新底 ${b2} cm`, { size: 11.5 });
      inner += lbl(234, 106, "新高 ?", { size: 11, fill: C.coral, anchor: "start" });
    }
    return wrapSvg(inner, 360, 186, defs, "方格等積變形參考圖");
  }

  /* ---------- Algebra SVG Renderers (Balance Scale, Dual Clue, Sequence) ---------- */
  function renderPanChips(chips, panCenterX, panY) {
    // chips: array of { text, unknown?: boolean, w?: number }
    if (!chips.length) return "";
    const gap = 5;
    const h = 28;
    const computed = chips.map((c) => {
      const len = String(c.text).length;
      const w = c.w || Math.max(30, Math.min(84, len * 11.5 + 14));
      return { ...c, w };
    });
    // Pack into 1 row if fits <= 128px, else 2 neat stacked rows
    const totalW = computed.reduce((s, c) => s + c.w, 0) + gap * (computed.length - 1);
    const drawRow = (row, yBottom) => {
      const rw = row.reduce((s, c) => s + c.w, 0) + gap * (row.length - 1);
      let x = panCenterX - rw / 2;
      let out = "";
      for (const c of row) {
        const fill = c.unknown ? C.goldFill : C.tealFill;
        const stroke = c.unknown ? C.goldStroke : C.tealStroke;
        const txFill = c.unknown ? C.goldStroke : C.tealStroke;
        out += `<rect x="${x.toFixed(1)}" y="${(yBottom - h).toFixed(1)}" width="${c.w}" height="${h}" rx="8" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
        out += lbl((x + c.w / 2).toFixed(1), (yBottom - h / 2).toFixed(1), c.text, { size: c.w < 36 ? 12 : 12.5, fill: txFill });
        x += c.w + gap;
      }
      return out;
    };

    if (totalW <= 128 || computed.length === 1) {
      return drawRow(computed, panY - 4);
    }
    const split = Math.ceil(computed.length / 2);
    return drawRow(computed.slice(0, split), panY - 4) + drawRow(computed.slice(split), panY - 4 - h - 4);
  }

  function svgBalanceScale({ leftChips, rightChips, titleText = "天平左右平衡" }) {
    const lx = 96;
    const rx = 264;
    const beamY = 128;
    const panY = 114;
    const baseY = 166;
    const pivotX = 180;

    let inner = "";
    // Fulcrum base & triangle stand
    inner += `<rect x="130" y="${baseY}" width="100" height="10" rx="5" fill="#d8c4a6" stroke="#8a6d52" stroke-width="1.8"/>`;
    inner += `<polygon points="${pivotX},${beamY - 2} ${pivotX - 24},${baseY} ${pivotX + 24},${baseY}" fill="#f1e1c4" stroke="#8a6d52" stroke-width="2" stroke-linejoin="round"/>`;
    // Horizontal balance beam
    inner += `<line x1="${lx}" y1="${beamY}" x2="${rx}" y2="${beamY}" stroke="${C.tealStroke}" stroke-width="6" stroke-linecap="round"/>`;
    // Pivot brass circle + equals badge
    inner += `<circle cx="${pivotX}" cy="${beamY}" r="9" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.4"/>`;
    inner += `<circle cx="${pivotX}" cy="${beamY - 30}" r="14" fill="${C.white}" stroke="${C.tealStroke}" stroke-width="2"/>`;
    inner += lbl(pivotX, beamY - 30, "=", { size: 17, fill: C.tealStroke });

    // Pan supports & bowls
    for (const px of [lx, rx]) {
      inner += `<line x1="${px}" y1="${beamY - 2}" x2="${px}" y2="${panY + 4}" stroke="#8a6d52" stroke-width="2.6"/>`;
      inner += `<path d="M ${px - 68} ${panY} Q ${px} ${panY + 14} ${px + 68} ${panY}" fill="none" stroke="#8a6d52" stroke-width="3" stroke-linecap="round"/>`;
    }

    // Weight chips on left and right pans
    inner += renderPanChips(leftChips, lx, panY - 1);
    inner += renderPanChips(rightChips, rx, panY - 1);

    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });
    return wrapSvg(inner, 360, 192, "", "天平平衡參考圖");
  }

  function svgDualBalance({ line1, line2, askText, titleText = "兩組天平線索" }) {
    let inner = "";
    if (titleText) inner += lbl(180, 22, titleText, { size: 12.5, fill: C.textSoft });
    // Card 1
    inner += `<rect x="34" y="42" width="292" height="44" rx="14" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2"/>`;
    inner += lbl(62, 64, "①", { size: 14, fill: C.tealStroke });
    inner += lbl(190, 64, line1, { size: 17, fill: C.text });
    // Card 2
    inner += `<rect x="34" y="96" width="292" height="44" rx="14" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2"/>`;
    inner += lbl(62, 118, "②", { size: 14, fill: C.goldStroke });
    inner += lbl(190, 118, line2, { size: 17, fill: C.text });
    // Question pill
    inner += lbl(180, 162, askText, { size: 14.5, fill: C.coral });
    return wrapSvg(inner, 360, 188, "", "天平代換線索圖");
  }

  function svgSequenceTrack(items, titleText = "觀察相鄰數字變化規律") {
    const n = items.length;
    const gap = n >= 5 ? 64 : 74;
    const r = 24;
    const startX = 180 - ((n - 1) * gap) / 2;
    const y = 102;
    let inner = "";
    if (titleText) inner += lbl(180, 26, titleText, { size: 12.5, fill: C.textSoft });

    // Connecting dashed yarn line + arrows
    for (let i = 0; i < n - 1; i += 1) {
      const x1 = startX + i * gap + r;
      const x2 = startX + (i + 1) * gap - r;
      inner += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${C.goldStroke}" stroke-width="2" stroke-dasharray="4 3"/>`;
      inner += `<path d="M ${x2 - 5} ${y - 4} L ${x2} ${y} L ${x2 - 5} ${y + 4}" fill="none" stroke="${C.goldStroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    }

    for (let i = 0; i < n; i += 1) {
      const cx = startX + i * gap;
      const raw = String(items[i]);
      const isQ = raw === "?" || raw === "？";
      const fs = isQ ? 18 : (raw.length >= 3 ? 12.5 : 14.5);
      inner += `<circle cx="${cx}" cy="${y}" r="${r}" fill="${isQ ? C.goldFill : C.tealFill}" stroke="${isQ ? C.coral : C.tealStroke}" stroke-width="${isQ ? 2.6 : 2.2}" ${isQ ? `stroke-dasharray="5 3"` : ""}/>`;
      inner += lbl(cx, y, isQ ? "?" : raw, { size: fs, fill: isQ ? C.coral : C.text });
    }

    inner += lbl(180, 152, "找出「?」應該填幾多", { size: 12, fill: C.textSoft });
    return wrapSvg(inner, 360, 184, "", "數列規律參考圖");
  }

  /* ---------- New Diverse Algebra SVG Renderers ---------- */

  function svgFunctionMachine({ rules, inputText, outputText, isReverse = false, titleText = "神奇數字機" }) {
    const inUnknown = inputText === "?" || inputText === "？";
    const outUnknown = outputText === "?" || outputText === "？";
    const isTwo = rules.length >= 2;
    let inner = "";
    if (titleText) inner += lbl(180, 22, titleText, { size: 12.5, fill: C.textSoft });

    // Input slot (left)
    inner += `<rect x="16" y="64" width="68" height="48" rx="14" fill="${inUnknown ? C.goldFill : C.tealFill}" stroke="${inUnknown ? C.coral : C.tealStroke}" stroke-width="2.4" ${inUnknown ? `stroke-dasharray="5 3"` : ""}/>`;
    inner += lbl(50, 50, "輸入", { size: 11, fill: C.textSoft });
    inner += lbl(50, 88, inUnknown ? "?" : inputText, { size: inUnknown ? 19 : 16, fill: inUnknown ? C.coral : C.tealStroke });

    // Left pipe arrow
    inner += `<line x1="84" y1="88" x2="106" y2="88" stroke="${C.tealStroke}" stroke-width="3.2" stroke-linecap="round"/>`;
    inner += `<polygon points="106,82 115,88 106,94" fill="${C.tealStroke}"/>`;

    // Machine chassis (center)
    inner += `<rect x="116" y="52" width="128" height="72" rx="16" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.6"/>`;
    // Decorative brass rivets
    for (const [rx, ry] of [[126, 61], [234, 61], [126, 115], [234, 115]]) {
      inner += `<circle cx="${rx}" cy="${ry}" r="2.6" fill="${C.goldStroke}" opacity="0.65"/>`;
    }
    if (isTwo) {
      inner += `<rect x="128" y="66" width="46" height="44" rx="10" fill="${C.white}" stroke="${C.goldStroke}" stroke-width="1.8"/>`;
      inner += lbl(151, 88, rules[0], { size: 12.5, fill: C.text });
      inner += lbl(180, 88, "→", { size: 14, fill: C.coral });
      inner += `<rect x="186" y="66" width="46" height="44" rx="10" fill="${C.white}" stroke="${C.goldStroke}" stroke-width="1.8"/>`;
      inner += lbl(209, 88, rules[1], { size: 12.5, fill: C.text });
    } else {
      inner += `<rect x="134" y="68" width="92" height="40" rx="11" fill="${C.white}" stroke="${C.goldStroke}" stroke-width="1.8"/>`;
      inner += lbl(180, 88, rules[0], { size: 16, fill: C.text });
    }

    // Right pipe arrow
    inner += `<line x1="244" y1="88" x2="266" y2="88" stroke="${C.tealStroke}" stroke-width="3.2" stroke-linecap="round"/>`;
    inner += `<polygon points="266,82 275,88 266,94" fill="${C.tealStroke}"/>`;

    // Output slot (right)
    inner += `<rect x="276" y="64" width="68" height="48" rx="14" fill="${outUnknown ? C.goldFill : C.mintFill}" stroke="${outUnknown ? C.coral : C.mintStroke}" stroke-width="2.4" ${outUnknown ? `stroke-dasharray="5 3"` : ""}/>`;
    inner += lbl(310, 50, "輸出", { size: 11, fill: C.textSoft });
    inner += lbl(310, 88, outUnknown ? "?" : outputText, { size: outUnknown ? 19 : 16, fill: outUnknown ? C.coral : C.mintStroke });

    // Bottom hint banner
    if (isReverse) {
      inner += `<path d="M 306 118 Q 180 154 56 118" fill="none" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 4"/>`;
      inner += `<polygon points="54,116 61,126 65,117" fill="${C.coral}"/>`;
      inner += `<rect x="114" y="143" width="132" height="24" rx="12" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.6"/>`;
      inner += lbl(180, 155, "逆推：由輸出反計返轉頭", { size: 11, fill: C.coral });
    } else {
      inner += `<rect x="122" y="143" width="116" height="24" rx="12" fill="${C.white}" stroke="${C.border}" stroke-width="1.5"/>`;
      inner += lbl(180, 155, "跟住規則計輸出", { size: 11.2, fill: C.textSoft });
    }
    return wrapSvg(inner, 360, 184, "", "數字機參考圖");
  }

  function svgIoTable({ pairs, targetX = null, askRule = false, headerX = "輸入 x", headerY = "輸出 y", titleText = "觀察輸入與輸出嘅規律" }) {
    const cols = pairs.slice(0, 4).map(([x, y]) => ({ x: String(x), y: String(y), isQ: y === "?" || y === "？" }));
    if (targetX != null) {
      cols.push({ x: String(targetX), y: "?", isQ: true });
    }
    const nCols = cols.length;
    const x0 = 18;
    const y0 = 46;
    const headW = 74;
    const totalW = 324;
    const dataW = (totalW - headW) / nCols;
    const rowH = 38;

    let inner = "";
    if (titleText) inner += lbl(180, 24, titleText, { size: 12.5, fill: C.textSoft });

    // Outer table rounded frame clip feel using stacked rects
    inner += `<rect x="${x0}" y="${y0}" width="${totalW}" height="${rowH * 2}" rx="12" fill="${C.white}" stroke="${C.tealStroke}" stroke-width="2.2"/>`;
    // Header col fill
    inner += `<path d="M ${x0 + 12} ${y0} L ${x0 + headW} ${y0} L ${x0 + headW} ${y0 + rowH * 2} L ${x0 + 12} ${y0 + rowH * 2} Q ${x0} ${y0 + rowH * 2} ${x0} ${y0 + rowH * 2 - 12} L ${x0} ${y0 + 12} Q ${x0} ${y0} ${x0 + 12} ${y0} Z" fill="${C.tealFill}" stroke="none"/>`;
    // Highlight any '?' column
    cols.forEach((c, idx) => {
      if (c.isQ) {
        const cx = x0 + headW + idx * dataW;
        const isLast = idx === nCols - 1;
        if (isLast) {
          inner += `<path d="M ${cx} ${y0} L ${cx + dataW - 12} ${y0} Q ${cx + dataW} ${y0} ${cx + dataW} ${y0 + 12} L ${cx + dataW} ${y0 + rowH * 2 - 12} Q ${cx + dataW} ${y0 + rowH * 2} ${cx + dataW - 12} ${y0 + rowH * 2} L ${cx} ${y0 + rowH * 2} Z" fill="${C.goldFill}" opacity="0.65"/>`;
        } else {
          inner += `<rect x="${cx}" y="${y0}" width="${dataW}" height="${rowH * 2}" fill="${C.goldFill}" opacity="0.65"/>`;
        }
      }
    });

    // Grid lines
    inner += `<line x1="${x0}" y1="${y0 + rowH}" x2="${x0 + totalW}" y2="${y0 + rowH}" stroke="${C.tealStroke}" stroke-width="1.8"/>`;
    inner += `<line x1="${x0 + headW}" y1="${y0}" x2="${x0 + headW}" y2="${y0 + rowH * 2}" stroke="${C.tealStroke}" stroke-width="1.8"/>`;
    for (let i = 1; i < nCols; i += 1) {
      const lx = x0 + headW + i * dataW;
      inner += `<line x1="${lx}" y1="${y0}" x2="${lx}" y2="${y0 + rowH * 2}" stroke="${C.border}" stroke-width="1.5"/>`;
    }

    // Labels
    inner += lbl(x0 + headW / 2, y0 + rowH / 2, headerX, { size: 12, fill: C.tealStroke });
    inner += lbl(x0 + headW / 2, y0 + rowH * 1.5, headerY, { size: 12, fill: C.tealStroke });
    cols.forEach((c, idx) => {
      const cx = x0 + headW + (idx + 0.5) * dataW;
      inner += lbl(cx, y0 + rowH / 2, c.x, { size: c.x.length >= 3 ? 12.5 : 14, fill: C.text });
      inner += lbl(cx, y0 + rowH * 1.5, c.isQ ? "?" : c.y, {
        size: c.isQ ? 17 : (c.y.length >= 3 ? 12.5 : 14),
        fill: c.isQ ? C.coral : C.tealStroke
      });
    });

    // Bottom formula / hint pill
    if (askRule) {
      inner += `<rect x="82" y="142" width="196" height="26" rx="13" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.6"/>`;
      inner += lbl(180, 155, "搵出輸入同輸出嘅關係公式 ?", { size: 11.5, fill: C.coral });
    } else {
      inner += lbl(180, 152, "先睇相鄰輸出每次加／減幾多", { size: 11.8, fill: C.textSoft });
    }
    return wrapSvg(inner, 360, 182, "", "輸入輸出數表參考圖");
  }

  function drawMatchstickLine(x1, y1, x2, y2) {
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#b87d3b" stroke-width="3.2" stroke-linecap="round"/>` +
           `<circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="2.6" fill="${C.coral}"/>`;
  }

  function drawMatchstickShape(kind, count, cx, cy) {
    let out = "";
    if (kind === "正方形") {
      const s = count === 3 ? 18 : 22;
      const sx = cx - (count * s) / 2;
      const sy = cy - s / 2;
      for (let i = 0; i < count; i += 1) {
        const x = sx + i * s;
        out += drawMatchstickLine(x, sy, x + s, sy);
        out += drawMatchstickLine(x, sy + s, x + s, sy + s);
        out += drawMatchstickLine(x + s, sy, x + s, sy + s);
      }
      out += drawMatchstickLine(sx, sy, sx, sy + s);
      return out;
    }
    if (kind === "三角形") {
      const s = count === 3 ? 20 : 24;
      const h = s * 0.86;
      const sx = cx - ((count + 1) * (s / 2)) / 2;
      const yB = cy + h / 2;
      const yT = cy - h / 2;
      for (let i = 0; i < count; i += 1) {
        const x0 = sx + i * (s / 2);
        if (i % 2 === 0) {
          out += drawMatchstickLine(x0, yB, x0 + s / 2, yT);
          out += drawMatchstickLine(x0 + s / 2, yT, x0 + s, yB);
          out += drawMatchstickLine(x0, yB, x0 + s, yB);
        } else {
          out += drawMatchstickLine(x0, yT, x0 + s, yT);
          out += drawMatchstickLine(x0, yT, x0 + s / 2, yB);
          out += drawMatchstickLine(x0 + s / 2, yB, x0 + s, yT);
        }
      }
      return out;
    }
    if (kind === "五邊形") {
      const w = count === 3 ? 18 : 22;
      const sx = cx - (count * w) / 2;
      const yMid = cy - 4;
      const yBot = cy + 12;
      const yTop = cy - 16;
      for (let i = 0; i < count; i += 1) {
        const x = sx + i * w;
        out += drawMatchstickLine(x, yMid, x + w / 2, yTop);
        out += drawMatchstickLine(x + w / 2, yTop, x + w, yMid);
        out += drawMatchstickLine(x + w, yMid, x + w, yBot);
        out += drawMatchstickLine(x, yBot, x + w, yBot);
      }
      out += drawMatchstickLine(sx, yMid, sx, yBot);
      return out;
    }
    if (kind === "六邊形") {
      const w = count === 3 ? 17 : 20;
      const sx = cx - (count * w) / 2;
      const yT1 = cy - 16;
      const yT2 = cy - 8;
      const yB1 = cy + 8;
      const yB2 = cy + 16;
      for (let i = 0; i < count; i += 1) {
        const x = sx + i * w;
        out += drawMatchstickLine(x, yT2, x + w / 2, yT1);
        out += drawMatchstickLine(x + w / 2, yT1, x + w, yT2);
        out += drawMatchstickLine(x + w, yT2, x + w, yB1);
        out += drawMatchstickLine(x + w, yB1, x + w / 2, yB2);
        out += drawMatchstickLine(x + w / 2, yB2, x, yB1);
      }
      out += drawMatchstickLine(sx, yT2, sx, yB1);
      return out;
    }
    if (kind === "梯形") {
      const w = count === 3 ? 19 : 23;
      const sx = cx - (count * w) / 2;
      const yTop = cy - 10;
      const yBot = cy + 10;
      for (let i = 0; i < count; i += 1) {
        const x = sx + i * w;
        out += drawMatchstickLine(x + 3, yTop, x + w - 3, yTop);
        out += drawMatchstickLine(x, yBot, x + w, yBot);
        out += drawMatchstickLine(x + w - 3, yTop, x + w, yBot);
      }
      out += drawMatchstickLine(sx + 3, yTop, sx, yBot);
      return out;
    }
    // 十字花紋 (chain of + crosses)
    const arm = count === 3 ? 9 : 11;
    const step = arm * 2;
    const sx = cx - (count * step) / 2 + arm;
    for (let i = 0; i < count; i += 1) {
      const mx = sx + i * step;
      out += drawMatchstickLine(mx - arm, cy, mx + arm, cy);
      out += drawMatchstickLine(mx, cy - arm, mx, cy + arm);
    }
    return out;
  }

  function drawDotCluster(kind, n, cx, cy) {
    const shown = Math.min(n, 15);
    const cols = shown <= 3 ? shown : (shown <= 6 ? 3 : (shown <= 12 ? 4 : 5));
    const rows = Math.ceil(shown / cols);
    const step = cols >= 5 ? 9 : 11;
    const sx = cx - ((cols - 1) * step) / 2;
    const sy = cy - ((rows - 1) * step) / 2;
    let out = "";
    for (let i = 0; i < shown; i += 1) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = sx + c * step;
      const y = sy + r * step;
      if (kind === "積木") {
        out += `<rect x="${(x - 3.6).toFixed(1)}" y="${(y - 3.6).toFixed(1)}" width="7.2" height="7.2" rx="1.6" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.3"/>`;
      } else if (kind === "星星") {
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.6" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.3"/>`;
      } else {
        out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="${i % 2 === 0 ? C.tealFill : C.mintFill}" stroke="${C.tealStroke}" stroke-width="1.3"/>`;
      }
    }
    if (n > 15) {
      out += lbl(cx, cy + 20, "…", { size: 11, fill: C.textSoft });
    }
    return out;
  }

  function svgPatternGrowth({ isMatchstick, kind, counts, askStep, unitWord = "枝", titleText }) {
    const boxes = [
      { cx: 56, step: 1, val: counts[0] },
      { cx: 138, step: 2, val: counts[1] },
      { cx: 220, step: 3, val: counts[2] }
    ];
    let inner = "";
    if (titleText) inner += lbl(180, 22, titleText, { size: 12.2, fill: C.textSoft });

    boxes.forEach((b, idx) => {
      const bx = b.cx - 34;
      const by = 46;
      inner += `<rect x="${bx}" y="${by}" width="68" height="68" rx="12" fill="${C.white}" stroke="${C.border}" stroke-width="1.8"/>`;
      if (isMatchstick) {
        inner += drawMatchstickShape(kind, b.step, b.cx, by + 34);
      } else {
        inner += drawDotCluster(kind, b.val, b.cx, by + 32);
      }
      inner += lbl(b.cx, 128, `第 ${b.step} 幅`, { size: 11, fill: C.textSoft });
      inner += `<rect x="${b.cx - 28}" y="139" width="56" height="22" rx="11" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.5"/>`;
      inner += lbl(b.cx, 150, `${b.val} ${unitWord}`, { size: 11.2, fill: C.tealStroke });
      if (idx < 2) {
        inner += lbl(b.cx + 41, 80, "→", { size: 14, fill: C.goldStroke });
      }
    });

    // Ellipsis + target step '?'
    inner += lbl(268, 80, "…→", { size: 13, fill: C.coral });
    inner += `<rect x="284" y="46" width="60" height="68" rx="12" fill="${C.goldFill}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 3"/>`;
    inner += lbl(314, 80, "?", { size: 24, fill: C.coral });
    inner += lbl(314, 128, `第 ${askStep} 幅`, { size: 11, fill: C.coral });
    inner += `<rect x="286" y="139" width="56" height="22" rx="11" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.5"/>`;
    inner += lbl(314, 150, `? ${unitWord}`, { size: 11.2, fill: C.coral });

    return wrapSvg(inner, 360, 184, "", isMatchstick ? "火柴棒規律參考圖" : "圖案生長規律參考圖");
  }

  function svgBarModel({ row1Label, row1Units = 1, row1Val = "", row2Label, row2Units = 1, row2ExtraLabel = "", row2Val = "", totalLabel = "", diffLabel = "", titleText = "線段圖幫你諗", bottomHint = "" }) {
    let inner = "";
    if (titleText) inner += lbl(180, 20, titleText, { size: 12.2, fill: C.textSoft });

    const x0 = 84;
    const maxW = totalLabel ? 196 : 242;
    const maxUnits = Math.max(row1Units, row2Units, 1);
    const unitW = maxUnits <= 6 ? Math.min(48, maxW / maxUnits) : maxW / maxUnits;
    const r1Y = 48;
    const r2Y = 92;
    const barH = 30;

    // Row 1
    inner += lbl(x0 - 10, r1Y + barH / 2, row1Label, { size: 12.2, fill: C.text, anchor: "end" });
    const r1W = row1Units === 1 && row2ExtraLabel ? Math.min(118, maxW * 0.52) : (row1Units * unitW);
    inner += `<rect x="${x0}" y="${r1Y}" width="${r1W.toFixed(1)}" height="${barH}" rx="7" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.1"/>`;
    inner += lbl(x0 + r1W / 2, r1Y + barH / 2, row1Val || "1 份", { size: 11.2, fill: C.tealStroke });

    // Row 2
    inner += lbl(x0 - 10, r2Y + barH / 2, row2Label, { size: 12.2, fill: C.text, anchor: "end" });
    if (row2ExtraLabel) {
      // Comparison bar: same base + extra segment
      const extW = Math.min(112, maxW - r1W);
      inner += `<rect x="${x0}" y="${r2Y}" width="${r1W.toFixed(1)}" height="${barH}" rx="7" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.1"/>`;
      inner += lbl(x0 + r1W / 2, r2Y + barH / 2, row1Val, { size: 11.2, fill: C.tealStroke });
      inner += `<rect x="${(x0 + r1W + 3).toFixed(1)}" y="${r2Y}" width="${extW.toFixed(1)}" height="${barH}" rx="7" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.1" stroke-dasharray="5 3"/>`;
      inner += lbl(x0 + r1W + 3 + extW / 2, r2Y + barH / 2, row2ExtraLabel, { size: 11.2, fill: C.goldStroke });
      // Dashed alignment guide
      inner += `<line x1="${(x0 + r1W).toFixed(1)}" y1="${r1Y + barH + 2}" x2="${(x0 + r1W).toFixed(1)}" y2="${r2Y - 2}" stroke="${C.border}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
      if (row2Val) inner += lbl(x0 + (r1W + extW) / 2, r2Y + barH + 18, row2Val, { size: 11.5, fill: C.coral });
    } else {
      // Multiple units bar — label each cell cleanly to avoid crossing borders or dashed guides
      if (row2Units <= 6) {
        const segText = unitW >= 38 ? "1 份" : "1";
        for (let i = 0; i < row2Units; i += 1) {
          const bx = x0 + i * unitW;
          const bw = unitW - 3;
          const isExtra = i >= row1Units && Boolean(diffLabel);
          inner += `<rect x="${bx.toFixed(1)}" y="${r2Y}" width="${bw.toFixed(1)}" height="${barH}" rx="6" fill="${isExtra ? C.goldFill : C.mintFill}" stroke="${isExtra ? C.goldStroke : C.mintStroke}" stroke-width="2"/>`;
          inner += lbl((bx + bw / 2).toFixed(1), r2Y + barH / 2, segText, { size: unitW >= 38 ? 10.5 : 11, fill: isExtra ? C.goldStroke : C.mintStroke });
        }
      } else {
        const bw = row2Units * unitW;
        inner += `<rect x="${x0}" y="${r2Y}" width="${bw.toFixed(1)}" height="${barH}" rx="7" fill="${C.mintFill}" stroke="${C.mintStroke}" stroke-width="2.1"/>`;
        inner += lbl(x0 + bw / 2, r2Y + barH / 2, row2Val || `${row2Units} 份`, { size: 11.5, fill: C.mintStroke });
      }
    }

    // Total right brace
    if (totalLabel) {
      const bx = x0 + (row2ExtraLabel ? Math.min(maxW, r1W + Math.min(112, maxW - r1W) + 6) : row2Units * unitW) + 10;
      inner += `<path d="M ${bx} ${r1Y + 2} Q ${bx + 12} ${r1Y + 2} ${bx + 12} ${(r1Y + r2Y + barH) / 2} Q ${bx + 12} ${r2Y + barH - 2} ${bx} ${r2Y + barH - 2}" fill="none" stroke="${C.coral}" stroke-width="2.2"/>`;
      inner += lbl(bx + 17, (r1Y + r2Y + barH) / 2, totalLabel, { size: 12, fill: C.coral, anchor: "start" });
    }

    // Difference bracket underneath extra units (placed cleanly above bottomHint)
    if (diffLabel) {
      const dx1 = x0 + row1Units * unitW;
      const dx2 = x0 + row2Units * unitW - 3;
      const dy = r2Y + barH + 9;
      inner += `<line x1="${(dx1 - 1.5).toFixed(1)}" y1="${r1Y + barH + 2}" x2="${(dx1 - 1.5).toFixed(1)}" y2="${r2Y - 2}" stroke="${C.coral}" stroke-width="1.6" stroke-dasharray="3 3"/>`;
      inner += `<path d="M ${dx1.toFixed(1)} ${dy - 3} L ${dx1.toFixed(1)} ${dy} L ${dx2.toFixed(1)} ${dy} L ${dx2.toFixed(1)} ${dy - 3}" fill="none" stroke="${C.coral}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
      inner += lbl(((dx1 + dx2) / 2).toFixed(1), dy + 13, diffLabel, { size: 11.8, fill: C.coral });
    }

    if (bottomHint) {
      inner += `<rect x="70" y="164" width="220" height="24" rx="12" fill="${C.white}" stroke="${C.border}" stroke-width="1.5"/>`;
      inner += lbl(180, 176, bottomHint, { size: 11, fill: C.textSoft });
    }
    return wrapSvg(inner, 360, 200, "", "線段圖參考");
  }

  function svgAgeTimeline({ childName = "仔女", childAge, dadAge, mult }) {
    const diff = dadAge - childAge;
    let inner = "";
    inner += lbl(180, 21, "年齡問題秘訣：兩人年齡差永遠不變！", { size: 12, fill: C.textSoft });

    // Card 1: This year
    inner += `<rect x="26" y="38" width="308" height="44" rx="13" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2"/>`;
    inner += lbl(70, 60, "今年", { size: 12.5, fill: C.tealStroke });
    inner += lbl(192, 60, `${childName} ${childAge} 歲　｜　爸爸 ${dadAge} 歲`, { size: 12.8, fill: C.text });

    // Down arrow with constant diff badge (generous gap above & below)
    inner += `<line x1="180" y1="82" x2="180" y2="115" stroke="${C.coral}" stroke-width="2" stroke-dasharray="3 3"/>`;
    inner += `<rect x="114" y="88" width="132" height="21" rx="10.5" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.5"/>`;
    inner += lbl(180, 98.5, `相差 ${diff} 歲（不變）`, { size: 10.8, fill: C.coral });

    // Card 2: ? years later
    inner += `<rect x="26" y="115" width="308" height="44" rx="13" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2" stroke-dasharray="5 3"/>`;
    inner += lbl(70, 137, "? 年後", { size: 12.5, fill: C.coral });
    inner += lbl(194, 137, `爸爸 = ${childName} × ${mult} 倍`, { size: 13, fill: C.text });

    inner += lbl(180, 175, `相差 ${diff} 歲 = (${mult} − 1) 份`, { size: 11.2, fill: C.textSoft });
    return wrapSvg(inner, 360, 194, "", "年齡倍數參考圖");
  }

  function svgSurplusDeficit({ per1, extra, per2, shortAmt }) {
    let inner = "";
    inner += lbl(180, 22, "盈虧分物：比較兩種分法嘅差額", { size: 12.2, fill: C.textSoft });

    // Plan 1
    inner += `<rect x="26" y="42" width="308" height="44" rx="13" fill="${C.mintFill}" stroke="${C.mintStroke}" stroke-width="2"/>`;
    inner += lbl(52, 64, "①", { size: 14, fill: C.mintStroke });
    inner += lbl(154, 64, `每人分 ${per1} 張`, { size: 13.5, fill: C.text });
    inner += `<rect x="236" y="51" width="84" height="26" rx="13" fill="${C.white}" stroke="${C.mintStroke}" stroke-width="1.6"/>`;
    inner += lbl(278, 64, `多 ${extra} 張`, { size: 12, fill: C.mintStroke });

    // Plan 2
    inner += `<rect x="26" y="96" width="308" height="44" rx="13" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="2"/>`;
    inner += lbl(52, 118, "②", { size: 14, fill: C.coral });
    inner += lbl(154, 118, `每人分 ${per2} 張`, { size: 13.5, fill: C.text });
    inner += `<rect x="236" y="105" width="84" height="26" rx="13" fill="${C.white}" stroke="${C.coral}" stroke-width="1.6"/>`;
    inner += lbl(278, 118, `少 ${shortAmt} 張`, { size: 12, fill: C.coral });

    // Hint bar
    inner += `<rect x="52" y="150" width="256" height="26" rx="13" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.6"/>`;
    inner += lbl(180, 163, `每人差 ${per2 - per1} 張 ｜ 總共差 ${extra} + ${shortAmt} 張`, { size: 11.4, fill: C.text });
    return wrapSvg(inner, 360, 188, "", "盈虧分物參考圖");
  }

  function makeRepeatedVarChips(k, varLabel) {
    const count = Number(k) || 1;
    if (count <= 4) {
      return Array.from({ length: count }, () => ({ text: varLabel, unknown: true, w: 30 }));
    }
    return [{ text: `${count}${varLabel}`, unknown: true, w: 54 }];
  }

  function parseIoPairs(stem) {
    const pairs = [...stem.matchAll(/(\d+)\s*→\s*(\d+|[？?])/g)].map((m) => [m[1], m[2]]);
    return pairs;
  }

  function buildAlgebraSvg(q) {
    const stem = String(q.stem || "");
    const tag = String(q.topic_tag || "");
    const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));

    /* --- 1. Function / Rule Machines --- */
    if (tag === "神奇數字機") {
      const rm = stem.match(/「([+−×÷])\s*(\d+)」/);
      if (rm) {
        const isRev = stem.includes("輸出結果係");
        const val = nums[nums.length - 1];
        return svgFunctionMachine({
          rules: [`${rm[1]} ${rm[2]}`],
          inputText: isRev ? "?" : String(val),
          outputText: isRev ? String(val) : "?",
          isReverse: isRev,
          titleText: isRev ? "神奇數字機：逆推原本輸入" : "神奇數字機：輸入 → 輸出"
        });
      }
    }

    if (tag === "雙步數字機" || tag === "逆推數字機") {
      const rm = stem.match(/「先\s*([+−×÷])\s*(\d+)，再\s*([+−×÷])\s*(\d+)」/);
      if (rm) {
        const outVal = nums[nums.length - 1];
        return svgFunctionMachine({
          rules: [`${rm[1]}${rm[2]}`, `${rm[3]}${rm[4]}`],
          inputText: "?",
          outputText: String(outVal),
          isReverse: true,
          titleText: `${tag}：由輸出逆推最初輸入`
        });
      }
    }

    /* --- 2. Input–Output Tables & Formulas --- */
    if (tag === "數表找規律") {
      const pairs = parseIoPairs(stem);
      if (pairs.length >= 3) {
        const targetM = stem.match(/當輸入係\s*(\d+)/);
        return svgIoTable({
          pairs,
          targetX: targetM ? targetM[1] : null,
          askRule: false,
          titleText: "數表找規律：輸入 → 輸出"
        });
      }
    }

    if (tag === "函數表找公式") {
      const pairs = parseIoPairs(stem);
      if (pairs.length >= 3) {
        const isNth = stem.includes("第 n 項");
        return svgIoTable({
          pairs,
          targetX: null,
          askRule: true,
          headerX: isNth ? "項數 n" : "輸入 x",
          headerY: isNth ? "數值" : "輸出 y",
          titleText: isNth ? "找出第 n 項嘅通項公式" : "找出 x 同 y 嘅函數公式"
        });
      }
    }

    if (tag === "通項預測應用") {
      const pairs = parseIoPairs(stem);
      const targetM = stem.match(/當 n = (\d+)/);
      if (pairs.length >= 3 && targetM) {
        return svgIoTable({
          pairs,
          targetX: targetM[1],
          askRule: false,
          headerX: "輸入 n",
          headerY: "輸出",
          titleText: `用通項規律預測 n = ${targetM[1]}`
        });
      }
    }

    /* --- 3. Growth & Matchstick Patterns --- */
    if (tag === "圖案生長規律" && nums.length >= 7) {
      const kind = stem.includes("積木") ? "積木" : (stem.includes("星星") ? "星星" : "圓點");
      const unitM = stem.match(/第 1 幅有 \d+ (個|塊|粒)/);
      return svgPatternGrowth({
        isMatchstick: false,
        kind,
        counts: [nums[1], nums[3], nums[5]],
        askStep: nums[6],
        unitWord: unitM ? unitM[1] : "個",
        titleText: "觀察圖案點樣一幅一幅增加"
      });
    }

    if (tag === "火柴棒規律" && nums.length >= 7) {
      const shapeM = stem.match(/相連嘅(正方形|三角形|五邊形|六邊形|梯形|十字花紋)/);
      const kind = shapeM ? shapeM[1] : "正方形";
      return svgPatternGrowth({
        isMatchstick: true,
        kind,
        counts: [nums[1], nums[3], nums[5]],
        askStep: nums[6],
        unitWord: "枝",
        titleText: `相連嘅${kind}・觀察每次多咗幾多枝`
      });
    }

    /* --- 4. Rich Sequences --- */
    if (["數列規律填數", "數列跳跳珠", "平方數規律", "相加數列規律", "間隔變化數列"].includes(tag)) {
      const m = stem.match(/[：:]([^，。]+)$/);
      if (m) {
        const parts = m[1].split("、").map((s) => s.trim()).filter(Boolean);
        if (parts.length >= 3) {
          const title = tag === "平方數規律"
            ? "觀察平方數規律（n × n）"
            : tag === "相加數列規律"
              ? "每一項 = 前兩項相加"
              : tag === "間隔變化數列"
                ? "觀察相鄰數字相差點樣變"
                : stem.includes("倍數")
                  ? "觀察倍數變化規律"
                  : stem.includes("倒數")
                    ? "倒數跳數：每次減幾多？"
                    : "觀察跳數規律";
          return svgSequenceTrack(parts, title);
        }
      }
    }

    /* --- 5. HK Bar-Model & Classic Word Problems --- */
    if (tag === "線段圖故事題" && nums.length >= 2) {
      if (stem.includes("今年")) {
        const nameM = stem.match(/^([^今年]{2,4})今年/);
        const relM = stem.match(/(媽媽|爸爸|哥哥|姐姐)比/);
        const rel = relM ? relM[1] : "家人";
        return svgBarModel({
          row1Label: nameM ? nameM[1] : "原本",
          row1Units: 1,
          row1Val: `${nums[0]} 歲`,
          row2Label: rel,
          row2Units: 1,
          row2ExtraLabel: `大 ${nums[1]} 歲`,
          row2Val: `${rel}今年幾多歲？`,
          titleText: "線段圖：比較兩人年齡"
        });
      }
      const nameM = stem.match(/^([^有]{2,4})有/);
      const unitM = stem.match(/多 \d+ (枚|張|粒|本|個)/);
      const u = unitM ? unitM[1] : "";
      return svgBarModel({
        row1Label: nameM ? nameM[1] : "主角",
        row1Units: 1,
        row1Val: `${nums[0]} ${u}`.trim(),
        row2Label: "弟弟",
        row2Units: 1,
        row2ExtraLabel: `+${nums[1]} ${u}`.trim(),
        totalLabel: "共 ?",
        titleText: "線段圖：先求弟弟，再加埋兩人總數"
      });
    }

    if (tag === "和倍線段圖應用" && nums.length >= 2) {
      const k = nums[1];
      const nameM = stem.match(/^([^同]{2,4})同妹妹/);
      return svgBarModel({
        row1Label: "妹妹",
        row1Units: 1,
        row1Val: "1 份 (?)",
        row2Label: nameM ? nameM[1] : "主角",
        row2Units: k,
        row2Val: `${k} 份`,
        totalLabel: `共 ${nums[0]}`,
        titleText: `和倍問題：合共有 1 + ${k} = ${k + 1} 份`,
        bottomHint: "先將總數平均分畀總份數！"
      });
    }

    if (tag === "差倍線段圖應用" && nums.length >= 2) {
      const k = nums[0];
      const nameM = stem.match(/係([^嘅]{2,4})嘅/);
      return svgBarModel({
        row1Label: nameM ? nameM[1] : "主角",
        row1Units: 1,
        row1Val: "1 份 (?)",
        row2Label: "哥哥",
        row2Units: k,
        row2Val: `${k} 份`,
        diffLabel: `多 ${nums[1]}`,
        titleText: `差倍問題：多出 ${k} − 1 = ${k - 1} 份`,
        bottomHint: "將相差嘅數量除以多出嘅份數！"
      });
    }

    if (tag === "年齡倍數應用" && nums.length >= 3) {
      const nameM = stem.match(/^([^今年]{2,4})今年/);
      return svgAgeTimeline({
        childName: nameM ? nameM[1] : "仔女",
        childAge: nums[0],
        dadAge: nums[1],
        mult: nums[2]
      });
    }

    if (tag === "盈虧分物問題" && nums.length >= 4) {
      return svgSurplusDeficit({
        per1: nums[0],
        extra: nums[1],
        per2: nums[2],
        shortAmt: nums[3]
      });
    }

    if (tag === "雞兔同籠問題" && nums.length >= 2) {
      const ask = stem.includes("請問雞") ? "求：雞有幾多隻？" : "求：兔有幾多隻？";
      return svgDualBalance({
        line1: `雞 + 兔 = ${nums[0]} 隻`,
        line2: `2×雞 + 4×兔 = ${nums[1]} 隻腳`,
        askText: `${ask}（假設法試下！）`,
        titleText: "雞兔同籠線索卡"
      });
    }

    if (tag === "單車與三輪車問題" && nums.length >= 2) {
      const ask = stem.includes("兩輪單車有幾多") ? "求：單車有幾多架？" : "求：三輪車有幾多架？";
      return svgDualBalance({
        line1: `單車 + 三輪車 = ${nums[0]} 架`,
        line2: `2×單車 + 3×三輪車 = ${nums[1]} 個轆`,
        askText: `${ask}（假設法試下！）`,
        titleText: "車轆問題線索卡"
      });
    }

    if (tag === "雙變數代入求值") {
      const m = stem.match(/已知 x = (\d+)，y = (\d+)，求 (.+?) 嘅值/);
      if (m) {
        return svgDualBalance({
          line1: `x = ${m[1]}，y = ${m[2]}`,
          line2: `${m[3]} = ?`,
          askText: "將 x 同 y 分別代入數字再計！",
          titleText: "雙變數代入小卡"
        });
      }
    }

    if (tag === "代數式代入求值") {
      const m = stem.match(/當 ([a-z]) = (\d+) 時，求(?:代數式)?\s*(\d+)([a-z]) ([+−]) (\d+)/);
      if (m) {
        return svgDualBalance({
          line1: `${m[1]} = ${m[2]}`,
          line2: `${m[3]}${m[4]} ${m[5]} ${m[6]} = ?`,
          askText: `把 ${m[1]} 換成 ${m[2]} 再計算！`,
          titleText: "代數代入小卡"
        });
      }
    }

    /* --- 6. Curated Balance Scale & Symbol Substitution (~10%) --- */
    if (tag === "天平加減求未知" && nums.length >= 2) {
      return svgBalanceScale({
        leftChips: [{ text: "□", unknown: true, w: 36 }, { text: `+ ${nums[0]}` }],
        rightChips: [{ text: `${nums[1]}` }],
        titleText: "天平平衡：□ + " + nums[0] + " = " + nums[1]
      });
    }

    if (tag === "天平倍數求未知" && nums.length >= 2) {
      return svgBalanceScale({
        leftChips: makeRepeatedVarChips(nums[0], "□"),
        rightChips: [{ text: `${nums[1]} 克` }],
        titleText: `左盤有 ${nums[0]} 個相同砝碼`
      });
    }

    if (tag === "天平兩邊相等" && nums.length >= 3) {
      return svgBalanceScale({
        leftChips: [{ text: `${nums[0]}` }, { text: `+ ${nums[1]}` }],
        rightChips: [{ text: `${nums[2]}` }, { text: "□", unknown: true, w: 36 }],
        titleText: "天平平衡：左右兩盤相等"
      });
    }

    if (tag === "天平兩步平衡") {
      const m = stem.match(/左盤有 (\d+) 個相同嘅 ([a-z]) 砝碼加 (\d+) 克，右盤總共重 (\d+) 克/);
      if (m) {
        return svgBalanceScale({
          leftChips: [...makeRepeatedVarChips(Number(m[1]), m[2]), { text: `+ ${m[3]}` }],
          rightChips: [{ text: `${m[4]} 克` }],
          titleText: `列式：${m[1]}${m[2]} + ${m[3]} = ${m[4]}`
        });
      }
    }

    if (tag === "雙邊未知數天平") {
      const m = stem.match(/左盤係 (\d+)([a-z]) \+ (\d+)，右盤係 (\d*)([a-z]) \+ (\d+)/);
      if (m) {
        const a = Number(m[1]), v = m[2], b = Number(m[3]), c = m[4] ? Number(m[4]) : 1, d = Number(m[6]);
        return svgBalanceScale({
          leftChips: [{ text: `${a}${v}`, unknown: true }, { text: `+ ${b}` }],
          rightChips: [{ text: c === 1 ? v : `${c}${v}`, unknown: true }, { text: `+ ${d}` }],
          titleText: "兩邊都有未知數，可以同時拿走一樣嘅！"
        });
      }
    }

    if (tag === "兩步一元一次方程") {
      const m = stem.match(/(\d+)([a-z])\s*([+−])\s*(\d+)\s*=\s*(\d+)/);
      if (m) {
        return svgBalanceScale({
          leftChips: [{ text: `${m[1]}${m[2]}`, unknown: true }, { text: `${m[3]} ${m[4]}` }],
          rightChips: [{ text: m[5] }],
          titleText: `天平平衡方程：求 ${m[2]}`
        });
      }
    }

    if (tag === "括號簡易方程") {
      const m = stem.match(/(\d+)\(([a-z])\s*([+−])\s*(\d+)\)\s*=\s*(\d+)/);
      if (m) {
        return svgBalanceScale({
          leftChips: [{ text: `${m[1]}(${m[2]} ${m[3]} ${m[4]})`, unknown: true, w: 86 }],
          rightChips: [{ text: m[5] }],
          titleText: `兩邊先除以 ${m[1]} 試下！`
        });
      }
    }

    if (tag === "分數係數簡易方程") {
      const m = stem.match(/([a-z])\/(\d+)\s*\+\s*(\d+)\s*=\s*(\d+)/);
      if (m) {
        return svgBalanceScale({
          leftChips: [{ text: `${m[1]}/${m[2]}`, unknown: true }, { text: `+ ${m[3]}` }],
          rightChips: [{ text: m[4] }],
          titleText: `先減去 ${m[3]}，再乘以 ${m[2]}`
        });
      }
    }

    if (tag === "簡易加減方程") {
      const m = stem.match(/([a-z])\s*([+−])\s*(\d+)\s*=\s*(\d+)/);
      if (m) {
        return svgBalanceScale({
          leftChips: [{ text: m[1], unknown: true, w: 34 }, { text: `${m[2]} ${m[3]}` }],
          rightChips: [{ text: m[4] }],
          titleText: `天平平衡：求 ${m[1]}`
        });
      }
    }

    if (tag === "簡易乘除方程") {
      const mul = stem.match(/(\d+)([a-z])\s*=\s*(\d+)/);
      if (mul) {
        return svgBalanceScale({
          leftChips: makeRepeatedVarChips(Number(mul[1]), mul[2]),
          rightChips: [{ text: mul[3] }],
          titleText: `天平平衡：${mul[1]}${mul[2]} = ${mul[3]}`
        });
      }
      const div = stem.match(/([a-z])\s*÷\s*(\d+)\s*=\s*(\d+)/);
      if (div) {
        return svgBalanceScale({
          leftChips: [{ text: `${div[1]} ÷ ${div[2]}`, unknown: true, w: 68 }],
          rightChips: [{ text: div[3] }],
          titleText: `兩邊同時乘以 ${div[2]}`
        });
      }
    }

    if (tag === "簡易算式求未知數") {
      const vm = stem.match(/設原有 ([a-z])/);
      const v = vm ? vm[1] : "x";
      if (nums.length >= 2) {
        return svgBalanceScale({
          leftChips: [{ text: v, unknown: true, w: 34 }, { text: `+ ${nums[0]}` }],
          rightChips: [{ text: `${nums[1]}` }],
          titleText: `列成天平方程：${v} + ${nums[0]} = ${nums[1]}`
        });
      }
    }

    if (tag === "一元一次方程應用" || tag === "一元一次簡易方程") {
      const vm = stem.match(/\$([a-z])/);
      const v = vm ? vm[1] : "y";
      if (nums.length >= 3) {
        return svgBalanceScale({
          leftChips: [{ text: `${nums[0]}${v}`, unknown: true }, { text: `+ ${nums[1]}` }],
          rightChips: [{ text: `$${nums[2]}` }],
          titleText: `列方程：${nums[0]}${v} + ${nums[1]} = ${nums[2]}`
        });
      }
    }

    if (tag === "減法求未知數" && nums.length >= 2) {
      if (stem.includes("拎走咗")) {
        return svgBalanceScale({
          leftChips: [{ text: "□", unknown: true, w: 34 }, { text: `− ${nums[0]}` }],
          rightChips: [{ text: `${nums[1]}` }],
          titleText: `□ − ${nums[0]} = ${nums[1]}`
        });
      }
      return svgBalanceScale({
        leftChips: [{ text: `${nums[0]}` }, { text: "− □", unknown: true, w: 46 }],
        rightChips: [{ text: `${nums[1]}` }],
        titleText: `${nums[0]} − □ = ${nums[1]}`
      });
    }

    if (tag === "圖形規律與填數") {
      const m = stem.match(/如果 (\S+) \+ (\S+) = (\d+)，而且 (\S+) \+ (\S+) = (\d+)，咁 (\S+) 代表幾多/);
      if (m) {
        return svgDualBalance({
          line1: `${m[1]} + ${m[2]} = ${m[3]}`,
          line2: `${m[4]} + ${m[5]} = ${m[6]}`,
          askText: `求 ${m[7]} = ?`
        });
      }
    }

    if (tag === "雙變數天平代換") {
      const m = stem.match(/[：:]\s*(\S+) \+ (\S+) = (\d+)，而 (\S+) \+ (\S+) \+ (\S+) = (\d+)。請問 (\S+) 代表幾多/);
      if (m) {
        return svgDualBalance({
          line1: `${m[1]} + ${m[2]} = ${m[3]}`,
          line2: `${m[4]} + ${m[5]} + ${m[6]} = ${m[7]}`,
          askText: `兩式相減，先搵出多出嚟嗰粒！求 ${m[8]} = ?`
        });
      }
    }

    return "";
  }

  /* ---------- Measure Island SVG Renderers (Clock, Ruler, Circle, Jug, Scale, Timeline, Speed, Tank) ---------- */

  function svgAnalogClock({ hour, minute, sideTitle = "", sideMain = "", sideSub = "", titleText = "觀察時針同分針嘅位置" }) {
    const hasSide = Boolean(sideMain || sideTitle);
    const cx = hasSide ? 104 : 180;
    const cy = 104;
    const r = hasSide ? 56 : 62;
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    // Outer yarn bezel + cream face
    inner += `<circle cx="${cx}" cy="${cy}" r="${r + 6}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.6"/>`;
    inner += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.white}" stroke="${C.border}" stroke-width="1.6"/>`;

    // 12 hour ticks & numerals
    for (let i = 0; i < 12; i += 1) {
      const ang = ((i * 30) - 90) * (Math.PI / 180);
      const isMajor = i % 3 === 0;
      const x1 = cx + Math.cos(ang) * (r - 2);
      const y1 = cy + Math.sin(ang) * (r - 2);
      const x2 = cx + Math.cos(ang) * (r - (isMajor ? 9 : 5));
      const y2 = cy + Math.sin(ang) * (r - (isMajor ? 9 : 5));
      inner += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${isMajor ? C.tealStroke : C.border}" stroke-width="${isMajor ? 2.4 : 1.5}" stroke-linecap="round"/>`;
      if (isMajor) {
        const nx = cx + Math.cos(ang) * (r - 17);
        const ny = cy + Math.sin(ang) * (r - 17);
        inner += lbl(nx.toFixed(1), ny.toFixed(1), i === 0 ? "12" : String(i), { size: hasSide ? 11.2 : 12.2, fill: C.text });
      }
    }

    // Hour & Minute hands (accurate interpolation, stops cleanly before numerals)
    const hVal = (hour % 12) + (minute / 60);
    const hAng = (hVal * 30 - 90) * (Math.PI / 180);
    const mAng = (minute * 6 - 90) * (Math.PI / 180);
    const hx = cx + Math.cos(hAng) * (r * 0.38);
    const hy = cy + Math.sin(hAng) * (r * 0.38);
    const mx = cx + Math.cos(mAng) * (r * 0.55);
    const my = cy + Math.sin(mAng) * (r * 0.55);
    inner += `<line x1="${cx}" y1="${cy}" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="${C.text}" stroke-width="4.2" stroke-linecap="round"/>`;
    inner += `<line x1="${cx}" y1="${cy}" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="${C.coral}" stroke-width="2.8" stroke-linecap="round"/>`;
    inner += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2"/>`;

    // Optional right-hand info card
    if (hasSide) {
      inner += `<rect x="184" y="54" width="152" height="100" rx="14" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2"/>`;
      if (sideTitle) inner += lbl(260, 74, sideTitle, { size: 12, fill: C.textSoft });
      if (sideMain) inner += lbl(260, 104, sideMain, { size: sideMain.length > 9 ? 13.5 : 16, fill: C.coral });
      if (sideSub) {
        inner += `<rect x="198" y="122" width="124" height="22" rx="11" fill="${C.white}" stroke="${C.border}" stroke-width="1.4"/>`;
        inner += lbl(260, 133, sideSub, { size: 10.8, fill: C.text });
      }
    }
    return wrapSvg(inner, 360, 188, "", "鐘面參考圖");
  }

  function svgTimeline({ leftLabel, leftVal, midLabel, rightLabel, rightVal, showMidnight = false, titleText = "時間軸幫你睇清楚" }) {
    let inner = "";
    if (titleText) inner += lbl(180, 22, titleText, { size: 12.2, fill: C.textSoft });

    const y = 96;
    inner += `<line x1="62" y1="${y}" x2="298" y2="${y}" stroke="${C.tealStroke}" stroke-width="4" stroke-dasharray="7 5" stroke-linecap="round"/>`;
    inner += `<polygon points="292,${y - 6} 304,${y} 292,${y + 6}" fill="${C.tealStroke}"/>`;

    // Start node
    inner += `<circle cx="60" cy="${y}" r="14" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.6"/>`;
    inner += lbl(60, y - 30, leftLabel, { size: 11.5, fill: C.textSoft });
    inner += `<rect x="20" y="${y + 22}" width="80" height="26" rx="13" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.6"/>`;
    inner += lbl(60, y + 35, leftVal, { size: 12.5, fill: C.tealStroke });

    // Middle pill
    inner += `<rect x="112" y="${y - 38}" width="136" height="26" rx="13" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.6"/>`;
    inner += lbl(180, y - 25, midLabel, { size: 11.5, fill: C.coral });

    if (showMidnight) {
      inner += `<line x1="180" y1="${y - 8}" x2="180" y2="${y + 16}" stroke="${C.goldStroke}" stroke-width="2.2"/>`;
      inner += `<rect x="136" y="${y + 22}" width="88" height="24" rx="12" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.5"/>`;
      inner += lbl(180, y + 34, "24:00 午夜", { size: 10.8, fill: C.text });
    }

    // End node
    inner += `<circle cx="300" cy="${y}" r="14" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.6"/>`;
    inner += lbl(300, y - 30, rightLabel, { size: 11.5, fill: C.textSoft });
    inner += `<rect x="260" y="${y + 22}" width="80" height="26" rx="13" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.6"/>`;
    inner += lbl(300, y + 35, rightVal, { size: rightVal === "?" ? 15 : 12.5, fill: rightVal === "?" ? C.coral : C.text });

    return wrapSvg(inner, 360, 178, "", "時間軸參考圖");
  }

  function svgRuler({ startCm, endCm, maxCm = 12, barLabel = "", titleText = "對齊量度尺睇刻度" }) {
    const x0 = 26;
    const x1 = 334;
    const w = x1 - x0;
    const step = w / maxCm;
    const ry = 104;
    const rh = 42;
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    // Ruler body
    inner += `<rect x="${x0 - 8}" y="${ry}" width="${w + 16}" height="${rh}" rx="8" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.2"/>`;
    for (let i = 0; i <= maxCm; i += 1) {
      const tx = x0 + i * step;
      inner += `<line x1="${tx.toFixed(1)}" y1="${ry}" x2="${tx.toFixed(1)}" y2="${ry + 14}" stroke="${C.text}" stroke-width="1.8"/>`;
      inner += lbl(tx.toFixed(1), ry + 28, String(i), { size: maxCm > 12 ? 9.5 : 10.5, fill: C.text });
      if (i < maxCm) {
        const mx = tx + step / 2;
        inner += `<line x1="${mx.toFixed(1)}" y1="${ry}" x2="${mx.toFixed(1)}" y2="${ry + 8}" stroke="${C.textSoft}" stroke-width="1.1"/>`;
      }
    }

    // Measured yarn ribbon above ruler
    const bx1 = x0 + startCm * step;
    const bx2 = x0 + endCm * step;
    const bw = Math.max(8, bx2 - bx1);
    inner += `<line x1="${bx1.toFixed(1)}" y1="84" x2="${bx1.toFixed(1)}" y2="${ry}" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    inner += `<line x1="${bx2.toFixed(1)}" y1="84" x2="${bx2.toFixed(1)}" y2="${ry}" stroke="${C.coral}" stroke-width="1.8" stroke-dasharray="4 3"/>`;
    inner += `<rect x="${bx1.toFixed(1)}" y="60" width="${bw.toFixed(1)}" height="24" rx="10" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.2"/>`;
    inner += lbl(((bx1 + bx2) / 2).toFixed(1), 72, barLabel || "? cm", { size: 11.8, fill: C.coral });

    inner += lbl(180, 166, startCm === 0 ? "由 0 刻度開始量度" : `⚠️ 起點喺 ${startCm} cm，記得用終點減起點！`, {
      size: 11.2,
      fill: startCm === 0 ? C.textSoft : C.coral
    });
    return wrapSvg(inner, 360, 186, "", "量度尺參考圖");
  }

  function svgRibbonConvert({ mainText, subText, cutText = "", bottomHint = "", titleText = "長度單位換算" }) {
    let inner = "";
    if (titleText) inner += lbl(180, 22, titleText, { size: 12.2, fill: C.textSoft });

    // Ruler strip at bottom
    inner += `<rect x="34" y="102" width="292" height="22" rx="6" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.8"/>`;
    for (let i = 0; i <= 10; i += 1) {
      const tx = 44 + i * 27.2;
      inner += `<line x1="${tx.toFixed(1)}" y1="102" x2="${tx.toFixed(1)}" y2="${i % 5 === 0 ? 115 : 110}" stroke="${C.text}" stroke-width="1.5"/>`;
    }

    if (cutText) {
      inner += `<rect x="34" y="54" width="194" height="36" rx="12" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.2"/>`;
      inner += lbl(131, 72, mainText, { size: 13.5, fill: C.tealStroke });
      inner += `<rect x="232" y="54" width="94" height="36" rx="12" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 3"/>`;
      inner += lbl(279, 72, cutText, { size: 12, fill: C.coral });
    } else {
      inner += `<rect x="44" y="54" width="272" height="36" rx="12" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.2"/>`;
      inner += lbl(180, 72, mainText, { size: 15, fill: C.tealStroke });
    }

    if (subText) inner += lbl(180, 146, subText, { size: 12.2, fill: C.coral });
    if (bottomHint) inner += lbl(180, 168, bottomHint, { size: 11.2, fill: C.textSoft });
    return wrapSvg(inner, 360, 186, "", "長度換算參考圖");
  }

  function svgCircleMeasure({ mode = "radius", labelText = "", badgeText = "", titleText = "", bottomHint = "" }) {
    const cx = 166;
    const cy = 104;
    const r = 56;
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12, fill: C.textSoft });

    if (mode === "semi-perim" || mode === "semi-area") {
      const sy = 128;
      const sr = 72;
      const scx = 176;
      const pathD = `M ${scx - sr} ${sy} A ${sr} ${sr} 0 0 1 ${scx + sr} ${sy} Z`;
      inner += `<path d="${pathD}" fill="${mode === "semi-area" ? C.mintFill : C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.8" stroke-linejoin="round"/>`;
      if (mode === "semi-perim") {
        // Emphasize flat diameter in coral so students don't forget +d
        inner += `<line x1="${scx - sr}" y1="${sy}" x2="${scx + sr}" y2="${sy}" stroke="${C.coral}" stroke-width="4" stroke-linecap="round"/>`;
        inner += lbl(scx, sy + 18, labelText, { size: 12.5, fill: C.coral });
        inner += lbl(scx, sy - sr - 12, "半條圓弧 = πd ÷ 2", { size: 11.2, fill: C.tealStroke });
      } else {
        inner += `<circle cx="${scx}" cy="${sy}" r="3.5" fill="${C.coral}"/>`;
        inner += `<line x1="${scx}" y1="${sy}" x2="${scx + sr}" y2="${sy}" stroke="${C.coral}" stroke-width="2.8"/>`;
        inner += lbl(scx + sr / 2, sy + 17, labelText, { size: 12.2, fill: C.coral });
      }
    } else if (mode === "square-circle") {
      const sqR = 46;
      const sqCy = 90;
      const sqCx = 180;
      const s = sqR * 2;
      inner += `<rect x="${sqCx - sqR}" y="${sqCy - sqR}" width="${s}" height="${s}" fill="${C.goldFill}" opacity="0.35" stroke="${C.goldStroke}" stroke-width="2.2" stroke-dasharray="5 3"/>`;
      inner += `<circle cx="${sqCx}" cy="${sqCy}" r="${sqR}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.6"/>`;
      inner += `<circle cx="${sqCx}" cy="${sqCy}" r="3.5" fill="${C.coral}"/>`;
      inner += `<line x1="${sqCx}" y1="${sqCy}" x2="${sqCx + sqR}" y2="${sqCy}" stroke="${C.coral}" stroke-width="2.6" stroke-dasharray="4 3"/>`;
      inner += lbl(sqCx + sqR / 2, sqCy - 12, "r = ?", { size: 12, fill: C.coral });
      inner += lbl(sqCx, sqCy + sqR + 15, labelText, { size: 12, fill: C.text });
    } else {
      inner += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.8"/>`;
      inner += `<circle cx="${cx}" cy="${cy}" r="4" fill="${C.coral}"/>`;
      inner += lbl(cx - 8, cy - 12, "O", { size: 11, fill: C.textSoft });
      if (mode === "diameter") {
        inner += `<line x1="${cx - r}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${C.coral}" stroke-width="2.8"/>`;
        inner += lbl(cx, cy + 16, labelText, { size: 12.5, fill: C.coral });
      } else {
        inner += `<line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="${C.coral}" stroke-width="2.8"/>`;
        inner += lbl(cx + r / 2, cy - 14, labelText, { size: 12.5, fill: C.coral });
      }
    }

    if (badgeText) {
      inner += `<rect x="242" y="42" width="102" height="28" rx="14" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.8"/>`;
      inner += lbl(293, 56, badgeText, { size: 12, fill: C.text });
    }
    if (bottomHint) {
      inner += lbl(180, 174, bottomHint, { size: 11.2, fill: C.textSoft });
    }
    return wrapSvg(inner, 360, 190, "", "圓形參考圖");
  }

  function svgMeasuringJug({ fillRatio = 0.55, levelText = "", actionTitle = "", actionMain = "", bottomHint = "", titleText = "觀察量杯刻度" }) {
    const jx = 58;
    const jy = 46;
    const jw = 78;
    const jh = 108;
    const clamped = Math.max(0.16, Math.min(0.88, fillRatio));
    const liqH = jh * clamped;
    const liqY = jy + jh - liqH;
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    // Jug handle
    inner += `<path d="M ${jx + jw} ${jy + 22} Q ${jx + jw + 26} ${jy + 22} ${jx + jw + 26} ${jy + 56} Q ${jx + jw + 26} ${jy + 88} ${jx + jw} ${jy + 88}" fill="none" stroke="${C.tealStroke}" stroke-width="4.5" stroke-linecap="round"/>`;
    // Jug liquid
    inner += `<rect x="${jx + 2}" y="${liqY.toFixed(1)}" width="${jw - 4}" height="${(liqH - 2).toFixed(1)}" rx="6" fill="${C.tealDeep}" opacity="0.82"/>`;
    inner += `<line x1="${jx + 2}" y1="${liqY.toFixed(1)}" x2="${jx + jw - 2}" y2="${liqY.toFixed(1)}" stroke="${C.tealStroke}" stroke-width="2.2"/>`;
    // Jug glass body
    inner += `<rect x="${jx}" y="${jy}" width="${jw}" height="${jh}" rx="10" fill="none" stroke="${C.tealStroke}" stroke-width="2.8"/>`;
    // Graduation ticks
    for (let i = 1; i <= 5; i += 1) {
      const ty = jy + (jh * i) / 6;
      inner += `<line x1="${jx + 2}" y1="${ty.toFixed(1)}" x2="${jx + (i % 2 === 0 ? 18 : 12)}" y2="${ty.toFixed(1)}" stroke="${C.text}" stroke-width="1.6"/>`;
    }
    if (levelText) inner += lbl(jx + jw / 2, jy + jh + 15, levelText, { size: 11.5, fill: C.tealStroke });

    // Right action card
    inner += `<rect x="178" y="54" width="158" height="92" rx="14" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2"/>`;
    if (actionTitle) inner += lbl(257, 78, actionTitle, { size: 12, fill: C.textSoft });
    if (actionMain) inner += lbl(257, 108, actionMain, { size: actionMain.length > 10 ? 12.8 : 15, fill: C.coral });
    if (bottomHint) inner += lbl(257, 132, bottomHint, { size: 10.6, fill: C.text });

    return wrapSvg(inner, 360, 186, "", "量杯容量參考圖");
  }

  function svgWeightScale({ readout = "", actionTitle = "", actionMain = "", bottomHint = "", titleText = "電子磅與重量換算" }) {
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    // Scale pan & base
    const sx = 98;
    inner += `<path d="M ${sx - 56} 66 L ${sx + 56} 66 L ${sx + 38} 80 L ${sx - 38} 80 Z" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
    inner += `<rect x="${sx - 12}" y="80" width="24" height="10" fill="${C.border}"/>`;
    inner += `<rect x="${sx - 56}" y="90" width="112" height="62" rx="14" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.6"/>`;
    // Digital LCD screen
    inner += `<rect x="${sx - 44}" y="106" width="88" height="30" rx="8" fill="${C.white}" stroke="${C.tealStroke}" stroke-width="1.8"/>`;
    inner += lbl(sx, 121, readout, { size: readout.length > 9 ? 11.2 : 12.8, fill: C.tealStroke });

    // Right info card
    inner += `<rect x="180" y="54" width="156" height="98" rx="14" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="2"/>`;
    if (actionTitle) inner += lbl(258, 78, actionTitle, { size: 12, fill: C.textSoft });
    if (actionMain) inner += lbl(258, 108, actionMain, { size: actionMain.length > 10 ? 12.6 : 14.8, fill: C.coral });
    if (bottomHint) inner += lbl(258, 134, bottomHint, { size: 10.6, fill: C.text });

    return wrapSvg(inner, 360, 186, "", "電子磅參考圖");
  }

  function svgSpeedRoad({ speedText, timeText, distText, titleText = "速率 × 時間 = 距離" }) {
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    // Road track
    inner += `<rect x="30" y="88" width="300" height="22" rx="11" fill="#e6dcc8" stroke="${C.border}" stroke-width="2"/>`;
    inner += `<line x1="46" y1="99" x2="314" y2="99" stroke="${C.white}" stroke-width="2.4" stroke-dasharray="10 8"/>`;
    // Start & finish pins
    inner += `<circle cx="38" cy="99" r="9" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.4"/>`;
    inner += `<circle cx="322" cy="99" r="9" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="2.4"/>`;

    // Top badges: Speed & Time
    inner += `<rect x="38" y="42" width="134" height="30" rx="15" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.8"/>`;
    inner += lbl(105, 57, `速率：${speedText}`, { size: 11.6, fill: speedText === "?" ? C.coral : C.tealStroke });

    inner += `<rect x="188" y="42" width="134" height="30" rx="15" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.8"/>`;
    inner += lbl(255, 57, `時間：${timeText}`, { size: 11.6, fill: timeText === "?" ? C.coral : C.text });

    // Distance bracket below road
    inner += `<path d="M 38 122 L 38 130 L 322 130 L 322 122" fill="none" stroke="${C.coral}" stroke-width="2.2"/>`;
    inner += `<rect x="108" y="138" width="144" height="28" rx="14" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.8"/>`;
    inner += lbl(180, 152, `距離：${distText}`, { size: 12.2, fill: C.coral });

    return wrapSvg(inner, 360, 186, "", "行程速率參考圖");
  }

  function svgFishTank({ l, w, liters }) {
    let inner = "";
    inner += lbl(180, 21, "長方體魚缸：水深 = 體積 ÷ (長 × 闊)", { size: 11.8, fill: C.textSoft });

    // Simple front-facing tank with water fill
    const tx = 58, ty = 58, tw = 160, th = 84;
    inner += `<rect x="${tx}" y="${ty + 28}" width="${tw}" height="${th - 28}" fill="${C.tealDeep}" opacity="0.72"/>`;
    inner += `<path d="M ${tx} ${ty} L ${tx + 24} ${ty - 14} L ${tx + tw + 24} ${ty - 14} L ${tx + tw} ${ty} Z" fill="${C.white}" stroke="${C.tealStroke}" stroke-width="1.8"/>`;
    inner += `<path d="M ${tx + tw} ${ty} L ${tx + tw + 24} ${ty - 14} L ${tx + tw + 24} ${ty + th - 14} L ${tx + tw} ${ty + th} Z" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.8"/>`;
    inner += `<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" fill="none" stroke="${C.tealStroke}" stroke-width="2.4"/>`;

    inner += lbl(tx + tw / 2, ty + th + 17, `長 ${l} cm`, { size: 11.8, fill: C.text });
    inner += lbl(tx + tw + 28, ty + th - 10, `闊 ${w} cm`, { size: 11.2, fill: C.text, anchor: "start" });
    inner += lbl(tx - 8, ty + 56, "水深 ?", { size: 11.2, fill: C.coral, anchor: "end" });
    inner += `<rect x="256" y="42" width="90" height="32" rx="14" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.8"/>`;
    inner += lbl(301, 58, `倒入 ${liters} L`, { size: 12, fill: C.text });
    inner += lbl(296, 94, "1 L = 1,000 cm³", { size: 10.6, fill: C.textSoft });

    return wrapSvg(inner, 360, 184, "", "長方體魚缸參考圖");
  }

  function buildMeasureSvg(q) {
    const stem = String(q.stem || "");
    const tag = String(q.topic_tag || "");
    const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));

    /* --- 1. Analog Clocks --- */
    if (tag === "讀鐘面時間") {
      const m1 = stem.match(/指住 (\d+)，分針指住 12/);
      const m2 = stem.match(/喺 (\d+) 同 \d+ 之間，分針指住 (\d+)/);
      if (m1) return svgAnalogClock({ hour: Number(m1[1]), minute: 0, titleText: "睇吓時針同分針指住邊！" });
      if (m2) return svgAnalogClock({ hour: Number(m2[1]), minute: Number(m2[2]) * 5, titleText: "睇吓時針同分針指住邊！" });
    }

    if (tag === "時間與鐘面") {
      const tm = stem.match(/(\d+):(\d+)/);
      const dm = stem.match(/歷時 (\d+) 分鐘/);
      if (tm && dm) {
        const isStart = stem.includes("開始，歷時");
        return svgAnalogClock({
          hour: Number(tm[1]),
          minute: Number(tm[2]),
          sideTitle: isStart ? `由 ${tm[1]}:${tm[2]} 開始` : `${tm[1]}:${tm[2]} 結束`,
          sideMain: isStart ? `+ ${dm[1]} 分鐘` : `− ${dm[1]} 分鐘`,
          sideSub: isStart ? "求結束時間 ?" : "求開始時間 ?",
          titleText: "利用鐘面向前／向後數分鐘"
        });
      }
    }

    if (tag === "24小時制換算") {
      const tm = stem.match(/(\d+):(\d+)/);
      if (tm) {
        const to24 = stem.includes("用 24 小時報時制");
        return svgAnalogClock({
          hour: Number(tm[1]) % 12,
          minute: Number(tm[2]),
          sideTitle: to24 ? `下午 ${tm[1]}:${tm[2]}` : `24 小時制 ${tm[1]}:${tm[2]}`,
          sideMain: to24 ? "→ 24 小時制 ?" : "→ 12 小時制 ?",
          sideSub: to24 ? "小時加 12" : "小時減 12（下午）",
          titleText: "12 小時制 ↔ 24 小時制"
        });
      }
    }

    /* --- 2. Timelines --- */
    if (tag === "時間經過計算") {
      const ts = [...stem.matchAll(/(\d+:\d+)/g)].map((m) => m[1]);
      if (ts.length >= 2) {
        return svgTimeline({
          leftLabel: "開始",
          leftVal: ts[0],
          midLabel: "經過 ? 分鐘",
          rightLabel: "完成",
          rightVal: ts[1],
          titleText: "計算跨小時經過時間"
        });
      }
      const hm = stem.match(/歷時 (\d+) 小時 (\d+) 分鐘/);
      if (ts.length === 1 && hm) {
        return svgTimeline({
          leftLabel: "開始",
          leftVal: ts[0],
          midLabel: `+${hm[1]} 小時 ${hm[2]} 分`,
          rightLabel: "結束",
          rightVal: "?",
          titleText: "由開始時間向後推"
        });
      }
    }

    if (tag === "跨日時間應用") {
      const ts = [...stem.matchAll(/(\d+:\d+)/g)].map((m) => m[1]);
      if (ts.length >= 2) {
        return svgTimeline({
          leftLabel: "瞓覺",
          leftVal: ts[0],
          midLabel: "合共瞓幾耐？",
          rightLabel: "起身",
          rightVal: ts[1],
          showMidnight: true,
          titleText: "跨過午夜 24:00：分兩段相加！"
        });
      }
    }

    /* --- 3. Rulers & Length --- */
    if (tag === "量度尺讀數") {
      const m0 = stem.match(/0 厘米刻度，另一端指住 (\d+)/);
      if (m0) {
        const end = Number(m0[1]);
        return svgRuler({ startCm: 0, endCm: end, maxCm: Math.max(10, end + 1), barLabel: "? cm" });
      }
      const mb = stem.match(/起點對住 (\d+) 厘米，終點對住 (\d+)/);
      if (mb) {
        const st = Number(mb[1]);
        const en = Number(mb[2]);
        return svgRuler({ startCm: st, endCm: en, maxCm: Math.max(10, en + 1), barLabel: "? cm", titleText: "斷咗頭嘅量度尺（唔係由 0 開始）" });
      }
    }

    if (tag === "長度單位換算") {
      if (stem.includes("公里") && stem.includes("換算成米") && nums.length >= 2) {
        return svgRibbonConvert({ mainText: `${nums[0]} km ${nums[1]} m`, subText: "= ? m", bottomHint: "1 公里 = 1,000 米" });
      }
      if (stem.includes("剪走") && nums.length >= 3) {
        return svgRibbonConvert({ mainText: `${nums[0]} m ${nums[1]} cm`, cutText: `− ${nums[2]} cm`, subText: "淨低幾多 cm？", bottomHint: "先統一單位為 cm（1 m = 100 cm）", titleText: "先換算，再剪走" });
      }
      if (stem.includes("換算成厘米") && nums.length >= 2) {
        return svgRibbonConvert({ mainText: `${nums[0]} m ${nums[1]} cm`, subText: "= ? cm", bottomHint: "1 米 = 100 厘米" });
      }
      if (stem.includes("換算成毫米") && nums.length >= 2) {
        return svgRibbonConvert({ mainText: `${nums[0]} cm ${nums[1]} mm`, subText: "= ? mm", bottomHint: "1 厘米 = 10 毫米" });
      }
      if (nums.length >= 2) {
        return svgRibbonConvert({ mainText: `${nums[0]} cm × ${nums[1]} 個`, subText: "合共需要 ? cm", bottomHint: "用乘法計總長度", titleText: "重複編織長度" });
      }
    }

    /* --- 4. Circles & Semicircles --- */
    if (tag === "圓形認識：半徑與直徑" && nums.length >= 1) {
      if (stem.includes("正方形手工紙")) {
        return svgCircleMeasure({ mode: "square-circle", labelText: `邊長 ${nums[0]} cm`, titleText: "正方形內最大嘅圓：直徑 = 邊長", bottomHint: "半徑 = 直徑 ÷ 2" });
      }
      const isGivenR = stem.includes("半徑係") && !stem.includes("半徑係幾多");
      return svgCircleMeasure({
        mode: isGivenR ? "radius" : "diameter",
        labelText: isGivenR ? `r = ${nums[0]} cm` : `d = ${nums[0]} cm`,
        titleText: isGivenR ? "已知半徑 r，求直徑 d" : "已知直徑 d，求半徑 r",
        bottomHint: "直徑 d = 半徑 r × 2"
      });
    }

    if (tag === "圓周計算（取 π = 3.14）" || tag === "圓周計算（取 π = 22/7）") {
      const isD = stem.includes("直徑係");
      const badge = tag.includes("22/7") ? "π = 22/7" : "π = 3.14";
      return svgCircleMeasure({
        mode: isD ? "diameter" : "radius",
        labelText: isD ? `d = ${nums[0]} cm` : `r = ${nums[0]} cm`,
        badgeText: badge,
        titleText: isD ? "圓周 = 直徑 × π" : "圓周 = 2 × π × 半徑"
      });
    }

    if (tag === "圓形面積計算" && nums.length >= 1) {
      const badge = stem.includes("22/7") ? "π = 22/7" : "π = 3.14";
      const isSemi = stem.includes("半圓形");
      return svgCircleMeasure({
        mode: isSemi ? "semi-area" : "radius",
        labelText: `r = ${nums[0]} ${isSemi ? "m" : "cm"}`,
        badgeText: badge,
        titleText: isSemi ? "半圓面積 = (π × r²) ÷ 2" : "圓面積 = π × r²"
      });
    }

    if (tag === "半圓周界應用" && nums.length >= 1) {
      return svgCircleMeasure({
        mode: "semi-perim",
        labelText: `直徑 ${nums[0]} m`,
        badgeText: "π = 22/7",
        titleText: "半圓周界 = 半條弧 + 直徑",
        bottomHint: "記住唔好漏咗下面條直徑！"
      });
    }

    /* --- 5. Measuring Jugs --- */
    if (tag === "量杯容量讀數" || tag === "容量與量杯應用") {
      if (stem.includes("換算成毫升") && nums.length >= 2) {
        return svgMeasuringJug({ fillRatio: 0.65, levelText: `${nums[0]} L ${nums[1]} mL`, actionTitle: "單位換算", actionMain: "= ? mL", bottomHint: "1 L = 1,000 mL" });
      }
      if (stem.includes("再倒入") && nums.length >= 2) {
        return svgMeasuringJug({ fillRatio: 0.45, levelText: `${nums[0]} mL`, actionTitle: "倒入更多液體", actionMain: `+ ${nums[1]} mL`, bottomHint: "合共有幾多 mL？" });
      }
      if (stem.includes("大水壺") && stem.includes("倒出")) {
        const m = stem.match(/裝有 (\d+) 升(?: (\d+) 毫升)?.*倒出 (\d+) 毫升/);
        if (m) {
          return svgMeasuringJug({ fillRatio: 0.72, levelText: `${m[1]} L ${m[2] ? m[2] + " mL" : ""}`.trim(), actionTitle: "倒出部分液體", actionMain: `− ${m[3]} mL`, bottomHint: "先統一成 mL 再減" });
        }
      }
      if (stem.includes("倒出") && nums.length >= 2) {
        return svgMeasuringJug({ fillRatio: 0.7, levelText: `${nums[0]} mL`, actionTitle: "倒出飲用", actionMain: `− ${nums[1]} mL`, bottomHint: "仲剩幾多 mL？" });
      }
      if (nums.length >= 2) {
        return svgMeasuringJug({ fillRatio: 0.5, levelText: `${nums[0]} mL`, actionTitle: "重複裝滿多杯", actionMain: `× ${nums[1]} 杯`, bottomHint: "共需幾多 mL？" });
      }
    }

    /* --- 6. Weight Scales --- */
    if (tag === "重量與單位換算" || tag === "重量與購物計價") {
      if (stem.includes("換算成克") && nums.length >= 2) {
        return svgWeightScale({ readout: `${nums[0]}kg ${nums[1]}g`, actionTitle: "單位換算", actionMain: "= ? g", bottomHint: "1 公斤 = 1,000 克" });
      }
      if (stem.includes("分別重") && nums.length >= 2) {
        return svgWeightScale({ readout: `${nums[0]} g`, actionTitle: "加上第二份", actionMain: `+ ${nums[1]} g`, bottomHint: "合共幾多克？" });
      }
      if (stem.includes("買咗") && nums.length >= 2) {
        return svgWeightScale({ readout: `${nums[0]} g`, actionTitle: "買咗多盒", actionMain: `× ${nums[1]} 盒`, bottomHint: "合共幾多克？" });
      }
      if (nums.length >= 3) {
        return svgWeightScale({ readout: `${nums[0]}kg ${nums[1]}g`, actionTitle: "比小袋重", actionMain: `− ${nums[2]} g`, bottomHint: "求小袋重量（g）" });
      }
    }

    /* --- 7. Speed–Distance–Time & Fish Tank Volume --- */
    if (tag === "速率、時間與距離") {
      const unitD = stem.includes("公里") ? "km" : "m";
      const unitT = stem.includes("每小時") ? "h" : "min";
      if (stem.includes("一共行駛咗")) {
        const tStr = stem.includes("30 分鐘") ? `${nums[1]}h 30m` : `${nums[1]} ${unitT}`;
        return svgSpeedRoad({ speedText: `${nums[0]} ${unitD}/${unitT}`, timeText: tStr, distText: "?" });
      }
      if (stem.includes("平均速率係")) {
        const tStr = stem.includes("30 分鐘") ? `${nums[0]}h 30m` : `${nums[0]} ${unitT}`;
        const dVal = stem.includes("30 分鐘") ? nums[2] : nums[1];
        return svgSpeedRoad({ speedText: "?", timeText: tStr, distText: `${dVal} ${unitD}` });
      }
      return svgSpeedRoad({ speedText: `${nums[1]} ${unitD}/${unitT}`, timeText: "?", distText: `${nums[0]} ${unitD}` });
    }

    if (tag === "容量與體積換算") {
      if (stem.includes("長方體魚缸") && nums.length >= 3) {
        return svgFishTank({ l: nums[0], w: nums[1], liters: nums[2] });
      }
      const m = stem.match(/裝有 (\d+) 立方米(?:又 (\d+) 升)?/);
      if (m) {
        return svgMeasuringJug({
          fillRatio: 0.72,
          levelText: `${m[1]} m³${m[2] ? " " + m[2] + " L" : ""}`,
          actionTitle: "體積 → 容量",
          actionMain: "= ? 升",
          bottomHint: "1 立方米 = 1,000 升",
          titleText: "水箱體積與容量換算"
        });
      }
    }

    return "";
  }

  /* ---------- Data-Model Island SVG Renderers (Pictograph, Bar, Grouped, Tally, Line, Pie, Avg, Weighted) ---------- */

  const CHART_COLORS = [
    { fill: C.tealFill, stroke: C.tealStroke, solid: "#56a8b4" },
    { fill: C.goldFill, stroke: C.goldStroke, solid: "#e8b647" },
    { fill: C.mintFill, stroke: C.mintStroke, solid: "#7ab06f" },
    { fill: C.coralSoft, stroke: C.coral, solid: "#df7e67" }
  ];

  function drawStarIcon(cx, cy, r = 8) {
    const pts = [];
    for (let i = 0; i < 10; i += 1) {
      const ang = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.48;
      pts.push(`${(cx + Math.cos(ang) * rad).toFixed(1)},${(cy + Math.sin(ang) * rad).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.3" stroke-linejoin="round"/>`;
  }

  function svgPictograph({ rows, useStar = true, keyText = "⭐ = 1 位", titleText = "象形圖" }) {
    const n = rows.length;
    const rowH = n >= 4 ? 29 : 34;
    const startY = n >= 4 ? 42 : 48;
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    rows.forEach((r, idx) => {
      const cy = startY + idx * rowH + rowH / 2;
      inner += `<rect x="18" y="${cy - rowH / 2 + 2}" width="324" height="${rowH - 4}" rx="8" fill="${idx % 2 === 0 ? C.white : "#f8f2e4"}" stroke="${C.border}" stroke-width="1"/>`;
      inner += lbl(84, cy, r.label, { size: r.label.length >= 4 ? 10.6 : 11.6, fill: C.text, anchor: "end" });
      inner += `<line x1="92" y1="${cy - rowH / 2 + 4}" x2="92" y2="${cy + rowH / 2 - 4}" stroke="${C.border}" stroke-width="1.2"/>`;
      const count = Math.min(9, Math.max(0, r.count));
      for (let i = 0; i < count; i += 1) {
        const ix = 109 + i * 24;
        if (useStar) {
          inner += drawStarIcon(ix, cy, 8.2);
        } else {
          inner += `<circle cx="${ix}" cy="${cy}" r="7.2" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.6"/>`;
        }
      }
    });

    // Legend pill bottom right
    const ly = startY + n * rowH + 14;
    inner += `<rect x="206" y="${ly - 11}" width="136" height="22" rx="11" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.5"/>`;
    inner += lbl(274, ly, keyText, { size: 11, fill: C.text });

    return wrapSvg(inner, 360, Math.max(186, ly + 22), "", "象形圖參考");
  }

  function svgBarChart({ bars, titleText = "棒形圖", targetLine = null, avgLine = null, targetLabel = "", avgLabel = "" }) {
    const hasRef = targetLine != null || avgLine != null;
    const x0 = 44;
    const x1 = hasRef ? 276 : 336;
    const yTop = 44;
    const yBot = 148;
    const chartH = yBot - yTop;
    const maxValRaw = Math.max(
      ...bars.map((b) => (b.value == null ? 0 : b.value)),
      targetLine || 0,
      avgLine || 0,
      1
    );
    const maxVal = Math.ceil(maxValRaw * 1.16);
    const yOf = (v) => yBot - (v / maxVal) * chartH;

    let inner = "";
    if (titleText) inner += lbl(180, 20, titleText, { size: 12.2, fill: C.textSoft });

    // Horizontal dashed gridlines & Y ticks
    for (let t = 0; t <= 2; t += 1) {
      const val = Math.round((maxVal * t) / 2);
      const gy = yOf(val);
      inner += `<line x1="${x0}" y1="${gy.toFixed(1)}" x2="${x1}" y2="${gy.toFixed(1)}" stroke="${t === 0 ? C.tealStroke : C.grid}" stroke-width="${t === 0 ? 2 : 1.3}" ${t === 0 ? "" : `stroke-dasharray="4 3"`}/>`;
      inner += lbl(x0 - 8, gy, String(val), { size: 10.2, fill: C.textSoft, anchor: "end" });
    }
    inner += `<line x1="${x0}" y1="${yTop - 4}" x2="${x0}" y2="${yBot}" stroke="${C.tealStroke}" stroke-width="2"/>`;

    // Bars (shapes first, value labels deferred until after reference lines)
    const n = bars.length;
    const slotW = (x1 - x0 - 10) / n;
    const barW = Math.min(44, slotW * 0.64);
    const barLabels = [];
    bars.forEach((b, idx) => {
      const cx = x0 + 5 + (idx + 0.5) * slotW;
      const col = CHART_COLORS[idx % CHART_COLORS.length];
      if (b.missing) {
        const mh = chartH * 0.52;
        inner += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${(yBot - mh).toFixed(1)}" width="${barW.toFixed(1)}" height="${mh.toFixed(1)}" rx="6" fill="${C.goldFill}" opacity="0.55" stroke="${C.coral}" stroke-width="2.2" stroke-dasharray="5 3"/>`;
        barLabels.push(lbl(cx, yBot - mh / 2, "?", { size: 18, fill: C.coral }));
      } else {
        const topY = yOf(b.value);
        const bh = Math.max(4, yBot - topY);
        inner += `<rect x="${(cx - barW / 2).toFixed(1)}" y="${topY.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="${col.fill}" stroke="${col.stroke}" stroke-width="2"/>`;
        barLabels.push(lbl(cx, topY - 10, String(b.value), { size: 11, fill: col.stroke }));
      }
      inner += lbl(cx, yBot + 15, b.label, { size: b.label.length >= 4 ? 9.8 : 11, fill: C.text });
    });

    // Reference lines BEHIND value labels, badge parked cleanly in right gutter
    if (targetLine != null) {
      const ty = yOf(targetLine);
      inner += `<line x1="${x0}" y1="${ty.toFixed(1)}" x2="${x1 + 4}" y2="${ty.toFixed(1)}" stroke="${C.coral}" stroke-width="2" stroke-dasharray="6 4"/>`;
      inner += `<rect x="${x1 + 6}" y="${(ty - 10).toFixed(1)}" width="66" height="20" rx="10" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.4"/>`;
      inner += lbl(x1 + 39, ty, targetLabel || `≥ ${targetLine}`, { size: 10, fill: C.coral });
    }

    if (avgLine != null) {
      const ay = yOf(avgLine);
      inner += `<line x1="${x0}" y1="${ay.toFixed(1)}" x2="${x1 + 4}" y2="${ay.toFixed(1)}" stroke="${C.goldStroke}" stroke-width="2.2" stroke-dasharray="6 4"/>`;
      inner += `<rect x="${x1 + 6}" y="${(ay - 10).toFixed(1)}" width="66" height="20" rx="10" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.4"/>`;
      inner += lbl(x1 + 39, ay, avgLabel || `平均 ${avgLine}`, { size: 10, fill: C.text });
    }

    // Crisp value labels always on top with halo stroke
    inner += barLabels.join("");

    return wrapSvg(inner, 360, 186, "", "棒形圖參考");
  }

  function svgGroupedBarChart({ groups, titleText = "複合棒形圖（甲班 vs 乙班）" }) {
    const x0 = 44;
    const x1 = 336;
    const yTop = 50;
    const yBot = 148;
    const chartH = yBot - yTop;
    const maxVal = Math.ceil(Math.max(...groups.flatMap((g) => [g.v1, g.v2]), 1) * 1.18);
    const yOf = (v) => yBot - (v / maxVal) * chartH;

    let inner = "";
    if (titleText) inner += lbl(138, 21, titleText, { size: 11.6, fill: C.textSoft });
    // Compact legend top-right
    inner += `<rect x="242" y="13" width="12" height="12" rx="3" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.5"/>`;
    inner += lbl(258, 19, "甲班", { size: 10.2, fill: C.tealStroke, anchor: "start" });
    inner += `<rect x="292" y="13" width="12" height="12" rx="3" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.5"/>`;
    inner += lbl(308, 19, "乙班", { size: 10.2, fill: C.goldStroke, anchor: "start" });

    for (let t = 0; t <= 2; t += 1) {
      const val = Math.round((maxVal * t) / 2);
      const gy = yOf(val);
      inner += `<line x1="${x0}" y1="${gy.toFixed(1)}" x2="${x1}" y2="${gy.toFixed(1)}" stroke="${t === 0 ? C.tealStroke : C.grid}" stroke-width="${t === 0 ? 2 : 1.3}" ${t === 0 ? "" : `stroke-dasharray="4 3"`}/>`;
      inner += lbl(x0 - 7, gy, String(val), { size: 10, fill: C.textSoft, anchor: "end" });
    }
    inner += `<line x1="${x0}" y1="${yTop - 4}" x2="${x0}" y2="${yBot}" stroke="${C.tealStroke}" stroke-width="2"/>`;

    const slotW = (x1 - x0 - 12) / groups.length;
    const barW = 24;
    groups.forEach((g, idx) => {
      const cx = x0 + 6 + (idx + 0.5) * slotW;
      const y1 = yOf(g.v1);
      const y2 = yOf(g.v2);
      inner += `<rect x="${(cx - barW - 2).toFixed(1)}" y="${y1.toFixed(1)}" width="${barW}" height="${(yBot - y1).toFixed(1)}" rx="5" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="1.9"/>`;
      inner += lbl(cx - barW / 2 - 2, y1 - 9, String(g.v1), { size: 10.2, fill: C.tealStroke });
      inner += `<rect x="${(cx + 2).toFixed(1)}" y="${y2.toFixed(1)}" width="${barW}" height="${(yBot - y2).toFixed(1)}" rx="5" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.9"/>`;
      inner += lbl(cx + barW / 2 + 2, y2 - 9, String(g.v2), { size: 10.2, fill: C.goldStroke });
      inner += lbl(cx, yBot + 15, g.label, { size: 11.2, fill: C.text });
    });
    return wrapSvg(inner, 360, 186, "", "複合棒形圖參考");
  }

  function svgLineChart({ labels, values, unit = "", titleText = "折線圖" }) {
    const x0 = 48;
    const x1 = 330;
    const yTop = 48;
    const yBot = 144;
    const chartH = yBot - yTop;
    const minV = Math.min(...values);
    const maxV = Math.max(...values);
    const pad = Math.max(2, Math.ceil((maxV - minV) * 0.25));
    const yMin = Math.max(0, minV - pad);
    const yMax = maxV + pad;
    const span = Math.max(1, yMax - yMin);
    const n = values.length;
    const xOf = (i) => x0 + ((x1 - x0) * i) / Math.max(1, n - 1);
    const yOf = (v) => yBot - ((v - yMin) / span) * chartH;

    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    // Gridlines
    for (let t = 0; t <= 2; t += 1) {
      const val = Math.round(yMin + (span * t) / 2);
      const gy = yOf(val);
      inner += `<line x1="${x0 - 6}" y1="${gy.toFixed(1)}" x2="${x1 + 8}" y2="${gy.toFixed(1)}" stroke="${t === 0 ? C.tealStroke : C.grid}" stroke-width="${t === 0 ? 1.8 : 1.3}" ${t === 0 ? "" : `stroke-dasharray="4 3"`}/>`;
      inner += lbl(x0 - 11, gy, String(val), { size: 10, fill: C.textSoft, anchor: "end" });
    }

    const pts = values.map((v, i) => [xOf(i), yOf(v)]);
    const polyStr = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
    const areaStr = `${pts[0][0].toFixed(1)},${yBot} ${polyStr} ${pts[n - 1][0].toFixed(1)},${yBot}`;
    inner += `<polygon points="${areaStr}" fill="${C.tealFill}" opacity="0.5"/>`;
    inner += `<polyline points="${polyStr}" fill="none" stroke="${C.coral}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

    pts.forEach(([x, y], i) => {
      inner += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${C.white}" stroke="${C.coral}" stroke-width="2.6"/>`;
      inner += lbl(x.toFixed(1), (y - 13).toFixed(1), `${values[i]}${unit === "°C" ? "°" : ""}`, { size: 10.6, fill: C.text });
      inner += lbl(x.toFixed(1), yBot + 16, labels[i], { size: 11, fill: C.textSoft });
    });

    return wrapSvg(inner, 360, 184, "", "折線圖參考");
  }

  function svgPieChart({ slices, totalText = "", isAngle = false, titleText = "圓形圖" }) {
    const cx = 108;
    const cy = 102;
    const r = 60;
    const sum = slices.reduce((s, x) => s + x.value, 0) || 1;
    let angle = -Math.PI / 2;
    let inner = "";
    if (titleText) inner += lbl(180, 21, titleText, { size: 12.2, fill: C.textSoft });

    slices.forEach((sl, idx) => {
      const col = CHART_COLORS[idx % CHART_COLORS.length];
      const frac = sl.value / sum;
      const sweep = frac * Math.PI * 2;
      const x1 = cx + Math.cos(angle) * r;
      const y1 = cy + Math.sin(angle) * r;
      const endAng = angle + sweep;
      const x2 = cx + Math.cos(endAng) * r;
      const y2 = cy + Math.sin(endAng) * r;
      const large = sweep > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x2.toFixed(1)} ${y2.toFixed(1)} Z`;
      inner += `<path d="${d}" fill="${col.solid}" stroke="${C.white}" stroke-width="2.4" stroke-linejoin="round"/>`;
      angle = endAng;
    });

    // Crisp outer ring
    inner += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.textSoft}" stroke-width="1.4" opacity="0.5"/>`;

    // Right legend cards (zero slice text collision!)
    const lx = 194;
    const ly0 = 52;
    slices.forEach((sl, idx) => {
      const col = CHART_COLORS[idx % CHART_COLORS.length];
      const y = ly0 + idx * 27;
      inner += `<rect x="${lx}" y="${y - 10}" width="144" height="22" rx="8" fill="${C.white}" stroke="${C.border}" stroke-width="1.2"/>`;
      inner += `<circle cx="${lx + 12}" cy="${y + 1}" r="5.5" fill="${col.solid}"/>`;
      inner += lbl(lx + 24, y + 1, sl.label, { size: sl.label.length >= 4 ? 10.6 : 11.4, fill: C.text, anchor: "start" });
      inner += lbl(lx + 136, y + 1, `${sl.value}${isAngle ? "°" : "%"}`, { size: 11.4, fill: col.stroke, anchor: "end" });
    });

    if (totalText) {
      inner += `<rect x="44" y="166" width="128" height="22" rx="11" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="1.5"/>`;
      inner += lbl(108, 177, totalText, { size: 11, fill: C.text });
    }
    return wrapSvg(inner, 360, 196, "", "圓形圖參考");
  }

  function drawZhengTally(x, y, strokes = 5) {
    // Authentic Hong Kong '正' tally stroke order (up to 5 strokes)
    const segs = [
      `M ${x} ${y} L ${x + 18} ${y}`,           // 1: top horizontal
      `M ${x + 9} ${y} L ${x + 9} ${y + 16}`,  // 2: middle vertical
      `M ${x + 9} ${y + 8} L ${x + 17} ${y + 8}`, // 3: mid right horizontal
      `M ${x + 3} ${y + 7} L ${x + 3} ${y + 16}`, // 4: left vertical
      `M ${x - 1} ${y + 16} L ${x + 19} ${y + 16}` // 5: bottom horizontal
    ];
    return segs.slice(0, strokes).map((d) => `<path d="${d}" fill="none" stroke="${C.coral}" stroke-width="2.4" stroke-linecap="round"/>`).join("");
  }

  function svgTallyCard({ rows, titleText = "「正」字記數統計（每個正字 = 5 票）" }) {
    let inner = "";
    if (titleText) inner += lbl(180, 22, titleText, { size: 12, fill: C.textSoft });

    rows.forEach((r, idx) => {
      const y = 48 + idx * 38;
      inner += `<rect x="26" y="${y}" width="308" height="32" rx="10" fill="${idx % 2 === 0 ? C.white : "#f8f2e4"}" stroke="${C.border}" stroke-width="1.4"/>`;
      inner += lbl(96, y + 16, r.label, { size: 12, fill: C.text, anchor: "end" });
      inner += `<line x1="108" y1="${y + 5}" x2="108" y2="${y + 27}" stroke="${C.border}" stroke-width="1.4"/>`;
      const full = Math.floor(r.value / 5);
      const rem = r.value % 5;
      let tx = 122;
      for (let f = 0; f < full; f += 1) {
        inner += drawZhengTally(tx, y + 8, 5);
        tx += 28;
      }
      if (rem > 0) inner += drawZhengTally(tx, y + 8, rem);
    });

    inner += lbl(180, 172, "數一數完整「正」字（×5）再加餘下筆劃", { size: 11, fill: C.textSoft });
    return wrapSvg(inner, 360, 188, "", "正字記數參考圖");
  }

  function svgWeightedAvg({ n1, a1, n2, a2, unitLabel }) {
    let inner = "";
    inner += lbl(180, 22, "加權平均：先計兩組總和，再除總人數！", { size: 12, fill: C.textSoft });

    // Group A card
    inner += `<rect x="24" y="44" width="146" height="88" rx="14" fill="${C.tealFill}" stroke="${C.tealStroke}" stroke-width="2.2"/>`;
    inner += lbl(97, 66, "甲組", { size: 13.5, fill: C.tealStroke });
    inner += lbl(97, 92, `${n1} 位同學`, { size: 13, fill: C.text });
    inner += lbl(97, 114, `平均 ${a1} ${unitLabel}`, { size: 12.5, fill: C.tealStroke });

    // Group B card
    inner += `<rect x="190" y="44" width="146" height="88" rx="14" fill="${C.goldFill}" stroke="${C.goldStroke}" stroke-width="2.2"/>`;
    inner += lbl(263, 66, "乙組", { size: 13.5, fill: C.goldStroke });
    inner += lbl(263, 92, `${n2} 位同學`, { size: 13, fill: C.text });
    inner += lbl(263, 114, `平均 ${a2} ${unitLabel}`, { size: 12.5, fill: C.goldStroke });

    inner += `<rect x="44" y="146" width="272" height="26" rx="13" fill="${C.coralSoft}" stroke="${C.coral}" stroke-width="1.6"/>`;
    inner += lbl(180, 159, "⚠️ 人數唔同，唔可以直接 (甲 + 乙) ÷ 2！", { size: 11, fill: C.coral });
    return wrapSvg(inner, 360, 188, "", "加權平均參考圖");
  }

  function parseColonPairs(s) {
    const m = s.match(/[：:]([^。]+)/);
    if (!m) return [];
    return [...m[1].matchAll(/([^\s、：:]+)\s+(\d+)/g)].map((x) => ({ label: x[1], value: Number(x[2]) }));
  }

  function buildDataModelSvg(q) {
    const stem = String(q.stem || "");
    const tag = String(q.topic_tag || "");

    /* --- 1. Pictographs (1-to-1 and scaled) --- */
    if (["象形圖閱讀", "象形圖合計", "象形圖相差", "象形圖（以一當多）"].includes(tag)) {
      const useStar = stem.includes("粒星");
      const scaleM = stem.match(/代表 (\d+)\s*(位同學|本|球)/);
      const scale = scaleM ? scaleM[1] : "1";
      const unitS = stem.includes("位同學") ? "位" : (stem.includes("本") ? "本" : "球");
      const keyIcon = useStar ? "⭐" : "●";
      // Handle seed format ("喜歡搭渡輪有 5 粒星、搭電車有 8 粒星、搭巴士有 6 粒星")
      let rows = [];
      const seedMatches = [...stem.matchAll(/(?:喜歡)?搭?([^、：:有]+?)有\s*(\d+)\s*(?:粒星|個圓點|個圖案)/g)];
      if (seedMatches.length >= 2 && !stem.includes("：蘋果") && stem.includes("喜歡")) {
        rows = seedMatches.map((m) => ({ label: m[1].trim(), count: Number(m[2]) }));
      }
      if (rows.length < 2) {
        rows = parseColonPairs(stem).map((p) => ({ label: p.label, count: p.value }));
      }
      if (rows.length >= 2) {
        return svgPictograph({
          rows,
          useStar,
          keyText: `${keyIcon} = ${scale} ${unitS}`,
          titleText: Number(scale) > 1 ? `象形圖（注意：1 個圖案 = ${scale} ${unitS}！）` : "象形圖（數一數每行圖案）"
        });
      }
    }

    /* --- 2. Tally Charts --- */
    if (tag === "正字記數統計") {
      const single = stem.match(/「([^」]+)」有 (\d+) 個完整「正」字加 (\d+) 劃/);
      if (single) {
        return svgTallyCard({
          rows: [{ label: single[1], value: Number(single[2]) * 5 + Number(single[3]) }],
          titleText: "「正」字記數：數一數有幾多票"
        });
      }
      const pairs = parseColonPairs(stem);
      if (pairs.length >= 2) {
        return svgTallyCard({ rows: pairs });
      }
    }

    /* --- 3. Grouped Bar Charts --- */
    if (tag === "複合棒形圖") {
      const groups = [...stem.matchAll(/([^\s、：:（]+)（甲班 (\d+)、乙班 (\d+)）/g)].map((m) => ({
        label: m[1],
        v1: Number(m[2]),
        v2: Number(m[3])
      }));
      if (groups.length >= 2) {
        return svgGroupedBarChart({ groups });
      }
    }

    /* --- 4. Simple & Medium Bar Charts / Tables --- */
    if (["簡易棒形圖閱讀", "簡單數表比較", "棒形圖與相差", "棒形圖合計與推算", "頻數統計與比較"].includes(tag)) {
      let pairs = parseColonPairs(stem);
      if (pairs.length < 2 && stem.includes("英文書") && stem.includes("中文書")) {
        const em = stem.match(/英文書\s*(\d+)/);
        const cm = stem.match(/中文書\s*(\d+)/);
        if (em && cm) pairs = [{ label: "英文書", value: Number(em[1]) }, { label: "中文書", value: Number(cm[1]) }];
      }
      if (pairs.length >= 2) {
        const thrM = stem.match(/超過 (\d+) 本/);
        return svgBarChart({
          bars: pairs,
          titleText: tag === "簡單數表比較" ? "每日閱讀量棒形圖" : (thrM ? `比較邊幾日 ≥ ${thrM[1]} 本` : "棒形圖數據對照"),
          targetLine: thrM ? Number(thrM[1]) : null,
          targetLabel: thrM ? `≥ ${thrM[1]} 本` : ""
        });
      }
    }

    /* --- 5. Line Charts --- */
    if (tag === "折線圖讀數" || tag === "折線圖趨勢與變化") {
      const pts = [...stem.matchAll(/(8時|9時|10時|11時|12時|1月|2月|3月|4月|5月)\s+(\d+)/g)];
      if (pts.length >= 3) {
        return svgLineChart({
          labels: pts.map((p) => p[1]),
          values: pts.map((p) => Number(p[2])),
          unit: stem.includes("°C") ? "°C" : "",
          titleText: tag === "折線圖趨勢與變化" ? "觀察邊一段斜度最陡（升得最多）" : "折線圖數值變化"
        });
      }
    }

    /* --- 6. Pie Charts (% and angles) --- */
    if (tag === "圓形圖（百分數）" || tag === "圓形圖（角度／分數）") {
      const isAngle = tag.includes("角度");
      const pairs = parseColonPairs(stem);
      const totM = stem.match(/(\d+)\s*(位同學|本|球)/);
      if (pairs.length >= 3) {
        return svgPieChart({
          slices: pairs,
          isAngle,
          totalText: totM ? `總數 ${totM[1]} ${totM[2] === "位同學" ? "位" : totM[2]}` : "",
          titleText: isAngle ? "圓形圖（成個圓 = 360°）" : "圓形圖（全部 = 100%）"
        });
      }
    }

    /* --- 7. Average & Missing-Value Average --- */
    if (tag === "平均數") {
      const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
      const vals = nums.slice(1);
      if (vals.length >= 3) {
        const bars = vals.map((v, i) => ({ label: `第${i + 1}項`, value: v }));
        return svgBarChart({ bars, titleText: `共 ${vals.length} 項：平均 = 總和 ÷ ${vals.length}` });
      }
    }

    if (tag === "已知平均數反求缺失值") {
      const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
      if (nums.length >= 6) {
        const mean = nums[1];
        const bars = [
          { label: "第1次", value: nums[3] },
          { label: "第2次", value: nums[4] },
          { label: "第3次", value: nums[5] },
          { label: "第4次", missing: true }
        ];
        return svgBarChart({
          bars,
          avgLine: mean,
          avgLabel: `平均 ${mean}`,
          titleText: `已知平均 ${mean} 分，求第 4 次（?）`
        });
      }
    }

    /* --- 8. Weighted Average --- */
    if (tag === "加權平均與分組統計") {
      const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));
      if (nums.length >= 4) {
        return svgWeightedAvg({
          n1: nums[0],
          a1: nums[1],
          n2: nums[2],
          a2: nums[3],
          unitLabel: stem.includes("公斤") ? "kg" : "分"
        });
      }
    }

    return "";
  }

  /* ---------- Main Dispatcher ---------- */
  function buildSvgForQuestion(q) {
    if (!q) return "";
    if (q.island === "algebra") return buildAlgebraSvg(q);
    if (q.island === "measure") return buildMeasureSvg(q);
    if (q.island === "data-model") return buildDataModelSvg(q);
    if (q.island !== "shape-space") return "";
    const stem = String(q.stem || "");
    const tag = String(q.topic_tag || "");
    const nums = [...stem.matchAll(/(\d+)/g)].map((m) => Number(m[1]));

    if (tag === "平行四邊形面積") {
      const b = matchVal(stem, /底(?:邊長|係)?\s*(\d+)\s*(厘米|毫米|米)/);
      const h = matchVal(stem, /高係\s*(\d+)\s*(厘米|毫米|米)/);
      const s = matchVal(stem, /斜邊各長\s*(\d+)\s*(厘米|毫米|米)/);
      return svgParallelogram({
        baseText: b ? numUnit(b.n, b.u) : "",
        heightText: h ? numUnit(h.n, h.u) : "",
        slantText: s ? numUnit(s.n, s.u) : "",
        titleText: s ? "⚠️ 注意：斜邊唔係對應高" : "面積 = 底 × 高"
      });
    }

    if (tag === "面積與單位換算" || tag === "平行四邊形單位換算") {
      const b = matchVal(stem, /底(?:長|係)\s*(\d+)\s*(厘米|毫米|米)/);
      const h = matchVal(stem, /高係\s*(\d+)\s*(厘米|毫米|米)/);
      return svgParallelogram({
        baseText: b ? numUnit(b.n, b.u) : "",
        heightText: h ? numUnit(h.n, h.u) : "",
        titleText: "先統一長度單位再計面積"
      });
    }

    if (tag === "平行四邊形反求底高") {
      const area = matchVal(stem, /面積係\s*(\d+)\s*(平方厘米|平方米)/);
      const b = matchVal(stem, /底邊長\s*(\d+)\s*(厘米|毫米|米)/);
      const h = matchVal(stem, /高係\s*(\d+)\s*(厘米|毫米|米)/);
      return svgParallelogram({
        areaText: area ? `面積 ${numUnit(area.n, area.u)}` : "",
        baseText: b ? numUnit(b.n, b.u) : "?",
        heightText: h ? numUnit(h.n, h.u) : "?",
        titleText: b ? "求對應高（?）" : "求對應底邊（?）"
      });
    }

    if (tag === "平行四邊形周界反推") {
      const p = nums[0];
      const s = nums[1];
      const h = nums[2];
      return svgParallelogram({
        baseText: "?",
        slantText: s ? `${s} cm` : "",
        heightText: h ? `${h} cm` : "",
        titleText: p ? `周界 = ${p} cm，先求底邊` : "周界反推底邊再計面積"
      });
    }

    if (tag === "底高倍數與面積") {
      if (stem.includes("總和") && nums.length >= 2) {
        return svgParallelogram({
          baseText: `高 × ${nums[0]}`,
          heightText: "?",
          titleText: `底 + 高 = ${nums[1]} cm`
        });
      }
      if (nums.length >= 2) {
        return svgParallelogram({
          baseText: `高 × ${nums[1]}`,
          heightText: `${nums[0]} cm`,
          titleText: `底係高嘅 ${nums[1]} 倍`
        });
      }
    }

    if (tag === "三角形面積") {
      const b = matchVal(stem, /底邊長\s*(\d+)\s*(厘米|毫米|米)/);
      const h = matchVal(stem, /高係\s*(\d+)\s*(厘米|毫米|米)/);
      return svgTriangle({
        baseText: b ? numUnit(b.n, b.u) : "",
        heightText: h ? numUnit(h.n, h.u) : "",
        titleText: "面積 = (底 × 高) ÷ 2"
      });
    }

    if (tag === "最大三角形面積" && nums.length >= 2) {
      if (stem.includes("平行四邊形")) {
        return svgMaxTriInParallelogram(`${nums[0]} cm`, `${nums[1]} cm`);
      }
      return svgRectOrSquare({
        isSquare: false,
        wText: `${nums[0]} cm`,
        hText: `${nums[1]} cm`,
        maxTri: true
      });
    }

    if (tag === "等腰三角形周界推底" && nums.length >= 2) {
      const isFindBase = stem.includes("其中一條腰長");
      return svgTriangle({
        baseText: isFindBase ? "?" : `${nums[1]} cm`,
        legText: isFindBase ? `${nums[1]} cm` : "?",
        equalTicks: true,
        titleText: `等腰三角形・周界 = ${nums[0]} cm`
      });
    }

    if (tag === "拼合平行四邊形" && nums.length >= 1) {
      const isCombine = stem.includes("拼成");
      return svgCombineParallelogram(isCombine ? "combine" : "halve", `${nums[0]} cm²`);
    }

    if (tag === "正方形面積" || tag === "平面圖形特徵") {
      return svgRectOrSquare({
        isSquare: true,
        wText: nums.length ? `${nums[0]} cm` : ""
      });
    }

    if (tag === "長方形面積" || tag === "長方形周界") {
      return svgRectOrSquare({
        isSquare: false,
        wText: nums.length >= 1 ? `${nums[0]} cm` : "",
        hText: nums.length >= 2 ? `${nums[1]} cm` : "",
        perimeterOnly: tag === "長方形周界"
      });
    }

    if (tag === "梯形面積" || tag === "梯形單位換算") {
      const a = matchVal(stem, /上底(?:係|長)?\s*(\d+)\s*(厘米|毫米|米)/);
      const b = matchVal(stem, /下底(?:係|長)?\s*(\d+)\s*(厘米|毫米|米)/);
      const h = matchVal(stem, /高係\s*(\d+)\s*(厘米|毫米|米)/);
      return svgTrapezium({
        topText: a ? `上底 ${numUnit(a.n, a.u)}` : "",
        botText: b ? `下底 ${numUnit(b.n, b.u)}` : "",
        heightText: h ? numUnit(h.n, h.u) : "",
        titleText: tag === "梯形單位換算" ? "先統一單位再計面積" : "面積 = (上底 + 下底) × 高 ÷ 2"
      });
    }

    if (tag === "梯形周界反推面積" && nums.length >= 4) {
      return svgTrapezium({
        topText: "上底 + 下底 = ?",
        botText: "",
        leftLeg: `${nums[1]} cm`,
        rightLeg: `${nums[2]} cm`,
        heightText: `${nums[3]} cm`,
        titleText: `周界 = ${nums[0]} cm，先扣兩腰`
      });
    }

    if (tag === "梯形塗色拆解" && nums.length >= 3) {
      return svgTrapezium({
        topText: `上底 ${nums[0]} cm`,
        botText: `下底 ${nums[1]} cm`,
        heightText: `${nums[2]} cm`,
        mode: "shaded",
        titleText: stem.includes("多幾多") ? "比較大三角形與白色小三角形" : "剪走白色小三角形後求塗色面積"
      });
    }

    if (tag === "梯形擴建面積比較" && nums.length >= 4) {
      return svgTrapezium({
        topText: `上底 ${nums[0]} m`,
        botText: `原下底 ${nums[1]} m`,
        heightText: `${nums[2]} m`,
        mode: "expand",
        extText: `+${nums[3]} m`,
        titleText: "求增加咗幾多平方米"
      });
    }

    if (tag === "梯形縮小面積比較" && nums.length >= 4) {
      return svgTrapezium({
        topText: `上底 ${nums[0]} m`,
        botText: `原下底 ${nums[1]} m`,
        heightText: `${nums[2]} m`,
        mode: "shrink",
        extText: `−${nums[3]} m`,
        titleText: "求減少咗幾多平方米"
      });
    }

    if (tag === "複合圖形面積加減") {
      return svgComposite(stem);
    }

    if (tag === "方格等積變形") {
      return svgGridReshape(stem);
    }

    if (tag === "鋪瓷磚單價計費") {
      const priceMatch = stem.match(/\$(\d+)/);
      const badge = priceMatch ? `$${priceMatch[1]} / m²` : "";
      if (stem.includes("梯形") && nums.length >= 3) {
        return svgTrapezium({
          topText: `上底 ${nums[0]} m`,
          botText: `下底 ${nums[1]} m`,
          heightText: `${nums[2]} m`,
          showTile: true,
          extraBadge: badge
        });
      }
      if (stem.includes("平行四邊形") && nums.length >= 2) {
        return svgParallelogram({
          baseText: `${nums[0]} m`,
          heightText: `${nums[1]} m`,
          showTile: true,
          extraBadge: badge
        });
      }
      if (nums.length >= 2) {
        return svgTriangle({
          baseText: `${nums[0]} m`,
          heightText: `${nums[1]} m`,
          showTile: true,
          extraBadge: badge
        });
      }
    }

    return "";
  }

  global.LPMathDiagrams = {
    buildSvgForQuestion
  };
})(window);
