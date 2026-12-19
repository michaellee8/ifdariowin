import type { Ending, Scan, View } from "./types";

let audio: ReturnType<typeof buildAudio> | undefined;
let enabled = true;

function buildAudio() {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0.45;
  master.connect(ctx.destination);
  function channel() {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(master);
    return gain;
  }
  function tone(hz: number, target: AudioNode, type: OscillatorType = "sine") {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = hz;
    osc.connect(target);
    osc.start();
    return osc;
  }
  const turbine = channel();
  tone(60, turbine);
  tone(61.4, turbine);
  tone(120, turbine, "triangle");

  const noise = ctx.createBuffer(1, 3 * ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const rain = channel();
  const street = channel();
  function hiss(target: AudioNode, frequency: number) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    filter.Q.value = 0.75;
    source.connect(filter).connect(target);
    return source;
  }
  for (const source of [hiss(rain, 2600), hiss(street, 370)]) {
    source.loop = true;
    source.start();
  }
  const rotor = channel();
  const pan = ctx.createStereoPanner();
  pan.connect(rotor);
  const motor = tone(104, pan, "sawtooth");
  const flutter = ctx.createGain();
  flutter.gain.value = 21;
  tone(22, flutter);
  flutter.connect(motor.frequency);

  const siren = channel();
  const alarm = tone(620, siren);
  const sweep = ctx.createGain();
  sweep.gain.value = 130;
  tone(0.95, sweep, "triangle");
  sweep.connect(alarm.frequency);

  function mix(view: View, day: number, scan: Scan, ending: Ending | null) {
    const outside = view === "window";
    const blackout = ending === "blackout" || ending === "banned";
    const now = ctx.currentTime;
    const adjust = (gain: GainNode, value: number) =>
      gain.gain.setTargetAtTime(value, now, 0.19);
    adjust(turbine, blackout ? 0 : 0.028 + day * 0.004);
    adjust(rain, outside ? 0.08 : 0.022);
    adjust(street, outside && day >= 3 ? 0.21 : 0.035);
    adjust(
      rotor,
      blackout
        ? 0
        : scan === "active"
          ? 0.08
          : scan === "warning"
            ? 0.04
            : outside
              ? 0.018
              : 0,
    );
    siren.gain.cancelScheduledValues(now);
    adjust(siren, ending === "raid" ? 0.09 : 0);
    if (ending === "raid") siren.gain.setTargetAtTime(0, now + 4, 0.45);
    pan.pan.setTargetAtTime(scan === "active" ? 0.8 : -0.7, now, 0.7);
  }
  function ping(hz: number, level: number, length: number, delay = 0) {
    const out = channel();
    const start = ctx.currentTime + delay;
    out.gain.setValueAtTime(0, start);
    out.gain.linearRampToValueAtTime(level, start + 0.008);
    out.gain.exponentialRampToValueAtTime(0.0001, start + length);
    const oscillator = tone(hz, out);
    oscillator.stop(start + length);
    oscillator.onended = () => out.disconnect();
  }
  function hit(low: boolean) {
    const volume = channel();
    const source = hiss(volume, low ? 165 : 2100);
    const end = ctx.currentTime + (low ? 0.36 : 0.055);
    volume.gain.value = low ? 1.5 : 0.33;
    volume.gain.exponentialRampToValueAtTime(0.0001, end);
    source.start();
    source.stop(end);
    source.onended = () => volume.disconnect();
    if (low) ping(69, 0.42, 0.32);
  }
  return { ctx, mix, ping, hit };
}

export function soundEnabled(value: boolean) {
  enabled = value;
  if (!value) {
    void audio?.ctx.suspend();
    return;
  }
  if (!window.AudioContext || document.hidden) return;
  try {
    audio ??= buildAudio();
    void audio.ctx.resume();
  } catch {
    // Audio is optional in embedded webviews.
  }
}

export function ambience(
  view: View,
  day: number,
  scan: Scan,
  end: Ending | null,
) {
  audio?.mix(view, day, scan, end);
}

export function quiet() {
  if (audio) void audio.ctx.suspend();
}

export function cue(name: "click" | "review" | "warning" | "knock" | "cut") {
  if (!enabled || !audio || audio.ctx.state !== "running") return;
  if (name === "review") {
    audio.ping(1010, 0.09, 0.55);
    audio.ping(1450, 0.09, 0.6, 0.1);
  } else if (name === "warning") {
    audio.ping(480, 0.14, 0.25);
    audio.ping(480, 0.14, 0.25, 0.25);
  } else if (name === "knock") {
    audio.hit(true);
    window.setTimeout(() => audio?.hit(true), 300);
    window.setTimeout(() => audio?.hit(true), 550);
  } else audio.hit(name === "cut");
}
