// Isometric plant illustration, built from local SVG geometry.
function block(
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  z = 0,
  roof = "#20496c",
) {
  const top = y - z - h;
  return (
    <g
      transform={`translate(${x} ${top})`}
      stroke="#549cc3"
      strokeWidth=".85"
      strokeLinejoin="round"
    >
      <path d={`M0 0 l${w} ${w / 2} v${h} l-${w} -${w / 2}Z`} fill="#123451" />
      <path
        d={`M${w} ${w / 2} l${d} -${d / 2} v${h} l-${d} ${d / 2}Z`}
        fill="#081f39"
      />
      <path
        d={`M0 0l${d} -${d / 2} ${w} ${w / 2} -${d} ${d / 2}Z`}
        fill={roof}
      />
      {h > 30 &&
        Array.from({ length: Math.floor(w / 12) }, (_, i) => (
          <path
            key={i}
            transform={`translate(${i * 12 + 2} ${i * 6})`}
            d={`M0 6l8 4v${h - 14}l-8 -4Z`}
            stroke="none"
            fill="#0c243e"
          />
        ))}
      {h > 30 && (
        <path
          d={`M2 14l${w - 2} ${w / 2 - 1} ${d - 2} -${d / 2 - 1}`}
          stroke="#44ebff"
          strokeWidth="4"
          fill="none"
        />
      )}
    </g>
  );
}
function turbine(x: number, y: number, s: number) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill="#99e4ff">
      <path d="M-4 0L-1 -128H1L4 0Z" />
      <g transform="translate(0 -128)">
        {[15, 135, 255].map((n) => (
          <path
            key={n}
            transform={`rotate(${n})`}
            d="M0 0Q-9 -26 0 -69L3 -18Z"
          />
        ))}
        <circle r="5" fill="#13eddc" />
      </g>
    </g>
  );
}
export default function Factory() {
  return (
    <svg viewBox="0 0 640 520" aria-hidden="true" className="plant">
      <defs>
        <pattern id="grid" width="60" height="30" patternUnits="userSpaceOnUse">
          <path
            d="M0 15L30 0 60 15 30 30Z"
            fill="none"
            stroke="#4185af"
            opacity=".28"
          />
        </pattern>
      </defs>
      <rect y="110" width="640" height="410" fill="url(#grid)" />
      {block(26, 310, 320, 270, 13, 0, "#176d94")}
      {block(26, 310, 320, 270, 12, 13, "#102e49")}
      {turbine(348, 182, 0.76)}
      {turbine(415, 213, 0.96)}
      {turbine(493, 252, 0.72)}
      {block(174, 246, 215, 99, 94, 25)}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${235 + i * 43} ${115 + i * 21.5})`}>
          <path
            d="M-14 0L-9 -84H9L14 0Q0 10 -14 0"
            fill="#295874"
            stroke="#72bee3"
          />
          <ellipse cy="-84" rx="9" ry="4" stroke="#6feaff" fill="#092036" />
          <path
            d="M-10 -72q10 7 20 0M-11 -61q11 7 22 0"
            stroke="#29dafa"
            strokeWidth="5"
            fill="none"
          />
        </g>
      ))}
      {block(86, 289, 216, 85, 68, 25)}
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i}>
          {block(104 + i * 48, 289 + i * 24, 42, 66, 4, 93, "#0876b7")}
          {Array.from({ length: 5 }, (_, j) => (
            <path
              key={j}
              d={`M${104 + i * 48 + j * 13} ${192 + i * 24 - j * 6.5}l42 21`}
              stroke="#79c7ea"
              strokeWidth=".8"
            />
          ))}
        </g>
      ))}
      {block(377, 316, 91, 103, 62, 25)}
      {block(397, 315, 55, 60, 14, 87)}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          {block(322 + (2 - i) * 39, 396 - (2 - i) * 19.5, 45, 27, 42, 25)}
        </g>
      ))}
      <path
        d="M46 284l300 150 251-126M140 342l32-16 32 16"
        fill="none"
        stroke="#3efbe1"
        strokeWidth="2"
      />
    </svg>
  );
}
