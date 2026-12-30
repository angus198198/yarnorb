// js/speech.js
// YarnOrb 英文自然發音朗讀、例句朗讀與過關音效/煙花模組

(function (global) {
  "use strict";

  let audioCtx = null;
  let fwParticles = [];
  let fwAnimId = null;

  function getPreferredEnglishVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    return (
      voices.find((v) => v.lang.includes("en-GB")) ||
      voices.find((v) => v.lang.includes("en-US")) ||
      voices.find((v) => v.lang.includes("en")) ||
      null
    );
  }

  function speakText(text, rate = 0.95, onEndCallback = null) {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = "en-GB";
    utter.rate = rate;
    utter.pitch = 1.04;
    const voice = getPreferredEnglishVoice();
    if (voice) utter.voice = voice;
    if (typeof onEndCallback === "function") {
      utter.onend = onEndCallback;
    }
    window.speechSynthesis.speak(utter);
  }

  function speakWord(word, rate = 1.0) {
    if (!word) return;
    const natural = String(word).toLowerCase().replace(/-/g, " ");
    speakText(natural, rate);
  }

  function speakWordAndSentence(word, sentence) {
    if (!("speechSynthesis" in window) || !word) return;
    window.speechSynthesis.cancel();
    const voice = getPreferredEnglishVoice();

    const wordUtter = new SpeechSynthesisUtterance(String(word).toLowerCase().replace(/-/g, " "));
    wordUtter.lang = "en-GB";
    wordUtter.rate = 0.95;
    wordUtter.pitch = 1.05;
    if (voice) wordUtter.voice = voice;

    if (sentence) {
      const sentUtter = new SpeechSynthesisUtterance(String(sentence));
      sentUtter.lang = "en-GB";
      sentUtter.rate = 0.92;
      sentUtter.pitch = 1.02;
      if (voice) sentUtter.voice = voice;

      wordUtter.onend = () => {
        setTimeout(() => {
          window.speechSynthesis.speak(sentUtter);
        }, 320);
      };
    }

    window.speechSynthesis.speak(wordUtter);
  }

  function playApplauseAndCelebration() {
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;

      const clapDuration = 1.4;
      const bufferSize = Math.floor(audioCtx.sampleRate * clapDuration);
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;

      const noise = audioCtx.createBufferSource();
      noise.buffer = noiseBuffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100;

      const clapGain = audioCtx.createGain();
      clapGain.gain.setValueAtTime(0.01, now);
      for (let t = 0; t < clapDuration; t += 0.07) {
        clapGain.gain.setValueAtTime(0.2 * (1 - t / clapDuration), now + t);
        clapGain.gain.exponentialRampToValueAtTime(0.02, now + t + 0.05);
      }

      noise.connect(filter);
      filter.connect(clapGain);
      clapGain.connect(audioCtx.destination);
      noise.start(now);
      noise.stop(now + clapDuration);

      [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.09);
        gain.gain.setValueAtTime(0.001, now + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.09 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.38);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.4);
      });
    } catch (e) {}
  }

  function launchFireworks(canvasEl) {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext("2d");
    canvasEl.width = window.innerWidth;
    canvasEl.height = window.innerHeight;

    const colors = ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#007AFF", "#AF52DE"];
    for (let b = 0; b < 4; b++) {
      const cx = canvasEl.width * (0.2 + Math.random() * 0.6);
      const cy = canvasEl.height * (0.2 + Math.random() * 0.3);
      const color = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < 36; i++) {
        const angle = (Math.PI * 2 * i) / 36;
        const speed = 2 + Math.random() * 4.2;
        fwParticles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.018,
          color,
          radius: 3
        });
      }
    }

    if (!fwAnimId) {
      const tick = () => {
        ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
        for (let i = fwParticles.length - 1; i >= 0; i--) {
          const p = fwParticles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.07;
          p.alpha -= p.decay;
          if (p.alpha <= 0) {
            fwParticles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        fwAnimId = fwParticles.length > 0 ? requestAnimationFrame(tick) : null;
      };
      fwAnimId = requestAnimationFrame(tick);
    }
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = () => {};
  }

  global.LPSpeech = {
    getPreferredEnglishVoice,
    speakText,
    speakWord,
    speakWordAndSentence,
    playApplauseAndCelebration,
    launchFireworks
  };
})(window);
