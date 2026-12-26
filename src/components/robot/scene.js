import * as THREE from "three";
import { createRobot } from "./model";
import { createBlueprint } from "./blueprint";

// A small studio reflected in the glass, silver trim and laptop lid.
function studio(renderer) {
  const room = new THREE.Scene();
  const panel = new THREE.PlaneGeometry();
  const lights = [];
  function softbox(color, intensity, w, h, x, y, z) {
    const mat = new THREE.MeshBasicMaterial({ color });
    mat.color.multiplyScalar(intensity);
    const light = new THREE.Mesh(panel, mat);
    light.position.set(x, y, z);
    light.scale.set(w, h, 1);
    light.lookAt(0, 0, 0);
    room.add(light);
    lights.push(mat);
  }
  softbox(0xffffff, 4.3, 7, 2.6, -4, 7, 1);
  softbox(0xdacbff, 2.2, 5, 0.9, -6, 4, 3.5);
  softbox(0xc5d6ff, 1.6, 3.4, 5, 4, 4, 5);
  softbox(0x9963ff, 8, 3, 8, 5, 0, -4);
  softbox(0x8bdbff, 5, 2, 7, -5, 0, -3);
  softbox(0x7e51ea, 2.5, 9, 3, -1, -5, 0);
  const generator = new THREE.PMREMGenerator(renderer);
  const environment = generator.fromScene(room, 0.025, 0.1, 30, { size: 128 });
  generator.dispose();
  panel.dispose();
  lights.forEach((mat) => mat.dispose());
  return environment;
}

export function mountScene(canvas, context) {
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 50);
  camera.position.set(0, 1.5, 12);
  camera.lookAt(0, 0, 0);
  const environment = studio(renderer);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.74;
  function light(color, intensity, x, y, z) {
    const source = new THREE.DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    scene.add(source);
  }
  light(0xfffaff, 2.15, -5, 7, 1);
  light(0x9252ff, 5, 3, 1.5, -3.2);
  light(0x79d8ff, 3.4, -4, 0.2, -4);
  light(0x7554fc, 0.58, 0, -4, 2);
  const robot = createRobot(scene);
  const { root, head, boots, blink, closed } = robot;
  const updateBlueprint = createBlueprint(robot);
  let blueprint = 0, scanTarget = 0;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true, frame, lastTime = 0, time = 0;
  let drag = null, angle = 0, target = 0, direction = 0;
  let pointerX = 0, pointerY = 0, lookX = 0, lookY = 0;
  let paused = false;

  function draw() {
    root.rotation.set(-0.12, -0.715 + angle, -0.132 + Math.sin(time * 0.9) * 0.022, "ZYX");
    root.position.set(0.27, -0.055 + 0.068 * Math.sin(time * 1.6), 0);
    head.rotation.set(0.216 + lookY + Math.sin(time * 1.2) * 0.022, 0.26 + lookX, 0.25, "YXZ");
    boots[0].rotation.x = -0.87 + 0.105 * Math.sin(time * 1.6);
    boots[1].rotation.x = -0.28 - 0.075 * Math.sin(time * 1.6);
    blink(!paused && !motion.matches && time % 4.83 > 4.68);
    renderer.render(scene, camera);
  }

  function schedule() {
    if (visible && !frame && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = null;
    const idle = !motion.matches && !paused;
    const elapsed = now - lastTime;
    if (elapsed < 1000 / (drag || direction ? 60 : 32)) {
      schedule();
      return;
    }
    lastTime = now;
    const dt = Math.min(0.05, elapsed / 1000);
    const ease = 1 - Math.exp(-dt * (drag ? 26 : direction ? 5.2 : 9));
    if (idle) time += dt;
    angle += (target - angle) * ease;
    if (direction && Math.abs(angle - target) < 0.002) {
      direction = 0;
      angle = target = 0;
    }
    lookX += ((idle ? pointerX : 0) - lookX) * ease;
    lookY += ((idle ? pointerY : 0) - lookY) * ease;
    if (blueprint !== scanTarget) {
      const step = idle ? dt / 0.85 : 1;
      blueprint += Math.max(-step, Math.min(step, scanTarget - blueprint));
      updateBlueprint(blueprint);
    }
    draw();
    if (idle || blueprint !== scanTarget || Math.abs(angle - target) > 0.001 || Math.abs(lookX) + Math.abs(lookY) > 0.001) schedule();
  }

  const resize = new ResizeObserver(() => {
    const size = Math.min(1440, Math.round(canvas.clientWidth * Math.min(2, window.devicePixelRatio)));
    if (!size) return;
    renderer.setSize(size, size, false);
    draw();
  });
  resize.observe(canvas);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  view.observe(canvas);
  const preferences = new MutationObserver(() => {
    paused = document.documentElement.dataset.motion === "paused";
    if (paused) time = 0;
    schedule();
  });
  paused = document.documentElement.dataset.motion === "paused";
  preferences.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });

  function follow(event) {
    if (motion.matches || paused || !visible || event.pointerType !== "mouse") return;
    pointerX = 0.31 * (event.clientX / innerWidth - 0.59);
    pointerY = 0.28 * (event.clientY / innerHeight - 0.45);
  }
  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    direction = 0;
    target = angle;
    drag = { x: event.clientX, angle, id: event.pointerId };
    canvas.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (drag?.id !== event.pointerId) return;
    target = drag.angle + (event.clientX - drag.x) / canvas.clientWidth * 8;
    schedule();
  }
  function spin(sign = 1) {
    direction = sign;
    target = Math.round(angle / (2 * Math.PI) + sign) * 2 * Math.PI;
    schedule();
  }
  function setBlueprint(enabled) {
    scanTarget = enabled ? 1 : 0;
    schedule();
  }
  function end(event) {
    if (drag?.id !== event.pointerId) return;
    const click = event.type === "pointerup" && Math.abs(drag.x - event.clientX) < 5;
    drag = null;
    if (click) spin();
    else {
      angle %= 2 * Math.PI;
      if (Math.abs(angle) > Math.PI) angle -= Math.sign(angle) * 2 * Math.PI;
      target = 0;
      schedule();
    }
  }
  function key(event) {
    if (["Enter", " ", "ArrowRight", "ArrowLeft"].includes(event.key)) {
      event.preventDefault();
      spin(event.key === "ArrowLeft" ? -1 : 1);
    }
  }
  const events = new AbortController();
  const options = { signal: events.signal };
  window.addEventListener("pointermove", follow, options);
  document.addEventListener("visibilitychange", schedule, options);
  motion.addEventListener("change", schedule, options);
  canvas.addEventListener("pointerdown", start, options);
  canvas.addEventListener("pointermove", move, options);
  canvas.addEventListener("pointerup", end, options);
  canvas.addEventListener("pointercancel", end, options);
  canvas.addEventListener("keydown", key, options);
  schedule();

  function dispose() {
    events.abort();
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    preferences.disconnect();
    const materials = new Set();
    scene.traverse((item) => {
      if (item.isMesh) item.geometry.dispose();
      if (item.material) materials.add(item.material);
    });
    blink(false);
    closed.dispose();
    for (const mat of materials) {
      mat.map?.dispose();
      mat.emissiveMap?.dispose();
      mat.dispose();
    }
    environment.dispose();
    renderer.dispose();
  }
  return { spin, setBlueprint, dispose };
}
