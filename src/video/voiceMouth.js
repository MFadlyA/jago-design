const MOUTH_SAMPLES_PER_SECOND = 60;

export function buildMouthTrack(audio) {
  const channels = Array.from({ length: audio.numberOfChannels }, (_, channel) => audio.getChannelData(channel));
  const sampleCount = Math.ceil(audio.length / audio.sampleRate * MOUTH_SAMPLES_PER_SECOND);
  const levels = Array.from({ length: sampleCount }, (_, index) => {
    const start = Math.floor(index * audio.sampleRate / MOUTH_SAMPLES_PER_SECOND);
    const end = Math.min(audio.length, Math.floor((index + 1) * audio.sampleRate / MOUTH_SAMPLES_PER_SECOND));
    let energy = 0;
    for (const channel of channels) {
      for (let sample = start; sample < end; sample += 1) {
        energy += channel[sample] ** 2;
      }
    }
    return Math.sqrt(energy / Math.max(1, (end - start) * channels.length));
  });

  if (levels.length === 0) return [];
  const sorted = [...levels].sort((a, b) => a - b);
  const peak = Math.max(sorted[Math.floor((sorted.length - 1) * 0.95)], sorted.at(-1) * 0.35);
  const noiseFloor = Math.min(peak * 0.26, sorted[Math.floor((sorted.length - 1) * 0.2)] * 1.6);
  const gate = Math.max(0.005, peak * 0.09, noiseFloor);
  const range = Math.max(0.015, peak - gate);
  let previous = 0;

  return levels.map((level) => {
    const normalized = Math.min(1, Math.max(0, (level - gate) / range));
    const open = Math.max(Math.sqrt(normalized), previous * 0.54);
    previous = open < 0.12 ? 0 : open;
    return Math.round(previous * 100) / 100;
  });
}

export function getMouthOpenness(track, frame, fps) {
  const sample = Math.floor(frame * MOUTH_SAMPLES_PER_SECOND / fps);
  return track?.[sample] ?? 0;
}
