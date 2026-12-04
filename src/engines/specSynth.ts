export function createSpecSynth(isEnabled: () => boolean) {
  let audioCtx: AudioContext | null = null;
  let masterGain: GainNode | null = null;

  function ensureAudioContext() {
    try {
      const AudioCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return false;
      if (!audioCtx) {
        audioCtx = new AudioCtor();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.14;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === "suspended") {
        void audioCtx.resume().catch(() => {});
      }
      return true;
    } catch {
      return false;
    }
  }

  function playTone(freq: number, duration = 0.28, gainLevel = 0.28) {
    if (!isEnabled() || !audioCtx || !masterGain) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(gainLevel, now + 0.009);
      g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(g);
      g.connect(masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // Ignore audio scheduling faults
    }
  }

  function playMicroPerc(type: "kick" | "snare" | "hihat") {
    if (!isEnabled() || !audioCtx || !masterGain) return;
    try {
      const now = audioCtx.currentTime;
      if (type === "kick") {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(118, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
        g.gain.setValueAtTime(0.32, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "snare") {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.05);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.07);
      } else if (type === "hihat") {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(6400, now);
        g.gain.setValueAtTime(0.03, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
        osc.connect(g);
        g.connect(masterGain);
        osc.start(now);
        osc.stop(now + 0.028);
      }
    } catch {
      // Ignore audio faults
    }
  }

  function dispose() {
    if (audioCtx && audioCtx.state !== "closed") void audioCtx.close();
  }

  return { ensureAudioContext, playTone, playMicroPerc, dispose };
}
