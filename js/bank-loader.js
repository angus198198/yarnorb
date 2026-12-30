// js/bank-loader.js
// YarnOrb 分片題庫載入器與私隱分桶 seenIds 去重追蹤層
// 支援 subject: "english"（預設）與 "math"，配合現有 LPStorage 分桶隔離紀錄，唔改動 js/storage.js

(function (global) {
  "use strict";

  const BASE_PREFIX = "yo_hero_v1";
  const ENGLISH_ISLANDS = ["vocab", "phonics", "tense", "preposition", "grammar", "reading"];
  const MATH_ISLANDS = ["num-ops", "frac-pct", "algebra", "measure", "shape-space", "data-model"];
  const SUBJECT_ISLANDS = {
    english: ENGLISH_ISLANDS,
    math: MATH_ISLANDS
  };
  const TIERS = ["easy", "medium", "hard"];

  const memoryCache = new Map();
  const inflight = new Map();

  function normalizeSubject(subject) {
    const s = String(subject || "english").trim().toLowerCase();
    return s === "math" ? "math" : "english";
  }

  function getAccountScopePrefix() {
    let ownerUserId = "guest";
    let profileId = "default";
    if (global.LPStorage && typeof global.LPStorage.getAccountContext === "function") {
      const ctx = global.LPStorage.getAccountContext();
      if (ctx) {
        ownerUserId = ctx.ownerUserId || "guest";
        profileId = ctx.profileId || "default";
      }
    }
    const safeUser = String(ownerUserId).replace(/[^a-zA-Z0-9_-]/g, "_");
    const safeProfile = String(profileId).replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${BASE_PREFIX}__u_${safeUser}__p_${safeProfile}`;
  }

  // English preserves legacy key format; Math uses __seen__math__ prefix so keys never collide
  function seenKey(island, tier, subject) {
    const subj = normalizeSubject(subject);
    const safeIsland = String(island || "").replace(/[^a-zA-Z0-9_-]/g, "_");
    const safeTier = String(tier || "easy").replace(/[^a-zA-Z0-9_-]/g, "_");
    if (subj === "english") {
      return `${getAccountScopePrefix()}__seen__${safeIsland}__${safeTier}`;
    }
    return `${getAccountScopePrefix()}__seen__${subj}__${safeIsland}__${safeTier}`;
  }

  function readSeenIds(island, tier, subject) {
    try {
      const raw = localStorage.getItem(seenKey(island, tier, subject));
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
    } catch (e) {
      return new Set();
    }
  }

  function writeSeenIds(island, tier, idSet, subject) {
    try {
      localStorage.setItem(seenKey(island, tier, subject), JSON.stringify(Array.from(idSet)));
      return true;
    } catch (e) {
      return false;
    }
  }

  function markSeen(island, tier, itemId, subject) {
    if (!island || !tier || itemId == null || itemId === "") return readSeenIds(island, tier, subject);
    const set = readSeenIds(island, tier, subject);
    const key = String(itemId);
    if (!set.has(key)) {
      set.add(key);
      writeSeenIds(island, tier, set, subject);
    }
    return set;
  }

  function clearSeen(island, tier, subject) {
    try {
      localStorage.removeItem(seenKey(island, tier, subject));
    } catch (e) {}
    return new Set();
  }

  function clearAllSeenForCurrentAccount(subjectFilter) {
    const subjects = subjectFilter ? [normalizeSubject(subjectFilter)] : ["english", "math"];
    for (const subj of subjects) {
      for (const isl of SUBJECT_ISLANDS[subj]) {
        for (const tr of TIERS) {
          clearSeen(isl, tr, subj);
        }
      }
    }
  }

  function getProgress(island, tier, totalCount, subject) {
    const seen = readSeenIds(island, tier, subject).size;
    const total = Number(totalCount) || 0;
    const remaining = Math.max(0, total - seen);
    return {
      seen: Math.min(seen, total || seen),
      total,
      remaining,
      roundComplete: total > 0 && seen >= total
    };
  }

  function shuffleArray(list) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Prioritize unseen questions first; only mark allSeen when the full shard is completed
  function orderUnseenFirst(island, tier, items, subject) {
    const list = Array.isArray(items) ? items : [];
    const seenSet = readSeenIds(island, tier, subject);
    const unseen = [];
    const alreadySeen = [];

    for (const item of list) {
      const id = item && item.id != null ? String(item.id) : null;
      if (id && seenSet.has(id)) {
        alreadySeen.push(item);
      } else {
        unseen.push(item);
      }
    }

    const allSeen = list.length > 0 && unseen.length === 0;
    const ordered = allSeen
      ? shuffleArray(alreadySeen)
      : [...shuffleArray(unseen), ...shuffleArray(alreadySeen)];

    return {
      ordered,
      unseenCount: unseen.length,
      seenCount: alreadySeen.length,
      total: list.length,
      allSeen
    };
  }

  async function loadBank(island, tier, subject) {
    const subj = normalizeSubject(subject);
    const validIslands = SUBJECT_ISLANDS[subj];
    const safeIsland = validIslands.includes(island) ? island : "";
    const safeTier = TIERS.includes(tier) ? tier : "easy";
    if (!safeIsland) {
      return { subject: subj, island, tier: safeTier, meta: null, items: [], fallback: true };
    }

    const cacheKey = `${subj}:${safeIsland}-${safeTier}`;
    if (memoryCache.has(cacheKey)) {
      return memoryCache.get(cacheKey);
    }
    if (inflight.has(cacheKey)) {
      return inflight.get(cacheKey);
    }

    const prefix = subj === "math" ? "math-" : "";
    const url = `./data/banks/${prefix}${safeIsland}-${safeTier}.json`;
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
        return res.json();
      })
      .then((data) => {
        const items = Array.isArray(data) ? data : (Array.isArray(data && data.items) ? data.items : []);
        const meta = data && data.meta ? data.meta : { subject: subj, island: safeIsland, tier: safeTier, count: items.length };
        const result = { subject: subj, island: safeIsland, tier: safeTier, meta, items, fallback: false };
        memoryCache.set(cacheKey, result);
        inflight.delete(cacheKey);
        return result;
      })
      .catch((err) => {
        inflight.delete(cacheKey);
        console.warn(`[LPBankLoader] failed loading ${url}:`, err && err.message ? err.message : err);
        return { subject: subj, island: safeIsland, tier: safeTier, meta: null, items: [], fallback: true };
      });

    inflight.set(cacheKey, promise);
    return promise;
  }

  global.LPBankLoader = {
    ISLANDS: ENGLISH_ISLANDS,
    ENGLISH_ISLANDS,
    MATH_ISLANDS,
    SUBJECT_ISLANDS,
    TIERS,
    loadBank,
    seenKey,
    readSeenIds,
    markSeen,
    clearSeen,
    clearAllSeenForCurrentAccount,
    getProgress,
    orderUnseenFirst
  };
})(window);
