import type { Cell, Sector } from "./sector";
import type { SceneProps } from "./Scene";
export type Pen = {
  origin: (x: number, z: number, id: number) => void;
  box: (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    shape?: "box" | "tube" | "cone",
    rotation?: number,
    material?: number,
    tilt?: number,
  ) => void;
  move: (mode: string) => void;
};
const steel = 0x9baeb9,
  ink = 0x182a3b,
  white = 0xe2edf1,
  amber = 0xffba32,
  cyan = 0x4befec,
  green = 0x169b74;
const themes = { 0: 0xf57d21, 1: 0x14b8a6, 3: 0x3378d9, 4: 0xcd3449 };
export function draw(p: SceneProps, { origin, box: b, move }: Pen) {
  const s = p.sector as Sector,
    color = themes[s],
    metal = s === 0,
    food = s === 1,
    smt = s === 3;
  const tube = (
    x: number,
    y: number,
    z: number,
    d: number,
    h: number,
    c = steel,
  ) => b(x, y, z, d, h, d, c, "tube");
  const pane = (x: number, y: number, z: number, w: number, h: number) =>
    b(x, y, z, w, h, 0.18, 0x3ab6d6, "box", 0, 3);
  const light = (x: number, y: number, z: number, w: number, c = cyan) =>
    b(x, y, z, w, 0.24, 0.16, c, "box", 0, 2);
  const h = metal ? 14 : smt ? 8 : 11;
  const land = 1 + Math.min(0.26, p.land / 32000);
  b(0, -0.65, 0, 117 * land, 1, 84 * land, 0x394854, "box", 0, 1);
  for (const z of [-36, 36])
    for (let i = -52; i < 53; i += 5) b(i, -0.11, z, 2.5, 0.08, 0.22, white);
  for (const x of [-54, 54])
    for (let i = -34; i < 35; i += 4) b(x, -0.1, i, 0.2, 0.08, 2, amber);
  for (const x of [-54, -18, 18, 54]) {
    b(x, 4, -36, 0.22, 8, 0.22, steel);
    b(x, 8, -35, 0.5, 0.22, 2, ink);
    light(x, 7.8, -34, 1.4, white);
  }
  if (p.phase < 3) return;
  const W = 80 + Math.min(7, p.area / 700),
    D = 38 + Math.min(4, p.area / 750);
  const wall = p.roof ? h : 2.2;
  b(
    0,
    0,
    0,
    W,
    0.28,
    D,
    metal ? 0x798999 : food ? 0x9dd5cc : smt ? 0x91b2c6 : 0x868f97,
    "box",
    0,
    1,
  );
  b(0, wall / 2, -D / 2, W, wall, 0.4, steel);
  b(0, wall - 1, -D / 2 + 0.25, W, 1.6, 0.3, color);
  for (let i = -38; i <= 38; i += 4) {
    b(i, wall * 0.5, -D / 2 + 0.4, 0.24, wall, 0.22, ink);
    if (p.roof) pane(i + 2, h - 3, -D / 2 + 0.34, 3.6, 1.8);
    if (smt || food) light(i + 2, wall - 1, -D / 2 + 0.55, 2.8, white);
  }
  for (const z of [-18.6, 18.6])
    b(0, 0.18, z, 78, 0.05, 0.22, metal ? amber : white);
  for (let i = -38; i <= 38; i += 4)
    for (const z of [-6.5, 6.5]) b(i, 0.18, z, 2, 0.05, 0.16, white);
  if (food) {
    for (const z of [-19, -18, -17])
      b(-10, 8, z, 0.6, 57, 0.6, steel, "tube", 1.57);
    for (const x of [-37, -18, 12]) {
      b(x, 4, -18.8, 0.55, 8, 0.55, color);
      b(x, 7.65, -18.8, 1, 0.4, 4, color);
    }
    for (const x of [-20, 0, 20]) {
      b(x, 1.3, 0, 0.16, 2.5, 35, 0x65cabb, "box", 0, 3);
    }
  }
  if (smt) {
    for (const z of [-18.7, 18.7]) {
      for (let i = -35; i <= 35; i += 10) {
        b(i, 3.8, z, 0.25, 7.5, 0.25, white);
        b(i, 7.35, z, 9.9, 0.55, 0.7, white);
        light(i, 7.1, z + 0.38, 8);
      }
    }
    for (let i = -30; i <= 30; i += 10) {
      b(i, 0.2, 0, 0.09, 0.03, 36, white);
    }
  }
  if (s === 4) {
    for (const x of [-38, -21, -3, 17]) {
      b(x, 4, -19, 0.7, 8, 0.7, amber);
      b(x, 1, -19, 1, 1.9, 1, ink);
    }
    for (const y of [7, 8]) b(-10, y, -19, 57, 0.55, 0.62, amber);
    for (let i = -37; i < -18; i += 2) b(i, 0.21, 17, 0.75, 0.04, 2, amber);
  }
  if (metal && p.phase >= 4) {
    origin(
      0,
      0,
      p.items.findIndex((item) => item.kind === "crane"),
    );
    for (const x of [-38, 38])
      for (const z of [-18.7, 18.7]) b(x, 5.5, z, 0.65, 11, 0.65, ink);
    for (const z of [-18.7, 18.7]) b(0, 11, z, 78, 0.55, 0.6, amber);
    move("bridge");
    b(-21, 11.7, 0, 2.4, 1, 38, amber);
    b(-21, 10.8, 2, 3, 1.3, 3, ink);
    for (const x of [-21.7, -20.3]) b(x, 9, 2, 0.1, 4, 0.1, steel);
    b(-21, 7, 2, 2, 0.75, 1, amber);
    move("");
  }
  if (p.roof) {
    for (const sign of [-1, 1]) b((sign * W) / 2, h / 2, 0, 0.4, h, D, steel);
    b(0, h / 2, D / 2, W, h, 0.4, white);
    b(0, h - 1, D / 2 + 0.25, W, 2, 0.15, color);
    for (let i = -36; i <= 36; i += 9) {
      pane(i, h - 3, D / 2 + 0.25, 8, 1.6);
      if (i % 18 === 0) b(i, 2.5, D / 2 + 0.25, 6, 5, 0.25, ink);
    }
    for (let i = -36; i <= 36; i += 8) {
      b(i, h + 0.65, 0, 8.2, 0.4, D + 1, white, "box", metal ? 0.15 : 0);
      if (metal) b(i - 4, h + 0.65, 0, 0.35, 1.2, D, color);
      else if (smt) {
        b(i, h + 1, 0, 4, 0.8, 12, steel);
        for (const z of [-4, 0, 4]) tube(i, h + 1.6, z, 3, 0.42, ink);
      } else b(i, h + 1, 0, 2, 0.3, D - 4, 0x528fa7);
    }
  }
  function belt(width = 18, z = 0) {
    b(0, 1.7, z, width, 0.45, 3, ink);
    for (const i of [-1, 1]) {
      b(0, 1.9, z + i * 1.5, width, 0.3, 0.18, steel);
      for (const x of [-0.38, 0.38])
        b(x * width, 1, z + i * 1.25, 0.22, 1.6, 0.22, steel);
    }
  }
  function panel(x: number, y: number, z: number) {
    b(x, y, z, 2.2, 2.2, 0.6, ink);
    b(x, y + 0.25, z + 0.34, 1.8, 1.1, 0.12, cyan, "box", 0, 2);
    for (const i of [-0.6, 0, 0.6])
      b(x + i, y - 0.65, z + 0.34, 0.25, 0.25, 0.15, i ? white : amber);
  }
  function cabin(w: number, d: number, height: number) {
    b(0, height / 2, 0, w, height, d, white);
    b(0, height - 0.6, 0, w + 0.1, 1.1, d + 0.15, color);
    pane(0, height * 0.55, d / 2 + 0.1, w - 1, height * 0.33);
    for (let i = -w / 2 + 1; i < w / 2; i += 2)
      b(i, height * 0.55, d / 2 + 0.22, 0.12, height * 0.34, 0.15, ink);
    b(0, height + 0.2, 0, w + 0.3, 0.42, d + 0.3, steel);
  }
  function rack() {
    for (const x of [-7, 7])
      for (const z of [-3, 3]) b(x, 3.8, z, 0.4, 7, 0.4, ink);
    for (const y of [1, 3, 5, 7]) b(0, y, 0, 15, 0.35, 7, color);
  }
  function vat(x: number, z: number, height: number, d: number) {
    for (const k of [-1, 1]) b(x + k * d * 0.35, 1.3, z, 0.33, 2, 0.4, steel);
    tube(x, height / 2 + 1.7, z, d, height, white);
    for (const y of [2, height + 1.5]) tube(x, y, z, d + 0.2, 0.34, color);
    tube(x, height + 2, z, d * 0.5, 0.65);
    tube(x, height + 2.7, z, 0.9, 1, ink);
  }
  function human(x: number, z: number) {
    tube(x, 1.85, z, 0.92, 1.65, amber);
    tube(x, 3, z, 0.72, 0.7, 0xc68d6b);
    tube(x, 3.45, z, 1, 0.31, white);
    for (const sign of [-1, 1]) {
      tube(x + sign * 0.26, 0.75, z, 0.36, 1, ink);
      tube(x + sign * 0.57, 1.9, z, 0.2, 1.2, white);
    }
  }
  for (const [i, o] of (p.items as Cell[]).entries()) {
    origin(o.x, o.z, i);
    b(0, 0.26, 0, o.w, 0.22, o.d, i === p.selected ? cyan : ink, "box", 0, 1);
    b(0, 0.39, 0, o.w - 0.5, 0.1, o.d - 0.5, smt ? 0x547782 : 0x546775);
    if (i === p.selected) light(0, 0.55, o.d / 2, o.w);
    switch (o.kind) {
      case "sheets":
      case "mould":
      case "reels":
        rack();
        for (const y of [2, 4, 6]) {
          if (o.kind === "sheets")
            for (const dy of [-0.48, 0, 0.48])
              b(0, y + dy, 0, 13, 0.3, 6, steel);
          else
            for (let x = -5; x <= 5; x += 2.5) {
              if (o.kind === "reels")
                for (let z = -2; z <= 2; z += 2) tube(x, y, z, 1.8, 1.1, white);
              else {
                b(x, y, 0, 2, 1.5, 5, steel);
                b(x, y, 2.55, 1, 0.8, 0.2, ink);
              }
            }
        }
        break;
      case "laser":
        b(0, 1.6, 0, 16, 2, 9, ink);
        for (let x = -7; x <= 7; x += 0.8) b(x, 2.7, 0, 0.2, 0.42, 8, steel);
        b(-1, 3, 0, 11, 0.15, 6, white);
        for (const z of [-4, 4]) b(0, 3.4, z, 16, 0.55, 0.6, color);
        move("slide");
        b(0, 4.8, 0, 1.5, 1.6, 9, color);
        b(0, 4, 0, 1, 1.9, 1, ink);
        light(0, 3.14, 0.6, 1, amber);
        move("");
        panel(6, 4, 4);
        break;
      case "press":
        for (const x of [-6, 6]) {
          b(x, 5, 0, 2, 9, 6, color);
          tube(x, 10, 0, 1.7, 2);
        }
        b(0, 3, 0, 12, 3, 4, ink);
        b(0, 4.6, 1, 11, 0.4, 4, steel);
        move("press");
        b(0, 8, 0, 11, 2.5, 4, color);
        b(0, 6.3, 1, 10, 1, 0.4, steel);
        move("");
        panel(6, 6, 3.3);
        break;
      case "crane":
      case "recycle":
        for (const z of [-2, 2]) b(0, 1, z, 14, 0.8, 1, steel);
        for (let j = -5; j <= 5; j += 2)
          b(
            j,
            2,
            0,
            1.8,
            o.kind === "crane" ? 1.2 : 2 + Math.cos(j),
            6,
            o.kind === "crane" ? steel : amber,
            "box",
            j * 0.03,
          );
        break;
      case "intake":
      case "wash":
      case "dryer":
        for (const x of [-5, 0, 5]) {
          vat(x, 0, o.kind === "intake" ? 9 : 6, 4.4);
          if (o.kind === "dryer") b(x, 1.5, 0, 3.8, 2, 3.8, steel, "cone");
          else tube(x, 4, 3, 0.45, 7);
        }
        b(0, 7.5, 3, 0.62, 11, 0.62, steel, "tube", Math.PI / 2);
        break;
      case "pasteur":
        for (let j = -6; j <= 3; j += 0.5)
          b(j, 3.8, 0, 0.34, 6, 6, j % 1 ? steel : white);
        for (const y of [2, 5])
          b(0, y, 3.3, 0.55, 14, 0.55, color, "tube", Math.PI / 2);
        tube(6, 4, 0, 3, 7);
        panel(5, 4, 3);
        break;
      case "filler":
        belt(20);
        for (const x of [-6, 6]) tube(x, 4, -2, 0.6, 7);
        b(0, 7, -2, 13, 1.2, 2, color);
        for (let x = -6; x <= 6; x += 2) {
          tube(x, 2.8, 0, 1.15, 1.6, white);
          tube(x, 3.8, 0, 0.58, 0.5, color);
          move("press");
          tube(x, 6, 0, 0.45, 2.1);
          move("");
        }
        break;
      case "cold":
      case "lab":
      case "staff":
      case "ai":
        cabin(o.w - 1, o.d - 2, o.kind === "cold" ? 8 : 5);
        if (o.kind === "cold")
          for (let x = -5; x <= 5; x += 5) {
            tube(x, 8.65, 0, 4, 1);
            tube(x, 9.2, 0, 3, 0.15, ink);
          }
        if (o.kind === "staff")
          for (let j = 0; j < Math.min(5, Math.ceil(p.staff / 12)); j++)
            human(-6 + j * 3, 4.2);
        break;

      case "printer":
      case "placer":
      case "optical":
      case "test":
        belt(20);
        b(0, 1.25, 0, 13, 1.6, 8, white);
        for (const x of [-6, 6]) b(x, 4, 0, 0.7, 5, 8, white);
        b(0, 6.7, 0, 13, 1, 8, color);
        pane(0, 4, 4, 11, 3.7);
        b(0, 2.3, 0, 8, 0.2, 4, green);
        for (let j = -3; j <= 3; j += 1.5) b(j, 2.55, 0, 0.8, 0.22, 1.4, ink);
        move(o.kind === "placer" ? "slide" : "press");
        b(0, 5, 0, o.kind === "printer" ? 8 : 2, 1.5, 3, steel);
        light(0, 4, 1, 2, o.kind === "optical" ? 0xff3946 : cyan);
        move("");
        if (o.kind === "placer")
          for (let j = -5; j <= 5; j++)
            b(j, 1.6, 4.6, 2, 0.68, 2, steel, "tube", 1.57);
        panel(5, 5, 4.4);
        break;
      case "reflow":
        belt(20);
        b(0, 2, 0, 17, 3, 7, white);
        for (let x = -7; x <= 7; x += 2) {
          b(x, 4, 0, 1.8, 1.6, 7, ink);
          light(x, 4, 3.6, 1.3, amber);
        }
        for (const x of [-5, 5]) tube(x, 5.5, 0, 2.3, 2);
        break;
      case "injection":
        b(0, 1.7, 0, 17, 2.5, 7, color);
        b(-4, 5, 0, 2.4, 9, 2.4, steel, "tube", 1.57);
        b(-6, 8, 0, 4, 5, 4, white, "cone");
        for (const z of [-2, 2])
          for (const y of [4, 7])
            b(3, y, z, 0.38, 10, 0.38, steel, "tube", 1.57);
        b(1, 5.5, 0, 1.7, 5, 6, ink);
        move("clamp");
        b(5, 5.5, 0, 2.6, 5, 6, white);
        move("");
        pane(4, 5.5, 3.3, 8, 5);
        panel(-4, 4, 3.2);
        break;
      case "trim":
        belt(18);
        for (const x of [-5, 5]) tube(x, 3, 0, 3, 2, ink);
        for (const z of [-3, 3]) b(0, 3, z, 13, 4, 0.4, color);
        move("press");
        b(0, 5, 0, 5, 2, 5, steel);
        move("");
        panel(4, 4, 3.4);
        break;
      case "gauge":
        belt(18);
        for (const z of [-3, 3]) b(0, 4, z, 0.55, 7, 0.55, steel);
        b(0, 7, 0, 1, 0.6, 7, color);
        move("press");
        b(0, 5, 0, 1.2, 3, 1.3, white);
        light(0, 3.4, 0.6, 1, cyan);
        move("");
        for (const x of [-6, -3, 0, 3, 6])
          b(x, 2.3, 0, 1.6, 0.6, 1.7, s === 4 ? ink : steel);
        panel(4, 3, 3);
        break;
      case "robots":
        tube(-2, 1.5, 0, 3, 2, color);
        b(-2.5, 4, 0, 1.4, 4.5, 1.6, amber, "box", 0.3);
        b(0, 6.2, 0, 6.7, 1.3, 1.4, amber);
        for (const x of [-3, 3]) b(x, 6.2, 0, 2, 2, 2, ink, "tube", 0, 0, 1.57);
        move("press");
        tube(3, 4.8, 0, 0.8, 3);
        b(3, 3.1, 0, 2.8, 0.55, 2.5, steel);
        move("");
        for (const z of [-5, 5])
          for (let x = -4; x <= 4; x += 2) b(x, 2, z, 0.2, 3, 0.2, amber);
        break;
      case "pack":
        for (const z of [-3, 0, 3])
          for (const x of [-3, 0, 3])
            for (let j = 0; j < 3; j++)
              b(x, 1.2 + 1.6 * j, z, 2.8, 1.5, 2.75, food ? white : 0xbc8e55);
        break;
      case "logistics":
        b(0, 3.4, -2, 7, 5, 11, white);
        b(0, 3, 5.5, 7, 4.5, 4, color);
        pane(0, 4, 7.6, 6, 1.6);
        for (const x of [-3.4, 3.4])
          for (const z of [-6, -3, 5])
            b(x, 1.45, z, 2.4, 1, 2.4, ink, "tube", 1.57);
        break;
      case "solar":
        for (let j = 0; j < Math.ceil(p.solar / 10); j++)
          for (let z = -3; z <= 3; z += 3)
            b(
              -13.5 + j * 3,
              1.5,
              z,
              2.85,
              0.22,
              2.7,
              0x145ab7,
              "box",
              0,
              0,
              0.35,
            );
        break;
    }
  }
}
