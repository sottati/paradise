// Two filtered noise bands swell at different rates, like waves arriving
// at the shore. Audio is local and created only by an explicit button press.
function shoreline() {
  const audio = new AudioContext();
  const source = audio.createBufferSource();
  const length = Math.round(audio.sampleRate * 8);
  const noise = audio.createBuffer(2, length, audio.sampleRate);
  for (let c = 0; c < 2; c++) {
    const channel = noise.getChannelData(c);
    for (let i = 0; i < length; i++) channel[i] = Math.random() * 2 - 1;
  }
  source.buffer = noise;
  source.loop = true;
  const volume = audio.createGain();
  volume.gain.value = 0;
  volume.connect(audio.destination);
  for (const [frequency, speed, gain] of [
    [310, 0.085, 0.13],
    [1050, 0.114, 0.058],
    [2390, 0.169, 0.026],
  ]) {
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    filter.Q.value = 0.35;
    const wave = audio.createGain();
    wave.gain.value = gain;
    const lfo = audio.createOscillator();
    lfo.frequency.value = speed;
    const depth = audio.createGain();
    depth.gain.value = gain * 0.67;
    lfo.connect(depth).connect(wave.gain);
    source.connect(filter).connect(wave).connect(volume);
    lfo.start();
  }
  source.start();
  let timeout: number;
  return (playing: boolean) => {
    clearTimeout(timeout);
    if (playing) void audio.resume();
    volume.gain.setTargetAtTime(playing ? 1 : 0, audio.currentTime, playing ? 0.35 : 0.066);
    if (!playing) timeout = window.setTimeout(() => void audio.suspend(), 400);
  };
}

export function sound() {
  const button = document.querySelector<HTMLButtonElement>('.sound')!;
  if (!window.AudioContext) {
    button.hidden = true;
    return;
  }
  let play: ReturnType<typeof shoreline> | undefined;
  let enabled = false;
  button.addEventListener('click', () => {
    play ??= shoreline();
    enabled = !enabled;
    play(enabled);
    button.setAttribute('aria-pressed', String(enabled));
    button.title = enabled ? 'Silenciar' : 'Activar sonido ambiente';
  });
  document.addEventListener('visibilitychange', () => play?.(enabled && !document.hidden));
}
