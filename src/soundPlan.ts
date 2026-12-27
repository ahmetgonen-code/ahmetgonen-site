import type { Texture, Effect } from "./soundDesign.ts";
import type { Cell } from "./sector.ts";
import type { Item } from "./layout.ts";
export const defaults = {
  enabled: true,
  master: 35,
  ui: 45,
  ambient: 44,
  machine: 55,
  construction: 48,
  alerts: 55,
};
export type Settings = typeof defaults;
export type Channel = Exclude<keyof Settings, "enabled" | "master">;
export function preferences(raw: unknown) {
  const out = { ...defaults };
  if (!raw || typeof raw !== "object") return out;
  const v = raw as Settings;
  if (typeof v.enabled === "boolean") out.enabled = v.enabled;
  for (const k of Object.keys(out) as (keyof Settings)[])
    if (k !== "enabled" && Number.isFinite(v[k]) && v[k] >= 0 && v[k] <= 100)
      out[k] = v[k];
  return out;
}
export type Camera = {
  x: number;
  y: number;
  z: number;
  rightX: number;
  rightZ: number;
  zoom: number;
  targetX: number;
  targetZ: number;
};
export function spatial(x: number, z: number, c: Camera) {
  const dx = x - c.targetX,
    dz = z - c.targetZ;
  const distance =
    Math.hypot(x - c.x, c.y - 2, z - c.z) / c.zoom +
    Math.hypot(dx, dz) * Math.max(0, c.zoom - 1) * 0.45;
  return {
    gain: 1 / (1 + distance / 68),
    pan: Math.max(
      -0.96,
      Math.min(
        0.96,
        ((dx * c.rightX + dz * c.rightZ) * Math.min(2, c.zoom)) / 52,
      ),
    ),
  };
}
export type SoundSite = {
  plant: number;
  items: (Item | Cell)[];
  running: boolean;
  phase: number;
};
type Layer = { id: string; x: number; z: number; voice: Texture; bus: Channel };
export function layers(site: SoundSite) {
  const list: Layer[] = [];
  for (const item of site.items) {
    const { kind, x, z, count } = item;
    const add = (voice: Texture, bus: Channel = "machine") =>
      list.push({
        id: [site.plant, kind, count, voice].join("/"),
        voice,
        bus,
        x,
        z,
      });
    // Installed continuous loads can remain live when a production line is stopped.
    switch (kind) {
      case "furnace":
        add("furnace", "ambient");
        break;
      case "anneal":
        add("lehr", "ambient");
        break;
      case "filter":
      case "heat":
      case "reflow":
        add("vent", "ambient");
        break;
      case "dryer":
      case "cold":
        add("compressor", "ambient");
        break;
      case "staff":
        add("fan", "ambient");
        break;
    }
    if (!site.running || site.phase < 10) continue;
    switch (kind) {
      case "forming":
        add("press");
        add("air");
        break;
      case "line":
        add("glass");
        add("belt");
        break;
      case "robots":
        add("servo");
        break;
      case "logistics":
        add("fork");
        break;
      case "pack":
        add("pack");
        break;
      case "laser":
        add("laser");
        add("spindle");
        break;
      case "press":
        add("press");
        break;
      case "crane":
        add("hoist");
        break;
      case "sheets":
      case "recycle":
        add("steel");
        break;
      case "pasteur":
      case "intake":
        add("pump");
        break;
      case "wash":
        add("wash");
        break;
      case "filler":
        add("fill");
        add("belt");
        break;
      case "placer":
        add("place");
        add("servo");
        break;
      case "printer":
        add("belt");
        break;
      case "test":
      case "optical":
      case "gauge":
        add("probe");
        break;
      case "injection":
        add("mould");
        add("air");
        break;
      case "trim":
        add("air");
        add("belt");
        break;
      case "batch":
        add("belt");
        break;
    }
  }
  return list;
}
const fieldSounds: Record<string, Effect> = {
  land: "land",
  area: "build",
  warehouse: "build",
  staff: "staff",
  shifts: "staff",
  training: "staff",
  operators: "staff",
  wage: "staff",
  equipment: "install",
  automation: "servo",
  robots: "servo",
  ai: "ai",
  renewable: "energy",
  power: "energy",
  electric: "energy",
  heat: "energy",
  lines: "install",
  forming: "install",
  line: "install",
  furnace: "start",
  anneal: "install",
  filter: "install",
  stack: "build",
  tool: "install",
};
export function fieldSound(name: string): Effect {
  return Object.hasOwn(fieldSounds, name) ? fieldSounds[name] : "click";
}
export const steps: Effect[] = [
  "country",
  "land",
  "menu",
  "build",
  "install",
  "staff",
  "ai",
  "servo",
  "energy",
  "install",
  "start",
  "install",
  "ok",
];
export function channel(effect: Effect): Channel {
  if (["ok", "warning", "test"].includes(effect)) return "alerts";
  if (["land", "build", "install"].includes(effect)) return "construction";
  if (["start", "servo", "energy"].includes(effect)) return "machine";
  return effect === "staff" ? "ambient" : "ui";
}
