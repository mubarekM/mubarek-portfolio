"use client";

import Image from "next/image";
import { Box, ScanLine } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function Robot() {
  const canvas = useRef(null);
  const changeView = useRef(null);
  const [blueprint, setBlueprint] = useState(false);
  const [status, setStatus] = useState("poster");
  const ready = status === "ready";
  const interactive = ready || status === "waiting";
  const flatBlueprint = status === "fallback" && blueprint;

  useEffect(() => {
    const element = canvas.current;
    let scene, firstDrag;
    let cancelled = false;
    let starting = false;
    let pendingSpin = 0;
    let inspecting = false;
    const events = new AbortController();
    const options = { signal: events.signal };
    async function start() {
      if (scene || cancelled || starting) return;
      starting = true;
      try {
        const context = element.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
        if (!context) {
          setStatus("fallback");
          return;
        }
        const { mountScene } = await import("./scene");
        if (cancelled || context.isContextLost()) return;
        scene = mountScene(element, context);
        scene.setBlueprint(inspecting);
        if (pendingSpin) scene.spin(pendingSpin);
        pendingSpin = 0;
        requestAnimationFrame(() => { if (!cancelled && !context.isContextLost()) setStatus("ready"); });
      } catch {
        // Leave the pre-rendered version in place if 3D is unavailable.
        if (!cancelled) setStatus("fallback");
      } finally {
        starting = false;
      }
    }

    changeView.current = (next, fallback) => {
      inspecting = next;
      if (fallback) return;
      if (scene) scene.setBlueprint(next);
      else start();
    };

    // Warm up WebGL on hover or keyboard focus. Keep the first touch gesture
    // even if the 3D renderer is still loading when the finger lifts.
    element.addEventListener("pointermove", (event) => {
      if (event.pointerType === "mouse" && !navigator.connection?.saveData) start();
    }, options);
    element.addEventListener("focus", start, options);
    element.addEventListener("pointerdown", (event) => {
      if (scene || !event.isPrimary || event.button !== 0) return;
      firstDrag = event.clientX;
      element.setPointerCapture(event.pointerId);
      start();
    }, options);
    element.addEventListener("pointerup", (event) => {
      if (firstDrag == null || !event.isPrimary) return;
      const sign = event.clientX < firstDrag - 5 ? -1 : 1;
      firstDrag = null;
      if (scene) scene.spin(sign);
      else pendingSpin = sign;
    }, options);
    element.addEventListener("pointercancel", () => { firstDrag = null; }, options);
    element.addEventListener("keydown", (event) => {
      if (scene || !["Enter", " ", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
      event.preventDefault();
      pendingSpin = event.key === "ArrowLeft" ? -1 : 1;
      start();
    }, options);
    element.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      setStatus("fallback");
    }, options);
    element.addEventListener("webglcontextrestored", () => {
      scene?.dispose();
      scene = null;
      start();
    }, options);
    requestAnimationFrame(() => {
      if (!cancelled && !scene) setStatus(window.WebGL2RenderingContext ? "waiting" : "fallback");
    });
    return () => {
      cancelled = true;
      changeView.current = null;
      events.abort();
      scene?.dispose();
    };
  }, []);

  return (
    <>
      <Image className="robot-poster" src={flatBlueprint ? "/blueprint.webp" : "/companion.webp"}
        alt={flatBlueprint ? "Exploded blueprint of the robot’s parts" : "A smiling robot coding on a laptop"}
        width="1440" height="1440" fetchPriority="high" loading="eager" aria-hidden={interactive}
        sizes="(max-width: 740px) 83vw, (max-width: 1400px) 45vw, 670px" />
      <canvas className={`robot${ready ? " loaded" : ""}${interactive ? " interactive" : ""}`} ref={canvas} role="button"
        tabIndex={interactive ? 0 : -1} aria-hidden={!interactive}
        aria-label="Spin the 3D coding robot. Drag horizontally or use the arrow keys." />
      {status !== "poster" && (
        <button className="view-model" type="button" data-blueprint={blueprint} onClick={() => {
          setBlueprint(!blueprint);
          changeView.current?.(!blueprint, status === "fallback");
        }}>
          {blueprint ? <Box size={16} /> : <ScanLine size={16} />}
          {blueprint ? (status === "waiting" ? "Loading…" : "Solid view") : "Blueprint"}
          <span className="sr-only"> of the coding robot</span>
        </button>
      )}
      {interactive && (
        <div className="drag-note" aria-hidden="true">
          <svg viewBox="0 0 88 58" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M83 52C46 53 29 36 31 25c2-11 16-4 9 4C32 39 11 26 5 6m-1 13L5 5l13 5" />
          </svg>
          Drag to spin
        </div>
      )}
    </>
  );
}
