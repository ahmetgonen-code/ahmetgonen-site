// Original mono signals. All times are seconds, all frequencies Hz.
export const effects = {
  menu: [0.075, 1170, 490, 0.06],
  click: [0.065, 370, 160, 0.44],
  country: [0.25, 370, 960, 0.04],
  land: [1.12, 62, 106, 0.56],
  build: [0.92, 215, 111, 0.7],
  staff: [0.62, 120, 93, 0.82],
  install: [0.73, 143, 54, 0.65],
  servo: [0.46, 230, 680, 0.16],
  ai: [0.3, 650, 1420, 0.03],
  energy: [0.38, 70, 300, 0.21],
  start: [1, 51, 188, 0.34],
  ok: [0.32, 570, 850, 0.01],
  warning: [0.38, 350, 210, 0.08],
  test: [0.85, 240, 650, 0.13],
} as const;
export type Effect = keyof typeof effects;
export const textures = {
  furnace: [54, 0, 0.58],
  vent: [103, 0, 0.79],
  lehr: [74, 0, 0.45],
  compressor: [64, 0, 0.24],
  pump: [88, 5, 0.34],
  air: [140, 5, 0.92],
  press: [62, 3, 0.37],
  glass: [1730, 13, 0.09],
  belt: [124, 11, 0.4],
  fork: [89, 1, 0.22],
  servo: [390, 6, 0.13],
  laser: [525, 3, 0.72],
  hoist: [151, 2, 0.26],
  steel: [419, 3, 0.22],
  fill: [127, 6, 0.64],
  pack: [187, 4, 0.37],
  place: [661, 15, 0.14],
  probe: [980, 2, 0.045],
  mould: [87, 3, 0.52],
  weld: [152, 4, 0.9],
  spindle: [293, 2, 0.22],
  fan: [118, 0, 0.64],
  wash: [138, 3, 0.84],
} as const;
export type Texture = keyof typeof textures;
export const hz = 22050;
const tau = 2 * Math.PI;
export function render(name: Effect | Texture, loop: boolean) {
  const [duration, base, end, noise] = loop
    ? [4, textures[name as Texture][0], 0, textures[name as Texture][2]]
    : effects[name as Effect];
  const pulses = loop
    ? textures[name as Texture][1]
    : name === "build"
      ? 3
      : name === "install"
        ? 2
        : 1;
  const out = new Float32Array(Math.round(duration * hz));
  let seed = 49,
    low = 0,
    mid = 0,
    phase = 0;
  const impact = [
    "press",
    "glass",
    "steel",
    "mould",
    "pack",
    "probe",
    "build",
    "install",
    "click",
    "menu",
  ].includes(name);
  const motor = [
    "servo",
    "laser",
    "hoist",
    "place",
    "spindle",
    "fork",
  ].includes(name);
  for (let i = 0; i < out.length; i++) {
    const t = i / hz,
      x = t / duration,
      u = (x * pulses) % 1;
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const white = seed / 2147483648 - 1;
    low += 0.031 * (white - low);
    mid += 0.31 * (white - mid);
    const wave = Math.sin(tau * u);
    let f = loop
      ? base * (motor ? 1 + 0.29 * wave : 1 + 0.008 * wave)
      : base + (end - base) * x;
    let envelope = 0.74 + 0.1 * Math.sin(tau * x * 3);
    if (impact) {
      f *= 1 + 0.38 * Math.exp(-u * 70);
      envelope =
        Math.exp(-u * (name === "glass" ? 9 : 6)) +
        0.4 * (u > 0.61 ? Math.exp(-18 * (u - 0.61)) : 0);
    } else if (pulses && loop)
      envelope =
        0.08 +
        0.84 * Math.pow(0.5 - 0.5 * Math.cos(tau * u), name === "air" ? 5 : 2);
    if (!loop && !impact) envelope = Math.sin(Math.PI * x) ** 0.65;
    if (name === "land") envelope *= 0.7 + 0.28 * Math.sin(tau * t * 14);
    phase += (tau * f) / hz;
    let tone =
      Math.sin(phase) +
      0.34 * Math.sin(phase * (impact ? 2.37 : 2)) +
      0.16 * Math.sin(phase * (impact ? 3.91 : 3));
    let grit = (mid - low) * 1.6 + low;
    if (
      [
        "furnace",
        "lehr",
        "land",
        "staff",
        "fan",
        "vent",
        "compressor",
      ].includes(name)
    )
      grit = low * 4 + (mid - low) * 0.21;
    if (name === "air" || name === "laser" || name === "weld")
      grit = white - mid;
    if (name === "weld") grit *= white > 0.8 ? 1.35 : 0.32;
    if (name === "glass") tone += 0.22 * Math.sin(phase * 1.73);
    const fade = Math.min(
      1,
      i / (impact ? 10 : 100),
      (out.length - 1 - i) / 150,
    );
    out[i] = 0.55 * fade * envelope * ((1 - noise) * tone + noise * grit);
  }
  return out;
}
