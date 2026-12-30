// A static projection. Each ellipse is a cross section of the same twisted ring.
export function Orbit() {
  return (
    <svg
      className="orbit"
      aria-hidden="true"
      viewBox="-300 -300 600 600"
      fill="none"
    >
      <defs>
        <pattern id="mesh" width="30" height="30" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="#ffffff36" />
        </pattern>
      </defs>
      <rect x="-300" y="-300" width="600" height="600" fill="url(#mesh)" />
      <g stroke="#888" strokeWidth="1">
        <circle r="265" strokeDasharray="2 8" />
        <path d="M-278 0h18M260 0h18M0 -278v18M0 260v18M-7 0h14M0 -7v14" />
      </g>
      <g
        transform="rotate(-32) scale(1 .85)"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        {Array.from({ length: 104 }, (_, n) => {
          const angle = (n * 360) / 104;
          const phase = (n * Math.PI * 2) / 104;
          return (
            <ellipse
              key={n}
              transform={
                "rotate(" +
                angle +
                ") translate(158 0) rotate(" +
                (angle * 1.5 + 35) +
                ")"
              }
              rx="122"
              ry="47"
              opacity={0.64 + 0.32 * Math.cos(phase * 3)}
            />
          );
        })}
      </g>
    </svg>
  );
}
