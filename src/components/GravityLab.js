"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowDownRight, ChevronDown, Play, RotateCcw } from "lucide-react";

const worlds = [
  { id: "earth", name: "Earth", gravity: 9.81 },
  { id: "moon", name: "Moon", gravity: 1.62 },
  { id: "mars", name: "Mars", gravity: 3.71 },
];
const earth = worlds[0];

// Equal vertical launch speeds, equal takeoff and landing elevations, no drag.
function trajectory(cm, gravity) {
  const speed = Math.sqrt(2 * earth.gravity * cm / 100);
  return { speed, height: speed ** 2 / (2 * gravity), seconds: 2 * speed / gravity };
}

function Comparison({ cm, speed, active }) {
  return (
    <details className="comparison">
      <summary>Compare all three jumps <ChevronDown size={18} /></summary>
      <div className="comparison-inner">
        <div>
          <h3>Why does the Moon win?</h3>
          <p>
            To jump {cm} cm on Earth, the robot needs to leave the ground at {speed.toFixed(2)} m/s
            vertically. Keep that speed the same and weaker gravity takes longer to pull it back down.
            That’s why it goes about six times as high on the Moon.
          </p>
          <p>Peak height = speed² ÷ (2 × gravity). Air time = 2 × speed ÷ gravity.</p>
        </div>
        <table>
          <caption className="sr-only">Jumps at the same vertical takeoff speed</caption>
          <thead><tr><th>World</th><th>Gravity</th><th>Height</th><th>Air time</th></tr></thead>
          <tbody>
            {worlds.map(({ id, name, gravity }) => {
              const { height, seconds } = trajectory(cm, gravity);
              return (
                <tr key={id} className={active === id ? "highlight" : ""}>
                  <th scope="row">{name}</th>
                  <td>{gravity} m/s²</td><td>{height.toFixed(2)} m</td><td>{seconds.toFixed(2)} s</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="lab-notes">
        This model ignores air resistance and assumes a level landing. The drawing adjusts to fit each jump.
        Surface maps adapted from <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noreferrer">Solar System Scope</a>
        {" "}under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a> with new lighting, colors and projection.
      </p>
    </details>
  );
}

function JumpScene({ world, height, flight, track }) {
  // Keep the smallest jumps readable and leave room for the robot at the apex.
  const plotHeight = 16 + 30 * Math.sqrt(height / (earth.gravity / worlds[1].gravity));
  return (
    <div className={`lab-stage ${world.id} ${flight}`} aria-hidden="true">
      <div className="horizon" key={world.id}>
        <Image alt="" src={`/lab/${world.id}-horizon.webp`} fill unoptimized />
      </div>
      {world.id !== "mars" && (
        <Image className="distant-world" alt="" src={world.id === "moon" ? "/lab/earth.webp" : "/lab/moon.webp"}
          width={192} height={192} unoptimized />
      )}
      <div className="gravity-value"><ArrowDown size={16} /> Gravity <strong>{world.gravity} m/s²</strong></div>
      <div className="jump-track" ref={track} style={{ height: `${plotHeight}%` }}>
        <div className="launch-pad" />
        <div className="launch-pad destination" />
        <div className="peak-line">
          <span>{height.toFixed(2)} m</span>
        </div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" strokeLinecap="round">
          <path d="M0 100Q50 -100 100 100" stroke="#e1ceff" strokeWidth="1.6"
            strokeDasharray="4 7" vectorEffect="non-scaling-stroke" />
          <path className="trail" d="M0 100Q50 -100 100 100" stroke="#93edff" strokeWidth="2.5"
            vectorEffect="non-scaling-stroke" />
        </svg>
        <Image className="jumper" alt="" src="/lab/jumper.webp" width={287} height={320} unoptimized />
      </div>
    </div>
  );
}

export default function GravityLab() {
  const [world, setWorld] = useState(worlds[1]);
  const [cm, setCm] = useState(50);
  const [flight, setFlight] = useState("ready");
  const { speed, height, seconds } = trajectory(cm, world.gravity);
  const location = world.id === "moon" ? "the Moon" : world.name;
  const track = useRef(null);
  const frame = useRef(null);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  function position(t) {
    const style = track.current.style;
    style.setProperty("--travel", `${100 * t}%`);
    style.setProperty("--lift", `${400 * t * (1 - t)}%`);
    style.setProperty("--tilt", `${-14 * Math.sin(2 * Math.PI * t)}deg`);
  }

  function reset() {
    cancelAnimationFrame(frame.current);
    position(0);
    setFlight("ready");
  }

  function jump() {
    if (flight === "flying") return;
    // On short screens the controls may be visible while the jump is offscreen.
    const stage = track.current.parentElement;
    const rect = stage.getBoundingClientRect();
    if (rect.top < 72 || rect.bottom > window.innerHeight) {
      stage.scrollIntoView({ block: "start", behavior: "instant" });
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    setFlight("flying");
    function animate(now) {
      const instant = reduced.matches || document.documentElement.dataset.motion === "paused";
      const progress = instant ? 1 : Math.min(1, Math.max(0, (now - start) / (seconds * 1000)));
      position(progress);
      if (progress < 1) frame.current = requestAnimationFrame(animate);
      else setFlight("landed");
    }
    animate(start);
  }

  return (
    <section className="section teaching" id="teaching" aria-labelledby="teaching-title">
      <div className="wrap">
        <div className="lesson-intro">
          <div>
            <p className="eyebrow">How I teach</p>
            <h2 id="teaching-title">Gravity lab<span>.</span></h2>
          </div>
          <p>
            I start with a prediction. At the same takeoff speed, which world keeps
            our robot in the air the longest?
          </p>
        </div>
        <div className="gravity-lab">
          <JumpScene world={world} height={height} flight={flight} track={track} />
          <div className="lab-controls">
            <div className="world-picker" role="group" aria-label="Choose a world">
              {worlds.map((item) => (
                <button key={item.id} type="button" aria-pressed={item === world}
                  onClick={() => { reset(); setWorld(item); }}>
                  <Image alt="" width={192} height={192} src={`/lab/${item.id}.webp`} unoptimized />
                  {item.name}
                </button>
              ))}
            </div>
            <label className="jump-control">
              <span>Jump height on Earth <strong aria-hidden="true">{cm} cm</strong></span>
              <input type="range" min="20" max="100" step="5" value={cm} aria-valuetext={`${cm} centimeters`}
                style={{ "--fill": `${(cm - 20) / 80 * 100}%` }}
                onChange={(event) => { reset(); setCm(event.target.valueAsNumber); }} />
            </label>
            <dl className="jump-stats" aria-live="polite" aria-atomic="true">
              <div><dt>Peak height<span className="sr-only"> on {location}</span></dt>
                <dd>{height.toFixed(2)} <span>m</span></dd></div>
              <div><dt>Air time</dt><dd>{seconds.toFixed(2)} <span>s</span></dd></div>
            </dl>
            <button className="button primary jump-button" type="button" onClick={jump} aria-disabled={flight === "flying"}>
              {flight === "landed" ? <RotateCcw size={17} /> : <Play size={15} fill="currentColor" />}
              {flight === "flying" ? "In the air…" : flight === "landed" ? "Jump again" : `Jump on ${location}`}
            </button>
            <p role="status" className="sr-only">
              {flight === "landed" && `Landed on ${location} after ${seconds.toFixed(2)} seconds.`}
            </p>
          </div>
        </div>
        <div className="lesson-footer">
          <Comparison cm={cm} speed={speed} active={world.id} />
          <a className="lab-link" href="#contact">Ask about tutoring <ArrowDownRight size={17} /></a>
        </div>
      </div>
    </section>
  );
}
