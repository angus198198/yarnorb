// js/bgm.js
// YarnOrb 線球學習星 — 原創兒歌風背景音樂合成器（Web Audio API）
// 特色：免外連 MP3、離線可用、無版權顧慮、朗讀英文時自動降音量（Voice Ducking）、切分頁自動暫停。

(function (global) {
  "use strict";

  const PREF_KEY = "yo_hero_v1__ui_bgm_prefs";

  // Note frequencies (equal temperament, A4 = 440Hz)
  const NOTE_MAP = {
    R: 0,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, Bb5: 932.33, B5: 987.77,
    C6: 1046.5
  };

  // Track 1: 星系搖籃曲 (C Major, bouncy 4/4 music-box lullaby, 108 BPM, 16 bars)
  // Step unit = 1 eighth note (0.5 beat) -> 8 steps per bar, 128 steps total
  const TRACK_GALAXY = {
    id: "galaxy",
    label: "星系搖籃曲",
    bpm: 108,
    // [note, durationInSteps]
    melody: [
      // Bar 1-4 (C - G - Am - F)
      ["E5", 2], ["G5", 2], ["C5", 2], ["E5", 2],
      ["D5", 2], ["F5", 2], ["B4", 2], ["D5", 2],
      ["C5", 2], ["E5", 2], ["A4", 2], ["C5", 2],
      ["F4", 2], ["A4", 2], ["C5", 2], ["A4", 2],
      // Bar 5-8 (C - F - G - G)
      ["G4", 2], ["C5", 1], ["D5", 1], ["E5", 2], ["G5", 2],
      ["A5", 2], ["G5", 2], ["F5", 2], ["E5", 2],
      ["D5", 2], ["E5", 2], ["F5", 2], ["D5", 2],
      ["G5", 4], ["R", 4],
      // Bar 9-12 (C - Em - F - C)
      ["E5", 1], ["F5", 1], ["G5", 2], ["E5", 2], ["C5", 2],
      ["B4", 2], ["D5", 2], ["G5", 2], ["E5", 2],
      ["F5", 2], ["A5", 2], ["G5", 2], ["F5", 2],
      ["E5", 2], ["D5", 2], ["C5", 4],
      // Bar 13-16 (Dm - G - C - C)
      ["D5", 2], ["F5", 2], ["A5", 2], ["F5", 2],
      ["E5", 2], ["D5", 2], ["G4", 2], ["B4", 2],
      ["C5", 2], ["E5", 2], ["G5", 2], ["E5", 2],
      ["C5", 4], ["R", 4]
    ],
    chords: [
      // 16 bars, each chord has [bassNote, arp1, arp2, arp3]
      ["C3", "C4", "E4", "G4"], ["G3", "B3", "D4", "G4"], ["A3", "C4", "E4", "A4"], ["F3", "A3", "C4", "F4"],
      ["C3", "C4", "E4", "G4"], ["F3", "A3", "C4", "F4"], ["G3", "B3", "D4", "G4"], ["G3", "D4", "F4", "G4"],
      ["C3", "C4", "E4", "G4"], ["E3", "B3", "E4", "G4"], ["F3", "A3", "C4", "F4"], ["C3", "C4", "E4", "G4"],
      ["D3", "F3", "A3", "D4"], ["G3", "B3", "D4", "G4"], ["C3", "C4", "E4", "G4"], ["C3", "E4", "G4", "C5"]
    ]
  };

  // Track 2: 彩虹跳跳歌 (F Major, cheerful playful nursery tune, 118 BPM, 16 bars)
  const TRACK_ISLAND = {
    id: "island",
    label: "彩虹跳跳歌",
    bpm: 118,
    melody: [
      // Bar 1-4 (F - C - Dm - Bb)
      ["A4", 1], ["C5", 1], ["F5", 2], ["F5", 2], ["D5", 2],
      ["E5", 2], ["G5", 2], ["C5", 2], ["R", 2],
      ["D5", 1], ["F5", 1], ["A5", 2], ["G5", 2], ["F5", 2],
      ["D5", 2], ["Bb4", 2], ["D5", 2], ["R", 2],
      // Bar 5-8 (F - Bb - C - F)
      ["C5", 2], ["A4", 2], ["F4", 2], ["A4", 2],
      ["Bb4", 1], ["C5", 1], ["D5", 2], ["F5", 2], ["D5", 2],
      ["E5", 2], ["C5", 2], ["G4", 2], ["C5", 2],
      ["F5", 4], ["R", 4],
      // Bar 9-12 (Bb - F - C - F)
      ["D5", 2], ["F5", 2], ["Bb5", 2], ["F5", 2],
      ["A5", 2], ["F5", 2], ["C5", 2], ["F5", 2],
      ["G5", 1], ["F5", 1], ["E5", 2], ["D5", 2], ["C5", 2],
      ["A4", 2], ["C5", 2], ["F5", 4],
      // Bar 13-16 (Dm - Bb - C - F)
      ["F5", 2], ["E5", 2], ["D5", 2], ["A4", 2],
      ["Bb4", 2], ["D5", 2], ["F5", 2], ["D5", 2],
      ["C5", 1], ["D5", 1], ["E5", 2], ["G5", 2], ["E5", 2],
      ["F5", 4], ["R", 4]
    ],
    chords: [
      ["F3", "A3", "C4", "F4"], ["C3", "G3", "C4", "E4"], ["D3", "F3", "A3", "D4"], ["Bb3", "D4", "F4", "Bb4"],
      ["F3", "A3", "C4", "F4"], ["Bb3", "D4", "F4", "Bb4"], ["C3", "G3", "C4", "E4"], ["F3", "A3", "C4", "F4"],
      ["Bb3", "D4", "F4", "Bb4"], ["F3", "A3", "C4", "F4"], ["C3", "G3", "Bb3", "E4"], ["F3", "A3", "C4", "F4"],
      ["D3", "F3", "A3", "D4"], ["Bb3", "D4", "F4", "Bb4"], ["C3", "G3", "C4", "E4"], ["F3", "A3", "C4", "F4"]
    ]
  };

  const TRACKS = {
    galaxy: TRACK_GALAXY,
    island: TRACK_ISLAND
  };

  function readPrefs() {
    try {
      const raw = localStorage.getItem(PREF_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          enabled: parsed.enabled !== false,
          volume: typeof parsed.volume === "number" ? Math.max(0, Math.min(1, parsed.volume)) : 0.35,
          mode: ["auto", "galaxy", "island"].includes(parsed.mode) ? parsed.mode : "auto"
        };
      }
    } catch (e) {}
    return { enabled: true, volume: 0.35, mode: "auto" };
  }

  function savePrefs(prefs) {
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    } catch (e) {}
  }

  let prefs = readPrefs();
  let ctx = null;
  let masterGain = null;
  let schedulerTimer = null;
  let duckTimer = null;
  let isPlaying = false;
  let isDucked = false;
  let currentScene = "galaxy";
  let currentTrackKey = "galaxy";
  let melodyEvents = [];
  let melodyIdx = 0;
  let nextMelodyStep = 0;
  let nextStepTime = 0;
  let globalStep = 0;
  let unlocked = false;
  let listeners = new Set();

  function emitChange() {
    const snap = getState();
    listeners.forEach((fn) => {
      try { fn(snap); } catch (e) {}
    });
  }

  function buildMelodyTimeline(track) {
    const events = [];
    let cursor = 0;
    for (const [note, len] of track.melody) {
      events.push({ step: cursor, note, len });
      cursor += len;
    }
    return { events, totalSteps: cursor };
  }

  function resolveTrackKey() {
    if (prefs.mode === "galaxy" || prefs.mode === "island") return prefs.mode;
    return currentScene === "galaxy" ? "galaxy" : "island";
  }

  function ensureAudioContext() {
    if (!ctx) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.0001;
      masterGain.connect(ctx.destination);
    }
    return ctx;
  }

  function targetGainValue() {
    if (!prefs.enabled || !isPlaying) return 0.0001;
    const base = prefs.volume * 0.62;
    return Math.max(0.0001, isDucked ? base * 0.22 : base);
  }

  function applyGainSmooth(durationSec = 0.22) {
    if (!ctx || !masterGain) return;
    const now = ctx.currentTime;
    try {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value), now);
      masterGain.gain.linearRampToValueAtTime(targetGainValue(), now + durationSec);
    } catch (e) {}
  }

  // Warm toy music-box note (triangle + soft octave shimmer sine)
  function playMelodyNote(time, freq, durationSec) {
    if (!freq || !ctx || !masterGain) return;

    const osc = ctx.createOscillator();
    const oscBell = ctx.createOscillator();
    const noteGain = ctx.createGain();
    const bellGain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);

    oscBell.type = "sine";
    oscBell.frequency.setValueAtTime(freq * 2, time);

    noteGain.gain.setValueAtTime(0.0001, time);
    noteGain.gain.linearRampToValueAtTime(0.28, time + 0.014);
    noteGain.gain.exponentialRampToValueAtTime(0.001, time + Math.max(0.24, durationSec * 1.15));

    bellGain.gain.setValueAtTime(0.0001, time);
    bellGain.gain.linearRampToValueAtTime(0.09, time + 0.008);
    bellGain.gain.exponentialRampToValueAtTime(0.0008, time + Math.max(0.18, durationSec * 0.72));

    osc.connect(noteGain);
    oscBell.connect(bellGain);
    noteGain.connect(masterGain);
    bellGain.connect(masterGain);

    const stopAt = time + Math.max(0.28, durationSec * 1.25);
    osc.start(time);
    oscBell.start(time);
    osc.stop(stopAt);
    oscBell.stop(stopAt);
  }

  // Gentle plucked felt harp / ukulele accompaniment
  function playPluck(time, freq, gainPeak, durationSec) {
    if (!freq || !ctx || !masterGain) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(980, time);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainPeak, time + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, time + durationSec);

    osc.connect(filter);
    filter.connect(g);
    g.connect(masterGain);

    osc.start(time);
    osc.stop(time + durationSec + 0.04);
  }

  // Soft warm bass note
  function playBass(time, freq, durationSec) {
    if (!freq || !ctx || !masterGain) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.18, time + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, time + durationSec);

    osc.connect(g);
    g.connect(masterGain);
    osc.start(time);
    osc.stop(time + durationSec + 0.04);
  }

  // Very subtle wooden shaker pulse (keeps nursery rhythm bouncy)
  let noiseBuffer = null;
  function playSoftTick(time) {
    if (!ctx || !masterGain) return;
    if (!noiseBuffer) {
      const size = Math.floor(ctx.sampleRate * 0.04);
      noiseBuffer = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 3400;
    filter.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.028, time);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.032);
    src.connect(filter);
    filter.connect(g);
    g.connect(masterGain);
    src.start(time);
    src.stop(time + 0.04);
  }

  function scheduleStep(time, stepIndex, track, timeline) {
    const eighthSec = 60 / track.bpm / 2;
    const barIndex = Math.floor(stepIndex / 8) % track.chords.length;
    const stepInBar = stepIndex % 8;
    const chord = track.chords[barIndex];

    // Melody scheduling
    while (melodyEvents.length && stepIndex === nextMelodyStep) {
      const ev = melodyEvents[melodyIdx];
      if (ev.note && ev.note !== "R") {
        playMelodyNote(time, NOTE_MAP[ev.note] || 0, ev.len * eighthSec);
      }
      melodyIdx += 1;
      if (melodyIdx >= melodyEvents.length) {
        melodyIdx = 0;
        nextMelodyStep = stepIndex + ev.len;
      } else {
        nextMelodyStep = nextMelodyStep + ev.len;
      }
    }

    // Bass on beats 1 and 3 (steps 0 and 4)
    if (stepInBar === 0 || stepInBar === 4) {
      playBass(time, NOTE_MAP[chord[0]] || 0, eighthSec * 2.8);
    }

    // Soft bouncy harp/ukulele arpeggio on alternating eighth notes
    if (stepInBar === 0) playPluck(time, NOTE_MAP[chord[1]], 0.075, eighthSec * 2.1);
    if (stepInBar === 2) playPluck(time, NOTE_MAP[chord[2]], 0.085, eighthSec * 1.9);
    if (stepInBar === 4) playPluck(time, NOTE_MAP[chord[3]], 0.075, eighthSec * 2.1);
    if (stepInBar === 6) playPluck(time, NOTE_MAP[chord[2]], 0.068, eighthSec * 1.8);

    // Subtle shaker on off-beats
    if (stepInBar === 2 || stepInBar === 6) {
      playSoftTick(time);
    }

    // Keep melody timeline aligned at loop boundary
    if (stepIndex > 0 && stepIndex % timeline.totalSteps === 0) {
      melodyIdx = 0;
      nextMelodyStep = stepIndex;
    }
  }

  function resetTrackTimeline(trackKey) {
    currentTrackKey = TRACKS[trackKey] ? trackKey : "galaxy";
    const track = TRACKS[currentTrackKey];
    const timeline = buildMelodyTimeline(track);
    melodyEvents = timeline.events;
    melodyIdx = 0;
    globalStep = 0;
    nextMelodyStep = 0;
    if (ctx) {
      nextStepTime = ctx.currentTime + 0.08;
    }
  }

  function runScheduler() {
    if (!isPlaying || !ctx || ctx.state !== "running") return;
    const track = TRACKS[currentTrackKey];
    const timeline = buildMelodyTimeline(track);
    const eighthSec = 60 / track.bpm / 2;
    const lookaheadSec = 0.16;

    while (nextStepTime < ctx.currentTime + lookaheadSec) {
      scheduleStep(nextStepTime, globalStep, track, timeline);
      nextStepTime += eighthSec;
      globalStep += 1;
      if (globalStep >= timeline.totalSteps) {
        globalStep = 0;
        melodyIdx = 0;
        nextMelodyStep = 0;
      }
    }
  }

  function startDuckWatcher() {
    if (duckTimer) return;
    duckTimer = setInterval(() => {
      if (!("speechSynthesis" in global)) return;
      const speakingNow = !!global.speechSynthesis.speaking;
      if (speakingNow !== isDucked) {
        isDucked = speakingNow;
        applyGainSmooth(speakingNow ? 0.12 : 0.45);
      }
    }, 180);
  }

  function start() {
    const c = ensureAudioContext();
    if (!c) return false;
    if (c.state === "suspended") {
      c.resume().then(() => {
        if (prefs.enabled && isPlaying) applyGainSmooth(0.35);
      }).catch(() => {});
    }
    const desired = resolveTrackKey();
    if (!isPlaying) {
      isPlaying = true;
      resetTrackTimeline(desired);
      if (!schedulerTimer) {
        schedulerTimer = setInterval(runScheduler, 60);
      }
      startDuckWatcher();
    } else if (desired !== currentTrackKey) {
      resetTrackTimeline(desired);
    }
    applyGainSmooth(0.4);
    emitChange();
    return true;
  }

  function stop() {
    isPlaying = false;
    applyGainSmooth(0.18);
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    emitChange();
  }

  function toggle() {
    prefs.enabled = !prefs.enabled;
    savePrefs(prefs);
    if (prefs.enabled) {
      unlocked = true;
      start();
    } else {
      stop();
    }
    emitChange();
    return prefs.enabled;
  }

  function setEnabled(flag) {
    prefs.enabled = Boolean(flag);
    savePrefs(prefs);
    if (prefs.enabled && unlocked) start();
    else if (!prefs.enabled) stop();
    emitChange();
  }

  function setVolume(vol) {
    const num = Number(vol);
    if (!Number.isFinite(num)) return;
    prefs.volume = Math.max(0, Math.min(1, num));
    savePrefs(prefs);
    applyGainSmooth(0.12);
    emitChange();
  }

  function setMode(mode) {
    if (!["auto", "galaxy", "island"].includes(mode)) return;
    prefs.mode = mode;
    savePrefs(prefs);
    const desired = resolveTrackKey();
    if (desired !== currentTrackKey) {
      resetTrackTimeline(desired);
    }
    emitChange();
  }

  function setScene(scene) {
    currentScene = scene === "galaxy" ? "galaxy" : "island";
    const desired = resolveTrackKey();
    if (isPlaying && desired !== currentTrackKey) {
      resetTrackTimeline(desired);
      emitChange();
    }
  }

  // Unlock gracefully on the first real user tap/click (browser autoplay policy)
  function unlockFromUserGesture(evt) {
    if (unlocked) return;
    if (evt && evt.target && typeof evt.target.closest === "function" && evt.target.closest("[data-bgm-control]")) {
      return;
    }
    unlocked = true;
    if (prefs.enabled) {
      start();
    }
  }

  function onChange(fn) {
    if (typeof fn === "function") listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    const track = TRACKS[currentTrackKey] || TRACK_GALAXY;
    return {
      enabled: prefs.enabled,
      playing: isPlaying,
      volume: prefs.volume,
      mode: prefs.mode,
      trackKey: currentTrackKey,
      trackLabel: track.label,
      ducked: isDucked
    };
  }

  // Pause cleanly when browser tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (!ctx || !prefs.enabled) return;
    if (document.hidden) {
      if (ctx.state === "running") {
        ctx.suspend().catch(() => {});
      }
    } else if (isPlaying && ctx.state === "suspended") {
      ctx.resume().then(() => {
        nextStepTime = ctx.currentTime + 0.08;
        applyGainSmooth(0.35);
      }).catch(() => {});
    }
  });

  // One-time gesture listeners so music gently begins on first tap if enabled
  ["pointerdown", "keydown"].forEach((evt) => {
    document.addEventListener(evt, unlockFromUserGesture, { once: true, passive: true });
  });

  global.LPBGM = {
    TRACKS: Object.keys(TRACKS).map((k) => ({ id: k, label: TRACKS[k].label })),
    start,
    stop,
    toggle,
    setEnabled,
    setVolume,
    setMode,
    setScene,
    onChange,
    getState
  };
})(window);
