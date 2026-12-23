import { useCallback, useRef } from 'react';
import type { LetterStatus } from '../types';

/**
 * Procedural Web Audio synthesizer (zero external audio files):
 * - Soft mechanical key press click
 * - Ascending marimba flip tones
 * - Magnetic lock snap for Column 1 Relay Lock
 * - Glassy shatter on Chain Break
 * - Soft buzz on invalid shake
 * - Warm ascending chord on win / soft tone on loss
 */
export function useSound(muted: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);

  const ensureContext = useCallback((): AudioContext | null => {
    if (muted) return null;
    if (!ctxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, [muted]);

  const playKey = useCallback(
    (isBackspace = false) => {
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const freq = isBackspace ? 200 : 330 + Math.random() * 35;
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.48, now + 0.036);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.048);
    },
    [ensureContext]
  );

  const playFlip = useCallback(
    (status: LetterStatus, colIndex: number) => {
      const ctx = ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const scale = {
        absent: 293.66,  // D4
        present: 440.0,  // A4
        correct: 587.33  // D5
      };
      const freq = scale[status] * (1 + colIndex * 0.045);

      // Warm marimba fundamental + gentle 2x overtone
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(status === 'correct' ? 0.14 : 0.1, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.16);

      const over = ctx.createOscillator();
      const overGain = ctx.createGain();
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 2, now);
      overGain.gain.setValueAtTime(0.001, now);
      overGain.gain.linearRampToValueAtTime(0.035, now + 0.006);
      overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      over.connect(overGain);
      overGain.connect(ctx.destination);
      over.start(now);
      over.stop(now + 0.07);
    },
    [ensureContext]
  );

  // Crisp magnetic click-snap when Column 1 locks into the next row
  const playLockSnap = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }, [ensureContext]);

  // Glassy shatter burst when activating Chain Break
  const playChainBreak = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // High crystalline shards
    [1240, 1680, 980].forEach((freq, i) => {
      const t = now + i * 0.025;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.65, t + 0.12);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    });

    // Crisp filtered noise burst
    const duration = 0.18;
    const size = Math.floor(ctx.sampleRate * duration);
    const buf = ctx.createBuffer(1, size, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < size; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2.2);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1800, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);
  }, [ensureContext]);

  const playInvalid = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(115, now + 0.11);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }, [ensureContext]);

  const playWin = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5]; // Cmaj9 warmth
    notes.forEach((freq, i) => {
      const t = now + i * 0.068;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }, [ensureContext]);

  const playLoss = useCallback(() => {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 174.61].forEach((freq, i) => {
      const t = now + i * 0.14;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.22);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(480, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }, [ensureContext]);

  return {
    playKey,
    playFlip,
    playLockSnap,
    playChainBreak,
    playInvalid,
    playWin,
    playLoss
  };
}
