// scripts/export-banks.mjs
// YarnOrb: export approved rows from Neon question_banks into data/banks/ JSON shards.
// Usage:
//   node scripts/export-banks.mjs --dry-run
//   node scripts/export-banks.mjs --subject math --dry-run
//   node scripts/export-banks.mjs --subject math --dry-run --input inputs/math-seed-batch.json
//   node scripts/export-banks.mjs --subject math   (writes data/banks/math-<island>-<tier>.json)
//   node scripts/export-banks.mjs                  (default: english -> data/banks/<island>-<tier>.json)

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "data", "banks");

const SUBJECT_CONFIG = {
  english: {
    prefix: "",
    islands: ["vocab", "phonics", "tense", "preposition", "grammar", "reading"],
    mcqIslands: new Set(["tense", "preposition", "grammar", "reading"])
  },
  math: {
    prefix: "math-",
    islands: ["num-ops", "frac-pct", "algebra", "measure", "shape-space", "data-model"],
    mcqIslands: new Set(["num-ops", "frac-pct", "algebra", "measure", "shape-space", "data-model"])
  }
};
const VALID_SUBJECTS = new Set(Object.keys(SUBJECT_CONFIG));
const TIERS = ["easy", "medium", "hard"];
const VALID_TIERS = new Set(TIERS);
const TIER_TO_GRADE = { easy: "P1-P2", medium: "P3-P4", hard: "P5-P6" };

function parseArgs(argv) {
  let dryRun = false;
  let inputFile = null;
  let subject = "english";

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--input" && argv[i + 1]) {
      inputFile = path.resolve(ROOT, argv[++i]);
    } else if (arg.startsWith("--input=")) {
      inputFile = path.resolve(ROOT, arg.slice("--input=".length));
    } else if (arg === "--subject" && argv[i + 1]) {
      subject = argv[++i].trim().toLowerCase();
    } else if (arg.startsWith("--subject=")) {
      subject = arg.slice("--subject=".length).trim().toLowerCase();
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/export-banks.mjs [--subject <english|math>] [--dry-run] [--input <path>]");
      process.exit(0);
    }
  }
  if (!VALID_SUBJECTS.has(subject)) {
    throw new Error(`Invalid --subject "${subject}" (expected: ${Array.from(VALID_SUBJECTS).join(", ")}).`);
  }
  return { dryRun, inputFile, subject };
}

// Same lightweight .env parser pattern as scripts/import-to-neon.mjs
function loadDotEnv(envFile) {
  if (!fs.existsSync(envFile)) return false;
  const content = fs.readFileSync(envFile, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) continue;
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
  return true;
}

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

// Include subject (default 'english') so English and Math items never collide fingerprints
function computeFingerprint({ subject = "english", island, tier, grade, stem, answer }) {
  const canonical = [
    normalizeText(subject || "english"),
    normalizeText(island),
    normalizeText(tier),
    normalizeText(grade),
    normalizeText(stem),
    normalizeText(answer)
  ].join("|");
  return crypto.createHash("sha256").update(canonical, "utf8").digest("hex");
}

function checkPiRedline(texts, label) {
  const joined = texts.filter(Boolean).join(" ");
  if (!/(π|\bpi\b|圓周率)/i.test(joined)) return null;
  const assignRe = /(?:π|\bpi\b|圓周率)\s*(?:=|≈|為|取|:|is)?\s*(\d+(?:\.\d+|\/\d+)?)/gi;
  let m;
  while ((m = assignRe.exec(joined)) !== null) {
    const val = m[1];
    if (val !== "3.14" && val !== "22/7") {
      return `${label}: invalid π value "${val}" (curriculum redline allows only 22/7 or 3.14).`;
    }
  }
  if (/\b3\.14(?:1\d*|2\d*|9\d*)\b/.test(joined)) {
    return `${label}: disallowed π approximation (only 22/7 or 3.14 allowed).`;
  }
  return null;
}

function parseJsonMaybe(value) {
  if (value == null) return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    try {
      return JSON.parse(trimmed);
    } catch {
      return null;
    }
  }
  return value;
}

function normalizeRow(row, idx, targetSubject) {
  const rowSubject = String(row?.subject ?? targetSubject ?? "english").trim().toLowerCase();
  const island = String(row?.island ?? "").trim().toLowerCase();
  const tier = String(row?.tier ?? "").trim().toLowerCase();
  const grade = String(row?.grade ?? TIER_TO_GRADE[tier] ?? "").trim();
  const topicTag = String(row?.topic_tag ?? row?.topic ?? island).trim();

  const stem = String(
    row?.stem ??
    row?.sentence ??
    row?.passage ??
    row?.prompt ??
    row?.word ??
    ""
  ).trim();

  const answer = String(row?.answer ?? row?.word ?? "").trim();

  // Support both options_json (Neon schema) and options (seed JSON)
  const rawOptions = parseJsonMaybe(row?.options_json ?? row?.options);
  const options = Array.isArray(rawOptions)
    ? rawOptions.map((o) => String(o ?? "").trim())
    : null;

  // Support both explanation_zh (Neon schema) and tip
  const explanationZh = String(row?.explanation_zh ?? row?.tip ?? "").trim();
  const sourceType = String(row?.source_type ?? "").trim();
  const diagramType = row?.diagram_type != null ? String(row.diagram_type).trim() : "";

  const rawFp = String(row?.fingerprint ?? "").trim().toLowerCase();
  const fingerprint = rawFp || (island && tier && grade && stem && answer
    ? computeFingerprint({ subject: rowSubject, island, tier, grade, stem, answer })
    : "");

  const item = {
    id: String(row?.id ?? `${targetSubject === "math" ? "m-" : ""}${island || "q"}-${tier || "t"}-${idx + 1}`),
    subject: rowSubject,
    island,
    tier,
    grade,
    topic_tag: topicTag,
    stem,
    answer,
    fingerprint
  };

  if (options) item.options = options;
  if (explanationZh) {
    item.explanation_zh = explanationZh;
    item.tip = explanationZh;
  }
  if (sourceType) item.source_type = sourceType;
  if (diagramType) item.diagram_type = diagramType;

  // Keep English-island convenience fields for existing game engines
  if (targetSubject === "english") {
    if (island === "reading") {
      item.passage = String(row?.passage ?? stem).trim();
    } else if (island === "tense" || island === "preposition" || island === "grammar") {
      item.sentence = String(row?.sentence ?? stem).trim();
    } else if (island === "vocab" || island === "phonics") {
      const word = String(row?.word ?? answer ?? stem).trim().toUpperCase();
      item.word = word;
      if (row?.zh) item.zh = String(row.zh);
      if (row?.emoji) item.emoji = String(row.emoji);
      if (row?.phonics) item.phonics = String(row.phonics);
      if (Array.isArray(row?.parts)) item.parts = row.parts;
    }
  }

  return {
    hasForbiddenPayload: Object.prototype.hasOwnProperty.call(row || {}, "payload") && row.payload !== undefined,
    status: String(row?.status ?? "approved").trim().toLowerCase(),
    subject: rowSubject,
    island,
    tier,
    grade,
    stem,
    answer,
    options,
    explanationZh,
    fingerprint,
    item
  };
}

function validateAndGroup(rawRows, targetSubject) {
  const cfg = SUBJECT_CONFIG[targetSubject];
  const validIslands = new Set(cfg.islands);
  const errors = [];
  const seenFingerprints = new Map();
  const grouped = {};
  for (const isl of cfg.islands) {
    grouped[isl] = {};
    for (const tr of TIERS) {
      grouped[isl][tr] = [];
    }
  }

  let skippedNonApproved = 0;
  let skippedOtherSubject = 0;

  rawRows.forEach((rawRow, idx) => {
    const label = `row[${idx}]`;
    const norm = normalizeRow(rawRow, idx, targetSubject);

    if (norm.status !== "approved") {
      skippedNonApproved += 1;
      return;
    }
    if (norm.subject !== targetSubject) {
      skippedOtherSubject += 1;
      return;
    }
    // Schema redline: question_banks forbids payload column/property
    if (norm.hasForbiddenPayload) {
      errors.push(`${label} (${norm.subject}/${norm.island}/${norm.tier}): forbidden "payload" field.`);
      return;
    }
    if (!validIslands.has(norm.island)) {
      errors.push(`${label}: invalid island "${norm.island}" for subject "${targetSubject}".`);
      return;
    }
    if (!VALID_TIERS.has(norm.tier)) {
      errors.push(`${label}: invalid tier "${norm.tier}".`);
      return;
    }
    if (!norm.stem) {
      errors.push(`${label} (${norm.island}/${norm.tier}): stem must be non-empty.`);
      return;
    }

    // MCQ redline: answer must exist inside options
    const isMcq = cfg.mcqIslands.has(norm.island) || Array.isArray(norm.options);
    if (isMcq) {
      if (!Array.isArray(norm.options) || norm.options.length === 0) {
        errors.push(`${label} (${norm.island}/${norm.tier}): MCQ item missing options array.`);
        return;
      }
      if (!norm.answer || !norm.options.includes(norm.answer)) {
        errors.push(`${label} (${norm.island}/${norm.tier}): answer "${norm.answer}" is not in options.`);
        return;
      }
    }

    // Curriculum π redline: only 22/7 or 3.14 allowed
    const piErr = checkPiRedline(
      [norm.stem, ...(norm.options || []), norm.answer, norm.explanationZh],
      `${label} (${norm.island}/${norm.tier})`
    );
    if (piErr) {
      errors.push(piErr);
      return;
    }

    if (!norm.fingerprint) {
      errors.push(`${label} (${norm.island}/${norm.tier}): missing fingerprint.`);
      return;
    }
    if (seenFingerprints.has(norm.fingerprint)) {
      errors.push(
        `${label} (${norm.island}/${norm.tier}): duplicate fingerprint "${norm.fingerprint}" (first seen at ${seenFingerprints.get(norm.fingerprint)}).`
      );
      return;
    }
    seenFingerprints.set(norm.fingerprint, label);

    grouped[norm.island][norm.tier].push(norm.item);
  });

  return {
    grouped,
    totalApproved: seenFingerprints.size,
    skippedNonApproved,
    skippedOtherSubject,
    errors
  };
}

async function fetchApprovedFromNeon(connectionString, subject) {
  const cfg = SUBJECT_CONFIG[subject];
  let pgMod;
  try {
    pgMod = await import("pg");
  } catch {
    throw new Error('Missing dependency "pg". Install it first with: npm install pg');
  }
  const Client = pgMod.Client ?? pgMod.default?.Client;
  if (typeof Client !== "function") {
    throw new Error('Could not resolve Client constructor from "pg".');
  }

  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: true }
  });

  await client.connect();
  try {
    const res = await client.query(
      `
      SELECT *
      FROM question_banks
      WHERE status = 'approved'
        AND island = ANY($1::text[])
        AND subject = $2
      ORDER BY island ASC, tier ASC, id ASC
      `,
      [cfg.islands, subject]
    );
    return res.rows;
  } finally {
    await client.end();
  }
}

function readFixtureRows(inputFile) {
  if (!fs.existsSync(inputFile)) {
    throw new Error(`Input fixture not found: ${path.relative(ROOT, inputFile)}`);
  }
  const parsed = JSON.parse(fs.readFileSync(inputFile, "utf8"));
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.rows)) return parsed.rows;
  if (parsed && Array.isArray(parsed.items)) return parsed.items;
  throw new Error("Fixture JSON must be an array (or an object containing rows/items array).");
}

function shardFileName(subject, island, tier) {
  const prefix = SUBJECT_CONFIG[subject].prefix;
  return `${prefix}${island}-${tier}.json`;
}

function buildShardStats(grouped, subject) {
  const cfg = SUBJECT_CONFIG[subject];
  const stats = {};
  let totalExported = 0;
  for (const isl of cfg.islands) {
    stats[isl] = {};
    for (const tr of TIERS) {
      const count = grouped[isl][tr].length;
      totalExported += count;
      stats[isl][tr] = {
        file: `data/banks/${shardFileName(subject, isl, tr)}`,
        count
      };
    }
  }
  return { stats, totalExported };
}

function writeShards(grouped, subject) {
  const cfg = SUBJECT_CONFIG[subject];
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const exportedAt = new Date().toISOString();
  const writtenFiles = [];

  for (const isl of cfg.islands) {
    for (const tr of TIERS) {
      const items = grouped[isl][tr];
      if (items.length === 0) continue; // avoid wiping existing non-empty shards

      const fileName = shardFileName(subject, isl, tr);
      const fullPath = path.join(OUT_DIR, fileName);
      const payload = {
        meta: {
          subject,
          island: isl,
          tier: tr,
          grade: TIER_TO_GRADE[tr],
          count: items.length,
          unique: items.length,
          version: "neon-approved",
          exportedAt
        },
        items
      };
      fs.writeFileSync(fullPath, JSON.stringify(payload), "utf8");
      writtenFiles.push(`data/banks/${fileName}`);
    }
  }
  return writtenFiles;
}

async function main() {
  const { dryRun, inputFile, subject } = parseArgs(process.argv.slice(2));
  const envLoaded = loadDotEnv(ENV_PATH);
  const databaseUrl = (process.env.DATABASE_URL || "").trim();

  if (!inputFile && !databaseUrl) {
    console.error("Error: DATABASE_URL is not set. Add it to .env or environment variables before exporting.");
    process.exit(1);
  }

  const rawRows = inputFile
    ? readFixtureRows(inputFile)
    : await fetchApprovedFromNeon(databaseUrl, subject);

  const { grouped, totalApproved, skippedNonApproved, skippedOtherSubject, errors } = validateAndGroup(rawRows, subject);

  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s). No files were overwritten:`);
    for (const msg of errors.slice(0, 20)) {
      console.error(`  - ${msg}`);
    }
    if (errors.length > 20) {
      console.error(`  ...and ${errors.length - 20} more.`);
    }
    process.exit(1);
  }

  const { stats, totalExported } = buildShardStats(grouped, subject);

  console.log(
    JSON.stringify(
      {
        mode: dryRun ? "dry-run" : "export",
        subject,
        source: inputFile ? `fixture:${path.relative(ROOT, inputFile)}` : "neon:question_banks",
        envFileLoaded: envLoaded,
        databaseUrlConfigured: Boolean(databaseUrl),
        totalRowsRead: rawRows.length,
        skippedNonApproved,
        skippedOtherSubject,
        totalApprovedValidated: totalApproved,
        totalExported,
        shards: stats
      },
      null,
      2
    )
  );

  if (dryRun) {
    console.log("Dry run passed. data/banks/*.json were NOT overwritten.");
    return;
  }

  const writtenFiles = writeShards(grouped, subject);
  console.log(
    JSON.stringify(
      {
        status: "exported",
        subject,
        writtenCount: writtenFiles.length,
        writtenFiles
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("Export failed:", err?.message || err);
  process.exit(1);
});
