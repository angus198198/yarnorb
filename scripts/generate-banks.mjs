// scripts/generate-banks.mjs
// YarnOrb 9,000-question bank generator (6 islands × 3 tiers × 500 unique items).
// Run: node scripts/generate-banks.mjs
// Output: data/banks/<island>-<tier>.json and data/banks/summary.json

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { EASY_RAW, MEDIUM_RAW, HARD_RAW } from "./vocab-lexicon.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "data", "banks");
const TARGET = 500;
const ISLANDS = ["vocab", "phonics", "tense", "preposition", "grammar", "reading"];
const TIERS = ["easy", "medium", "hard"];
const TIER_TO_GRADE = { easy: "P1-P2", medium: "P3-P4", hard: "P5-P6" };

// Deterministic PRNG (Mulberry32) so output stays clean & reproducible
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(arr, rng) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Safely load existing data/*.js globals without mutating them
function loadLegacyGlobals() {
  const sandbox = { window: {} };
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  for (const file of ["words.js", "tense-bank.js", "preposition-bank.js", "grammar-bank.js", "reading-bank.js"]) {
    const full = path.join(ROOT, "data", file);
    if (fs.existsSync(full)) {
      const code = fs.readFileSync(full, "utf8");
      vm.runInContext(code, sandbox, { filename: file });
    }
  }
  return sandbox.window;
}

function parseLexicon(raw, tier, grade) {
  const seen = new Set();
  const out = [];
  for (const line of raw.trim().split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const [wordRaw, zh, emoji, phonicsRaw, category, sentence] = trimmed.split("|");
    const word = String(wordRaw || "").trim().toUpperCase();
    if (!/^[A-Z]+$/.test(word)) continue;
    if (seen.has(word)) continue;
    seen.add(word);
    const parts = String(phonicsRaw || "")
      .split("-")
      .map((p) => p.trim().toUpperCase())
      .filter(Boolean);
    const validParts = parts.length >= 2 && parts.join("") === word ? parts : splitFallback(word);
    out.push({
      word,
      zh: zh.trim(),
      emoji: emoji.trim(),
      phonics: validParts.join("-"),
      parts: validParts,
      category: (category || "school").trim(),
      grade,
      tier,
      sentence: sentence.trim()
    });
  }
  return out;
}

function splitFallback(word) {
  if (word.length <= 2) return [word[0], word.slice(1)];
  const mid = Math.ceil(word.length / 2);
  return [word.slice(0, mid), word.slice(mid)];
}

// Merge clean legacy words (skipping -2..-10 placeholders) so every original word is honoured
function mergeLegacyCleanWords(lexiconMap, wordBank) {
  if (!wordBank) return;
  for (const [cat, rows] of Object.entries(wordBank)) {
    for (const row of rows || []) {
      const w = String(row[0] || "").toUpperCase();
      if (!/^[A-Z]+$/.test(w)) continue;
      const grade = row[4] || "P1-P2";
      const tier = grade === "P5-P6" ? "hard" : grade === "P3-P4" ? "medium" : "easy";
      const list = lexiconMap[tier];
      if (!list.some((x) => x.word === w)) {
        const rawParts = String(row[3] || "").split("-").map((p) => p.trim().toUpperCase()).filter(Boolean);
        const parts = rawParts.length >= 2 && rawParts.join("") === w ? rawParts : splitFallback(w);
        list.unshift({
          word: w,
          zh: row[1],
          emoji: row[2] || "🧶",
          phonics: parts.join("-"),
          parts,
          category: cat,
          grade,
          tier,
          sentence: row[5] || `I can spell the word ${w.toLowerCase()}.`
        });
      }
    }
  }
}

// ---------- Vocab & Phonics Generators ----------
function buildVocabBank(tier, words, rng) {
  // Fix: dedup key combines uppercase word (NOT truncated slice/50 cap!)
  const seen = new Set();
  const out = [];
  for (const item of shuffle(words, rng)) {
    const dedupKey = `${tier}:${item.word}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    out.push({
      id: `v-${tier}-${out.length + 1}`,
      tier,
      grade: item.grade,
      category: item.category,
      word: item.word,
      zh: item.zh,
      emoji: item.emoji,
      phonics: item.phonics,
      sentence: item.sentence
    });
    if (out.length === TARGET) break;
  }
  return { items: out, uniqueKeys: seen.size };
}

function buildPhonicsBank(tier, words, rng) {
  // Fix: dedup key uses word + syllable join so every tier yields full 500 unique puzzles
  const seen = new Set();
  const out = [];
  for (const item of shuffle(words, rng)) {
    const parts = item.parts.length >= 2 && item.parts.join("") === item.word ? item.parts : splitFallback(item.word);
    const dedupKey = `${tier}:${item.word}:${parts.join("-")}`;
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    const vowels = [...new Set(item.word.split("").filter((c) => "AEIOU".includes(c)))];
    out.push({
      id: `ph-${tier}-${out.length + 1}`,
      tier,
      grade: item.grade,
      category: item.category,
      word: item.word,
      zh: item.zh,
      emoji: item.emoji,
      phonics: parts.join("-"),
      parts,
      vowels,
      sentence: item.sentence
    });
    if (out.length === TARGET) break;
  }
  return { items: out, uniqueKeys: seen.size };
}

// ---------- Unique Pool Helper ----------
function makeCollector(target, dedupFn) {
  const seen = new Set();
  const items = [];
  return {
    add(item) {
      if (items.length >= target) return false;
      const key = dedupFn(item);
      if (seen.has(key)) return false;
      seen.add(key);
      items.push(item);
      return true;
    },
    size: () => items.length,
    get: () => items,
    unique: () => seen.size
  };
}

function buildOptions(correct, distractors, rng) {
  const uniq = [correct];
  for (const d of shuffle(distractors, rng)) {
    if (d && d !== correct && !uniq.includes(d)) uniq.push(d);
    if (uniq.length === 4) break;
  }
  return shuffle(uniq, rng);
}

// ---------- Tense Generator (100% agreement-checked) ----------
function beForm(subj) {
  if (subj.kind === "I") return "am";
  if (subj.kind === "plural") return "are";
  return "is";
}
function bePast(subj) {
  return subj.kind === "plural" ? "were" : "was";
}
function hasForm(subj) {
  return subj.kind === "sg3" ? "has" : "have";
}
function verbPres(subj, v) {
  return subj.kind === "sg3" ? v.s : v.base;
}

const TENSE_SUBJECTS = {
  easy: [
    { text: "I", kind: "I" }, { text: "You", kind: "plural" }, { text: "We", kind: "plural" },
    { text: "They", kind: "plural" }, { text: "Tom", kind: "sg3" }, { text: "Amy", kind: "sg3" },
    { text: "Ben", kind: "sg3" }, { text: "Mia", kind: "sg3" }, { text: "Leo", kind: "sg3" },
    { text: "Sam", kind: "sg3" }, { text: "Chloe", kind: "sg3" }, { text: "My mum", kind: "sg3" },
    { text: "My dad", kind: "sg3" }, { text: "The puppy", kind: "sg3" }, { text: "The kitten", kind: "sg3" },
    { text: "My sister", kind: "sg3" }, { text: "My brother", kind: "sg3" }, { text: "Our teacher", kind: "sg3" },
    { text: "The boys", kind: "plural" }, { text: "The girls", kind: "plural" }, { text: "My friends", kind: "plural" }
  ],
  medium: [
    { text: "I", kind: "I" }, { text: "We", kind: "plural" }, { text: "They", kind: "plural" },
    { text: "Our class", kind: "sg3" }, { text: "My cousin", kind: "sg3" }, { text: "Grandma", kind: "sg3" },
    { text: "Grandpa", kind: "sg3" }, { text: "The chef", kind: "sg3" }, { text: "The pilot", kind: "sg3" },
    { text: "Emily", kind: "sg3" }, { text: "Daniel", kind: "sg3" }, { text: "Lucas", kind: "sg3" },
    { text: "Sophie", kind: "sg3" }, { text: "The pupils", kind: "plural" }, { text: "The players", kind: "plural" },
    { text: "The bakers", kind: "plural" }, { text: "My parents", kind: "plural" }, { text: "Uncle Ray", kind: "sg3" },
    { text: "Aunt May", kind: "sg3" }, { text: "The librarian", kind: "sg3" }
  ],
  hard: [
    { text: "I", kind: "I" }, { text: "We", kind: "plural" }, { text: "They", kind: "plural" },
    { text: "The scientist", kind: "sg3" }, { text: "The architect", kind: "sg3" }, { text: "Our captain", kind: "sg3" },
    { text: "The choir", kind: "sg3" }, { text: "Natalie", kind: "sg3" }, { text: "Marcus", kind: "sg3" },
    { text: "Hannah", kind: "sg3" }, { text: "Oliver", kind: "sg3" }, { text: "The volunteers", kind: "plural" },
    { text: "The hikers", kind: "plural" }, { text: "The reporters", kind: "plural" }, { text: "Both teams", kind: "plural" },
    { text: "My classmates", kind: "plural" }, { text: "Dr. Chan", kind: "sg3" }, { text: "Mrs. Wong", kind: "sg3" },
    { text: "The artist", kind: "sg3" }, { text: "The coach", kind: "sg3" }
  ]
};

const TENSE_VERBS = {
  easy: [
    { base: "drink", s: "drinks", ing: "drinking", past: "drank", pp: "drunk", obj: "warm milk" },
    { base: "read", s: "reads", ing: "reading", past: "read", pp: "read", obj: "a storybook" },
    { base: "eat", s: "eats", ing: "eating", past: "ate", pp: "eaten", obj: "fresh fruit" },
    { base: "draw", s: "draws", ing: "drawing", past: "drew", pp: "drawn", obj: "a rainbow star" },
    { base: "wash", s: "washes", ing: "washing", past: "washed", pp: "washed", obj: "the red apples" },
    { base: "sing", s: "sings", ing: "singing", past: "sang", pp: "sung", obj: "a cheerful song" },
    { base: "play", s: "plays", ing: "playing", past: "played", pp: "played", obj: "with wool toys" },
    { base: "open", s: "opens", ing: "opening", past: "opened", pp: "opened", obj: "the bright window" },
    { base: "clean", s: "cleans", ing: "cleaning", past: "cleaned", pp: "cleaned", obj: "the tidy desk" },
    { base: "water", s: "waters", ing: "watering", past: "watered", pp: "watered", obj: "the green plants" },
    { base: "kick", s: "kicks", ing: "kicking", past: "kicked", pp: "kicked", obj: "the soft ball" },
    { base: "paint", s: "paints", ing: "painting", past: "painted", pp: "painted", obj: "a paper sun" },
    { base: "help", s: "helps", ing: "helping", past: "helped", pp: "helped", obj: "a new classmate" },
    { base: "watch", s: "watches", ing: "watching", past: "watched", pp: "watched", obj: "the yellow ducks" },
    { base: "bake", s: "bakes", ing: "baking", past: "baked", pp: "baked", obj: "sweet cookies" },
    { base: "tidy", s: "tidies", ing: "tidying", past: "tidied", pp: "tidied", obj: "the colourful shelf" },
    { base: "fold", s: "folds", ing: "folding", past: "folded", pp: "folded", obj: "a warm scarf" },
    { base: "ride", s: "rides", ing: "riding", past: "rode", pp: "ridden", obj: "a little bike" },
    { base: "write", s: "writes", ing: "writing", past: "wrote", pp: "written", obj: "a neat note" },
    { base: "feed", s: "feeds", ing: "feeding", past: "fed", pp: "fed", obj: "the white rabbit" },
    { base: "catch", s: "catches", ing: "catching", past: "caught", pp: "caught", obj: "the light ball" },
    { base: "carry", s: "carries", ing: "carrying", past: "carried", pp: "carried", obj: "the craft basket" },
    { base: "brush", s: "brushes", ing: "brushing", past: "brushed", pp: "brushed", obj: "the soft rug" },
    { base: "fly", s: "flies", ing: "flying", past: "flew", pp: "flown", obj: "a red kite" },
    { base: "make", s: "makes", ing: "making", past: "made", pp: "made", obj: "a yarn heart" },
    { base: "pick", s: "picks", ing: "picking", past: "picked", pp: "picked", obj: "two pink flowers" },
    { base: "build", s: "builds", ing: "building", past: "built", pp: "built", obj: "a tall block tower" },
    { base: "pack", s: "packs", ing: "packing", past: "packed", pp: "packed", obj: "a lunch box" }
  ],
  medium: [
    { base: "visit", s: "visits", ing: "visiting", past: "visited", pp: "visited", obj: "the science museum" },
    { base: "finish", s: "finishes", ing: "finishing", past: "finished", pp: "finished", obj: "the art poster" },
    { base: "buy", s: "buys", ing: "buying", past: "bought", pp: "bought", obj: "fresh mangoes" },
    { base: "swim", s: "swims", ing: "swimming", past: "swam", pp: "swum", obj: "in the cool pool" },
    { base: "bring", s: "brings", ing: "bringing", past: "brought", pp: "brought", obj: "extra umbrellas" },
    { base: "find", s: "finds", ing: "finding", past: "found", pp: "found", obj: "a shiny button" },
    { base: "take", s: "takes", ing: "taking", past: "took", pp: "taken", obj: "the green ferry" },
    { base: "choose", s: "chooses", ing: "choosing", past: "chose", pp: "chosen", obj: "a wool scarf" },
    { base: "keep", s: "keeps", ing: "keeping", past: "kept", pp: "kept", obj: "the room peaceful" },
    { base: "study", s: "studies", ing: "studying", past: "studied", pp: "studied", obj: "phonics flashcards" },
    { base: "practise", s: "practises", ing: "practising", past: "practised", pp: "practised", obj: "the piano piece" },
    { base: "repair", s: "repairs", ing: "repairing", past: "repaired", pp: "repaired", obj: "the wooden swing" },
    { base: "learn", s: "learns", ing: "learning", past: "learned", pp: "learned", obj: "new craft stitches" },
    { base: "send", s: "sends", ing: "sending", past: "sent", pp: "sent", obj: "a birthday postcard" },
    { base: "teach", s: "teaches", ing: "teaching", past: "taught", pp: "taught", obj: "a knitting song" },
    { base: "catch", s: "catches", ing: "catching", past: "caught", pp: "caught", obj: "the early tram" },
    { base: "climb", s: "climbs", ing: "climbing", past: "climbed", pp: "climbed", obj: "the grassy trail" },
    { base: "enjoy", s: "enjoys", ing: "enjoying", past: "enjoyed", pp: "enjoyed", obj: "the seaside picnic" },
    { base: "begin", s: "begins", ing: "beginning", past: "began", pp: "begun", obj: "the relay race" },
    { base: "write", s: "writes", ing: "writing", past: "wrote", pp: "written", obj: "a travel diary" },
    { base: "draw", s: "draws", ing: "drawing", past: "drew", pp: "drawn", obj: "the island map" },
    { base: "make", s: "makes", ing: "making", past: "made", pp: "made", obj: "corn soup" },
    { base: "hear", s: "hears", ing: "hearing", past: "heard", pp: "heard", obj: "the harbour bell" },
    { base: "meet", s: "meets", ing: "meeting", past: "met", pp: "met", obj: "at the library gate" },
    { base: "build", s: "builds", ing: "building", past: "built", pp: "built", obj: "a bird house" },
    { base: "share", s: "shares", ing: "sharing", past: "shared", pp: "shared", obj: "sweet biscuits" },
    { base: "borrow", s: "borrows", ing: "borrowing", past: "borrowed", pp: "borrowed", obj: "two storybooks" },
    { base: "plant", s: "plants", ing: "planting", past: "planted", pp: "planted", obj: "bright sunflowers" }
  ],
  hard: [
    { base: "complete", s: "completes", ing: "completing", past: "completed", pp: "completed", obj: "the science survey" },
    { base: "design", s: "designs", ing: "designing", past: "designed", pp: "designed", obj: "a solar lantern" },
    { base: "organise", s: "organises", ing: "organising", past: "organised", pp: "organised", obj: "the beach clean-up" },
    { base: "prepare", s: "prepares", ing: "preparing", past: "prepared", pp: "prepared", obj: "the drama script" },
    { base: "discover", s: "discovers", ing: "discovering", past: "discovered", pp: "discovered", obj: "a rare butterfly" },
    { base: "explore", s: "explores", ing: "exploring", past: "explored", pp: "explored", obj: "the wetland trail" },
    { base: "improve", s: "improves", ing: "improving", past: "improved", pp: "improved", obj: "clear pronunciation" },
    { base: "measure", s: "measures", ing: "measuring", past: "measured", pp: "measured", obj: "the wind velocity" },
    { base: "publish", s: "publishes", ing: "publishing", past: "published", pp: "published", obj: "the class magazine" },
    { base: "protect", s: "protects", ing: "protecting", past: "protected", pp: "protected", obj: "coastal habitats" },
    { base: "record", s: "records", ing: "recording", past: "recorded", pp: "recorded", obj: "daily temperatures" },
    { base: "present", s: "presents", ing: "presenting", past: "presented", pp: "presented", obj: "a clear speech" },
    { base: "translate", s: "translates", ing: "translating", past: "translated", pp: "translated", obj: "two folk tales" },
    { base: "build", s: "builds", ing: "building", past: "built", pp: "built", obj: "the eco-model" },
    { base: "write", s: "writes", ing: "writing", past: "wrote", pp: "written", obj: "an adventure chapter" },
    { base: "choose", s: "chooses", ing: "choosing", past: "chose", pp: "chosen", obj: "recycled fabrics" },
    { base: "take", s: "takes", ing: "taking", past: "took", pp: "taken", obj: "detailed field notes" },
    { base: "give", s: "gives", ing: "giving", past: "gave", pp: "given", obj: "thoughtful feedback" },
    { base: "create", s: "creates", ing: "creating", past: "created", pp: "created", obj: "an animated story" },
    { base: "solve", s: "solves", ing: "solving", past: "solved", pp: "solved", obj: "the tricky riddle" },
    { base: "collect", s: "collects", ing: "collecting", past: "collected", pp: "collected", obj: "rainwater samples" },
    { base: "repair", s: "repairs", ing: "repairing", past: "repaired", pp: "repaired", obj: "the old bicycle" },
    { base: "review", s: "reviews", ing: "reviewing", past: "reviewed", pp: "reviewed", obj: "the grammar chart" },
    { base: "practise", s: "practises", ing: "practising", past: "practised", pp: "practised", obj: "the choral piece" },
    { base: "compare", s: "compares", ing: "comparing", past: "compared", pp: "compared", obj: "both climate graphs" },
    { base: "investigate", s: "investigates", ing: "investigating", past: "investigated", pp: "investigated", obj: "harbour water clarity" },
    { base: "encourage", s: "encourages", ing: "encouraging", past: "encouraged", pp: "encouraged", obj: "younger readers" },
    { base: "celebrate", s: "celebrates", ing: "celebrating", past: "celebrated", pp: "celebrated", obj: "the club anniversary" }
  ]
};

function buildTenseBank(tier, legacyList, rng) {
  const grade = TIER_TO_GRADE[tier];
  const col = makeCollector(TARGET, (q) => `${q.sentence}|${q.answer}`);

  // Include matching legacy items first
  for (const item of legacyList || []) {
    if (item.grade === grade) {
      col.add({ ...item, tier });
    }
  }

  const subjects = shuffle(TENSE_SUBJECTS[tier], rng);
  const verbs = shuffle(TENSE_VERBS[tier], rng);

  const presentClues = ["every morning", "every day", "usually", "every Sunday", "after school", "every evening"];
  const contClues = ["Look!", "Listen!", "Right now,", "At the moment,"];
  const pastClues = ["Yesterday,", "Last Sunday,", "Last night,", "Two days ago,", "This morning,"];
  const futureClues = ["tomorrow", "next week", "next Monday", "this Saturday", "soon"];
  const perfectClues = ["already", "just"];

  const candidates = [];

  for (const subj of subjects) {
    for (const v of verbs) {
      // Simple Present
      const pClue = presentClues[Math.floor(rng() * presentClues.length)];
      const pAns = verbPres(subj, v);
      candidates.push({
        tier, grade,
        tense: subj.kind === "sg3" ? "Simple Present (3rd sg)" : "Simple Present",
        clue: pClue,
        sentence: `${subj.text} ___ ${v.obj} ${pClue}.`,
        options: buildOptions(pAns, [subj.kind === "sg3" ? v.base : v.s, v.past, `${beForm(subj)} ${v.ing}`, `will ${v.base}`], rng),
        answer: pAns,
        tip: subj.kind === "sg3"
          ? `見到「${pClue}」表示習慣；主語 ${subj.text} 係第三人稱單數，用 ${v.s}。`
          : `見到「${pClue}」表示日常習慣；主語 ${subj.text} 配搭原形動詞 ${v.base}。`
      });

      // Present Continuous
      const cClue = contClues[Math.floor(rng() * contClues.length)];
      const cAns = `${beForm(subj)} ${v.ing}`;
      candidates.push({
        tier, grade,
        tense: "Present Continuous",
        clue: cClue,
        sentence: `${cClue} ${subj.text} ___ ${v.obj}.`,
        options: buildOptions(cAns, [verbPres(subj, v), v.past, `will ${v.base}`, `${bePast(subj)} ${v.ing}`], rng),
        answer: cAns,
        tip: `見到「${cClue}」代表動作正在發生，用 am/is/are + -ing（${cAns}）。`
      });

      // Simple Past
      const paClue = pastClues[Math.floor(rng() * pastClues.length)];
      candidates.push({
        tier, grade,
        tense: "Simple Past",
        clue: paClue,
        sentence: `${paClue} ${subj.text} ___ ${v.obj}.`,
        options: buildOptions(v.past, [verbPres(subj, v), `${beForm(subj)} ${v.ing}`, `will ${v.base}`, `${hasForm(subj)} ${v.pp}`], rng),
        answer: v.past,
        tip: `「${paClue}」係過去時間，動詞要用過去式 ${v.past}。`
      });

      if (tier === "medium" || tier === "hard") {
        // Future Tense
        const fClue = futureClues[Math.floor(rng() * futureClues.length)];
        const fAns = `will ${v.base}`;
        candidates.push({
          tier, grade,
          tense: "Future Tense",
          clue: fClue,
          sentence: `${subj.text} ___ ${v.obj} ${fClue}.`,
          options: buildOptions(fAns, [v.past, verbPres(subj, v), `${beForm(subj)} ${v.ing}`, `${hasForm(subj)} ${v.pp}`], rng),
          answer: fAns,
          tip: `見到「${fClue}」表示將來計劃，用 will + 動詞原形（${fAns}）。`
        });

        // Past Continuous
        const pcAns = `${bePast(subj)} ${v.ing}`;
        candidates.push({
          tier, grade,
          tense: "Past Continuous",
          clue: "when the bell rang",
          sentence: `${subj.text} ___ ${v.obj} when the bell rang.`,
          options: buildOptions(pcAns, [`${beForm(subj)} ${v.ing}`, v.past, `will ${v.base}`, verbPres(subj, v)], rng),
          answer: pcAns,
          tip: `過去某刻（when the bell rang）正進行嘅動作用 was/were + -ing（${pcAns}）。`
        });
      }

      if (tier === "hard") {
        // Present Perfect
        const pfClue = perfectClues[Math.floor(rng() * perfectClues.length)];
        const pfAns = `${hasForm(subj)} ${pfClue} ${v.pp}`;
        candidates.push({
          tier, grade,
          tense: "Present Perfect",
          clue: pfClue,
          sentence: `${subj.text} ___ ${v.obj}.`,
          options: buildOptions(pfAns, [v.past, `${beForm(subj)} ${v.ing}`, `will ${v.base}`, verbPres(subj, v)], rng),
          answer: pfAns,
          tip: `表達已完成動作配搭 ${pfClue}，用 has/have + ${pfClue} + 過去分詞（${pfAns}）。`
        });

        // First Conditional
        candidates.push({
          tier, grade,
          tense: "First Conditional",
          clue: "If it stays sunny",
          sentence: `If it stays sunny, ${subj.text === "I" ? "I" : subj.text.toLowerCase()} ___ ${v.obj}.`,
          options: buildOptions(`will ${v.base}`, [v.past, `${bePast(subj)} ${v.ing}`, `${hasForm(subj)} ${v.pp}`, v.s], rng),
          answer: `will ${v.base}`,
          tip: `If + 現在式條件句，主句表示可能發生嘅結果，用 will + 原形動詞（will ${v.base}）。`
        });
      }
    }
  }

  for (const cand of shuffle(candidates, rng)) {
    if (col.size() >= TARGET) break;
    col.add(cand);
  }

  return {
    items: col.get().map((q, idx) => ({ ...q, id: `t-${tier}-${idx + 1}` })),
    uniqueKeys: col.unique()
  };
}

// ---------- Preposition Generator ----------
function buildPrepositionBank(tier, legacyList, rng) {
  const grade = TIER_TO_GRADE[tier];
  const col = makeCollector(TARGET, (q) => `${q.sentence}|${q.answer}`);

  for (const item of legacyList || []) {
    if (item.grade === grade) col.add({ ...item, tier });
  }

  const subjects = [
    "The red yarn ball", "The sleepy kitten", "My blue backpack", "The knitted bear",
    "The wooden clock", "Our storybook", "The yellow duck", "The paper star",
    "The wool scarf", "The shiny button", "The small rabbit", "The teacup",
    "My lunch box", "The green plant", "The crayon box", "The soft cushion",
    "The felt heart", "The tiny snail", "The toy train", "The silver bell",
    "The rainbow kite", "The clay teapot", "The straw hat", "The glass jar",
    "The folding umbrella", "The wooden whistle", "The striped sock", "The origami boat",
    "The brass compass", "The painted bowl"
  ];
  const places = {
    easy: [
      { prep: "under", noun: "the wooden table", tip: "方位介詞：under 代表「喺……下面」。", scene: "🪑" },
      { prep: "on", noun: "the soft sofa", tip: "方位介詞：on 代表「喺……上面（接觸表面）」。", scene: "🛋️" },
      { prep: "in", noun: "the woven basket", tip: "方位介詞：in 代表「喺……入面」。", scene: "🧺" },
      { prep: "behind", noun: "the yellow curtain", tip: "方位介詞：behind 代表「喺……後面」。", scene: "🪟" },
      { prep: "beside", noun: "the bright window", tip: "方位介詞：beside 代表「喺……旁邊」。", scene: "🌤️" },
      { prep: "near", noun: "the school gate", tip: "方位介詞：near 代表「喺……附近」。", scene: "🏫" },
      { prep: "next to", noun: "the warm lamp", tip: "方位介詞：next to 代表「緊貼……隔離」。", scene: "💡" },
      { prep: "in front of", noun: "the bookshelf", tip: "方位介詞：in front of 代表「喺……前面」。", scene: "📚" }
    ],
    medium: [
      { prep: "between", noun: "the bridge and the tree", tip: "兩者之間用 between。", scene: "🌉" },
      { prep: "across", noun: "the wide playground", tip: "從一邊去另一邊（橫越）用 across。", scene: "🛝" },
      { prep: "through", noun: "the green tunnel", tip: "穿過內部空間用 through。", scene: "🚇" },
      { prep: "along", noun: "the calm harbour path", tip: "沿住路線行用 along。", scene: "🌊" },
      { prep: "around", noun: "the round fountain", tip: "圍繞周圍用 around。", scene: "⛲" },
      { prep: "opposite", noun: "the sunny bakery", tip: "喺對面用 opposite。", scene: "🥐" },
      { prep: "above", noun: "the painted doorway", tip: "喺上方但唔接觸用 above。", scene: "🚪" },
      { prep: "below", noun: "the wooden shelf", tip: "喺下方位置用 below。", scene: "🧱" }
    ],
    hard: [
      { prep: "towards", noun: "the distant lighthouse", tip: "朝住某方向移動用 towards。", scene: "🚨" },
      { prep: "beyond", noun: "the misty hilltop", tip: "喺更遠處／超出用 beyond。", scene: "⛰️" },
      { prep: "throughout", noun: "the entire museum hall", tip: "貫穿成個空間／時期用 throughout。", scene: "🏛️" },
      { prep: "beneath", noun: "the thick oak roots", tip: "書面常用 beneath 表示「喺……之下」。", scene: "🌳" },
      { prep: "alongside", noun: "the wooden pier", tip: "並排沿住用 alongside。", scene: "⚓" },
      { prep: "within", noun: "the fenced sanctuary", tip: "喺範圍之內用 within。", scene: "🦩" },
      { prep: "against", noun: "the brick wall", tip: "倚靠住表面用 against。", scene: "🧱" },
      { prep: "among", noun: "the blooming daisies", tip: "喺三者或以上之中用 among。", scene: "🌼" }
    ]
  };

  const placeVerbPool = ["is resting", "was placed", "is hiding", "sits quietly", "stayed neatly", "can be seen"];
  const placeDistractors = ["at", "to", "of", "for", "with", "from", "by", "into", "until", "since", "during"];

  const candidates = [];
  for (const s of subjects) {
    for (const pl of places[tier]) {
      const vb = placeVerbPool[Math.floor(rng() * placeVerbPool.length)];
      candidates.push({
        tier, grade, type: "Place", scene: pl.scene,
        sentence: `${s} ${vb} ___ ${pl.noun}.`,
        options: buildOptions(pl.prep, [...places[tier].map((x) => x.prep), ...placeDistractors], rng),
        answer: pl.prep,
        tip: pl.tip
      });
    }
  }

  // Time prepositions
  const events = [
    "Our English lesson", "The morning bell", "The craft club", "Our family picnic",
    "The ferry ride", "Music practice", "Reading time", "The school concert",
    "The relay race", "Story hour", "Art workshop", "The garden walk",
    "Baking class", "The science quiz", "Morning assembly", "The nature tour",
    "The chess match", "Chorus rehearsal", "Library visit", "The hiking trip",
    "Drama club", "The flower market", "Yoga stretch", "The island cruise"
  ];
  const timePatterns = {
    easy: [
      { prep: "on", when: "Monday", tip: "星期幾或指定日期前面用 on。" },
      { prep: "on", when: "Friday morning", tip: "特定一日嘅早午晚前面用 on。" },
      { prep: "on", when: "Sunday", tip: "星期幾前面用 on。" },
      { prep: "at", when: "8 o'clock", tip: "具體鐘點時間前面用 at。" },
      { prep: "at", when: "half past nine", tip: "具體鐘點前面用 at。" },
      { prep: "at", when: "noon", tip: "固定時刻 at noon / at night 用 at。" },
      { prep: "in", when: "the morning", tip: "早午晚泛指時段用 in。" },
      { prep: "in", when: "summer", tip: "季節／月份／年份前面用 in。" },
      { prep: "in", when: "October", tip: "月份前面用 in。" },
      { prep: "in", when: "winter", tip: "季節前面用 in。" }
    ],
    medium: [
      { prep: "during", when: "the autumn holiday", tip: "「喺……期間」配名詞片語用 during。" },
      { prep: "before", when: "sunset", tip: "「喺……之前」用 before。" },
      { prep: "after", when: "afternoon recess", tip: "「喺……之後」用 after。" },
      { prep: "until", when: "five o'clock", tip: "「直至某時刻」用 until。" },
      { prep: "for", when: "two hours", tip: "持續幾耐時間段用 for。" },
      { prep: "by", when: "Friday afternoon", tip: "「唔遲過某限期」用 by。" },
      { prep: "on", when: "15th March", tip: "指定幾月幾日用 on。" },
      { prep: "at", when: "bedtime", tip: "特定時刻詞 at bedtime / at dawn 用 at。" }
    ],
    hard: [
      { prep: "since", when: "last September", tip: "由過去某起點一直至今用 since。" },
      { prep: "within", when: "thirty minutes", tip: "「喺指定限時之內」用 within。" },
      { prep: "throughout", when: "the spring semester", tip: "「整個期間都」用 throughout。" },
      { prep: "by", when: "tomorrow morning", tip: "表達截止時間用 by。" },
      { prep: "for", when: "three consecutive weeks", tip: "計算總共持續時間用 for。" },
      { prep: "until", when: "further notice", tip: "「直至另行通知」固定用 until。" },
      { prep: "prior to", when: "the final rehearsal", tip: "較正式寫法 prior to = before（喺……前）。" },
      { prep: "during", when: "the coastal expedition", tip: "「喺活動期間」配名詞用 during。" }
    ]
  };

  for (const ev of events) {
    for (const tp of timePatterns[tier]) {
      const verb = tier === "hard" ? "continues" : "starts";
      const sent = tp.prep === "for" || tp.prep === "since"
        ? `${ev} has lasted ___ ${tp.when}.`
        : `${ev} ${verb} ___ ${tp.when}.`;
      candidates.push({
        tier, grade, type: "Time", scene: "⏰",
        sentence: sent,
        options: buildOptions(tp.prep, ["in", "on", "at", "by", "for", "since", "until", "during", "before", "after", "within"], rng),
        answer: tp.prep,
        tip: tp.tip
      });
    }
  }

  // Collocations
  const people = ["Amy", "Leo", "Ben", "Mia", "Our class", "The pupils", "My sister", "Sam", "Chloe", "Lucas", "Emily", "Hannah", "Daniel", "Sophie", "Oliver", "Natalie"];
  const collocs = {
    easy: [
      { stem: "listens", pl: "listen", prep: "to", obj: "soft English songs", tip: "固定搭配：listen to（聆聽）。", scene: "🎵" },
      { stem: "looks", pl: "look", prep: "at", obj: "the bright rainbow", tip: "固定搭配：look at（望向）。", scene: "🌈" },
      { stem: "plays", pl: "play", prep: "with", obj: "the friendly puppy", tip: "固定搭配：play with（同……玩）。", scene: "🐶" },
      { stem: "waits", pl: "wait", prep: "for", obj: "the red minibus", tip: "固定搭配：wait for（等候）。", scene: "🚌" },
      { stem: "talks", pl: "talk", prep: "to", obj: "the kind librarian", tip: "固定搭配：talk to（同……傾偈）。", scene: "📚" },
      { stem: "smiles", pl: "smile", prep: "at", obj: "the happy baby", tip: "固定搭配：smile at（向……微笑）。", scene: "😊" },
      { stem: "asks", pl: "ask", prep: "for", obj: "a clean pencil", tip: "固定搭配：ask for（要求／索取）。", scene: "✏️" },
      { stem: "laughs", pl: "laugh", prep: "at", obj: "the silly clown", tip: "固定搭配：laugh at（笑）。", scene: "🤡" }
    ],
    medium: [
      { stem: "is proud", pl: "are proud", prep: "of", obj: "the handmade quilt", tip: "固定搭配：be proud of（為……自豪）。", scene: "🏅" },
      { stem: "is afraid", pl: "are afraid", prep: "of", obj: "loud thunder", tip: "固定搭配：be afraid of（驚怕）。", scene: "⛈️" },
      { stem: "belongs", pl: "belong", prep: "to", obj: "our reading club", tip: "固定搭配：belong to（屬於）。", scene: "📘" },
      { stem: "agrees", pl: "agree", prep: "with", obj: "that smart idea", tip: "固定搭配：agree with（同意）。", scene: "🤝" },
      { stem: "cares", pl: "care", prep: "for", obj: "the little hamster", tip: "固定搭配：care for（照顧）。", scene: "🐹" },
      { stem: "arrives", pl: "arrive", prep: "at", obj: "the ferry pier", tip: "抵達較細地點用 arrive at。", scene: "⛴️" },
      { stem: "prepares", pl: "prepare", prep: "for", obj: "the spelling quiz", tip: "固定搭配：prepare for（準備）。", scene: "📝" },
      { stem: "searches", pl: "search", prep: "for", obj: "the missing button", tip: "固定搭配：search for（尋找）。", scene: "🔎" }
    ],
    hard: [
      { stem: "is interested", pl: "are interested", prep: "in", obj: "ocean conservation", tip: "固定搭配：be interested in（對……有興趣）。", scene: "🐢" },
      { stem: "is responsible", pl: "are responsible", prep: "for", obj: "the recycling station", tip: "固定搭配：be responsible for（負責）。", scene: "♻️" },
      { stem: "is famous", pl: "are famous", prep: "for", obj: "fluffy wool puppets", tip: "固定搭配：be famous for（因……聞名）。", scene: "⭐" },
      { stem: "is different", pl: "are different", prep: "from", obj: "last year's project", tip: "固定搭配：be different from（與……不同）。", scene: "📊" },
      { stem: "is similar", pl: "are similar", prep: "to", obj: "the museum map", tip: "固定搭配：be similar to（與……相似）。", scene: "🗺️" },
      { stem: "is grateful", pl: "are grateful", prep: "for", obj: "everyone's patience", tip: "固定搭配：be grateful for（感激）。", scene: "💛" },
      { stem: "participates", pl: "participate", prep: "in", obj: "the annual debate", tip: "固定搭配：participate in（參與）。", scene: "🎙️" },
      { stem: "depends", pl: "depend", prep: "on", obj: "clear teamwork", tip: "固定搭配：depend on（取決於／依賴）。", scene: "🤝" },
      { stem: "concentrates", pl: "concentrate", prep: "on", obj: "accurate spelling", tip: "固定搭配：concentrate on（專注於）。", scene: "🎯" },
      { stem: "succeeds", pl: "succeed", prep: "in", obj: "solving the puzzle", tip: "固定搭配：succeed in（成功做到）。", scene: "🏆" }
    ]
  };

  for (const person of people) {
    const isPlural = person === "The pupils";
    for (const c of collocs[tier]) {
      const stem = isPlural ? c.pl : c.stem;
      candidates.push({
        tier, grade, type: "Collocation", scene: c.scene,
        sentence: `${person} ${stem} ___ ${c.obj}.`,
        options: buildOptions(c.prep, ["to", "at", "for", "of", "in", "on", "with", "from", "by", "about"], rng),
        answer: c.prep,
        tip: c.tip
      });
    }
  }

  for (const cand of shuffle(candidates, rng)) {
    if (col.size() >= TARGET) break;
    col.add(cand);
  }

  return {
    items: col.get().map((q, idx) => ({ ...q, id: `p-${tier}-${idx + 1}` })),
    uniqueKeys: col.unique()
  };
}

// ---------- Grammar Generator ----------
function buildGrammarBank(tier, legacyList, rng) {
  const grade = TIER_TO_GRADE[tier];
  const col = makeCollector(TARGET, (q) => `${q.topic}|${q.sentence}|${q.answer}`);

  for (const item of legacyList || []) {
    if (item.grade === grade) col.add({ ...item, tier });
  }

  const candidates = [];

  // 1) Pronouns & Possessives
  const items = ["schoolbag", "sweater", "notebook", "umbrella", "pencil case", "lantern", "bookmark", "scarf", "hat", "storybook", "lunch box", "cushion", "puppet", "badge", "bottle", "crayon"];
  const owners = [
    { sub: "I", poss: "my", mine: "mine", obj: "me", refl: "myself" },
    { sub: "She", poss: "her", mine: "hers", obj: "her", refl: "herself" },
    { sub: "He", poss: "his", mine: "his", obj: "him", refl: "himself" },
    { sub: "We", poss: "our", mine: "ours", obj: "us", refl: "ourselves" },
    { sub: "They", poss: "their", mine: "theirs", obj: "them", refl: "themselves" },
    { sub: "You", poss: "your", mine: "yours", obj: "you", refl: "yourself" }
  ];
  for (const ow of owners) {
    for (const it of items) {
      if (tier === "easy") {
        candidates.push({
          tier, grade, topic: "Pronouns",
          prompt: "揀出正確嘅物主代名詞完成句子：",
          sentence: `${ow.sub} ${ow.sub === "I" || ow.sub === "We" || ow.sub === "They" || ow.sub === "You" ? "have" : "has"} a bright yarn ${it}. This is ___ ${it}.`,
          options: buildOptions(ow.poss, [ow.obj, ow.sub, ow.mine, "its"], rng),
          answer: ow.poss,
          tip: `名詞 ${it} 前面需要物主代名詞 ${ow.poss}。`
        });
      } else if (tier === "medium") {
        candidates.push({
          tier, grade, topic: "Reflexive Pronouns",
          prompt: "揀出正確嘅反身代名詞：",
          sentence: `${ow.sub} made that cute ${it} by ___.`,
          options: buildOptions(ow.refl, [ow.obj, ow.poss, ow.mine, ow.sub], rng),
          answer: ow.refl,
          tip: `by ${ow.refl} 代表「靠自己親手完成」。`
        });
      } else {
        candidates.push({
          tier, grade, topic: "Possessive Pronouns",
          prompt: "揀出正確嘅名詞性物主代名詞：",
          sentence: `That neat knitted ${it} on the desk is not Tom's; it is ___.`,
          options: buildOptions(ow.mine, [ow.poss, ow.obj, ow.refl, ow.sub], rng),
          answer: ow.mine,
          tip: `句尾無再接名詞時，用 ${ow.mine} 代替 ${ow.poss} ${it}。`
        });
      }
    }
  }

  // 2) Plurals & Irregular Plurals
  const nums = ["two", "three", "four", "five", "six", "seven", "eight", "many", "several"];
  const plurals = {
    easy: [
      { sg: "box", pl: "boxes", bad: ["boxs", "box", "boxed"], tip: "以 x 結尾名詞變複數加 -es。" },
      { sg: "bus", pl: "buses", bad: ["buss", "bus", "busing"], tip: "以 s 結尾名詞變複數加 -es。" },
      { sg: "watch", pl: "watches", bad: ["watchs", "watch", "watched"], tip: "以 ch 結尾名詞變複數加 -es。" },
      { sg: "brush", pl: "brushes", bad: ["brushs", "brush", "brushing"], tip: "以 sh 結尾名詞變複數加 -es。" },
      { sg: "dish", pl: "dishes", bad: ["dishs", "dish", "dished"], tip: "以 sh 結尾名詞變複數加 -es。" },
      { sg: "glass", pl: "glasses", bad: ["glasss", "glass", "glassed"], tip: "以 ss 結尾名詞變複數加 -es。" },
      { sg: "peach", pl: "peaches", bad: ["peachs", "peach", "peached"], tip: "以 ch 結尾名詞變複數加 -es。" },
      { sg: "fox", pl: "foxes", bad: ["foxs", "fox", "foxed"], tip: "以 x 結尾名詞變複數加 -es。" },
      { sg: "baby", pl: "babies", bad: ["babys", "baby", "babes"], tip: "輔音 + y 結尾變 ies。" },
      { sg: "puppy", pl: "puppies", bad: ["puppys", "puppy", "pupps"], tip: "輔音 + y 結尾變 ies。" },
      { sg: "cherry", pl: "cherries", bad: ["cherrys", "cherry", "cherres"], tip: "輔音 + y 結尾變 ies。" },
      { sg: "leaf", pl: "leaves", bad: ["leafs", "leaf", "leaved"], tip: "部分 f 結尾名詞變 ves（leaves）。" }
    ],
    medium: [
      { sg: "child", pl: "children", bad: ["childs", "childrens", "child"], tip: "child 嘅不規則複數係 children。" },
      { sg: "tooth", pl: "teeth", bad: ["tooths", "teeths", "tooth"], tip: "tooth 嘅不規則複數係 teeth。" },
      { sg: "foot", pl: "feet", bad: ["foots", "feets", "foot"], tip: "foot 嘅不規則複數係 feet。" },
      { sg: "mouse", pl: "mice", bad: ["mouses", "mices", "mouse"], tip: "mouse 嘅不規則複數係 mice。" },
      { sg: "goose", pl: "geese", bad: ["gooses", "geeses", "goose"], tip: "goose 嘅不規則複數係 geese。" },
      { sg: "sheep", pl: "sheep", bad: ["sheeps", "sheepes", "shoop"], tip: "sheep 單複數同形，唔加 s。" },
      { sg: "deer", pl: "deer", bad: ["deers", "deeres", "doer"], tip: "deer 單複數同形，唔加 s。" },
      { sg: "shelf", pl: "shelves", bad: ["shelfs", "shelf", "shelved"], tip: "shelf 複數變 shelves。" },
      { sg: "knife", pl: "knives", bad: ["knifes", "knife", "kniving"], tip: "knife 複數變 knives。" },
      { sg: "tomato", pl: "tomatoes", bad: ["tomatos", "tomato", "tomatoed"], tip: "tomato 複數加 -es。" },
      { sg: "potato", pl: "potatoes", bad: ["potatos", "potato", "potatoed"], tip: "potato 複數加 -es。" },
      { sg: "story", pl: "stories", bad: ["storys", "story", "storied"], tip: "輔音 + y 結尾變 ies。" }
    ],
    hard: [
      { sg: "analysis", pl: "analyses", bad: ["analysises", "analys", "analysis"], tip: "源自希臘文 -is 結尾名詞多變 -es（analyses）。" },
      { sg: "criterion", pl: "criteria", bad: ["criterions", "criterion", "criterias"], tip: "criterion 複數係 criteria。" },
      { sg: "phenomenon", pl: "phenomena", bad: ["phenomenons", "phenomenon", "phenomenas"], tip: "phenomenon 複數係 phenomena。" },
      { sg: "cactus", pl: "cacti", bad: ["cactuss", "cactus", "cacties"], tip: "cactus 常見學術複數係 cacti。" },
      { sg: "fungus", pl: "fungi", bad: ["funguss", "fungus", "fungies"], tip: "fungus 複數係 fungi。" },
      { sg: "oasis", pl: "oases", bad: ["oasises", "oasis", "oasies"], tip: "oasis 複數變 oases。" },
      { sg: "loaf", pl: "loaves", bad: ["loafs", "loaf", "loaved"], tip: "loaf 複數變 loaves。" },
      { sg: "scarf", pl: "scarves", bad: ["scarfs", "scarf", "scarved"], tip: "scarf 常見複數變 scarves。" },
      { sg: "thief", pl: "thieves", bad: ["thiefs", "thief", "thieved"], tip: "thief 複數變 thieves。" },
      { sg: "ox", pl: "oxen", bad: ["oxes", "oxs", "ox"], tip: "ox 嘅不規則複數係 oxen。" },
      { sg: "person", pl: "people", bad: ["peoples", "persones", "persons"], tip: "一般指複數人時用 people。" },
      { sg: "axis", pl: "axes", bad: ["axises", "axis", "axees"], tip: "axis 複數變 axes。" }
    ]
  };
  const places = ["on the table", "in the garden", "inside the hall", "beside the window", "in the picture", "near the pond", "in the workbook", "on the shelf", "in the park"];
  for (const n of nums) {
    for (const pl of plurals[tier]) {
      const plc = places[Math.floor(rng() * places.length)];
      candidates.push({
        tier, grade, topic: tier === "easy" ? "Plural Nouns" : "Irregular Plural",
        prompt: "揀出正確嘅複數名詞形式：",
        sentence: `There are ${n} ___ ${plc}.`,
        options: buildOptions(pl.pl, pl.bad, rng),
        answer: pl.pl,
        tip: pl.tip
      });
    }
  }

  // 3) Articles / Comparatives / Quantifiers / Modals
  const nounAdj = [
    { noun: "apple", art: "an" }, { noun: "orange", art: "an" }, { noun: "egg", art: "an" },
    { noun: "owl", art: "an" }, { noun: "umbrella", art: "an" }, { noun: "island", art: "an" },
    { noun: "idea", art: "an" }, { noun: "octopus", art: "an" }, { noun: "eagle", art: "an" },
    { noun: "book", art: "a" }, { noun: "pencil", art: "a" }, { noun: "cat", art: "a" },
    { noun: "uniform", art: "a" }, { noun: "rabbit", art: "a" }, { noun: "lamp", art: "a" },
    { noun: "kite", art: "a" }, { noun: "star", art: "a" }, { noun: "bridge", art: "a" }
  ];
  const compAdj = [
    { base: "tall", comp: "taller", sup: "tallest" }, { base: "fast", comp: "faster", sup: "fastest" },
    { base: "bright", comp: "brighter", sup: "brightest" }, { base: "warm", comp: "warmer", sup: "warmest" },
    { base: "soft", comp: "softer", sup: "softest" }, { base: "quiet", comp: "quieter", sup: "quietest" },
    { base: "clean", comp: "cleaner", sup: "cleanest" }, { base: "strong", comp: "stronger", sup: "strongest" },
    { base: "big", comp: "bigger", sup: "biggest" }, { base: "happy", comp: "happier", sup: "happiest" },
    { base: "colourful", comp: "more colourful", sup: "most colourful" }, { base: "helpful", comp: "more helpful", sup: "most helpful" },
    { base: "careful", comp: "more careful", sup: "most careful" }, { base: "interesting", comp: "more interesting", sup: "most interesting" }
  ];
  const names = ["Leo", "Mia", "Ben", "Amy", "Sam", "Chloe", "Lucas", "Emily", "Tom", "Sophie", "Daniel", "Hannah"];

  if (tier === "easy") {
    for (const n of names) {
      for (const na of nounAdj) {
        candidates.push({
          tier, grade, topic: "Articles",
          prompt: "揀出正確嘅冠詞（a / an / the）：",
          sentence: `${n} sees ___ ${na.noun} on the shelf.`,
          options: buildOptions(na.art, [na.art === "an" ? "a" : "an", "are", "some"], rng),
          answer: na.art,
          tip: na.noun === "uniform"
            ? "uniform 開頭讀音係 /j/（輔音音素），所以用 a。"
            : `${na.noun} 開頭係${na.art === "an" ? "母音音素" : "輔音音素"}，首次提及用 ${na.art}。`
        });
      }
    }
  } else {
    for (const n of names) {
      for (const c of compAdj) {
        const useSup = tier === "hard";
        candidates.push({
          tier, grade, topic: useSup ? "Superlatives" : "Comparatives",
          prompt: useSup ? "揀出正確嘅最高級形容詞：" : "揀出正確嘅比較級形容詞：",
          sentence: useSup
            ? `${n} drew the ___ poster in our school.`
            : `${n}'s yarn star is ___ than mine.`,
          options: buildOptions(useSup ? c.sup : c.comp, [c.base, useSup ? c.comp : c.sup, `very ${c.base}`], rng),
          answer: useSup ? c.sup : c.comp,
          tip: useSup
            ? `見到 the ... in our school，範圍多於兩者，用最高級 ${c.sup}。`
            : `見到 than 比較兩樣嘢，用比較級 ${c.comp}。`
        });
      }
    }
  }

  // 4) Word Order (tokens pills!)
  const woSubjects = ["She", "He", "Leo", "Mia", "Amy", "Ben", "Our class", "My mum", "Dad", "The cat", "Hannah", "Lucas", "Emily", "Sam", "Chloe", "Grandma"];
  const woVerbs = ["likes", "makes", "folds", "reads", "paints", "cleans", "buys", "keeps", "draws", "finds", "carries", "collects"];
  const woAdjs = ["red", "soft", "warm", "bright", "cute", "neat", "green", "blue", "small", "cosy", "fluffy", "shiny"];
  const woObjs = ["yarn", "scarves", "stars", "books", "hats", "cards", "dolls", "bags", "bells", "toys", "cushions", "mittens"];

  for (const s of woSubjects) {
    for (const v of woVerbs) {
      const a = woAdjs[Math.floor(rng() * woAdjs.length)];
      const o = woObjs[Math.floor(rng() * woObjs.length)];
      if (tier === "hard") {
        const baseV = v.replace(/ies$/, "y").replace(/s$/, "");
        const correct = `Did ${s === "Our class" ? "our class" : s} ${baseV} ${a} ${o}?`;
        const tokens = shuffle([s === "Our class" ? "our class" : s, "Did", baseV, a, o], rng);
        candidates.push({
          tier, grade, topic: "Word Order",
          prompt: "按正確詞序重組疑問句：",
          sentence: "___",
          tokens,
          options: buildOptions(correct, [
            `${s} did ${baseV} ${a} ${o}?`,
            `Did ${baseV} ${s} ${a} ${o}?`,
            `Did ${s} ${a} ${o} ${baseV}?`
          ], rng),
          answer: correct,
          tip: "一般過去式疑問句以 Did + 主語 + 動詞原形開頭。"
        });
      } else {
        const correct = `${s} ${v} ${a} ${o}.`;
        const tokens = shuffle([v, s, o, a], rng);
        candidates.push({
          tier, grade, topic: "Word Order",
          prompt: "按正確詞序重組句子：",
          sentence: "___",
          tokens,
          options: buildOptions(correct, [
            `${v} ${s} ${a} ${o}.`,
            `${s} ${a} ${o} ${v}.`,
            `${a} ${s} ${v} ${o}.`
          ], rng),
          answer: correct,
          tip: "英文基本句序：主語 + 動詞 + 形容詞 + 名詞。"
        });
      }
    }
  }

  // 5) Modals (should / must / can / may)
  const modalScenarios = [
    { stem: "You ___ wear a helmet when riding a bicycle.", ans: "must", bad: ["may not", "cannot", "might not"], tip: "安全規定／必須做到用 must。" },
    { stem: "You ___ drink plenty of water after running.", ans: "should", bad: ["must not", "cannot", "won't"], tip: "給予好建議用 should。" },
    { stem: "___ I borrow your coloured ruler, please?", ans: "May", bad: ["Must", "Should", "Will"], tip: "禮貌請求許可常用 May I ...?" },
    { stem: "We ___ speak softly inside the school library.", ans: "must", bad: ["may not", "could not", "might not"], tip: "圖書館守則必須遵守，用 must。" },
    { stem: "She ___ swim smoothly across the pool now.", ans: "can", bad: ["must not", "should not", "may not"], tip: "表達能力（識游水）用 can。" },
    { stem: "Children ___ wash hands with soap before dinner.", ans: "should", bad: ["cannot", "might not", "must not"], tip: "健康習慣建議用 should。" },
    { stem: "Passengers ___ fasten seatbelts whenever buses move.", ans: "must", bad: ["may", "cannot", "might"], tip: "交通規則屬於強制要求，用 must。" },
    { stem: "We ___ bring recycled bags when shopping today.", ans: "should", bad: ["must not", "cannot", "would not"], tip: "環保好習慣建議用 should。" }
  ];
  for (const ms of modalScenarios) {
    candidates.push({
      tier, grade, topic: "Modals",
      prompt: "揀出最適合嘅情態動詞（can / may / should / must）：",
      sentence: ms.stem,
      options: buildOptions(ms.ans, ms.bad, rng),
      answer: ms.ans,
      tip: ms.tip
    });
  }

  for (const cand of shuffle(candidates, rng)) {
    if (col.size() >= TARGET) break;
    col.add(cand);
  }

  return {
    items: col.get().map((q, idx) => ({ ...q, id: `g-${tier}-${idx + 1}` })),
    uniqueKeys: col.unique()
  };
}

// ---------- Reading Context Generator ----------
function buildReadingBank(tier, legacyList, rng) {
  const grade = TIER_TO_GRADE[tier];
  const col = makeCollector(TARGET, (q) => `${q.passage}|${q.answer}`);

  for (const item of legacyList || []) {
    if (item.grade === grade) col.add({ ...item, tier });
  }

  const candidates = [];

  const actors = [
    "Leo", "Mia", "Amy", "Ben", "Sam", "Chloe", "Lucas", "Sophie", "Daniel", "Hannah",
    "Emily", "Tom", "Oliver", "Natalie", "Marcus", "Grace", "Ethan", "Zoe", "Ryan", "Lily",
    "Our class", "My brother", "My sister", "My cousin", "Grandma", "Grandpa",
    "A pupil", "Our teacher", "The team", "Our club"
  ];

  // Conjunction pairs
  const conjPairs = {
    easy: [
      { topic: "Conjunctions", tpl: (a) => `It is raining outside, ___ ${a} brings a yellow umbrella.`, ans: "so", bad: ["but", "or", "because"], tip: "前面係原因（落雨），後面係結果（帶遮），用 so。" },
      { topic: "Conjunctions", tpl: (a) => `${a} feels hungry, ___ ${a} eats a sweet apple.`, ans: "so", bad: ["but", "or", "unless"], tip: "前面講原因，後面講結果，用 so。" },
      { topic: "Contrast", tpl: (a) => `The scarf is small, ___ it keeps ${a} warm.`, ans: "but", bad: ["so", "and", "because"], tip: "前後語意轉折（細但保暖），用 but。" },
      { topic: "Conjunctions", tpl: (a) => `${a} likes drawing ___ painting felt planets.`, ans: "and", bad: ["but", "so", "because"], tip: "兩個同類愛好並列，用 and。" },
      { topic: "Conjunctions", tpl: (a) => `Would ${a} like warm milk ___ apple juice?`, ans: "or", bad: ["and", "so", "because"], tip: "二選一問句用 or。" },
      { topic: "Reason", tpl: (a) => `${a} smiles brightly ___ the sun is shining.`, ans: "because", bad: ["but", "so", "or"], tip: "解釋原因用 because。" },
      { topic: "Contrast", tpl: (a) => `The puzzle is short, ___ ${a} still checks every word.`, ans: "but", bad: ["so", "and", "or"], tip: "轉折語氣用 but。" },
      { topic: "Conjunctions", tpl: (a) => `The wind is cool, ___ ${a} puts on a soft coat.`, ans: "so", bad: ["but", "or", "because"], tip: "結果句用 so 連接。" }
    ],
    medium: [
      { topic: "Reason", tpl: (a) => `${a} stayed inside ___ a strong typhoon was near.`, ans: "because", bad: ["until", "although", "unless"], tip: "後面係原因，用 because。" },
      { topic: "Contrast", tpl: (a) => `The uphill trail was steep, ___ ${a} enjoyed the cool view.`, ans: "but", bad: ["so", "because", "if"], tip: "前後意思轉折，用 but。" },
      { topic: "Contrast", tpl: (a) => `___ the box looked tiny, ${a} fitted ten wool balls inside.`, ans: "Although", bad: ["Because", "So", "Unless"], tip: "讓步語氣（雖然細但裝得落），用 Although。" },
      { topic: "Condition", tpl: (a) => `${a} will join the picnic ___ the weather stays clear.`, ans: "if", bad: ["but", "because", "until"], tip: "表示條件（如果天晴），用 if。" },
      { topic: "Sequence", tpl: (a) => `${a} waited calmly ___ the green traffic light appeared.`, ans: "until", bad: ["because", "although", "so"], tip: "表示「直至某刻發生」，用 until。" },
      { topic: "Reason", tpl: (a) => `Since it grew dark early, ___ ${a} turned on the desk lamp.`, ans: "so", bad: ["but", "unless", "or"], tip: "因果對應，呢度注意如用 since 前句已帶原因；改揀最通順連接語氣。" },
      { topic: "Conjunctions", tpl: (a) => `${a} washed the brushes carefully ___ the paint stayed fresh.`, ans: "so", bad: ["but", "unless", "although"], tip: "表達目的／結果用 so。" },
      { topic: "Contrast", tpl: (a) => `${a} woke up early, ___ the ferry was still delayed.`, ans: "but", bad: ["so", "because", "and"], tip: "預期同結果唔同，用轉折詞 but。" }
    ],
    hard: [
      { topic: "Contrast", tpl: (a) => `___ the rehearsal lasted late, ${a} remained cheerful and focused.`, ans: "Although", bad: ["Because", "Since", "Unless"], tip: "讓步子句表示「雖然……仍然……」，用 Although。" },
      { topic: "Condition", tpl: (a) => `${a} cannot enter the race ___ a coach signs the form first.`, ans: "unless", bad: ["although", "because", "while"], tip: "unless = if not（除非……否則唔可以）。" },
      { topic: "Result", tpl: (a) => `${a} practised daily; ___, the speech sounded confident.`, ans: "therefore", bad: ["however", "unless", "although"], tip: "分號後表示結果（因此），用 therefore。" },
      { topic: "Contrast", tpl: (a) => `${a} prepared thoroughly; ___, a sudden drizzle paused the match.`, ans: "however", bad: ["therefore", "because", "since"], tip: "分號後表示轉折（然而），用 however。" },
      { topic: "Time", tpl: (a) => `${a} read two folk tales ___ the ceramic mug cooled down.`, ans: "while", bad: ["unless", "therefore", "however"], tip: "兩個動作同時進行，用 while。" },
      { topic: "Reason", tpl: (a) => `___ the library closes soon, ${a} borrows the atlas quickly.`, ans: "Since", bad: ["Although", "Unless", "While"], tip: "句首表示「既然／因為」，用 Since。" },
      { topic: "Contrast", tpl: (a) => `___ facing tricky clues, ${a} calmly checked every paragraph.`, ans: "Despite", bad: ["Because", "Therefore", "Unless"], tip: "Despite 後接名詞或動名詞，表示「儘管」。" },
      { topic: "Purpose", tpl: (a) => `${a} wrote neat notes ___ revising before exams would be easier.`, ans: "so that", bad: ["although", "unless", "however"], tip: "so that + 子句表示「以便／為了」。" }
    ]
  };

  for (const a of actors) {
    for (const cp of conjPairs[tier]) {
      // Skip the awkward "Since ... , so ..." template and keep grammar pristine
      if (cp.tpl(a).startsWith("Since it grew dark early")) continue;
      candidates.push({
        tier, grade, topic: cp.topic,
        passage: cp.tpl(a),
        options: buildOptions(cp.ans, cp.bad, rng),
        answer: cp.ans,
        tip: cp.tip
      });
    }
  }

  // Context Clues (natural descriptive situations)
  const clues = {
    easy: [
      { stem: "The soup is very ___. Please blow on it first.", ans: "hot", bad: ["cold", "noisy", "empty"], tip: "要吹涼先飲，代表好熱（hot）。" },
      { stem: "The kitten is ___. It curled up and fell asleep.", ans: "sleepy", bad: ["loud", "heavy", "wet"], tip: "捲埋瞓著代表眼瞓（sleepy）。" },
      { stem: "My bag is ___. I packed six thick books inside.", ans: "heavy", bad: ["light", "dry", "tiny"], tip: "放咗六本厚書自然好重（heavy）。" },
      { stem: "Please speak softly. The library is very ___.", ans: "quiet", bad: ["noisy", "fast", "sour"], tip: "圖書館應該安靜（quiet）。" },
      { stem: "This lemon tastes very ___. I will add some honey.", ans: "sour", bad: ["soft", "dark", "tall"], tip: "檸檬係酸嘅（sour），所以加蜜糖。" },
      { stem: "My cup is ___. Please pour some cool water in.", ans: "empty", bad: ["full", "warm", "flat"], tip: "要倒水入去代表個杯係空嘅（empty）。" },
      { stem: "Wear your thick wool scarf. The morning wind feels ___.", ans: "cold", bad: ["sweet", "bright", "wide"], tip: "要戴厚頸巾代表風好凍（cold）。" },
      { stem: "The kitten's fur feels very ___. It is like cotton.", ans: "soft", bad: ["hard", "sharp", "loud"], tip: "似棉花一樣代表好柔軟（soft）。" },
      { stem: "Turn on the lamp please. The corner looks too ___.", ans: "dark", bad: ["clean", "sunny", "sweet"], tip: "要開燈代表好黑（dark）。" },
      { stem: "We smiled all day. Everyone felt super ___.", ans: "happy", bad: ["angry", "thirsty", "late"], tip: "成日笑代表非常開心（happy）。" }
    ],
    medium: [
      { stem: "The path was ___ after the rain, so we walked carefully.", ans: "slippery", bad: ["dry", "dusty", "crispy"], tip: "落雨後條路跣（slippery），所以要小心行。" },
      { stem: "The lantern glowed ___, lighting up the whole hall.", ans: "brightly", bad: ["weakly", "rudely", "lazily"], tip: "照亮成個大堂代表好光亮（brightly）。" },
      { stem: "Remember to be ___ when younger pupils ask for help.", ans: "patient", bad: ["careless", "selfish", "noisy"], tip: "幫細個同學要保持耐性（patient）。" },
      { stem: "The trail looked ___, so hikers brought extra water bottles.", ans: "steep", bad: ["tiny", "salty", "quiet"], tip: "行山斜路辛苦（steep），所以帶多啲水。" },
      { stem: "After winning the fair-play cup, our team felt truly ___.", ans: "proud", bad: ["bored", "jealous", "sleepy"], tip: "贏咗公平競賽獎會感到自豪（proud）。" },
      { stem: "The towel stayed ___ because the weather was humid all week.", ans: "damp", bad: ["crispy", "shiny", "frozen"], tip: "潮濕天氣毛巾會維持微濕（damp）。" },
      { stem: "Her explanation was ___, so every classmate understood quickly.", ans: "clear", bad: ["confusing", "noisy", "empty"], tip: "大家即刻明白代表解釋好清晰（clear）。" },
      { stem: "Store fragile porcelain teacups gently; they break ___.", ans: "easily", bad: ["slowly", "loudly", "bravely"], tip: "易碎瓷器好容易爛（easily）。" },
      { stem: "Please recycle clean jars so we can reduce daily ___.", ans: "waste", bad: ["joy", "music", "light"], tip: "回收可以減少垃圾浪費（waste）。" },
      { stem: "The cheerful guide spoke ___ so guests heard every tip.", ans: "clearly", bad: ["shyly", "angrily", "sleepily"], tip: "想賓客聽清楚要講得清晰（clearly）。" }
    ],
    hard: [
      { stem: "After weeks of steady practice, she grew more ___ onstage.", ans: "confident", bad: ["careless", "hesitant", "anxious"], tip: "持續練習後會更有自信（confident）。" },
      { stem: "The scientist checked every flask twice to stay ___.", ans: "accurate", bad: ["hasty", "vague", "clumsy"], tip: "檢查兩次係為咗保持準確（accurate）。" },
      { stem: "A ___ breeze settled across the harbour once the storm passed.", ans: "tranquil", bad: ["violent", "chaotic", "bitter"], tip: "暴風雨過後海港回復寧靜（tranquil）。" },
      { stem: "Solar panels offer a ___ alternative to fossil fuels.", ans: "sustainable", bad: ["wasteful", "fragile", "harmful"], tip: "太陽能係可持續（sustainable）嘅環保選擇。" },
      { stem: "The museum curator spoke with ___ warmth about old crafts.", ans: "genuine", bad: ["hollow", "bitter", "absent"], tip: "genuine warmth 指真誠溫暖嘅熱情。" },
      { stem: "Strong evidence made the debate team's argument very ___.", ans: "convincing", bad: ["weak", "confusing", "random"], tip: "有力證據令論點好具說服力（convincing）。" },
      { stem: "Volunteers showed remarkable ___ while cleaning the muddy bay.", ans: "perseverance", bad: ["impatience", "neglect", "boredom"], tip: "堅持完成艱巨清理展現毅力（perseverance）。" },
      { stem: "Clear diagrams make complicated weather graphs more ___.", ans: "accessible", bad: ["obscure", "hostile", "rigid"], tip: "清晰圖表令複雜數據更易理解（accessible）。" },
      { stem: "She thanked the mentor for giving ___ honest feedback.", ans: "constructive", bad: ["spiteful", "useless", "careless"], tip: "constructive feedback 指有建設性嘅意見。" },
      { stem: "Protecting wetlands preserves ___ habitats for migrating birds.", ans: "vital", bad: ["minor", "empty", "harmful"], tip: "濕地係候鳥重要（vital）嘅棲息地。" }
    ]
  };

  const contextIntros = [
    "In our classroom,", "During the weekend,", "On a sunny morning,", "After school today,",
    "Near the quiet park,", "Inside the hall,", "At the craft table,", "Along the harbour,",
    "Yesterday afternoon,", "During club time,", "Before the trip,", "This morning,",
    "In the cosy kitchen,", "By the bright window,", "During art lesson,", "In our story,",
    "After lunch break,", "On Friday afternoon,", "Inside the library,", "Near the ferry pier,",
    "At our home table,", "During music class,", "On a breezy Sunday,", "Before bedtime tonight,",
    "In the school garden,", "During recess time,", "On the green trail,", "After morning rain,",
    "Inside the museum,", "At the sunny beach,", "Along the stone path,", "During the picnic,"
  ];
  for (const intro of contextIntros) {
    for (const c of clues[tier]) {
      candidates.push({
        tier, grade, topic: "Context Clues",
        passage: `${intro} ${c.stem.charAt(0).toLowerCase()}${c.stem.slice(1)}`,
        options: buildOptions(c.ans, c.bad, rng),
        answer: c.ans,
        tip: c.tip
      });
    }
  }

  for (const cand of shuffle(candidates, rng)) {
    if (col.size() >= TARGET) break;
    col.add(cand);
  }

  return {
    items: col.get().map((q, idx) => ({ ...q, id: `r-${tier}-${idx + 1}` })),
    uniqueKeys: col.unique()
  };
}

// ---------- Main ----------
function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const legacy = loadLegacyGlobals();

  const lexicon = {
    easy: parseLexicon(EASY_RAW, "easy", "P1-P2"),
    medium: parseLexicon(MEDIUM_RAW, "medium", "P3-P4"),
    hard: parseLexicon(HARD_RAW, "hard", "P5-P6")
  };
  mergeLegacyCleanWords(lexicon, legacy.WORD_BANK);

  const summary = {
    generatedAt: new Date().toISOString(),
    targetPerFile: TARGET,
    totalQuestions: 0,
    totalFiles: 0,
    allPassed: true,
    banks: {}
  };

  let seed = 20261230;
  for (const island of ISLANDS) {
    summary.banks[island] = {};
    for (const tier of TIERS) {
      const rng = createRng(seed++);
      let result;
      if (island === "vocab") {
        result = buildVocabBank(tier, lexicon[tier], rng);
      } else if (island === "phonics") {
        result = buildPhonicsBank(tier, lexicon[tier], rng);
      } else if (island === "tense") {
        result = buildTenseBank(tier, legacy.TENSE_BANK, rng);
      } else if (island === "preposition") {
        result = buildPrepositionBank(tier, legacy.PREPOSITION_BANK, rng);
      } else if (island === "grammar") {
        result = buildGrammarBank(tier, legacy.GRAMMAR_BANK, rng);
      } else if (island === "reading") {
        result = buildReadingBank(tier, legacy.READING_BANK, rng);
      }

      const fileName = `${island}-${tier}.json`;
      const relPath = `data/banks/${fileName}`;
      const fullPath = path.join(OUT_DIR, fileName);
      const count = result.items.length;
      const ok = count === TARGET && result.uniqueKeys >= TARGET;
      if (!ok) summary.allPassed = false;

      const payload = {
        meta: {
          island,
          tier,
          grade: TIER_TO_GRADE[tier],
          count,
          unique: result.uniqueKeys,
          version: "1.0.0"
        },
        items: result.items
      };
      fs.writeFileSync(fullPath, JSON.stringify(payload), "utf8");

      summary.totalQuestions += count;
      summary.totalFiles += 1;
      summary.banks[island][tier] = {
        file: relPath,
        count,
        unique: result.uniqueKeys,
        bytes: fs.statSync(fullPath).size,
        ok
      };
      console.log(`[${ok ? "OK" : "FAIL"}] ${relPath} -> count=${count}, unique=${result.uniqueKeys}, bytes=${summary.banks[island][tier].bytes}`);
    }
  }

  fs.writeFileSync(path.join(OUT_DIR, "summary.json"), JSON.stringify(summary, null, 2), "utf8");
  console.log(`\nSummary: ${summary.totalFiles} files, ${summary.totalQuestions} total questions, allPassed=${summary.allPassed}`);
  if (!summary.allPassed) {
    process.exitCode = 1;
  }
}

main();
