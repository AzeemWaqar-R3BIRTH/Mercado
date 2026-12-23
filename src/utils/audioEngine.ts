// Mobile first procedural Web Audio synthesizer
// Uses zero external audio fetches and zero harsh static or white noise loops.

const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

const AMBIENT_CHORDS: number[][] = [
  [130.81, 196.0, 246.94, 329.63], // Cmaj7
  [146.83, 220.0, 261.63, 349.23], // Dm7
  [164.81, 246.94, 293.66, 392.0], // Em7
  [110.0, 164.81, 220.0, 261.63],  // Am7
];

class RexAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;
  private delayNode: DelayNode | null = null;
  private delayFeedback: GainNode | null = null;
  private padGain: GainNode | null = null;
  private padTimer: number | null = null;
  private padStep = 0;
  private enabled = false;
  private unlocked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    // Request playback audio session so iOS hardware mute switch does not silence toggled audio
    try {
      const nav = navigator as Navigator & { audioSession?: { type: string } };
      if (nav.audioSession) {
        nav.audioSession.type = 'playback';
      }
    } catch {
      // Safe no op on unsupported browsers
    }

    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 24;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.01;
      compressor.release.value = 0.25;

      this.warmthFilter = this.ctx.createBiquadFilter();
      this.warmthFilter.type = 'lowpass';
      this.warmthFilter.frequency.value = 2600;
      this.warmthFilter.Q.value = 0.7;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;

      // Warm room delay return
      this.delayNode = this.ctx.createDelay(0.6);
      this.delayNode.delayTime.value = 0.28;
      this.delayFeedback = this.ctx.createGain();
      this.delayFeedback.gain.value = 0.24;
      const delayFilter = this.ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.value = 1400;
      const delayReturn = this.ctx.createGain();
      delayReturn.gain.value = 0.22;

      this.warmthFilter.connect(compressor);
      this.warmthFilter.connect(this.delayNode);
      this.delayNode.connect(delayFilter);
      delayFilter.connect(this.delayFeedback);
      this.delayFeedback.connect(this.delayNode);
      delayFilter.connect(delayReturn);
      delayReturn.connect(compressor);

      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.padGain = this.ctx.createGain();
      this.padGain.gain.value = 0.08;
      this.padGain.connect(this.warmthFilter);
    }

    return this.ctx;
  }

  public unlockFromGesture(): void {
    if (this.unlocked || typeof window === 'undefined') return;
    try {
      const silentAudio = new Audio(SILENT_WAV_DATA_URI);
      silentAudio.volume = 0.01;
      const playPromise = silentAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => undefined);
      }
    } catch {
      // Ignore silent WAV fallback failures
    }

    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }
    this.unlocked = true;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.unlockFromGesture();
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => undefined);
      }
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.62, now, 0.08);
      this.startAmbientPad();
      this.playWarmChord([261.63, 329.63, 392.0, 493.88], 0.9, 0.09);
    } else {
      this.stopAmbientPad();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.08);
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private startAmbientPad(): void {
    if (this.padTimer !== null || typeof window === 'undefined') return;
    const triggerPadChord = () => {
      if (!this.enabled || !this.ctx || !this.padGain) return;
      const chord = AMBIENT_CHORDS[this.padStep % AMBIENT_CHORDS.length];
      this.padStep += 1;
      const now = this.ctx.currentTime;

      chord.forEach((freq, idx) => {
        if (!this.ctx || !this.padGain) return;
        const osc = this.ctx.createOscillator();
        const voiceGain = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((idx - 1.5) * 4.5, now);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.exponentialRampToValueAtTime(0.06 / chord.length, now + 1.4);
        voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);

        osc.connect(voiceGain);
        voiceGain.connect(this.padGain);
        osc.start(now);
        osc.stop(now + 5.4);
      });
    };

    triggerPadChord();
    this.padTimer = window.setInterval(triggerPadChord, 4800);
  }

  private stopAmbientPad(): void {
    if (this.padTimer !== null) {
      window.clearInterval(this.padTimer);
      this.padTimer = null;
    }
  }

  public playWarmChord(
    frequencies: number[],
    durationSec: number = 1.4,
    peakGain: number = 0.14,
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.warmthFilter) return;
    const now = ctx.currentTime;

    frequencies.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const delayOffset = i * 0.032;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + delayOffset);

      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now + delayOffset);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.18, now + delayOffset);

      const target = peakGain / Math.max(1, frequencies.length);
      gain.gain.setValueAtTime(0.0001, now + delayOffset);
      gain.gain.exponentialRampToValueAtTime(target, now + delayOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delayOffset + durationSec);

      osc.connect(gain);
      overtone.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(this.warmthFilter!);

      osc.start(now + delayOffset);
      overtone.start(now + delayOffset);
      osc.stop(now + delayOffset + durationSec + 0.06);
      overtone.stop(now + delayOffset + durationSec + 0.06);
    });
  }

  public playDiveSequence(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.warmthFilter) return;

    // Clasp click warmth chime
    this.playWarmChord([392.0, 587.33], 0.45, 0.16);

    // Ascending kalimba / Rhodes arpeggio during lid reveal & plunge
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 659.25];
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      const t = now + 0.18 + idx * 0.14;
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);

      osc.connect(g);
      g.connect(this.warmthFilter!);
      osc.start(t);
      osc.stop(t + 1.36);
    });
  }

  public playNodeSelect(frequencies: number[]): void {
    if (!this.enabled) return;
    this.playWarmChord(frequencies, 1.35, 0.16);
  }

  public dispose(): void {
    this.stopAmbientPad();
    if (this.ctx) {
      this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
    this.masterGain = null;
    this.warmthFilter = null;
    this.delayNode = null;
    this.delayFeedback = null;
    this.padGain = null;
  }
}

export const rexAudio = new RexAudioEngine();
