import { useState } from "react";
type Series = { name: string; values: number[]; color: string };
export function Trend({
  series,
  count,
  money,
  month,
}: {
  series: Series[];
  count: number;
  money: (n: number) => string;
  month: string;
}) {
  const [focus, select] = useState<number>();
  const n = series[0].values.length;
  const point = focus ?? Math.max(0, count - 1);
  const all = series.flatMap((s) => s.values);
  const max = Math.max(0, ...all),
    min = Math.min(0, ...all);
  const x = (i: number) => 6 + (388 * i) / (n - 1),
    y = (v: number) => 109 - (100 * (v - min)) / (max - min || 1);
  return (
    <figure className="trend">
      <figcaption>
        {series.map((s) => (
          <span key={s.name} style={{ color: s.color }}>
            {s.name}
          </span>
        ))}
      </figcaption>
      <svg
        viewBox="0 0 400 116"
        role="img"
        aria-label={series.map((s) => s.name).join(" / ")}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          select(
            Math.min(
              n - 1,
              Math.max(
                0,
                Math.round(((e.clientX - box.left) / box.width) * (n - 1)),
              ),
            ),
          );
        }}
        onPointerLeave={() => select(undefined)}
      >
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <path key={f} d={"M6 " + (9 + 100 * f) + " H394"} stroke="#263f54" />
        ))}
        <path d={"M6 " + y(0) + " H394"} stroke="#6e859d" />
        {count > 0 && (
          <rect
            x="6"
            y="9"
            width={x(count - 1) - 6}
            height="100"
            fill="#24bbaa15"
          />
        )}
        {series.map((s) => (
          <g key={s.name}>
            <polyline
              fill="none"
              stroke={s.color}
              strokeLinejoin="round"
              strokeWidth="2.5"
              points={s.values.map((v, i) => x(i) + "," + y(v)).join(" ")}
            />
            <circle
              cx={x(point)}
              cy={y(s.values[point])}
              r="4"
              fill={s.color}
            />
          </g>
        ))}
        <path
          d={"M" + x(point) + " 5v108"}
          stroke="#a9c5d0"
          strokeDasharray="3 4"
        />
      </svg>
      <div>
        {month} {point + 1} ·{" "}
        {series.map((s) => money(s.values[point])).join(" / ")}
      </div>
      <input
        type="range"
        aria-label={series[0].name + " · " + month}
        min={1}
        max={n}
        value={point + 1}
        onChange={(e) => select(+e.target.value - 1)}
      />
    </figure>
  );
}
