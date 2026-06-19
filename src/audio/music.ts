type Note = [number, number]; // [frequency Hz (0 = rest), beats]

const BEAT = 0.42;
const LOOP_BEATS = 16;
const LOOP_DUR = LOOP_BEATS * BEAT;

// A lilting minor-key shanty loop (Am - G - F - E), square-wave melody over a bass.
const MELODY: Note[] = [
  [440, 1], [440, 1], [523.25, 1], [659.25, 1],
  [587.33, 1], [523.25, 1], [493.88, 2],
  [523.25, 1], [523.25, 1], [659.25, 1], [587.33, 1],
  [523.25, 1], [493.88, 1], [440, 2],
];
const BASS: Note[] = [
  [110, 4], [98, 4], [87.31, 4], [82.41, 4],
];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let started = false;
let muted = false;

function tone(start: number, dur: number, freq: number, type: OscillatorType, peak: number): void {
  if (!ctx || !master || freq <= 0) return;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = freq;
  const g = ctx.createGain();
  const attack = 0.012;
  const end = start + dur;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(peak, start + attack);
  g.gain.setValueAtTime(peak, Math.max(start + attack, end - 0.06));
  g.gain.linearRampToValueAtTime(0, end);
  osc.connect(g);
  g.connect(master);
  osc.start(start);
  osc.stop(end + 0.02);
}

function scheduleTrack(track: Note[], start: number, type: OscillatorType, peak: number): void {
  let t = start;
  for (const [freq, beats] of track) {
    const dur = beats * BEAT;
    tone(t, dur * 0.92, freq, type, peak);
    t += dur;
  }
}

function scheduleLoop(start: number): void {
  scheduleTrack(MELODY, start, "square", 0.075);
  scheduleTrack(BASS, start, "triangle", 0.06);
  setTimeout(() => scheduleLoop(start + LOOP_DUR), (LOOP_DUR - 0.18) * 1000);
}

export function startMusic(): void {
  if (started) return;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  ctx = new Ctor();
  master = ctx.createGain();
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 2200;
  master.connect(lowpass);
  lowpass.connect(ctx.destination);
  master.gain.value = muted ? 0 : 0.9;
  started = true;
  void ctx.resume();
  scheduleLoop(ctx.currentTime + 0.15);
}

export function setMusicMuted(value: boolean): void {
  muted = value;
  if (master) master.gain.value = value ? 0 : 0.9;
}
