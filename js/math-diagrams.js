/**
 * YarnOrb Math Planet — Inline SVG Geometry Diagram Renderer
 * Generates crisp, proportional, yarn-styled SVG reference diagrams for
 * shape-space (幾何拼砌島) area & perimeter questions directly from question text.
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

  /* ---------- Main Dispatcher ---------- */
  function buildSvgForQuestion(q) {
    if (!q || q.island !== "shape-space") return "";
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
