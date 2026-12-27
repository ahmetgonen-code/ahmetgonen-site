import { audio } from "./audio";
import { steps } from "./soundPlan";
import { Speaker, audioWords } from "./AudioControls";
import { useEffect } from "react";
import {
  Component,
  lazy,
  Suspense,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { messages, type Language } from "./messages";
import { words } from "./words";
import type { Plan } from "./model";
import type { Item } from "./layout";
import type { Cell, Sector } from "./sector";
const Scene = lazy(() => import("./Scene"));
class Safe extends Component<{ children: ReactNode; fallback: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function Viewer({
  lang,
  phase,
  step,
  p,
  items,
  res,
  money,
  describe,
  sector,
  land,
  shared = 0,
  electric = 0,
}: {
  lang: Language;
  phase: number;
  step: (n: number) => void;
  p: Plan;
  items: (Item | Cell)[];
  res: {
    units: number;
    investments: number[];
    labor: number;
    energy: number;
    revenue: number;
  };
  money: { format: (n: number) => string };
  describe: (o: Item | Cell, detail: boolean) => string;
  sector?: Sector;
  land: number;
  shared?: number;
  electric?: number;
}) {
  const t = messages[lang],
    w = words(lang);
  const [view, viewAs] = useState(0),
    [roof, cover] = useState(false),
    [night, darken] = useState(false),
    [motion, spin] = useState(false);
  const [level, quality] = useState(innerWidth < 700 ? 0 : 1),
    [selected, pick] = useState(0);
  const [flat, toggle] = useState(() => {
    try {
      return !document.createElement("canvas").getContext("webgl2");
    } catch {
      return true;
    }
  });
  const ref = useRef<HTMLDivElement>(null);

  const [line, run] = useState(true);
  const running =
    res.units > 0 && phase >= 10 && (sector === undefined ? line : motion);
  useEffect(() => () => audio.leave(), []);
  useEffect(() => {
    audio.connect({ plant: p.plant, items, running, phase });
  }, [p.plant, items, running, phase]);
  const item = items[selected] ?? items[0];
  const stages = [
    t.country,
    w.land,
    t.plant,
    w.build,
    t.equipment,
    t.staff,
    t.ai,
    t.robots,
    t.energy,
    w.filter,
    t.units,
    t.logistics,
    t.dashboard,
  ];
  const fallback = (
    <svg viewBox="-55 -40 110 80" className="map">
      {phase >= 3 && (
        <rect x="-34" y="-21" width="68" height="42" fill="#203c54" />
      )}
      {items.map((o, i) => (
        <g key={i} onClick={() => pick(i)}>
          <rect
            x={o.x - o.w / 2}
            y={o.z - o.d / 2}
            width={o.w}
            height={o.d}
            fill={item === o ? "#29efd0" : "#489cd6"}
            stroke="#081728"
            strokeWidth=".4"
          />
          <text x={o.x} y={o.z + 1} textAnchor="middle" fontSize="3">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );

  return (
    <div ref={ref} className="viewer">
      <div className="tools">
        <select
          data-phase="1"
          aria-label={w.view}
          value={phase}
          onChange={(e) => {
            audio.play(steps[+e.target.value]);
            step(+e.target.value);
            pick(0);
          }}
        >
          {stages.map((s, i) => (
            <option key={i} value={i}>
              {i + 1} · {s}
            </option>
          ))}
        </select>
        <button aria-pressed={flat} onClick={() => toggle(!flat)}>
          {flat ? "3D" : w.plan}
        </button>
        {!flat && (
          <>
            {[w.iso, w.top, w.inside].map((v, i) => (
              <button
                key={v}
                aria-pressed={view === i}
                onClick={() => {
                  viewAs(i);
                  if (i === 2) cover(false);
                }}
              >
                {v}
              </button>
            ))}
            <button aria-pressed={roof} onClick={() => cover(!roof)}>
              {w.roof}
            </button>
            <button aria-pressed={night} onClick={() => darken(!night)}>
              {w.night}
            </button>
            <button
              data-cue={
                !motion && sector !== undefined && phase >= 10 && res.units > 0
                  ? "start"
                  : "click"
              }
              disabled={sector !== undefined && (!res.units || phase < 10)}
              aria-pressed={motion}
              onClick={() => spin(!motion)}
            >
              {w.motion}
            </button>
            <select
              aria-label="3D"
              value={level}
              onChange={(e) => quality(+e.target.value)}
            >
              {[w.low, w.medium, w.high].map((v, i) => (
                <option key={i} value={i}>
                  {v}
                </option>
              ))}
            </select>
          </>
        )}
        {(sector === undefined || flat) && phase >= 10 && (
          <button
            className="line-sound"
            disabled={!res.units}
            data-cue={running ? "click" : "start"}
            aria-pressed={running}
            onClick={() => (sector === undefined ? run(!line) : spin(!motion))}
          >
            {audioWords(lang).run}
          </button>
        )}
        <span className="full-audio">
          <Speaker lang={lang} />
        </span>
        {document.fullscreenEnabled && (
          <button
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : ref.current?.requestFullscreen()
            }
          >
            {w.full}
          </button>
        )}
      </div>
      <div className="budget">
        {t.capex} ·{" "}
        {money.format(
          res.investments.slice(0, phase + 1).reduce((x, y) => x + y, 0),
        )}{" "}
        &nbsp;{" "}
        {phase >= 5 &&
          t.labor + " / " + t.month + " · " + money.format(res.labor)}{" "}
        &nbsp;{" "}
        {phase >= 10 &&
          t.energy + " / " + t.month + " · " + money.format(res.energy)}{" "}
        &nbsp;{" "}
        {phase >= 11 &&
          t.revenue + " / " + t.month + " · " + money.format(res.revenue)}
      </div>
      <div className="viewport">
        {flat ? (
          fallback
        ) : (
          <Safe fallback={fallback}>
            <Suspense fallback={fallback}>
              <Scene
                key={level}
                {...{
                  night,
                  view,
                  roof,
                  phase,
                  level,
                  items,
                  selected: items.indexOf(item),
                  motion: sector === undefined ? motion : running,
                  onSelect: pick,
                  area: p.area,
                  solar: p.renewable,
                  land,
                  shared,
                  electric,
                  sector,
                  staff: p.staff,
                  ai: p.ai,
                  robots: p.robots,
                }}
              />
            </Suspense>
          </Safe>
        )}
      </div>
      {item && (
        <div className="tools">
          <select
            name="machine"
            aria-label={t.equipment}
            value={items.indexOf(item)}
            onChange={(e) => pick(+e.target.value)}
          >
            {items.map((o, i) => (
              <option key={i} value={i}>
                {i + 1} · {describe(o, false)} {o.count}
              </option>
            ))}
          </select>
          <span>
            {describe(item, false)} ×{" "}
            {items.filter((o) => o.kind === item.kind).length} ·{" "}
            {describe(item, true)}
          </span>
        </div>
      )}
    </div>
  );
}
