// js/bank-loader.js
// YarnOrb 分片題庫載入器與私隱分桶 seenIds 去重追蹤層
// 配合現有 LPStorage（yo_hero_v1__u_<user>__p_<profile>）隔離紀錄，唔改動 js/storage.js

(function (global) {
  "use strict";

  const BASE_PREFIX = "yo_hero_v1";
  const ISLANDS = ["vocab", "phonics", "tense", "preposition", "grammar", "reading"];
  const TIERS = ["easy", "medium", "hard"];

  const memoryCache = new Map();
  const inflight = new Map();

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

  function seenKey(island, tier) {
    const safeIsland = String(island || "").replace(/[^a-zA-Z0-9_-]/g, "_");
    const safeTier = String(tier || "easy").replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${getAccountScopePrefix()}__seen__${safeIsland}__${safeTier}`;
  }

  function readSeenIds(island, tier) {
    try {
      const raw = localStorage.getItem(seenKey(island, tier));
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
    } catch (e) {
      return new Set();
    }
  }

  function writeSeenIds(island, tier, idSet) {
    try {
      localStorage.setItem(seenKey(island, tier), JSON.stringify(Array.from(idSet)));
      return true;
    } catch (e) {
      return false;
    }
  }

  function markSeen(island, tier, itemId) {
    if (!island || !tier || itemId == null || itemId === "") return readSeenIds(island, tier);
    const set = readSeenIds(island, tier);
    const key = String(itemId);
    if (!set.has(key)) {
      set.add(key);
      writeSeenIds(island, tier, set);
    }
    return set;
  }

  function clearSeen(island, tier) {
    try {
      localStorage.removeItem(seenKey(island, tier));
    } catch (e) {}
    return new Set();
  }

  function clearAllSeenForCurrentAccount() {
    for (const isl of ISLANDS) {
      for (const tr of TIERS) {
        clearSeen(isl, tr);
      }
    }
  }

  function getProgress(island, tier, totalCount) {
    const seen = readSeenIds(island, tier).size;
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
  function orderUnseenFirst(island, tier, items) {
    const list = Array.isArray(items) ? items : [];
    const seenSet = readSeenIds(island, tier);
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

  async function loadBank(island, tier) {
    const safeIsland = ISLANDS.includes(island) ? island : "";
    const safeTier = TIERS.includes(tier) ? tier : "easy";
    if (!safeIsland) {
      return { island, tier: safeTier, meta: null, items: [], fallback: true };
    }

    const cacheKey = `${safeIsland}-${safeTier}`;
    if (memoryCache.has(cacheKey)) {
      return memoryCache.get(cacheKey);
    }
    if (inflight.has(cacheKey)) {
      return inflight.get(cacheKey);
    }

    const url = `./data/banks/${safeIsland}-${safeTier}.json`;
    const promise = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
        return res.json();
      })
      .then((data) => {
        const items = Array.isArray(data) ? data : (Array.isArray(data && data.items) ? data.items : []);
        const meta = data && data.meta ? data.meta : { island: safeIsland, tier: safeTier, count: items.length };
        const result = { island: safeIsland, tier: safeTier, meta, items, fallback: false };
        memoryCache.set(cacheKey, result);
        inflight.delete(cacheKey);
        return result;
      })
      .catch((err) => {
        inflight.delete(cacheKey);
        console.warn("[LPBankLoader] fallback to local JS bank:", err && err.message ? err.message : err);
        return { island: safeIsland, tier: safeTier, meta: null, items: [], fallback: true };
      });

    inflight.set(cacheKey, promise);
    return promise;
  }

  global.LPBankLoader = {
    ISLANDS,
    TIERS,
    loadBank,
    readSeenIds,
    markSeen,
    clearSeen,
    clearAllSeenForCurrentAccount,
    getProgress,
    orderUnseenFirst
  };
})(window);
