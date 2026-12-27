import { render, hz, type Texture, type Effect } from "./soundDesign";
import {
  defaults,
  preferences,
  layers,
  spatial,
  channel,
  fieldSound,
  type Camera,
  type SoundSite,
  type Settings,
  type Channel,
} from "./soundPlan";
const key = "industry55.audio.v1";
const read = () => {
  try {
    return preferences(JSON.parse(localStorage.getItem(key) ?? "null"));
  } catch {
    return { ...defaults };
  }
};
type Voice = {
  source: AudioBufferSourceNode;
  volume: GainNode;
  pan: StereoPannerNode;
  x: number;
  z: number;
};
class Engine {
  private ctx?: AudioContext;
  private buses = new Map<Channel | "master", GainNode>();
  private cache = new Map<string, AudioBuffer>();
  private live = new Map<string, Voice>();
  private shots = new Map<Channel, Voice>();
  private site?: SoundSite;
  private camera?: Camera;
  private last = 0;
  private recent = "";
  private data = {
    prefs: read(),
    failed: typeof AudioContext === "undefined",
    storage: false,
  };
  private subscribers = new Set<() => void>();
  snapshot = () => this.data;
  subscribe = (fn: () => void) => {
    this.subscribers.add(fn);
    return () => {
      this.subscribers.delete(fn);
    };
  };
  private notify() {
    this.data = { ...this.data };
    this.subscribers.forEach((fn) => fn());
  }
  private fault = () => {
    this.data.failed = true;
    this.notify();
  };
  set(change: Partial<Settings>) {
    this.data.prefs = preferences({ ...this.data.prefs, ...change });
    try {
      localStorage.setItem(key, JSON.stringify(this.data.prefs));
      this.data.storage = false;
    } catch {
      this.data.storage = true;
    }
    this.notify();
    if (!this.data.prefs.enabled) {
      this.pause();
      return;
    }
    this.unlock();
    this.levels();
  }
  private levels() {
    if (!this.ctx) return;
    for (const [k, node] of this.buses)
      node.gain.setTargetAtTime(
        this.data.prefs[k] / 100,
        this.ctx.currentTime,
        0.014,
      );
  }
  unlock = () => {
    if (
      !this.data.prefs.enabled ||
      document.hidden ||
      typeof AudioContext === "undefined"
    )
      return;
    try {
      if (!this.ctx) {
        const ctx = new AudioContext();
        this.ctx = ctx;
        if (!ctx.createStereoPanner) {
          this.fault();
          return;
        }
        const master = ctx.createGain(),
          limiter = ctx.createDynamicsCompressor();
        master.connect(limiter).connect(ctx.destination);
        limiter.threshold.value = -12;
        limiter.ratio.value = 6;
        this.buses.set("master", master);
        for (const k of [
          "ui",
          "alerts",
          "machine",
          "ambient",
          "construction",
        ] as const) {
          const bus = ctx.createGain();
          bus.connect(master);
          this.buses.set(k, bus);
        }
        this.levels();
      }
      if (!this.buses.size) return;
      if (this.ctx.state !== "running")
        void this.ctx
          .resume()
          .then(() => {
            if (this.data.failed) {
              this.data.failed = false;
              this.notify();
              this.sync();
            }
          })
          .catch(this.fault);
      this.sync();
    } catch {
      this.fault();
    }
  };
  private buffer(name: Texture | Effect, loop: boolean) {
    const id = String(loop) + name;
    let buffer = this.cache.get(id);
    if (!buffer) {
      const samples = render(name, loop);
      buffer = this.ctx!.createBuffer(1, samples.length, hz);
      buffer.getChannelData(0).set(samples);
      this.cache.set(id, buffer);
    }
    return buffer;
  }
  private create(
    bus: Channel,
    name: Texture | Effect,
    loop: boolean,
    x = 0,
    z = 0,
  ) {
    const ctx = this.ctx!;
    const source = ctx.createBufferSource(),
      volume = ctx.createGain(),
      pan = ctx.createStereoPanner();
    source.buffer = this.buffer(name, loop);
    source.loop = loop;
    volume.gain.value = loop ? 0 : 0.65;
    source.connect(volume).connect(pan).connect(this.buses.get(bus)!);
    const voice = { source, volume, pan, x, z };
    source.onended = () => {
      source.disconnect();
      volume.disconnect();
      pan.disconnect();
      if (this.shots.get(bus) === voice) this.shots.delete(bus);
    };
    return voice;
  }
  private stop(v: Voice) {
    const now = this.ctx!.currentTime;
    v.volume.gain.cancelScheduledValues(now);
    v.volume.gain.setTargetAtTime(0, now, 0.008);
    v.source.stop(now + 0.045);
  }
  play(name: Effect) {
    if (!this.ready) return;
    const time = performance.now();
    if (this.recent === name && time - this.last < 90) return;
    this.last = time;
    this.recent = name;
    const bus = channel(name);
    const old = this.shots.get(bus);
    if (old) this.stop(old);
    const v = this.create(bus, name, false);
    this.shots.set(bus, v);
    v.source.start();
  }
  preview(texture: Texture) {
    if (!this.ready) return;
    const old = this.shots.get("machine");
    if (old) this.stop(old);
    const sample = this.create("machine", texture, true);
    sample.source.loop = false;
    sample.volume.gain.value = 0.55;
    this.shots.set("machine", sample);
    sample.source.start();
  }
  stopPreview() {
    const v = this.shots.get("machine");
    if (v) {
      this.stop(v);
      this.shots.delete("machine");
    }
  }
  private get ready() {
    return (
      !!this.ctx &&
      !!this.buses.size &&
      this.data.prefs.enabled &&
      !document.hidden &&
      !this.data.failed
    );
  }
  private sync() {
    if (!this.ready) return;
    const wanted = this.site ? layers(this.site) : [];
    const ids = new Set(wanted.map((l) => l.id));
    for (const [id, v] of this.live)
      if (!ids.has(id)) {
        this.stop(v);
        this.live.delete(id);
      }
    for (const l of wanted) {
      let v = this.live.get(l.id);
      if (!v) {
        v = this.create(l.bus, l.voice, true, l.x, l.z);
        this.live.set(l.id, v);
        v.source.start(0, (this.live.size * 0.391) % 4);
      }
      v.x = l.x;
      v.z = l.z;
    }
    this.position(this.camera);
  }
  connect(site: SoundSite) {
    this.site = site;
    this.sync();
  }
  leave() {
    this.site = undefined;
    this.camera = undefined;
    this.sync();
  }
  position(camera?: Camera) {
    this.camera = camera;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const balance = 0.95 / Math.sqrt(Math.max(1, this.live.size / 4));
    for (const v of this.live.values()) {
      const { pan, gain } = camera
        ? spatial(v.x, v.z, camera)
        : { pan: v.x / 60, gain: 0.44 };
      v.pan.pan.setTargetAtTime(pan, now, 0.05);
      v.volume.gain.setTargetAtTime(balance * gain, now, 0.06);
    }
  }
  private pause = () => {
    for (const map of [this.live, this.shots]) {
      for (const v of map.values()) {
        v.source.stop();
        v.volume.disconnect();
      }
      map.clear();
    }
    if (this.ctx && this.ctx.state !== "closed")
      void this.ctx.suspend().catch(this.fault);
  };
  mount() {
    const onVisibility = () => {
      if (document.hidden) this.pause();
      else if (this.ctx) this.unlock();
    };
    const click = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const button = e.target.closest("button");
      if (!button || button.disabled || button.closest("[data-sound-control]"))
        return;
      this.play(
        (button.dataset.cue as Effect) ||
          (button.closest("nav") ? "menu" : "click"),
      );
    };
    let timer: number | undefined;
    const change = (e: Event) => {
      const input = e.target;
      if (
        !(
          input instanceof HTMLInputElement ||
          input instanceof HTMLSelectElement
        ) ||
        input.closest("[data-sound-control]") ||
        input.type === "range" ||
        input.dataset.phase
      )
        return;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!input.isConnected) return;
        const invalid =
          !input.validity.valid ||
          input.closest("main")?.querySelector("[role=alert]");
        this.play(invalid ? "warning" : fieldSound(input.name));
      }, 240);
    };
    const activate = (e: Event) => {
      if (
        (e instanceof KeyboardEvent && e.repeat) ||
        this.ctx?.state === "running"
      )
        return;
      this.unlock();
    };
    document.addEventListener("pointerdown", activate, true);
    document.addEventListener("keydown", activate, true);
    document.addEventListener("click", click, true);
    document.addEventListener("input", change, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", this.pause);
    window.addEventListener("pageshow", onVisibility);
    const onInvalid = () => this.play("warning");
    document.addEventListener("invalid", onInvalid, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", activate, true);
      document.removeEventListener("keydown", activate, true);
      document.removeEventListener("click", click, true);
      document.removeEventListener("input", change, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", this.pause);
      window.removeEventListener("pageshow", onVisibility);
      document.removeEventListener("invalid", onInvalid, true);
      this.pause();
      void this.ctx?.close().catch(() => {});
      this.ctx = undefined;
      this.cache.clear();
      this.buses.clear();
    };
  }
}
export const audio = new Engine();
