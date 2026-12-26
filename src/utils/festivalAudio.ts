// Zero-dependency Web Audio synthesizer for festival sound presets (strictly user-gesture triggered)

class FestivalAudio {
  private ctx: AudioContext | null = null;

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public playPreset(preset: 'bells' | 'chime' | 'sparkle' | 'calm' | 'celebration' | 'none'): void {
    if (preset === 'none') return;
    const ctx = this.getCtx();
    if (!ctx) return;

    const sequences: Record<Exclude<typeof preset, 'none'>, number[]> = {
      bells: [659.25, 659.25, 783.99, 1046.5],
      chime: [523.25, 659.25, 783.99],
      sparkle: [587.33, 739.99, 880, 1174.66],
      calm: [392.0, 493.88, 587.33],
      celebration: [523.25, 659.25, 783.99, 1046.5, 1318.5],
    };

    const notes = sequences[preset] || sequences.chime;
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = preset === 'calm' ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.06, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.36);
    });
  }
}

export const festivalAudio = new FestivalAudio();
