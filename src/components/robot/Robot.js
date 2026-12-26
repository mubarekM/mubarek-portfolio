"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export default function Robot() {
  const canvas = useRef(null);
  const [status, setStatus] = useState("poster");
  const ready = status === "ready";
  const interactive = ready || status === "waiting";

  useEffect(() => {
    const element = canvas.current;
    if (!window.WebGL2RenderingContext) return;
    let scene, firstDrag;
    let cancelled = false;
    let starting = false;
    let pendingSpin = 0;
    const events = new AbortController();
    const options = { signal: events.signal };
    async function start() {
      if (scene || cancelled || starting) return;
      starting = true;
      try {
        const context = element.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
        if (!context) {
          setStatus("poster");
          return;
        }
        const { mountScene } = await import("./scene");
        if (cancelled) return;
        scene = mountScene(element, context);
        if (pendingSpin) scene.spin(pendingSpin);
        pendingSpin = 0;
        requestAnimationFrame(() => { if (!cancelled) setStatus("ready"); });
      } catch {
        // Leave the pre-rendered version in place if 3D is unavailable.
        if (!cancelled) setStatus("poster");
      } finally {
        starting = false;
      }
    }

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
    element.addEventListener("webglcontextlost", () => setStatus("poster"), options);
    element.addEventListener("webglcontextrestored", () => {
      scene?.dispose();
      scene = null;
      start();
    }, options);
    requestAnimationFrame(() => { if (!cancelled && !scene) setStatus("waiting"); });
    return () => {
      cancelled = true;
      events.abort();
      scene?.dispose();
    };
  }, []);

  return (
    <>
      <Image className="robot-poster" src="/companion.webp" alt="A smiling robot coding on a laptop"
        width="1440" height="1440" fetchPriority="high" loading="eager" aria-hidden={interactive}
        sizes="(max-width: 740px) 83vw, (max-width: 1400px) 45vw, 670px" />
      <canvas className={`robot${ready ? " loaded" : ""}${interactive ? " interactive" : ""}`} ref={canvas} role="button"
        tabIndex={interactive ? 0 : -1} aria-hidden={!interactive}
        aria-label="Spin the 3D coding robot. Drag horizontally or use the arrow keys." />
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
