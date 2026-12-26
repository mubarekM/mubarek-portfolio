import Robot from "./robot/Robot";

// Use a repeatable sky so the page and the animation share the same first frame.
function Stars() {
  const fractional = (value) => value - Math.floor(value);
  return (
    <svg className="stars" viewBox="0 0 950 860" aria-hidden="true">
      {Array.from({ length: 165 }, (_, i) => (
        <circle key={i} cx={Math.round(fractional(Math.sin(i + 1) * 14317) * 950)}
          cy={Math.round(fractional(Math.sin(i * 7.3) * 13741) * 860)}
          r={[0.65, 1.25, 0.82, 1, 0.6][i % 5]} opacity={0.2 + (i % 9) * 0.08}/>
      ))}
      {[[175, 197, 1.3], [508, 75, 0.77], [765, 239, 1.1], [114, 557, 0.93],
        [742, 693, 0.72], [514, 743, 0.53], [824, 437, 0.61], [298, 693, 0.46],
      ].map(([x, y, scale]) => (
        <path key={x} transform={`translate(${x} ${y}) scale(${scale})`} className="spark"
          d="M-8 0Q0-.7 0-11Q0-.7 8 0Q0 .7 0 11Q0 .7-8 0Z"/>
      ))}
    </svg>
  );
}

function Orbits() {
  return (
    <svg className="orbits" viewBox="0 0 760 760" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="orbit-line" x1="0" x2="1" y1="0" y2=".8">
          <stop stopColor="currentColor" stopOpacity=".14"/>
          <stop offset=".42" stopColor="currentColor" stopOpacity=".55"/>
          <stop offset="1" stopColor="currentColor" stopOpacity=".12"/>
        </linearGradient>
      </defs>
      <g stroke="url(#orbit-line)">
        <ellipse cx="380" cy="380" rx="359" ry="194" transform="rotate(-29 380 380)" />
        <ellipse cx="380" cy="380" rx="335" ry="251" transform="rotate(36 380 380)" opacity=".54"/>
        <circle cx="380" cy="380" r="303" strokeDasharray="2 8" opacity=".69"/>
      </g>
      <g className="orbit-points">
        <circle cx="637" cy="179" r="3.5"/>
        <circle cx="101" cy="458" r="3" />
        <circle cx="641" cy="560" r="3" />
        <circle cx="344" cy="78" r="2.2" />
      </g>
    </svg>
  );
}

function TechTiles() {
  return (
    <div className="tech-tiles" aria-hidden="true">
      <div className="tile react">
        <svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" strokeWidth="1">
          <circle r="2" fill="currentColor" stroke="none"/>
          <ellipse rx="11" ry="4.2" />
          <ellipse rx="11" ry="4.2" transform="rotate(60)" />
          <ellipse rx="11" ry="4.2" transform="rotate(120)" />
        </svg>
      </div>
      <div className="tile js">
        <svg viewBox="0 0 32 32" fill="currentColor">
          <rect x="1" y="1" width="30" height="30" rx="3"/>
          <path fill="#1b1820" d="M15.8 14v10.2c0 3.6-2 4.6-4.68 4.6-2.27 0-3.71-1.08-4.48-2.57l2.49-1.51c.48.85.91 1.44 1.95 1.44.98 0 1.59-.38 1.59-2V14h3.13Zm2.1 11.7 2.5-1.45c.65 1.08 1.5 1.86 3 1.86 1.27 0 2.07-.63 2.07-1.5 0-1.05-.84-1.44-2.22-2.07l-.76-.33c-2.22-.95-3.68-2.14-3.68-4.64 0-2.27 1.75-4 4.46-4 1.93 0 3.32.66 4.3 2.4l-2.39 1.54c-.52-.95-1.07-1.31-1.91-1.31-.9 0-1.47.57-1.47 1.31 0 .93.57 1.31 1.91 1.89l.76.33c2.62 1.13 4.08 2.27 4.08 4.8 0 2.72-2.14 4.21-5.06 4.21-2.83 0-4.67-1.35-5.59-3.04Z"/>
        </svg>
      </div>
      <div className="tile node">
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 25 3.7 23.7q-.7-.4-.7-1.4V9.6q0-1 .9-1.5L15 1.8q1-.55 2 0l11.2 6.4q.8.5.8 1.5v12.7q0 1-.8 1.5L17.1 30.2q-1 .6-2.2 0l-3.5-2"/>
          <path d="M11.5 11v10c0 4-2 6-5.5 4M24 13.8c-.25-2.4-1.7-3.15-4.35-3.15-2.76 0-4.3 1.2-4.3 3.05 0 4.17 9.2 1.36 9.2 5.34 0 1.78-1.82 2.68-4.67 2.68-2.98 0-4.58-1.1-4.88-3.07"/>
        </svg>
      </div>
    </div>
  );
}

export default function Artwork() {
  return (
    <div className="artwork">
      <Stars />
      <Orbits />
      <Robot />
      <TechTiles />
    </div>
  );
}
