// js/storage.js
// YarnOrb 線球學習星核心儲存與帳戶私隱隔離層
// 現階段預設為訪客模式 (namespace: "guest")，保留日後隨時接駁家長 Login 之分桶隔離介面

(function (global) {
  "use strict";

  const BASE_PREFIX = "yo_hero_v1";

  let accountContext = {
    mode: "guest",
    ownerUserId: "guest",
    profileId: "default",
    displayName: "小探險家"
  };

  function scopedKey(bucket) {
    const safeUser = String(accountContext.ownerUserId || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
    const safeProfile = String(accountContext.profileId || "default").replace(/[^a-zA-Z0-9_-]/g, "_");
    return `${BASE_PREFIX}__u_${safeUser}__p_${safeProfile}__${bucket}`;
  }

  function safeReadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeWriteJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getTodayDateStr() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function formatDateTime(d) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function bindAccountSession(session) {
    if (!session || !session.ownerUserId) return;
    accountContext = {
      mode: "authenticated",
      ownerUserId: String(session.ownerUserId),
      profileId: String(session.profileId || "default"),
      displayName: String(session.displayName || "小探險家")
    };
  }

  function clearAccountSession() {
    accountContext = {
      mode: "guest",
      ownerUserId: "guest",
      profileId: "default",
      displayName: "小探險家"
    };
  }

  function getAccountContext() {
    return { ...accountContext };
  }

  function getProgressState() {
    return safeReadJSON(scopedKey("progress"), {
      owner_user_id: accountContext.ownerUserId,
      profile_id: accountContext.profileId,
      totalStars: 0,
      islands: {
        vocab: { stars: 0, solved: 0 },
        tense: { stars: 0, solved: 0 },
        preposition: { stars: 0, solved: 0 },
        phonics: { stars: 0, solved: 0 },
        grammar: { stars: 0, solved: 0 },
        reading: { stars: 0, solved: 0 }
      }
    });
  }

  function recordIslandSolve(islandKey, earnedStars) {
    const state = getProgressState();
    state.owner_user_id = accountContext.ownerUserId;
    state.profile_id = accountContext.profileId;
    state.totalStars = (state.totalStars || 0) + earnedStars;

    if (!state.islands[islandKey]) {
      state.islands[islandKey] = { stars: 0, solved: 0 };
    }
    state.islands[islandKey].stars += earnedStars;
    state.islands[islandKey].solved += 1;

    safeWriteJSON(scopedKey("progress"), state);
    updateDailyQuest(1);
    return state;
  }

  function getDailyQuestState() {
    const today = getTodayDateStr();
    const saved = safeReadJSON(scopedKey("daily_quest"), null);
    if (saved && saved.date === today) {
      return saved;
    }
    const fresh = {
      date: today,
      goal: 5,
      completed: 0,
      rewardClaimed: false
    };
    safeWriteJSON(scopedKey("daily_quest"), fresh);
    return fresh;
  }

  function updateDailyQuest(delta) {
    const q = getDailyQuestState();
    q.completed += delta;
    let bonusGranted = 0;
    if (!q.rewardClaimed && q.completed >= q.goal) {
      q.rewardClaimed = true;
      bonusGranted = 20;
      const p = getProgressState();
      p.totalStars = (p.totalStars || 0) + bonusGranted;
      safeWriteJSON(scopedKey("progress"), p);
    }
    safeWriteJSON(scopedKey("daily_quest"), q);
    return { quest: q, bonusGranted };
  }

  function getHistoryList() {
    return safeReadJSON(scopedKey("history"), []);
  }

  function appendHistoryRecord(entry) {
    if (!entry || entry.correctCount <= 0) return;
    const list = getHistoryList();
    list.unshift({
      owner_user_id: accountContext.ownerUserId,
      profile_id: accountContext.profileId,
      time: entry.time || formatDateTime(new Date()),
      islandName: entry.islandName || "詞彙島",
      subLabel: entry.subLabel || "",
      correctCount: entry.correctCount,
      stars: entry.stars
    });
    if (list.length > 50) list.length = 50;
    safeWriteJSON(scopedKey("history"), list);
  }

  function clearCurrentAccountData() {
    try {
      localStorage.removeItem(scopedKey("progress"));
      localStorage.removeItem(scopedKey("daily_quest"));
      localStorage.removeItem(scopedKey("history"));
    } catch (e) {}
  }

  global.LPStorage = {
    bindAccountSession,
    clearAccountSession,
    getAccountContext,
    getProgressState,
    recordIslandSolve,
    getDailyQuestState,
    appendHistoryRecord,
    getHistoryList,
    clearCurrentAccountData,
    formatDateTime
  };
})(window);
