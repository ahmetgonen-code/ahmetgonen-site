import { audio } from "./audio";
import { draw } from "./machines";
import type { Cell, Sector } from "./sector";
import * as T from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useMemo, useEffect, useRef } from "react";
import type { Item } from "./layout";
export type SceneProps = {
  items: (Item | Cell)[];
  sector?: Sector;
  staff: number;
  ai: number;
  robots: number;
  selected: number;
  onSelect: (i: number) => void;
  night: boolean;
  roof: boolean;
  level: number;
  view: number;
  motion: boolean;
  phase: number;
  solar: number;
  land: number;
  area: number;
  shared: number;
  electric: number;
};
const steel = 0x91a8b5,
  dark = 0x273946,
  white = 0xe0e9ed,
  blue = 0x1679aa,
  yellow = 0xffb52c,
  red = 0xdd5134,
  glass = 0x36c9df;
function assemble(p: SceneProps) {
  const group = new T.Group();
  const cube = new T.BoxGeometry(),
    round = new T.CylinderGeometry(0.5, 0.5, 1, 12 + p.level * 6),
    cone = new T.CylinderGeometry(0.5, 0.15, 1, 16);
  let motion = "";
  const batches = new Map<
    string,
    {
      geo: T.BufferGeometry;
      mat: T.Material;
      parts: { matrix: T.Matrix4; color: number; id: number }[];
    }
  >();
  const tmp = new T.Object3D();
  let X = 0,
    Z = 0,
    id = -1;
  const materials = [
    new T.MeshStandardMaterial({ metalness: 0.48, roughness: 0.38 }),
    new T.MeshStandardMaterial({ roughness: 0.94 }),
    new T.MeshStandardMaterial({
      emissive: 0xffffff,
      emissiveIntensity: p.night ? 0.45 : 0.1,
    }),
    new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.58,
      metalness: 0.35,
      roughness: 0.15,
    }),
  ];
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: number,
    geo: T.BufferGeometry = cube,
    rot = 0,
    m = 0,
    tilt = 0,
  ) {
    const key = geo.uuid + m + "|" + motion;
    if (!batches.has(key))
      batches.set(key, { geo, mat: materials[m], parts: [] });
    tmp.position.set(X + x, y, Z + z);
    tmp.scale.set(w, h, d);
    tmp.rotation.set(tilt, 0, rot);
    tmp.updateMatrix();
    batches.get(key)!.parts.push({ matrix: tmp.matrix.clone(), color, id });
  }
  function tank(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    c = steel,
  ) {
    box(x, y, z, w, h, w, c, round);
  }
  function shed(w: number, d: number, h: number, roof = true) {
    box(0, h / 2, -d / 2, w, h, 0.4, steel);
    box(0, h - 1.6, -d / 2 + 0.25, w, 1.5, 0.1, blue);
    box(-w / 2, h / 2, 0, 0.35, h, d, steel);
    for (let x = -w / 2; x <= w / 2; x += 4) {
      if (roof) box(x, h / 2, d / 2, 0.22, h, 0.22, dark);
      box(x, h / 2, -d / 2, 0.22, h, 0.25, dark);
    }
    if (roof) box(0, h - 0.9, d / 2, w, 1.8, 0.28, blue);
    if (roof) box(0, h - 2.6, d / 2, w, 1.6, 0.22, glass, cube, 0, 3);
    if (roof) {
      for (const sign of [-1, 1])
        box(
          0,
          h + 0.7,
          (d * sign) / 4,
          w + 1,
          0.35,
          d / 2 + 0.4,
          white,
          cube,
          0,
          0,
          -sign * Math.atan(2.8 / d),
        );
      for (let i = -w / 2; i < w / 2; i += 5)
        box(i, h + 1.6, 0, 2, 0.45, 2, dark);
    }
  }
  if (p.sector !== undefined) {
    draw(p, {
      origin: (x, z, index) => {
        X = x;
        Z = z;
        id = index;
      },
      move: (name) => {
        motion = name;
      },
      box: (x, y, z, w, h, d, c, shape, rz, m, rx) =>
        box(
          x,
          y,
          z,
          w,
          h,
          d,
          c,
          shape === "tube" ? round : shape === "cone" ? cone : cube,
          rz,
          m,
          rx,
        ),
    });
  } else {
    const ground = 1 + Math.min(0.4, p.land / 100000);
    box(0, -0.7, 0, 116 * ground, 1, 86 * ground, 0x424f59, cube, 0, 1);
    for (let i = -52; i <= 52; i += 6)
      for (const z of [-36, 36]) box(i, -0.17, z, 3, 0.06, 0.18, white);
    for (const x of [-51, 51])
      for (let z = -30; z < 35; z += 6) box(x, -0.17, z, 0.18, 0.06, 3, yellow);
    if (p.phase >= 3) {
      const h = 9 + Math.min(4, p.area / 2400);
      box(0, -0.07, 0, 68, 0.28, 43, 0xa2aaab, cube, 0, 1);
      shed(68, 42, h, p.roof);
      if (p.roof)
        for (let x = -30; x < 31; x += 10)
          for (const z of [-10, 10])
            box(
              x,
              h + 1,
              z,
              4,
              0.2,
              14,
              blue,
              cube,
              0,
              0,
              z < 0 ? 0.067 : -0.067,
            );
      for (const z of [-10, 0, 10]) box(0, 0.1, z, 66, 0.04, 0.2, yellow);
      for (let x = -30; x <= 30; x += 12) {
        box(x, 3, -19.8, 1.2, 6, 1.1, dark);

        box(x, h - 0.4, -20, 4, 0.2, 0.6, glass, cube, 0, 2);
        if (p.roof) box(x, h / 2, 21, 6, h - 4, 0.2, steel);
      }
    }
    if (p.phase >= 4) {
      for (const z of [-15, -5, 5, 15]) {
        const row = p.items.filter((i) => i.z === z);
        if (row.length > 1) {
          box(-8, 1.2, z, 40, 0.4, 1.8, steel);
          for (let x = -26; x < 12; x += 2)
            box(x, 0.65, z, 0.2, 1.1, 1.35, dark);
        }
      }
    }
    p.items.forEach((item, index) => {
      id = index;
      X = item.x;
      Z = item.z;
      const { w, d, kind } = item;
      box(
        0,
        0.23,
        0,
        w,
        0.28,
        d,
        id === p.selected ? 0x1eeaca : dark,
        cube,
        0,
        1,
      );
      if (id === p.selected)
        for (const s of [-1, 1])
          box(0, 0.5, s * (d / 2 - 0.1), w, 0.2, 0.2, glass, cube, 0, 2);
      switch (kind) {
        case "silo":
        case "batch":
        case "filter":
          for (const x of [-2.3, 2.3]) {
            const h = kind === "silo" ? 14 : 7;
            tank(x, 4 + h / 2, 0, 4, h, white);
            box(x, 2.8, 0, 4, 2.5, 4, steel, cone);
            for (const y of [4, h + 3, h + 4]) tank(x, y, 0, 4.15, 0.35, blue);
            for (const s of [-1, 1])
              box(x + s * 1.65, 2, 1, 0.22, 4, 0.22, steel);
            tank(x, h + 4.6, 0, 1, 0.9);
          }
          break;
        case "stack":
          tank(0, 12, 0, 2.7, 23, steel);
          for (let y = 16; y <= 23; y += 3) tank(0, y, 0, 2.8, 1.5, red);
          tank(0, 23.6, 0, 2.3, 0.1, dark);
          box(0, 4, 2, 2, 2, 3, dark);
          for (let y = 2; y <= 15; y++) box(0, y, 1.5, 0.85, 0.08, 0.2, yellow);
          if (p.shared) box(0, 4, 3, 7, 2, 1, steel);
          break;
        case "furnace":
          box(0, 3, 0, 11, 5, 7, p.electric ? blue : 0x965343, cube, 0, 1);
          box(0, 5.8, 0, 12, 0.65, 8, steel);
          for (let x = -5; x <= 5; x += 2) {
            box(x, 3, 3.6, 0.28, 5, 0.35, dark);
            if (x < 5)
              box(
                x + 1,
                2.5,
                3.6,
                1.3,
                1.6,
                0.2,
                p.phase >= 10 ? 0xff6412 : dark,
                cube,
                0,
                2,
              );
            tank(x, 6.8, 0, 0.45, 2, dark);
          }
          break;
        case "heat":
        case "anneal":
          box(0, 2, 0, w - 1, 3.2, 5, white);
          for (let x = 1 - w / 2; x < w / 2; x += 1.3)
            box(x, 2, 0, 0.3, 3.5, 5.4, blue);
          for (const x of [-2, 2]) tank(x, 4.1, 0, 1.8, 1);
          break;
        case "forming":
        case "quality":
        case "pack":
          box(0, 1.25, 0, 9, 1.8, 5, blue);
          box(0, 5, 0, 9, 0.6, 5, white);
          for (let x = -4; x <= 4; x += 2) {
            tank(x, 3.4, 0, 1.2, 2.7);
            box(x, 3.5, 2.35, 0.18, 3, 0.18, yellow);
          }
          box(0, 3.5, 2.3, 9, 2.7, 0.1, glass, cube, 0, 3);
          box(3, 3, 2.7, 1.7, 1.2, 0.4, dark);
          box(3, 3, 3, 1.3, 0.8, 0.1, glass, cube, 0, 2);
          break;
        case "line":
          box(0, 1.5, 0, 10, 0.5, 3, steel);
          for (let x = -4; x <= 4; x += 2) {
            box(x, 0.95, 0, 0.28, 1.2, 2.4, dark);
            tank(x, 2.4, 0, 0.9, 1.3, 0x228775);
            tank(x, 3.2, 0, 0.45, 0.5, glass);
          }
          break;
        case "robots":
          tank(-2, 1, 0, 3, 1.6);
          box(-2.6, 3, 0, 1.4, 4, 1.5, yellow, cube, 0.4);
          box(0, 5.2, 0, 6, 1.3, 1.5, yellow, cube, 0.18);
          for (const [x, y] of [
            [-3.3, 4.6],
            [2.8, 5.7],
          ])
            box(x, y, 0, 2, 2, 2, dark, round, 0, 0, 1.57);
          box(3, 4, 0, 0.65, 3, 0.65, steel);
          box(3, 2.5, 0, 3, 0.5, 2, dark);
          break;
        case "solar":
          for (let z = -3; z <= 3; z += 3)
            for (let i = 0; i < Math.ceil(p.solar / 10); i++) {
              box(
                i * 3 - 13.5,
                1.5,
                z,
                2.85,
                0.22,
                2.6,
                0x075598,
                cube,
                0,
                0,
                0.35,
              );
              box(i * 3 - 13.5, 0.9, z, 0.24, 1.4, 0.24, steel);
            }
          break;
        case "logistics":
          box(0, 2.9, -2, 6, 5, 11, white);
          box(0, 2.4, 5.6, 6, 4, 4, blue);
          box(0, 3.4, 7.65, 5.5, 1.5, 0.1, dark);
          for (const z of [-6, -3, 5])
            for (const x of [-3, 3])
              box(x, 1.3, z, 2, 1, 2, 0x111923, round, 1.57);
          break;
        case "cullet":
          for (let i = -3; i <= 3; i++)
            for (let j = -3; j <= 3; j++)
              box(
                i,
                1,
                j,
                1,
                1 + Math.cos(i * j) * 0.8,
                1,
                0x4baf96,
                cube,
                0.3,
              );
          break;
        default:
          shed(w - 0.5, d - 0.5, kind === "warehouse" ? 8 : 5);
      }
    });
  }
  // Shared, selectable telemetry cabinets and robot safety sensors.
  motion = "";
  p.items.forEach((o, i) => {
    if (o.kind !== "ai" && o.kind !== "robots") return;
    X = o.x;
    Z = o.z;
    id = i;
    const digital = o.kind === "ai";
    const n = Math.ceil((digital ? p.ai : p.robots) / 25);
    for (let j = 0; j < n; j++) {
      const x = (j - (n - 1) / 2) * 1.85,
        z = digital ? o.d / 2 + 0.1 : 3.1;
      if (digital) {
        box(x, 1.85, z, 1.5, 3, 1.1, dark);
        for (let k = 0; k < 4; k++)
          box(x, 1.1 + k * 0.54, z + 0.57, 1.12, 0.18, 0.1, glass, cube, 0, 2);
      } else {
        box(x, 1.15, z, 0.28, 1.7, 0.28, yellow);
        box(x, 2.1, z, 0.55, 0.45, 0.55, dark);
        box(x, 2.1, z + 0.28, 0.26, 0.18, 0.09, 0x20f4bd, cube, 0, 2);
      }
    }
  });
  for (const [key, { geo, mat, parts }] of batches) {
    const mesh = new T.InstancedMesh(geo, mat, parts.length);
    mesh.castShadow = mesh.receiveShadow = true;
    parts.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    mesh.userData.ids = parts.map((part) => part.id);
    mesh.name = key.split("|")[1];
    group.add(mesh);
  }
  return {
    group,
    dispose() {
      group.children.forEach((m) => (m as T.InstancedMesh).dispose());
      materials.forEach((m) => m.dispose());
      [cube, round, cone].forEach((g) => g.dispose());
    },
  };
}

function Rig({ view, motion }: { view: number; motion: boolean }) {
  const { camera, gl, invalidate, size, scene } = useThree();
  useEffect(() => {
    const capture = (e: Event) => {
      const event = e as CustomEvent<{ url?: string }>;
      if (!gl.getContext().isContextLost()) {
        gl.render(scene, camera);
        event.detail.url = gl.domElement.toDataURL("image/png");
      }
    };
    const canvas = gl.domElement;
    canvas.dataset.factory = "true";
    canvas.addEventListener("industry-capture", capture);
    return () => {
      delete canvas.dataset.factory;
      canvas.removeEventListener("industry-capture", capture);
    };
  }, [camera, gl, scene]);
  const orbit = useRef<OrbitControls | null>(null);
  useEffect(() => {
    const control = new OrbitControls(camera, gl.domElement);
    orbit.current = control;

    if (camera instanceof T.OrthographicCamera) {
      camera.zoom = Math.min(size.width / 158, size.height / 108);
      camera.updateProjectionMatrix();
    }
    camera.position.set(
      ...((view === 2
        ? [0, 5, 19]
        : view === 1
          ? [0, 125, 0.01]
          : [92, 92, 92]) as [number, number, number]),
    );
    control.target.set(0, view === 2 ? 3 : 1, 0);
    control.maxPolarAngle = Math.PI * 0.51;
    control.minDistance = 3;
    control.maxDistance = 520;
    const initialZoom = camera.zoom;
    const orient = () => {
      const right = new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      const { x, y, z } = camera.position;
      audio.position({
        x,
        y,
        z,
        rightX: right.x,
        rightZ: right.z,
        targetX: control.target.x,
        targetZ: control.target.z,
        zoom: camera.zoom / initialZoom,
      });
      invalidate();
    };
    control.addEventListener("change", orient);
    orient();
    control.update();
    invalidate();
    const el = gl.domElement;
    el.tabIndex = 0;
    el.setAttribute("aria-label", "3D · ← → ↑ ↓ + −");
    function move(e: KeyboardEvent) {
      if (
        ![
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "+",
          "-",
          "=",
        ].includes(e.key)
      )
        return;
      e.preventDefault();
      const delta = camera.position.clone().sub(control.target);
      const coord = new T.Spherical().setFromVector3(delta);
      if (e.key === "ArrowLeft") coord.theta -= 0.14;
      else if (e.key === "ArrowRight") coord.theta += 0.14;
      else if (e.key === "ArrowUp") coord.phi -= 0.12;
      else if (e.key === "ArrowDown") coord.phi += 0.12;
      else {
        const scale = e.key === "-" ? 0.84 : 1.19;
        if (camera instanceof T.OrthographicCamera) {
          camera.zoom = T.MathUtils.clamp(camera.zoom * scale, 0.3, 120);
          camera.updateProjectionMatrix();
        } else coord.radius /= scale;
      }
      camera.position
        .copy(control.target)
        .add(delta.setFromSpherical(coord.makeSafe()));
      control.update();
      invalidate();
    }
    el.addEventListener("keydown", move);
    return () => {
      audio.position();
      control.removeEventListener("change", orient);
      el.removeEventListener("keydown", move);
      control.dispose();
    };
  }, [camera, gl, view, size, invalidate]);
  useFrame((_, dt) => {
    if (orbit.current && motion) {
      orbit.current.autoRotate = true;
      orbit.current.autoRotateSpeed = 0.6;
      orbit.current.update(dt);
      invalidate();
    } else if (orbit.current) orbit.current.autoRotate = false;
  });
  return null;
}
function Site(p: SceneProps) {
  const site = useMemo(
    () => assemble(p),
    [
      p.items,
      p.selected,
      p.night,
      p.roof,
      p.level,
      p.phase,
      p.solar,
      p.land,
      p.area,
      p.shared,
      p.electric,
      p.staff,
      p.ai,
      p.robots,
      p.sector,
    ],
  );
  const time = useRef(0);
  const invalidate = useThree((state) => state.invalidate);
  useFrame((_, dt) => {
    if (!p.motion || p.sector === undefined || p.phase < 10) return;
    time.current += Math.min(dt, 0.1);
    const t = time.current;
    for (const m of site.group.children) {
      if (m.name === "slide") m.position.x = 3.7 * Math.sin(t * 2);
      if (m.name === "press") m.position.y = -0.46 * (1 - Math.cos(t * 3));
      if (m.name === "clamp") m.position.x = -1.25 * (1 - Math.cos(t * 2));
      if (m.name === "bridge") m.position.x = 9 * Math.sin(t * 0.45);
    }
    invalidate();
  });
  useEffect(() => () => site.dispose(), [site]);
  return (
    <primitive
      object={site.group}
      onClick={(e: {
        object: T.Object3D;
        instanceId: number;
        delta: number;
      }) => {
        const id = e.object.userData.ids?.[e.instanceId];
        if (e.delta < 5 && id >= 0) p.onSelect(id);
      }}
    />
  );
}
export default function Scene(p: SceneProps) {
  return (
    <Canvas
      key={p.view}
      orthographic={p.view !== 2}
      frameloop="demand"
      dpr={[1, [1, 1.35, 2][p.level]]}
      camera={{ fov: 43, near: 0.2, far: 1000 }}
      gl={{ antialias: p.level > 0 }}
      shadows={p.level > 0}
    >
      <color attach="background" args={[p.night ? "#050f21" : "#233d53"]} />
      <hemisphereLight args={[0xeaf6ff, 0x879cb0, p.night ? 0.55 : 1.55]} />
      <directionalLight
        castShadow
        position={[45, 85, 30]}
        intensity={p.night ? 0.55 : 2.3}
        color={p.night ? 0x88acff : 0xffedd1}
        shadow-mapSize={[
          p.level === 2 ? 2048 : 1024,
          p.level === 2 ? 2048 : 1024,
        ]}
        shadow-camera-left={-74}
        shadow-camera-right={74}
        shadow-camera-top={72}
        shadow-camera-bottom={-72}
        shadow-bias={-0.0004}
      />
      {p.night && (
        <>
          <pointLight
            position={[-23, 9, -10]}
            intensity={700}
            color="#ff692a"
          />
          <pointLight position={[17, 13, 13]} intensity={950} color="#35baff" />
        </>
      )}
      <Rig view={p.view} motion={p.motion && p.sector === undefined} />
      <Site {...p} />
    </Canvas>
  );
}
