import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const halfPi = Math.PI / 2;

function place(parent, object, x = 0, y = 0, z = 0) {
  parent.add(object);
  object.position.set(x, y, z);
  return object;
}

function group(parent, ...xyz) {
  return place(parent, new THREE.Group(), ...xyz);
}

function part(parent, geometry, material, ...xyz) {
  return place(parent, new THREE.Mesh(geometry, material), ...xyz);
}

function box(parent, material, w, h, d, r, ...xyz) {
  return part(parent, new RoundedBoxGeometry(w, h, d, 5, r), material, ...xyz);
}

function ball(parent, material, r, ...xyz) {
  return part(parent, new THREE.SphereGeometry(r, 40, 28), material, ...xyz);
}

function disc(parent, material, radius, thickness, ...xyz) {
  const disc = part(parent, new THREE.CylinderGeometry(radius, radius, thickness, 64), material, ...xyz);
  disc.rotation.x = halfPi;
  return disc;
}

function ring(parent, material, radius, width, ...xyz) {
  return part(parent, new THREE.TorusGeometry(radius, width, 16, 80), material, ...xyz);
}

function material(color, metalness, roughness, options) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness, ...options });
}

// Bake the soft shadows under the helmet and against the laptop into the shell.
function shade(mesh, occlusion) {
  const { position } = mesh.geometry.attributes;
  const colors = [];
  for (let i = 0; i < position.count; i++) {
    const light = occlusion(position.getX(i), position.getY(i), position.getZ(i));
    colors.push(light * 0.92, light * 0.88, light);
  }
  mesh.geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  mesh.material = mesh.material.clone();
  mesh.material.vertexColors = true;
}

// Loft rounded rectangular cross sections from the back of the shell to the visor.
// Each row is depth, horizontal radius, vertical radius and optional center offset.
function shell(rows, exponent = 0.76) {
  const geometry = new THREE.BufferGeometry();
  const positions = [], uv = [], triangles = [];
  const segments = 96;
  const curve = (v) => Math.sign(v) * Math.pow(Math.abs(v), exponent);
  rows.forEach(([z, rx, ry, offset = 0], i) => {
    for (let j = 0; j < segments; j++) {
      const angle = (j / segments) * 2 * Math.PI;
      const x = rx * curve(Math.cos(angle));
      const y = ry * curve(Math.sin(angle)) + offset;
      positions.push(x, y, z);
      uv.push(0.5 + x / 2.2, 0.5 + y / 1.5);
      if (!i) continue;
      const a = (i - 1) * segments + j;
      const b = (i - 1) * segments + (j + 1) % segments;
      triangles.push(a, b, a + segments, b, b + segments, a + segments);
    }
  });
  geometry.setIndex(triangles);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return geometry;
}

function texture(width, height, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext("2d"));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function faceTexture(closed) {
  return texture(1024, 700, (ctx) => {
    ctx.fillStyle = "#030412";
    ctx.fillRect(0, 0, 1024, 700);
    ctx.lineCap = "round";
    ctx.beginPath();
    for (const x of [316, 708]) {
      ctx.moveTo(x, closed ? 330 : 270);
      ctx.lineTo(x, closed ? 331 : 385);
    }
    for (const [size, blur, color] of [[102, 117, "#1676ff"], [90, 48, "#00aeff"], [79, 16, "#4aeaff"], [65, 4, "#adfeff"]]) {
      ctx.shadowColor = ctx.strokeStyle = color;
      ctx.shadowBlur = blur;
      ctx.lineWidth = closed ? size / 3 : size;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(448, 418);
    ctx.bezierCurveTo(479, 469, 545, 469, 576, 418);
    for (const [size, blur, color] of [[30, 46, "#078bff"], [25, 20, "#06cfff"], [20, 4, "#9ffaff"]]) {
      ctx.shadowColor = ctx.strokeStyle = color;
      ctx.shadowBlur = blur;
      ctx.lineWidth = size;
      ctx.stroke();
    }
  });
}

function glow(parent, color, size, ...xyz) {
  const map = texture(128, 128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "white");
    gradient.addColorStop(0.25, "#fff8");
    gradient.addColorStop(1, "#fff0");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  });
  const light = new THREE.SpriteMaterial({ color, map, blending: THREE.AdditiveBlending, depthWrite: false });
  const halo = place(parent, new THREE.Sprite(light), ...xyz);
  halo.scale.setScalar(size);
}

function makeHead(root, m) {
  const head = group(root, 0, 0.78, 0);
  const ears = [];
  const back = [];
  for (let j = 0; j <= 16; j++) {
    const a = halfPi * j / 16;
    back.push([-1.04 * Math.cos(a), 1.28 * Math.sin(a), 0.958 * Math.sin(a)]);
  }
  part(head, shell([...back, [0.07, 1.278, 0.956], [0.087, 1.264, 0.938]]), m.white);
  part(head, shell([[0.06, 1.264, 0.938], [0.126, 1.264, 0.938]]), m.joint);
  part(head, shell([
    [0.1, 1.264, 0.938], [0.11, 1.276, 0.953], [0.2, 1.268, 0.945],
    [0.32, 1.25, 0.93], [0.45, 1.218, 0.899], [0.56, 1.18, 0.86, -0.008],
    [0.64, 1.144, 0.814, -0.018], [0.69, 1.11, 0.778, -0.028],
    [0.706, 1.094, 0.762, -0.03], [0.707, 1.084, 0.752, -0.03],
    [0.67, 1.065, 0.733, -0.03],
  ]), m.white);
  part(head, shell([
    [0.654, 1.077, 0.745], [0.715, 1.083, 0.75],
    [0.749, 1.066, 0.733], [0.755, 1.051, 0.716], [0.74, 1.025, 0.702],
  ]), m.graphite, 0, -0.03);
  const screen = material(0x09091b, 0.56, 0.205, {
    emissive: 0xffffff, emissiveMap: faceTexture(false), envMapIntensity: 0.43,
  });
  const open = screen.emissiveMap;
  const closed = faceTexture(true);
  const glass = [];
  for (let j = 0; j <= 32; j++) {
    const a = halfPi * j / 32;
    glass.push([0.72 + Math.sin(a) * 0.415, Math.cos(a) * 1.056, Math.cos(a) * 0.722]);
  }
  part(head, shell(glass), screen, 0, -0.03);

  for (const side of [-1, 1]) {
    const ear = group(head, side * 1.19, -0.06, -0.006);
    ears.push(ear);
    ear.rotation.y = side * halfPi;
    disc(ear, m.joint, 0.457, 0.18);
    ring(ear, m.graphite, 0.427, 0.047, 0, 0, 0.1);
    disc(ear, m.violet, 0.425, 0.085, 0, 0, 0.146);
    ring(ear, m.neon, 0.414, 0.02, 0, 0, 0.156);
    disc(ear, m.white, 0.419, 0.095, 0, 0, 0.237);
    ring(ear, m.white, 0.369, 0.051, 0, 0, 0.283);
    disc(ear, m.white, 0.368, 0.074, 0, 0, 0.296);
    ring(ear, m.steel, 0.287, 0.009, 0, 0, 0.333);
    disc(ear, m.joint, 0.268, 0.013, 0, 0, 0.335);
    ring(ear, m.neon, 0.221, 0.018, 0, 0, 0.345);
    disc(ear, m.rubber, 0.19, 0.01, 0, 0, 0.342);
    for (let i = -1; i <= 1; i++) {
      box(ear, m.neon, 0.022, i === 0 ? 0.162 : 0.091, 0.015, 0.007, i * 0.054, 0, 0.354);
    }
    glow(ear, 0x471aff, 0.94, 0, 0, 0.388);
  }
  const aerial = group(head, 0.77, 0.712, -0.16);
  aerial.rotation.z = -0.43;
  ball(aerial, m.graphite, 0.116, 0, 0.089);
  disc(aerial, m.steel, 0.038, 0.39, 0, 0.36).rotation.x = 0;
  ball(aerial, m.violet, 0.107, 0, 0.552);
  glow(aerial, 0x9b6aff, 0.69, 0, 0.569, 0.136);
  return { head, ears, blink: (blink) => { screen.emissiveMap = blink ? closed : open; }, closed };
}

function makeLaptop(root, m) {
  const laptop = group(root, 0, -1.1, 1.055);
  laptop.rotation.x = -0.1;
  const lid = group(laptop, 0, 0, 0.475);
  lid.rotation.x = 0.41;
  const alloy = material(0x9c9ab7, 0.64, 0.29);
  box(lid, alloy, 1.896, 1.135, 0.077, 0.038, 0, 0.568);
  box(lid, m.joint, 1.865, 1.101, 0.022, 0.01, 0, 0.57, -0.036);
  box(lid, m.violet, 1.79, 1.015, 0.014, 0.006, 0, 0.574, -0.049);
  const mark = texture(896, 536, (ctx) => {
    const finish = ctx.createLinearGradient(370, -144, 557, 640);
    finish.addColorStop(0, "#938cbb");
    finish.addColorStop(0.34, "#625f81");
    finish.addColorStop(0.84, "#383650");
    finish.addColorStop(1, "#65539b");
    ctx.fillStyle = finish;
    ctx.fillRect(0, 0, 896, 536);
    ctx.translate(448, 268);
    ctx.scale(0.736, 0.736);
    ctx.translate(-256, -256);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.shadowColor = "#b2a3ff";
    ctx.shadowBlur = 32;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 26;
    ctx.stroke(new Path2D("M162 188L88 256L162 324 M350 188L424 256L350 324 M288 150L224 362"));
  });
  part(lid, new THREE.PlaneGeometry(1.838, 1.077),
    new THREE.MeshBasicMaterial({ map: mark }), 0, 0.568, 0.039);
  box(laptop, alloy, 1.9, 0.083, 1.077, 0.041, 0, -0.008, -0.016);
  box(laptop, m.joint, 1.71, 0.02, 0.54, 0.008, 0, 0.032, 0.11);
  for (const side of [-1, 1]) {
    for (const z of [0.18, 0.33]) box(laptop, m.joint, 0.004, 0.025, 0.11, 0.002, side * 0.95, -0.008, z);
  }
  return laptop;
}

function makeBody(root, m) {
  box(root, m.graphite, 1.17, 1.13, 0.75, 0.28, 0, -0.677, -0.4);
  box(root, m.white, 1.09, 1.09, 0.67, 0.245, 0, -0.67, -0.487);
  const chest = box(root, m.white, 1.4, 1.23, 1.12, 0.49, 0, -0.782, 0);
  shade(chest, (x, y) => Math.max(0.065, 0.62 - Math.abs(x) * 0.4 - Math.pow(y * 1.2, 2)));
  disc(root, m.joint, 0.444, 0.22, 0, -0.183).rotation.x = 0;
  ring(root, m.steel, 0.473, 0.054, 0, -0.237).rotation.x = halfPi;
  ring(root, m.neon, 0.461, 0.025, 0, -0.202).rotation.x = halfPi;
  const boots = [];
  for (const side of [-1, 1]) {
    const arm = group(root, side * 0.747, -0.469, 0);
    arm.rotation.z = side * 0.19;
    ball(arm, m.joint, 0.241);
    const shoulder = box(arm, m.white, 0.487, 0.622, 0.502, 0.233, 0, -0.125, 0.03);
    shade(shoulder, (x, y) => Math.max(0.1, 0.78 + x * side - y * 0.72));
    ball(arm, m.graphite, 0.218, 0, -0.389, 0.133);
    const elbow = group(arm, 0, -0.391, 0.135);
    elbow.rotation.y = -side * 0.39;
    elbow.rotation.x = -0.005;
    box(elbow, m.white, 0.418, 0.439, 0.658, 0.203, 0, 0, 0.343);
    ring(elbow, m.graphite, 0.175, 0.03, 0, 0, 0.497);
    ring(elbow, m.neon, 0.162, 0.013, 0, 0, 0.54);
    ball(elbow, m.joint, 0.143, 0, 0, 0.62);
    ball(elbow, m.white, 0.178, 0, 0, 0.784).scale.set(1.12, 0.79, 1);
    for (let i = -1; i <= 1; i++) {
      box(elbow, m.white, 0.109, 0.152, 0.236, 0.053, i * 0.115, -0.05, 0.93);
    }
    const boot = group(root, side * 0.398, -1.267, 0.26);
    boot.rotation.set(side === -1 ? 0.49 : 0.84, side * 0.18, side * 0.18);
    boots.push(boot);
    ball(boot, m.joint, 0.253);
    const toe = box(boot, m.white, 0.611, 0.584, 0.807, 0.244, 0, -0.339, 0.109);
    shade(toe, (x, y) => 0.64 - y * 1.45);
    const sole = group(boot, 0, -0.568, 0.109);
    sole.rotation.x = halfPi;
    part(sole, shell([
      [-0.1, 0.21, 0.3], [-0.07, 0.267, 0.366], [-0.055, 0.285, 0.38],
      [0.012, 0.285, 0.38], [0.044, 0.26, 0.355], [0.05, 0, 0],
    ]), m.graphite);
    part(sole, shell([[0.04, 0.228, 0.318], [0.078, 0.211, 0.302], [0.078, 0, 0]]), m.rubber);
    for (let k = -1; k <= 1; k++) {
      box(boot, m.violet, 0.265, 0.025, 0.053, 0.012, 0, -0.649, 0.109 + k * 0.122);
    }
  }
  return boots;
}

export function createRobot(scene) {
  const m = {
    white: material(0xeeeeff, 0.18, 0.236),
    graphite: material(0x39384f, 0.7, 0.345),
    joint: material(0x161528, 0.53, 0.39),
    rubber: material(0x100f24, 0.08, 0.84),
    steel: material(0xb1b4de, 0.92, 0.214),
    violet: material(0x7141fc, 0.41, 0.264, { emissive: 0x2e0cc1 }),
    neon: new THREE.MeshBasicMaterial({ color: 0xe4ceff }),
  };
  const root = group(scene);
  const helmet = makeHead(root, m);
  const boots = makeBody(root, m);
  const laptop = makeLaptop(root, m);
  return { root, boots, laptop, ...helmet };
}
