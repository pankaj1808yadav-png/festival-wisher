// Synthesized Web Audio API festive music & sound effects (zero external audio files needed)

interface MelodyNote {
  freq: number;
  beats: number;
}

const E5 = 659.25;
const G5 = 783.99;
const C5 = 523.25;
const D5 = 587.33;
const F5 = 698.46;
const A5 = 880.0;
const G4 = 392.0;
const B4 = 493.88;
const R = 0;

// Classic Jingle Bells chorus loop (cozy music-box feel)
const JINGLE_BELLS_MELODY: MelodyNote[] = [
  { freq: E5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 2 },
  { freq: E5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 2 },
  { freq: E5, beats: 1 }, { freq: G5, beats: 1 }, { freq: C5, beats: 1.5 }, { freq: D5, beats: 0.5 }, { freq: E5, beats: 4 },
  { freq: F5, beats: 1 }, { freq: F5, beats: 1 }, { freq: F5, beats: 1.5 }, { freq: F5, beats: 0.5 },
  { freq: F5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 0.5 }, { freq: E5, beats: 0.5 },
  { freq: E5, beats: 1 }, { freq: D5, beats: 1 }, { freq: D5, beats: 1 }, { freq: E5, beats: 1 }, { freq: D5, beats: 2 }, { freq: G5, beats: 2 },
  { freq: E5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 2 },
  { freq: E5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 2 },
  { freq: E5, beats: 1 }, { freq: G5, beats: 1 }, { freq: C5, beats: 1.5 }, { freq: D5, beats: 0.5 }, { freq: E5, beats: 4 },
  { freq: F5, beats: 1 }, { freq: F5, beats: 1 }, { freq: F5, beats: 1.5 }, { freq: F5, beats: 0.5 },
  { freq: F5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 1 }, { freq: E5, beats: 0.5 }, { freq: E5, beats: 0.5 },
  { freq: G5, beats: 1 }, { freq: G5, beats: 1 }, { freq: F5, beats: 1 }, { freq: D5, beats: 1 }, { freq: C5, beats: 3 }, { freq: R, beats: 1 },
  { freq: G4, beats: 0.5 }, { freq: B4, beats: 0.5 }, { freq: D5, beats: 0.5 }, { freq: A5, beats: 0.5 }, { freq: G5, beats: 2 },
];

class ChristmasAudioEngine {
  private ctx: AudioContext | null = null;
  private isMuted = true;
  private musicTimer: number | null = null;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.stopMusic();
    } else {
      this.ensureContext();
      this.startMusic();
    }
  }

  public toggleMusic(): boolean {
    const nextMuted = !this.isMuted;
    this.setMuted(nextMuted);
    return !nextMuted; // returns isPlaying
  }

  public startMusic(): void {
    if (this.isMuted || this.musicTimer !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const tempoMs = 240; // ~125 bpm eighth-note pulse

    const scheduleNext = () => {
      if (this.isMuted) {
        this.musicTimer = null;
        return;
      }
      const note = JINGLE_BELLS_MELODY[this.noteIndex];
      this.noteIndex = (this.noteIndex + 1) % JINGLE_BELLS_MELODY.length;

      if (note.freq > 0) {
        this.playBellNote(note.freq, note.beats * (tempoMs / 1000) * 0.9, 0.055);
      }

      this.musicTimer = window.setTimeout(scheduleNext, note.beats * tempoMs);
    };

    scheduleNext();
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private playBellNote(freq: number, durationSec: number, gainPeak: number): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.22, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.18, durationSec));

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.2, durationSec + 0.04));
    overtone.stop(now + Math.max(0.2, durationSec + 0.04));
  }

  public playHoHoHo(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    // Cheerful 3-bounce sleigh chime "Ho-Ho-Ho!"
    [392, 493.88, 587.33].forEach((freq, i) => {
      window.setTimeout(() => {
        this.playBellNote(freq, 0.24, 0.09);
      }, i * 165);
    });
  }

  public playGiftOpen(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    // Shimmering ascending arpeggio
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      window.setTimeout(() => {
        this.playBellNote(freq, 0.35, 0.085);
      }, i * 75);
    });
  }

  public playCatch(isBonus = false): void {
    if (this.isMuted) return;
    const base = isBonus ? 880 : 620 + Math.random() * 80;
    this.playBellNote(base, 0.16, 0.08);
    if (isBonus) {
      window.setTimeout(() => this.playBellNote(1174.66, 0.22, 0.08), 55);
    }
  }

  public playCoalHit(): void {
    const ctx = this.ensureContext();
    if (!ctx || this.isMuted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.22);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playGameOver(): void {
    if (this.isMuted) return;
    [523.25, 493.88, 440, 392].forEach((freq, i) => {
      window.setTimeout(() => this.playBellNote(freq, 0.28, 0.075), i * 130);
    });
  }

  public playClick(): void {
    if (this.isMuted) return;
    this.playBellNote(740, 0.08, 0.045);
  }
}

export const christmasAudio = new ChristmasAudioEngine();
