import type { StoryMode } from '../types';

// Subtle Web Audio background motif (zero external files)
// Switches playfully between cozy marimba ("gercek") and heroic brassy pulse ("abarti")
class StoryMusicEngine {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;
  private playing = false;
  private mode: StoryMode = 'gercek';
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playNote(freq: number, duration: number, type: OscillatorType, gainPeak: number) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  start(mode: StoryMode) {
    this.mode = mode;
    if (this.playing) return;
    this.playing = true;
    this.step = 0;
    this.scheduleNext();
  }

  setMode(mode: StoryMode) {
    this.mode = mode;
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  stop() {
    this.playing = false;
    if (this.timer !== null) {
      window.clearTimeout(this.timer);
      this.timer = null;
    }
  }

  playSwitchSfx(toMode: StoryMode) {
    if (this.muted) return;
    if (toMode === 'abarti') {
      // Heroic upward whoosh chime
      this.playNote(392, 0.14, 'triangle', 0.05);
      window.setTimeout(() => this.playNote(523.25, 0.18, 'triangle', 0.06), 70);
      window.setTimeout(() => this.playNote(659.25, 0.28, 'sine', 0.05), 140);
    } else {
      // Playful downward reality boop
      this.playNote(440, 0.12, 'sine', 0.045);
      window.setTimeout(() => this.playNote(329.63, 0.2, 'sine', 0.04), 80);
    }
  }

  private scheduleNext() {
    if (!this.playing) return;

    if (this.mode === 'gercek') {
      // Warm playful marimba pattern (C major)
      const notes = [261.63, 329.63, 392.0, 329.63, 293.66, 349.23, 392.0, 523.25];
      const f = notes[this.step % notes.length];
      this.playNote(f, 0.26, 'sine', 0.022);
      if (this.step % 4 === 0) {
        this.playNote(f / 2, 0.36, 'triangle', 0.015);
      }
      this.step += 1;
      this.timer = window.setTimeout(() => this.scheduleNext(), 460);
    } else {
      // Mock-epic heroic storybook adventure march (D minor / F major lift)
      const notes = [293.66, 293.66, 440.0, 392.0, 349.23, 329.63, 440.0, 587.33];
      const f = notes[this.step % notes.length];
      this.playNote(f, 0.22, 'triangle', 0.032);
      if (this.step % 2 === 0) {
        this.playNote(f / 2, 0.28, 'sawtooth', 0.01);
      }
      this.step += 1;
      this.timer = window.setTimeout(() => this.scheduleNext(), 310);
    }
  }
}

export const musicEngine = new StoryMusicEngine();
