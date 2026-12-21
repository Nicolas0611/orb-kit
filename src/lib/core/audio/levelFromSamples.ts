/** RMS below this is treated as background noise, not voice. */
export const NOISE_FLOOR = 0.008

/**
 * Loudness of one block of audio samples (-1..1) as a 0..1 voice level.
 * Speech RMS sits around 0.02..0.2: the room's hiss is dropped so a quiet
 * room stays calm, then what is left is lifted hard so normal speech reaches
 * well into the range.
 */
export function levelFromSamples(samples: ArrayLike<number>, gain: number): number {
  if (samples.length === 0) return 0
  let sum = 0
  for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
  const rms = Math.sqrt(sum / samples.length)
  const voiced = Math.max(0, rms - NOISE_FLOOR)
  return Math.min(1, Math.pow(voiced * gain, 0.6))
}
