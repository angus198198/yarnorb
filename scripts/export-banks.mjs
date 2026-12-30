// scripts/export-banks.mjs
// YarnOrb: export approved rows from Neon question_banks into data/banks/<island>-<tier>.json.
// Usage:
//   node scripts/export-banks.mjs --dry-run
//   node scripts/export-banks.mjs
//   node scripts/export-banks.mjs --dry-run --input <local-json-fixture>

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");
const OUT_DIR = path.join(ROOT, "data", "banks");

const ISLANDS = ["vocab", "phonics", "tense", "preposition", "grammar", "reading"];
const TIERS = ["easy", "medium", "hard"];
const VALID_ISLANDS = new Set(ISLANDS);
const VALID_TIERS = new Set(TIERS);
const MCQ_ISLANDS = new Set(["tense", "preposition", "grammar", "reading"]);
const TIER_TO_GRADE = { easy: "P1-P2", medium: "P3-P4", hard: "P5-P6" };

function parseArgs(argv) {
  let dryRun = false;
  let inputFile = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--input" && argv[i + 1]) {
      inputFile = path.resolve(ROOT, argv[++i]);
    } else if (arg.startsWith("--input=")) {
      inputFile = path.resolve(ROOT, arg.slice("--input=".length));
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/export-banks.mjs [--dry-run] [--input <path>]");
      process.exit(0);
    }
  }
  return { dryRun, inputFile };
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

function computeFingerprint({ island, tier, grade, stem, answer }) {
  const canonical = [
    normalizeText(island),
    normalizeText(tier),
    normalizeText(grade),
    normalizeText(stem),
    normalizeText(answer)
  ].join("|");
  return crypto.createHash("sha256").update(canonical, "utf8").digest("hex");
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

function normalizeRow(row, idx) {
  const payloadObj = parseJsonMaybe(row?.payload);
  const payload = payloadObj && typeof payloadObj === "object" && !Array.isArray(payloadObj)
    ? payloadObj
    : {};

  const island = String(row?.island ?? payload.island ?? "").trim().toLowerCase();
  const tier = String(row?.tier ?? payload.tier ?? "").trim().toLowerCase();
  const grade = String(row?.grade ?? payload.grade ?? TIER_TO_GRADE[tier] ?? "").trim();

  const stem = String(
    row?.stem ??
    row?.sentence ??
    row?.passage ??
    row?.prompt ??
    payload.stem ??
    payload.sentence ??
    payload.passage ??
    payload.prompt ??
    payload.word ??
    ""
  ).trim();

  const answer = String(row?.answer ?? payload.answer ?? payload.word ?? "").trim();

  // Support both options_json (Neon schema) and options (import-to-neon schema)
  const rawOptions = parseJsonMaybe(row?.options_json ?? row?.options ?? payload.options);
  const options = Array.isArray(rawOptions)
    ? rawOptions.map((o) => String(o ?? "").trim())
    : null;

  // Support both explanation_zh (Neon schema) and tip (import-to-neon schema)
  const tip = String(row?.explanation_zh ?? row?.tip ?? payload.tip ?? "").trim();

  const rawFp = String(row?.fingerprint ?? "").trim().toLowerCase();
  const fingerprint = rawFp || (island && tier && grade && stem && answer
    ? computeFingerprint({ island, tier, grade, stem, answer })
    : "");

  // Build shard item compatible with js/bank-loader.js and all 6 game engines
  const item = {
    ...payload,
    id: String(row?.id ?? payload.id ?? `${island || "q"}-${tier || "t"}-${idx + 1}`),
    tier,
    grade,
    fingerprint
  };

  if (tip) item.tip = tip;
  if (options) item.options = options;
  if (answer) item.answer = answer;

  if (island === "reading") {
    item.passage = String(payload.passage ?? stem).trim();
  } else if (island === "tense" || island === "preposition" || island === "grammar") {
    item.sentence = String(payload.sentence ?? stem).trim();
  } else if (island === "vocab" || island === "phonics") {
    const word = String(payload.word ?? row?.word ?? answer ?? stem).trim().toUpperCase();
    item.word = word;
    if (island === "phonics" && !Array.isArray(item.parts) && typeof item.phonics === "string") {
      item.parts = item.phonics.split("-").map((p) => p.trim().toUpperCase()).filter(Boolean);
    }
  }

  return {
    status: String(row?.status ?? "approved").trim().toLowerCase(),
    island,
    tier,
    grade,
    stem,
    answer,
    options,
    fingerprint,
    item
  };
}

function validateAndGroup(rawRows) {
  const errors = [];
  const seenFingerprints = new Map();
  const grouped = {};
  for (const isl of ISLANDS) {
    grouped[isl] = {};
    for (const tr of TIERS) {
      grouped[isl][tr] = [];
    }
  }

  let skippedNonApproved = 0;

  rawRows.forEach((rawRow, idx) => {
    const label = `row[${idx}]`;
    const norm = normalizeRow(rawRow, idx);

    // Defensive check in case --input fixture contains mixed statuses
    if (norm.status !== "approved") {
      skippedNonApproved += 1;
      return;
    }

    if (!VALID_ISLANDS.has(norm.island)) {
      errors.push(`${label}: invalid island "${norm.island}".`);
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

    // MCQ check: answer must exist inside options
    const isMcq = MCQ_ISLANDS.has(norm.island) || Array.isArray(norm.options);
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
    errors
  };
}

async function fetchApprovedFromNeon(connectionString) {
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
    const res = await client.query(`
      SELECT *
      FROM question_banks
      WHERE status = 'approved'
      ORDER BY island ASC, tier ASC, id ASC
    `);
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

function buildShardStats(grouped) {
  const stats = {};
  let totalExported = 0;
  for (const isl of ISLANDS) {
    stats[isl] = {};
    for (const tr of TIERS) {
      const count = grouped[isl][tr].length;
      totalExported += count;
      stats[isl][tr] = {
        file: `data/banks/${isl}-${tr}.json`,
        count
      };
    }
  }
  return { stats, totalExported };
}

function writeShards(grouped) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const exportedAt = new Date().toISOString();
  const writtenFiles = [];

  for (const isl of ISLANDS) {
    for (const tr of TIERS) {
      const items = grouped[isl][tr];
      if (items.length === 0) continue; // avoid wiping existing non-empty shards with empty arrays

      const fileName = `${isl}-${tr}.json`;
      const fullPath = path.join(OUT_DIR, fileName);
      const payload = {
        meta: {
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
  const { dryRun, inputFile } = parseArgs(process.argv.slice(2));
  const envLoaded = loadDotEnv(ENV_PATH);
  const databaseUrl = (process.env.DATABASE_URL || "").trim();

  if (!inputFile && !databaseUrl) {
    console.error("Error: DATABASE_URL is not set. Add it to .env or environment variables before exporting.");
    process.exit(1);
  }

  const rawRows = inputFile
    ? readFixtureRows(inputFile)
    : await fetchApprovedFromNeon(databaseUrl);

  const { grouped, totalApproved, skippedNonApproved, errors } = validateAndGroup(rawRows);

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

  const { stats, totalExported } = buildShardStats(grouped);

  console.log(
    JSON.stringify(
      {
        mode: dryRun ? "dry-run" : "export",
        source: inputFile ? `fixture:${path.relative(ROOT, inputFile)}` : "neon:question_banks",
        envFileLoaded: envLoaded,
        databaseUrlConfigured: Boolean(databaseUrl),
        totalRowsRead: rawRows.length,
        skippedNonApproved,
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

  const writtenFiles = writeShards(grouped);
  console.log(
    JSON.stringify(
      {
        status: "exported",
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
