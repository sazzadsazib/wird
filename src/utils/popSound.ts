let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx || sharedCtx.state === 'closed') {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {
      // Ignore autoplay resume errors
    });
  }
  return sharedCtx;
}

/**
 * Plays a soft, crisp wooden-bead / bubble "pop" sound using the Web Audio API.
 * Works completely offline with zero external audio assets or latency.
 */
export function playTasbihPop(milestone = false): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(milestone ? 420 : 320, now);
    osc.frequency.exponentialRampToValueAtTime(milestone ? 690 : 580, now + 0.048);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(milestone ? 0.24 : 0.2, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);

    if (milestone) {
      // Gentle second overtone pop when hitting the optional target count.
      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(660, now + 0.065);
      chime.frequency.exponentialRampToValueAtTime(880, now + 0.14);

      chimeGain.gain.setValueAtTime(0.0001, now + 0.065);
      chimeGain.gain.exponentialRampToValueAtTime(0.18, now + 0.072);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

      chime.connect(chimeGain);
      chimeGain.connect(ctx.destination);
      chime.start(now + 0.065);
      chime.stop(now + 0.28);
    }
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}
