let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playPegTick(speedRatio = 1): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    const baseFreq = 320 + Math.min(1, Math.max(0, speedRatio)) * 260;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.032);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.Q.setValueAtTime(2.5, now);

    const volume = 0.09 + Math.min(1, Math.max(0, speedRatio)) * 0.06;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.042);
  } catch {
    // Audio playback is optional when hardware or browser policy blocks it.
  }
}

function playBellTone(freq: number, startOffset: number, duration: number, peak = 0.12): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, start);

  harmonic.type = 'triangle';
  harmonic.frequency.setValueAtTime(freq * 2, start);

  const harmonicGain = ctx.createGain();
  harmonicGain.gain.setValueAtTime(0.18, start);
  harmonicGain.gain.exponentialRampToValueAtTime(0.001, start + duration * 0.6);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(peak, start + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  harmonic.connect(harmonicGain);
  harmonicGain.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  harmonic.start(start);
  osc.stop(start + duration + 0.05);
  harmonic.stop(start + duration + 0.05);
}

export function playWinChime(): void {
  try {
    playBellTone(392.0, 0, 0.36, 0.11); // G4
    playBellTone(587.33, 0.09, 0.55, 0.12); // D5
  } catch {
    // Ignore audio errors
  }
}

export function playPrepWarningChime(): void {
  try {
    playBellTone(440.0, 0, 0.5, 0.09); // A4
  } catch {
    // Ignore audio errors
  }
}

export function playTimerCompleteChime(): void {
  try {
    playBellTone(523.25, 0, 0.45, 0.12); // C5
    playBellTone(659.25, 0.12, 0.45, 0.12); // E5
    playBellTone(783.99, 0.24, 0.85, 0.14); // G5
  } catch {
    // Ignore audio errors
  }
}
