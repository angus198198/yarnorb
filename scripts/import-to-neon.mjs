// scripts/import-to-neon.mjs
// YarnOrb: validate seed-batch.json, compute SHA-256 fingerprints, and import drafts into Neon PostgreSQL.
// Usage:
//   node scripts/import-to-neon.mjs --dry-run
//   node scripts/import-to-neon.mjs --dry-run --file inputs/seed-batch.example.json
//   node scripts/import-to-neon.mjs

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ENV_PATH = path.join(ROOT, ".env");
const DEFAULT_INPUT_PATH = path.join(ROOT, "inputs", "seed-batch.json");

const SUBJECT_ISLANDS = {
  english: new Set(["vocab", "phonics", "tense", "preposition", "grammar", "reading"]),
  math: new Set(["num-ops", "frac-pct", "algebra", "measure", "shape-space", "data-model"])
};
const VALID_SUBJECTS = new Set(Object.keys(SUBJECT_ISLANDS));
const MCQ_ISLANDS = new Set(["tense", "preposition", "grammar", "reading", "num-ops", "frac-pct", "algebra", "measure", "shape-space", "data-model"]);
const VALID_TIERS = new Set(["easy", "medium", "hard"]);

function parseArgs(argv) {
  let dryRun = false;
  let filePath = DEFAULT_INPUT_PATH;
  let defaultSubject = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--file" && argv[i + 1]) {
      filePath = path.resolve(ROOT, argv[++i]);
    } else if (arg.startsWith("--file=")) {
      filePath = path.resolve(ROOT, arg.slice("--file=".length));
    } else if (arg === "--subject" && argv[i + 1]) {
      defaultSubject = argv[++i].trim().toLowerCase();
    } else if (arg.startsWith("--subject=")) {
      defaultSubject = arg.slice("--subject=".length).trim().toLowerCase();
    } else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/import-to-neon.mjs [--dry-run] [--file <path>] [--subject <english|math>]");
      process.exit(0);
    }
  }
  return { dryRun, filePath, defaultSubject };
}

// Lightweight .env parser (no external dotenv dependency required)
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

function extractStem(item) {
  return String(
    item?.stem ??
    item?.sentence ??
    item?.passage ??
    item?.prompt ??
    item?.word ??
    ""
  ).trim();
}

function extractAnswer(item) {
  return String(item?.answer ?? item?.word ?? "").trim();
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

function readSeedItems(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Input file not found: ${path.relative(ROOT, filePath)}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`Invalid JSON in ${path.relative(ROOT, filePath)}: ${err.message}`);
  }

  // Primary contract: JSON array. Also gracefully unwrap { items: [...] } templates.
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.items)) return parsed.items;
  throw new Error("Seed batch JSON must be an array (or an object containing an items array).");
}

function validateAndNormalize(items, defaultSubject = null) {
  const errors = [];
  const rows = [];
  const seenFingerprints = new Set();
  let duplicateInBatch = 0;

  items.forEach((item, idx) => {
    const label = `row[${idx}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      errors.push(`${label}: must be a JSON object.`);
      return;
    }

    // Curriculum / schema redline: question_banks forbids payload field
    if (Object.prototype.hasOwnProperty.call(item, "payload") && item.payload !== undefined) {
      errors.push(`${label}: forbidden "payload" field (not permitted in question_banks schema).`);
      return;
    }

    const subject = String(item.subject ?? defaultSubject ?? "english").trim().toLowerCase();
    if (!VALID_SUBJECTS.has(subject)) {
      errors.push(`${label}: invalid subject "${subject}" (expected: ${Array.from(VALID_SUBJECTS).join(", ")}).`);
      return;
    }

    const island = String(item.island ?? "").trim().toLowerCase();
    const allowedIslands = SUBJECT_ISLANDS[subject];
    if (!allowedIslands.has(island)) {
      errors.push(`${label}: invalid island "${item.island ?? ""}" for subject "${subject}" (expected: ${Array.from(allowedIslands).join(", ")}).`);
      return;
    }

    const tier = String(item.tier ?? "").trim().toLowerCase();
    const grade = String(item.grade ?? "").trim();
    const topicTag = String(
      item.topic_tag ??
      item.topic ??
      item.tense ??
      item.type ??
      item.category ??
      island
    ).trim();
    const stem = extractStem(item);
    const answer = extractAnswer(item);
    const rawOptions = Array.isArray(item.options)
      ? item.options
      : Array.isArray(item.options_json)
        ? item.options_json
        : null;
    const options = rawOptions ? rawOptions.map((o) => String(o ?? "").trim()) : null;
    const explanationZh = (item.explanation_zh ?? item.tip) != null
      ? String(item.explanation_zh ?? item.tip).trim()
      : null;
    const sourceType = String(item.source_type ?? (subject === "math" ? "math-seed" : "seed-batch")).trim();
    const diagramType = item.diagram_type != null && String(item.diagram_type).trim()
      ? String(item.diagram_type).trim()
      : null;

    if (!VALID_TIERS.has(tier)) {
      errors.push(`${label}: invalid tier "${item.tier ?? ""}" (expected one of: ${Array.from(VALID_TIERS).join(", ")}).`);
      return;
    }
    if (!grade) {
      errors.push(`${label}: missing required "grade".`);
      return;
    }
    if (!stem) {
      errors.push(`${label}: missing required "stem" (or sentence/passage/prompt/word).`);
      return;
    }
    if (!answer) {
      errors.push(`${label}: missing required "answer" (or word).`);
      return;
    }

    // MCQ redline: answer must be present in options
    if (MCQ_ISLANDS.has(island) || Array.isArray(options)) {
      if (!Array.isArray(options) || options.length === 0) {
        errors.push(`${label} (${subject}/${island}/${tier}): MCQ item missing options array.`);
        return;
      }
      if (!options.includes(answer)) {
        errors.push(`${label} (${subject}/${island}/${tier}): answer "${answer}" is not in options.`);
        return;
      }
    }

    // Curriculum π redline: only 22/7 or 3.14 allowed
    const piErr = checkPiRedline([stem, ...(options || []), answer, explanationZh], label);
    if (piErr) {
      errors.push(piErr);
      return;
    }

    const fingerprint = computeFingerprint({ subject, island, tier, grade, stem, answer });
    if (seenFingerprints.has(fingerprint)) {
      duplicateInBatch += 1;
    } else {
      seenFingerprints.add(fingerprint);
    }

    rows.push({
      subject,
      island,
      tier,
      grade,
      topicTag: topicTag || island,
      stem,
      options,
      answer,
      explanationZh,
      sourceType: sourceType || (subject === "math" ? "math-seed" : "seed-batch"),
      diagramType,
      fingerprint
    });
  });

  return {
    rows,
    uniqueFingerprints: seenFingerprints.size,
    duplicateInBatch,
    errors
  };
}

async function importIntoNeon(connectionString, rows) {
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
  let inserted = 0;
  let skipped = 0;

  try {
    // Auto-detect optional diagram_type column so script works before and after ALTER TABLE
    const colCheck = await client.query(`
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'question_banks'
        AND column_name = 'diagram_type'
      LIMIT 1
    `);
    const hasDiagramCol = colCheck.rowCount > 0;
    if (!hasDiagramCol && rows.some((r) => r.diagramType)) {
      console.warn('[import-to-neon] Note: column "diagram_type" not found in question_banks; skipping diagram_type until ALTER TABLE is run.');
    }

    await client.query("BEGIN");

    const sql = hasDiagramCol
      ? `
        INSERT INTO question_banks (
          subject,
          island,
          tier,
          grade,
          topic_tag,
          stem,
          options_json,
          answer,
          explanation_zh,
          fingerprint,
          source_type,
          diagram_type,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, $12, 'draft')
        ON CONFLICT (fingerprint) DO NOTHING
      `
      : `
        INSERT INTO question_banks (
          subject,
          island,
          tier,
          grade,
          topic_tag,
          stem,
          options_json,
          answer,
          explanation_zh,
          fingerprint,
          source_type,
          status
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, 'draft')
        ON CONFLICT (fingerprint) DO NOTHING
      `;

    for (const row of rows) {
      const params = [
        row.subject || "english",
        row.island,
        row.tier,
        row.grade,
        row.topicTag,
        row.stem,
        row.options ? JSON.stringify(row.options) : null,
        row.answer,
        row.explanationZh,
        row.fingerprint,
        row.sourceType
      ];
      if (hasDiagramCol) params.push(row.diagramType);
      const res = await client.query(sql, params);
      if (res.rowCount > 0) inserted += 1;
      else skipped += 1;
    }

    await client.query("COMMIT");
    return { inserted, skipped, hasDiagramCol };
  } catch (err) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // ignore rollback failure while propagating original error
    }
    throw err;
  } finally {
    await client.end();
  }
}

async function main() {
  const { dryRun, filePath, defaultSubject } = parseArgs(process.argv.slice(2));
  const envLoaded = loadDotEnv(ENV_PATH);
  const databaseUrl = (process.env.DATABASE_URL || "").trim();

  if (!databaseUrl && !dryRun) {
    console.error("Error: DATABASE_URL is not set. Add it to .env or environment variables before importing.");
    process.exit(1);
  }

  const rawItems = readSeedItems(filePath);
  const { rows, uniqueFingerprints, duplicateInBatch, errors } = validateAndNormalize(rawItems, defaultSubject);

  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s):`);
    for (const msg of errors.slice(0, 20)) {
      console.error(`  - ${msg}`);
    }
    if (errors.length > 20) {
      console.error(`  ...and ${errors.length - 20} more.`);
    }
    process.exit(1);
  }

  console.log(
    JSON.stringify(
      {
        mode: dryRun ? "dry-run" : "import",
        envFileLoaded: envLoaded,
        databaseUrlConfigured: Boolean(databaseUrl),
        inputFile: path.relative(ROOT, filePath),
        totalItems: rows.length,
        uniqueFingerprints,
        duplicateInBatch,
        sampleFingerprints: rows.slice(0, 3).map((r) => ({
          subject: r.subject,
          island: r.island,
          tier: r.tier,
          grade: r.grade,
          fingerprint: r.fingerprint
        }))
      },
      null,
      2
    )
  );

  if (dryRun) {
    console.log("Dry run passed. No database writes performed.");
    return;
  }

  const { inserted, skipped } = await importIntoNeon(databaseUrl, rows);
  console.log(
    JSON.stringify(
      {
        status: "committed",
        inserted,
        skippedConflicts: skipped,
        targetTable: "question_banks",
        rowStatus: "draft"
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("Import failed:", err?.message || err);
  process.exit(1);
});
