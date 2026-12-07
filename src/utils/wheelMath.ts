/**
 * Returns the slice index (0..sliceCount-1) resting directly beneath the 12 o'clock pointer
 * for a wheel rotated clockwise by `rotationDeg` degrees.
 */
export function getSliceIndexAtPointer(rotationDeg: number, sliceCount = 20): number {
  const sliceDeg = 360 / sliceCount;
  const normalizedMod = ((rotationDeg % 360) + 360) % 360;
  const localAngle = (360 - normalizedMod) % 360;
  return Math.floor(localAngle / sliceDeg) % sliceCount;
}

/**
 * Computes a forward clockwise target rotation that lands cleanly inside `targetSliceIndex`
 * after `extraTurns` full revolutions, avoiding slice boundary edges.
 */
export function computeSpinTargetRotation(
  currentRotationDeg: number,
  targetSliceIndex: number,
  sliceCount = 20,
  extraTurns = 6,
  jitterNormalized = 0.5
): number {
  const sliceDeg = 360 / sliceCount;
  const clampedJitter = Math.min(0.82, Math.max(0.18, jitterNormalized));
  const targetLocalAngle = targetSliceIndex * sliceDeg + clampedJitter * sliceDeg;
  const desiredMod = (360 - targetLocalAngle + 360) % 360;
  const currentMod = ((currentRotationDeg % 360) + 360) % 360;
  const deltaMod = (desiredMod - currentMod + 360) % 360;
  return currentRotationDeg + extraTurns * 360 + deltaMod;
}

/**
 * Picks a uniformly random unclaimed slice index from the active wheel pool.
 */
export function pickRandomUnclaimedSlice(
  totalSlices: number,
  claimedSliceIndices: Set<number>
): number | null {
  const available: number[] = [];
  for (let i = 0; i < totalSlices; i++) {
    if (!claimedSliceIndices.has(i)) {
      available.push(i);
    }
  }
  if (available.length === 0) return null;
  const randomIdx = Math.floor(Math.random() * available.length);
  return available[randomIdx];
}

/**
 * Quintic ease-out for long tactile wheel spin deceleration (never eases in).
 */
export function easeOutQuint(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - clamped, 5);
}

/**
 * Formats seconds as MM:SS with zero-padding for tabular timer readouts.
 */
export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Removes the front participant ID after they complete a wheel spin.
 */
export function dequeueActiveSpinner(queue: number[]): number[] {
  return queue.slice(1);
}

/**
 * Places a participant ID at the back of the FIFO spin queue when clearing their topic to re-spin.
 * Pending participants already ahead in the queue continue to spin first.
 */
export function requeueForRespin(queue: number[], participantId: number): number[] {
  return queue.includes(participantId) ? queue : [...queue, participantId];
}
