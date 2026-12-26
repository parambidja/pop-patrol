import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

("use strict");
const $ = (id) => document.getElementById(id),
  ink = "#222442",
  tau = 2 * Math.PI,
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const paths = {
  play: "M5 3L21 12 5 21Z",
  pause: "M5 4H10V20H5ZM15 4H20V20H15Z",
  fast: "M2 5L12 12 2 19ZM12 5L22 12 12 19Z",
  reset: "M3 4V10H9M3 10A9 9 0 1 1 5 18",
  help: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M9 9Q9 6 12 6C16 6 16 10 13 11Q12 12 12 13M12 17V17.2",
  sound: "M3 9H7L12 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19",
  mute: "M3 9H7L12 4V20L7 15H3ZM16 9L22 15M22 9L16 15",
  map: "M12 22Q-3 7 9 3Q12 2 15 3Q27 7 12 22ZM14 10A2 2 0 1 1 10 10A2 2 0 1 1 14 10",
  heart: "M12 21L3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z",
  coin: "M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12",
};
function icon(k) {
  return (
    '<svg viewBox="0 0 24 24"><path stroke-linejoin="round" stroke-linecap="round" stroke-width="2.3" stroke="' +
    (["coin", "heart"].includes(k) ? ink : "currentColor") +
    '" fill="' +
    ({ coin: "#ffca26", heart: "#ff5066", play: "currentColor", pause: "currentColor", fast: "currentColor" }[
      k
    ] || "none") +
    '" d="' +
    paths[k] +
    '"/>' +
    ({
      coin: '<circle cx="12" cy="12" r="6" fill="#ffae18" stroke="#fff187" stroke-width="2"/><path d="M12 9v6" stroke="#ffe876" stroke-width="3"/>',
      heart: '<path d="M5 9Q5 6 8 6" stroke="white" fill="none" stroke-width="2"/>',
    }[k] || "") +
    "</svg>"
  );
}
const coin = icon("coin"),
  field = $("field"),
  ctx = field.getContext("2d");
let c = ctx;
ctx.scale(2, 2);
function sprite(w, h, draw) {
  let cv = document.createElement("canvas"),
    old = c;
  cv.width = w * 2;
  cv.height = h * 2;
  c = cv.getContext("2d");
  c.scale(2, 2);
  c.lineCap = c.lineJoin = "round";
  draw();
  c = old;
  return cv;
}
function paint(f, s = ink, l = 3) {
  if (f) {
    c.fillStyle = f;
    c.fill();
  }
  if (l) {
    c.strokeStyle = s;
    c.lineWidth = l;
    c.stroke();
  }
}
function oval(x, y, a, b, f, s, l) {
  c.beginPath();
  c.ellipse(x, y, a, b, 0, 0, tau);
  paint(f, s, l);
}
function rect(x, y, w, h, r, f, s, l) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  paint(f, s, l);
}
function poly(p, f, s, l) {
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  if (f) c.closePath();
  paint(f, s, l);
}
function at(x, y, a, fn, z = 1) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(z, z);
  fn();
  c.restore();
}
const colors = [
  "#ff424d",
  "#3787ff",
  "#55d64a",
  "#ffdc27",
  "#ff73c4",
  "#ad65ff",
  "#22e0ec",
  "#ff8725",
  "#505371",
];
function balloon(i) {
  return sprite(40, 54, () => {
    let f = colors[i];
    poly([20, 38, 16, 47, 24, 47], f, ink, 2);
    oval(20, 23, 16.7, 19.5, f, ink, 2.6);
    c.beginPath();
    c.arc(20, 22, 13, 0.1, 1.8);
    paint(null, "#530f4938", 4);
    oval(13, 15, 3.4, 5, "#ffffffda", 0, 0);
    oval(19, 10, 1.9, 1.7, "white", 0, 0);
    if (i === 8) poly([21, 14, 14, 25, 20, 25, 18, 32, 27, 20, 21, 20], "#ffdf55", 0, 0);
  });
}
const balls = colors.map((_, i) => balloon(i));
c = $("logo").getContext("2d");
c.scale(2, 2);
for (let [x, y, a, i] of [
  [24, 41, -0.4, 1],
  [65, 40, 0.4, 3],
  [44, 28, 0, 0],
]) {
  poly([x, y, 45, 87], null, ink, 3);
  at(x, y, a, () => c.drawImage(balls[i], -21, -25, 42, 57));
}
c = ctx;
// name, price, range, reload, damage, shell, card, ability
const types = [
  [
    "Blaster",
    150,
    150,
    0.48,
    1,
    "#ff6048",
    "#ffe1d5",
    "Picks off single balloons with fast, accurate shots. Cheap to upgrade.",
  ],
  [
    "Ice Tower",
    275,
    135,
    1.35,
    1,
    "#47dafa",
    "#d9f6ff",
    "Freezes nearby balloons for 0.45 seconds, then slows them for 2 seconds.",
  ],
  [
    "Bomb Cannon",
    400,
    194,
    1.52,
    3,
    "#94cb42",
    "#e8f8ce",
    "Lobs a bomb that damages every balloon within 68 px of the blast.",
  ],
  ["Volt", 550, 155, 0.78, 2, "#aa78ff", "#ebe0ff", "Lightning jumps to 4 nearby targets."],
  ["Ranger", 700, 425, 1.14, 11, "#ffac29", "#fff0c9", "Long range piercing shot hits a line of balloons."],
  ["Cyclone", 950, 149, 1.25, 3, "#28d9aa", "#d3faec", "Hits all in range and pushes them back."],
  [
    "Hyper",
    2000,
    211,
    0.085,
    4,
    "#508aff",
    "#dce7ff",
    "Twin lasers fire nearly 12 times per second. Best against bosses.",
  ],
  [
    "Nova",
    4000,
    228,
    0.18,
    15,
    "#ff58a1",
    "#ffdaee",
    "Punches through shields on direct hits. Splashes up to 6 nearby balloons for 60% damage.",
  ],
  [
    "Dart",
    200,
    178,
    0.65,
    2,
    "#22c594",
    "#cef6e3",
    "Throws a sharp dart through up to three balloons in a line. Aim down a straight road.",
  ],
  [
    "Tack",
    325,
    121,
    0.83,
    2,
    "#f679be",
    "#ffe2f3",
    "Fires eight tacks at once, hitting the nearest balloon in each direction. Best inside bends.",
  ],
];
let seed = 724;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function route(nodes, r = 54) {
  let a = [],
    p = nodes[0];
  function add(x, y) {
    let last = a.at(-1),
      q = { x, y, d: 0 };
    if (last) q.d = last.d + dist(last, q);
    a.push(q);
    p = [x, y];
  }
  add(...p);
  for (let j = 1; j < nodes.length - 1; j++) {
    let [x, y] = nodes[j],
      next = nodes[j + 1],
      u = [x + Math.sign(p[0] - x) * r, y + Math.sign(p[1] - y) * r],
      v = [x + Math.sign(next[0] - x) * r, y + Math.sign(next[1] - y) * r];
    add(...u);
    for (let k = 1; k <= 20; k++) {
      let t = k / 20,
        b = 1 - t;
      add(b * b * u[0] + 2 * b * t * x + t * t * v[0], b * b * u[1] + 2 * b * t * y + t * t * v[1]);
    }
  }
  add(...nodes.at(-1));
  a.len = a.at(-1).d;
  return a;
}
// Each entrance can reach either exit via a winding bank or the central shortcut.
let roads = [];
for (let top of [true, false])
  for (let north of [true, false])
    for (let direct of [false, true]) {
      let entry = top ? 140 : 540,
        bend = top ? 265 : 415,
        out = north ? 235 : 445,
        bank = north ? 100 : 580;
      let way = direct
        ? [[804, 340]]
        : [
            [480, 340],
            [480, bank],
            [804, bank],
          ];
      roads.push(
        route(
          [[-50, entry], [155, entry], [155, bend], [310, bend], [310, 340], ...way, [804, out], [1020, out]],
          37,
        ),
      );
    }
function pos(a, d) {
  let l = 1,
    h = a.length - 1;
  while (l < h) {
    let m = (l + h) >> 1;
    if (a[m].d < d) l = m + 1;
    else h = m;
  }
  let u = a[l - 1],
    v = a[l],
    t = (d - u.d) / (v.d - u.d);
  return { x: u.x + (v.x - u.x) * t, y: u.y + (v.y - u.y) * t };
}
let river = (y) => 639 + Math.sin(y / 81) * 30 + Math.cos(y / 39) * 10,
  stones = [],
  samples = [];
for (let a of roads) for (let d = 0; d < a.len; d += 5) samples.push(pos(a, d));
let near = (x, y, r) => samples.some((p) => (x - p.x) ** 2 + (y - p.y) ** 2 < r * r);
const V = T.Vector3,
  scene = new T.Scene(),
  gl = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
gl.setSize(1800, 1275, false);
gl.domElement.id = "world";
field.before(gl.domElement);
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFSoftShadowMap;
const pi = Math.PI,
  camera = new T.PerspectiveCamera(23.4, 960 / 680, 3, 4500),
  target = new V(480, 0, 340);
let yaw = 0,
  elevation = 0.86,
  mag = 1;
function aim() {
  camera.zoom = 1;
  camera.position
    .set(Math.sin(yaw) * Math.cos(elevation), Math.sin(elevation), Math.cos(yaw) * Math.cos(elevation))
    .multiplyScalar(1900 / mag)
    .add(target);
  camera.lookAt(target);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}
aim();
function light(s) {
  s.add(new T.HemisphereLight(0xc1e1ff, 0xb59a82, 1.34));
  let sun = new T.DirectionalLight(0xffe4b7, 2.76);
  sun.position.set(-525, 874, 635);
  sun.target.position.set(480, 0, 340);
  s.add(sun, sun.target);
  if (s === scene) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -835, right: 835, top: 835, bottom: -835, near: 10, far: 2700 });
    sun.shadow.normalBias = 0.75;
    sun.shadow.bias = -0.00018;
  }
  let rim = new T.DirectionalLight(0xcdefff, 1.05);
  rim.position.set(400, 300, -650);
  s.add(rim);
}
light(scene);
scene.background = new T.Color(0x99b3bb);
scene.fog = new T.FogExp2(0xc4e2f5, 0.00001);
const group = (parent) => {
  let g = new T.Group();
  parent.add(g);
  return g;
};
let land = group(scene),
  geometryCache = {},
  materials = {};
function material(color, shine = 0) {
  if (color.isMaterial) return color;
  let id = color + "_" + shine;
  return (materials[id] ??= new T.MeshPhongMaterial({
    color,
    shininess: shine || 8,
    specular: shine ? 0x90999f : 0x111111,
  }));
}
function mesh(parent, shape, mat, x = 0, y = 0, z = 0) {
  let m = new T.Mesh(shape, material(mat));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 28, 18),
  stoneGeo = new T.DodecahedronGeometry(1, 1);
let rp = stoneGeo.attributes.position;
for (let j = 0; j < rp.count; j++) {
  let x = rp.getX(j),
    y = rp.getY(j),
    z = rp.getZ(j);
  let d = 1 + 0.13 * Math.sin(8 * x + 6 * z + 3 * y);
  rp.setXYZ(j, x * d, y * d, z * d);
}
stoneGeo.computeVertexNormals();
function box(parent, x, y, z, w, h, d, col) {
  let m = mesh(parent, cube, col, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function cyl(parent, x, y, z, r, h, col, ratio = 1, n = 20) {
  let id = ratio + "_" + n,
    m = mesh(parent, (geometryCache[id] ??= new T.CylinderGeometry(ratio, 1, 1, n)), col, x, y, z);
  m.scale.set(r, h, r);
  return m;
}
function orb(parent, x, y, z, r, col) {
  let m = mesh(parent, sphere, col, x, y, z);
  m.scale.setScalar(r);
  return m;
}
function bake(root, mat) {
  root.updateMatrixWorld(true);
  let parts = [];
  root.traverse((m) => {
    if (!m.isMesh) return;
    let g = m.geometry.clone();
    g.applyMatrix4(m.matrixWorld);
    let n = g.attributes.position.count,
      colors = new Float32Array(n * 3);
    for (let j = 0; j < n; j++) m.material.color.toArray(colors, j * 3);
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    g.deleteAttribute("uv");
    if (g.index) g = g.toNonIndexed();
    parts.push(g);
  });
  root.clear();
  let m = mesh(root, mergeGeometries(parts), mat);
  return m;
}
const clamp = (a, l = 0, h = 1) => Math.max(l, Math.min(h, a)),
  lerp = (a, b, t) => a + (b - a) * t;
const table = Float32Array.from({ length: 65536 }, () => rand());
function noise(x, y) {
  let a = Math.floor(x),
    b = Math.floor(y),
    u = x - a,
    v = y - b,
    i = a + 256 * b;
  return lerp(
    lerp(table[i & 65535], table[(i + 1) & 65535], u),
    lerp(table[(i + 256) & 65535], table[(i + 257) & 65535], u),
    v,
  );
}
function edge(x, z) {
  return Math.max(0, -x, x - 960, -z, z - 680);
}
function height(x, z) {
  let bank = Math.abs(x - river(z)),
    hill = clamp((edge(x, z) - 30) / 270);
  let h =
    (noise(x / 95, z / 95) - 0.5) * 5 +
    noise(x / 25, z / 25) * 1.7 +
    hill * hill * (55 + noise(x / 160, z / 160) * 160);
  return lerp(-19, h, clamp((bank - 32 + noise(x / 15, z / 15) * 6) / 14));
}
const N = 2048,
  span = 1792,
  topZ = 340 - span / 2,
  leftX = 480 - span / 2;
let groundMap = document.createElement("canvas");
groundMap.width = groundMap.height = N;
let g = groundMap.getContext("2d", { willReadFrequently: true });
g.scale(N / span, N / span);
g.translate(-leftX, -topZ);
g.lineJoin = g.lineCap = "round";
g.fillStyle = "#000";
g.fillRect(leftX, topZ, span, span);
for (let [w, f] of [
  [58, 27],
  [52, 78],
  [47, 164],
  [41, 203],
  [30, 151],
  [18, 225],
  [13, 238],
])
  for (let a of roads) {
    g.strokeStyle = "rgb(" + f + ",0,0)";
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-167, a[0].y);
    for (let p of a) g.lineTo(p.x, p.y);
    g.lineTo(1110, a.at(-1).y);
    g.stroke();
  }
let pixels = g.getImageData(0, 0, N, N),
  data = pixels.data;
for (let j = 0; j < N; j++) {
  let z = topZ + (j * span) / N,
    rx = river(z);
  for (let i = 0; i < N; i++) {
    let k = (i + j * N) * 4,
      x = leftX + (i * span) / N,
      rough = noise(x / 7, z / 7),
      n = noise(x / 110, z / 110) * 0.49 + noise(x / 33, z / 33) * 0.29 + rough * 0.22;
    let grain = (rand() - 0.5) * 38 + (noise(x / 2, z / 2) - 0.5) * 25;
    let track = data[k],
      path = clamp((track + rough * 78 + grain - 74) / 95),
      shore = clamp((56 - Math.abs(x - rx) - 10 * rough) / 14);
    let value = track * 0.31 + rough * 29 + grain;
    let meadow = [36 + n * 120, 61 + n * 118, 22 + n * 48];
    for (let l = 0; l < 3; l++)
      data[k + l] = lerp(
        lerp(meadow[l] + grain, [116, 103, 78][l] + grain, shore),
        [109, 80, 48][l] + value,
        path,
      );
    data[k + 3] = 255;
  }
}
g.putImageData(pixels, 0, 0);
function shade(x, z, r, opacity = 0.5) {
  let grad = g.createRadialGradient(x, z, 1, x, z, r);
  grad.addColorStop(0, "rgba(14,22,17," + opacity + ")");
  grad.addColorStop(1, "rgba(13,22,17,0)");
  g.fillStyle = grad;
  g.fillRect(x - r, z - r, 2 * r, 2 * r);
}
for (let i = 0; i < 10500; i++) {
  let p = samples[Math.floor(rand() * samples.length)],
    x = p.x + rand() * 64 - 32,
    z = p.y + rand() * 64 - 32;
  g.fillStyle = rand() < 0.5 ? "#fff0c050" : "#583d2866";
  g.fillRect(x, z, 0.4 + rand() * 1.5, 0.3 + rand() * 0.9);
}
let tex = new T.CanvasTexture(groundMap);
tex.colorSpace = T.SRGBColorSpace;
tex.anisotropy = 8;
let ground = new T.PlaneGeometry(span, span, 330, 330);
ground.rotateX(-pi / 2);
ground.translate(480, 0, 340);
let pv = ground.attributes.position;
for (let i = 0; i < pv.count; i++) pv.setY(i, height(pv.getX(i), pv.getZ(i)));
ground.computeVertexNormals();
mesh(scene, ground, new T.MeshLambertMaterial({ map: tex })).castShadow = false;
// Moving current and sun glints
let waterCanvas = document.createElement("canvas");
waterCanvas.width = waterCanvas.height = 512;
let wg = waterCanvas.getContext("2d"),
  wd = wg.createImageData(512, 512);
for (let j = 0; j < 512; j++)
  for (let i = 0; i < 512; i++) {
    let n = noise(i / 24, j / 8) * 0.42 + noise(i / 9, j / 3) * 0.38 + noise(i / 4, j / 1.8) * 0.2;
    wd.data.set([9 + n * 49, 78 + n * 105, 92 + n * 106, 255], 4 * (i + j * 512));
  }
wg.putImageData(wd, 0, 0);
let wt = new T.CanvasTexture(waterCanvas);
wt.colorSpace = T.SRGBColorSpace;
wt.wrapS = wt.wrapT = T.RepeatWrapping;
wt.repeat.set(2, 5);
let water = mesh(
  scene,
  new T.PlaneGeometry(229, span),
  new T.MeshPhongMaterial({ map: wt, bumpMap: wt, bumpScale: 4, shininess: 55, specular: 0xafdce3 }),
  640,
  -6,
  340,
);
water.rotation.x = -pi / 2;
water.castShadow = false;
let rocks = [0x737677, 0x61635e, 0x858279, 0x918c7f, 0x555758];
function boulder(x, z, r) {
  if (Math.abs(x - river(z)) < 84 && [100, 340, 580].some((v) => Math.abs(v - z) < 32 + r)) return;
  let m = mesh(land, stoneGeo, rocks[Math.floor(rand() * 5)], x, height(x, z) + r * 0.16, z);
  m.scale.set(r, r * (0.43 + rand() * 0.6), r * (0.68 + rand() * 0.63));
  m.rotation.set(rand(), rand() * 4, rand());
  shade(x, z, r * 1.9);
}
for (let i = 0; i < 530; i++) {
  let z = rand() * 1250 - 220,
    x = river(z) + (rand() < 0.5 ? -1 : 1) * (36 + rand() * 10);
  boulder(x, z, 2 + rand() * 7);
}
for (let z of [100, 340, 580]) {
  let x = river(z);
  for (let j = -10; j <= 10; j++) {
    let u = x + j * 6.6;
    box(
      land,
      u,
      2.3 + rand() * 0.44,
      z,
      6.35,
      3,
      58 + rand() * 1.4,
      [0x8b542d, 0x9d693d, 0xb17547, 0x865534][Math.floor(rand() * 4)],
    );
    for (let sign of [-1, 1]) cyl(land, u, 4.25, z + sign * 20, 0.58, 0.44, 0x36353a, 1, 6);
  }
  for (let sign of [-1, 1]) {
    let v = z + sign * 26;
    box(land, x, -0.6, v, 145, 7, 6, 0x543c2b);
    box(land, x, 15, v, 145, 3, 3, 0x774827);
    box(land, x, 9, v, 141, 1.6, 1.6, 0x825332);
    for (let n = -3; n <= 3; n++) {
      let u = x + n * 23;
      box(land, u, 1, v, 4.5, 35, 4.5, 0x583823);
      box(land, u, 17, v, 5, 3, 5, 0x34393b);
      box(land, u, 19, v, 4, 1, 4, 0xcc9e5f);
    }
  }
}
for (let [x, z] of [
  [12, 140],
  [12, 540],
  [948, 235],
  [948, 445],
])
  for (let side of [-1, 1]) {
    let v = z + side * 29;
    cyl(land, x, 21, v, 1.2, 42, 0x362c24);
    let flag = box(land, x + 9, 35, v, 19, 11, 0.9, x < 480 ? 0x13cc94 : 0xc32c1c);
    flag.rotation.x = 0.32;
    box(land, x + 3, 35, v, 2, 11, 1.5, 0xffdba4).rotation.x = 0.32;
  }
let foliage = [],
  tones = [];
function tri(a, b, d, col, lum) {
  foliage.push(...a, ...b, ...d);
  for (let k of [0.6, 1, 0.82]) tones.push(col.r * k * lum, col.g * k * lum, col.b * k * lum);
}
const needle = [0x366539, 0x486d33, 0x244a32, 0x396849, 0x637f37, 0x215138].map((x) => new T.Color(x));
function pine(x, z, h) {
  let y = height(x, z),
    col = needle[Math.floor(rand() * needle.length)];
  shade(x, z, h * 0.52, 0.86);
  cyl(land, x, y + h * 0.36, z, h * 0.037, h * 0.74, 0x483120, 0.48, 6);
  for (let j = 0; j < 10; j++) {
    let rad = h * (0.277 - 0.023 * j),
      cy = y + h * (0.14 + 0.081 * j),
      a0 = rand() * tau;
    for (let k = 0; k < 13; k++) {
      let a = a0 + (k * tau) / 13,
        r = rad * (0.61 + rand() * 0.47),
        tip = [x, cy + 0.22 * h, z],
        b = [x + Math.sin(a) * r, cy + rand() * h * 0.066, z + Math.cos(a) * r],
        l = 0.58 + j * 0.068 + rand() * 0.44;
      for (let s of [-1, 1]) {
        let d = [
          x + Math.sin(a + s * 0.39) * r * 0.78,
          cy + h * 0.034,
          z + Math.cos(a + s * 0.39) * r * 0.78,
        ];
        tri(b, tip, d, col, l);
        if (h > 59)
          tri(b, [x + Math.sin(a) * r * 1.08, cy - h * 0.04, z + Math.cos(a) * r * 1.08], d, col, l);
      }
    }
  }
}
function openLand(x, z, r) {
  return (
    Math.abs(x - river(z)) > 56 + r &&
    !near(x, z, r + 27) &&
    !((x < 0 || x > 960) && (x < 0 ? [140, 540] : [235, 445]).some((y) => Math.abs(y - z) < r + 27))
  );
}
for (let [x, z] of [
  [44, 288],
  [42, 385],
  [260, 53],
  [354, 102],
  [514, 7],
  [868, 98],
  [932, 151],
  [919, 345],
  [903, 620],
  [766, 655],
  [475, 688],
  [329, 589],
  [202, 640],
  [45, 615],
  [66, 465],
  [326, 536],
  [395, 122],
]) {
  for (let j = 0; j < 10; j++) {
    let u = x + rand() * 84 - 42,
      v = z + rand() * 75 - 38;
    if (!openLand(u, v, 17)) continue;
    if (j < 4) {
      let h = 48 + rand() * 48;
      pine(u, v, h);
      stones.push({ x: u, y: v, r: h * 0.22 });
    } else {
      let r = 4 + rand() * 12;
      boulder(u, v, r);
      stones.push({ x: u, y: v, r: r * 0.85 });
    }
  }
}
for (let j = 0; j < 975; j++) {
  let x = rand() * 1600 - 310,
    z = rand() * 1230 - 270;
  if (edge(x, z) < 18 || !openLand(x, z, 15)) continue;
  let h = 34 + rand() * 95;
  if (z > 680 && z < 780) h *= 0.53;
  if (rand() < 0.25) boulder(x, z, h * 0.33);
  else pine(x, z, h);
}
let blades = [0x97b840, 0xb5b64f, 0x65853a, 0x759036].map((x) => new T.Color(x));
for (let j = 0; j < 26500; j++) {
  let x = rand() * 1130 - 80,
    z = rand() * 910 - 100;
  if (!openLand(x, z, 1)) continue;
  let y = height(x, z),
    col = blades[j % 4],
    h = rand() * 5 + 1;
  for (let k = 0; k < 3; k++)
    tri(
      [x - 1, y - 0.5, z],
      [x + rand() * 6 - 3, y + h, z + rand() * 3],
      [x + 1, y, z + rand() * 2 - 1],
      col,
      1,
    );
  if (j % 16 === 0)
    tri(
      [x - 1, y + h, z],
      [x + 1, y + h + 0.3, z + 1],
      [x, y + h + 1, z - 1],
      new T.Color(j % 32 ? 0xffcc33 : 0xffffff),
      2,
    );
}
let canopy = new T.BufferGeometry();
canopy.setAttribute("position", new T.Float32BufferAttribute(foliage, 3));
canopy.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
canopy.computeVertexNormals();
foliage = null;
tones = null;
mesh(scene, canopy, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
let rockMesh = bake(land, new T.MeshLambertMaterial({ vertexColors: true }));
let rockP = rockMesh.geometry.attributes.position;
let rockUV = [];
for (let j = 0; j < rockP.count; j++)
  rockUV.push((rockP.getX(j) + rockP.getY(j) * 0.27) * 0.036, (rockP.getZ(j) + rockP.getY(j) * 0.76) * 0.012);
rockMesh.geometry.setAttribute("uv", new T.Float32BufferAttribute(rockUV, 2));
let wood = document.createElement("canvas");
wood.width = wood.height = 256;
let wh = wood.getContext("2d"),
  wi = wh.createImageData(256, 256);
for (let j = 0; j < 256; j++)
  for (let i = 0; i < 256; i++) {
    let v = 168 + rand() * 65 + noise(i * 0.42 + Math.sin(j / 34) * 0.84, j * 0.024) * 44;
    wi.data.set([v, v, v, 255], (j * 256 + i) * 4);
  }
wh.putImageData(wi, 0, 0);
let surface = new T.CanvasTexture(wood);
surface.wrapS = surface.wrapT = T.RepeatWrapping;
surface.colorSpace = T.SRGBColorSpace;
rockMesh.material.map = surface;
let froth = [],
  ff = new T.Color(0xb6f7ee);
for (let j = 0; j < 1300; j++) {
  let z = rand() * 1110 - 194,
    x = river(z) + (rand() > 0.5 ? 1 : -1) * (28 + rand() * 11),
    h = rand() * 8 + 1;
  froth.push(x, -5.76, z, x + rand() * 1.6, -5.76, z, x + Math.cos(z / 80) * h * 0.25, -5.76, z + h);
}
let foam = new T.BufferGeometry();
foam.setAttribute("position", new T.Float32BufferAttribute(froth, 3));
let sparkle = mesh(
  scene,
  foam,
  new T.MeshBasicMaterial({ color: ff, transparent: true, opacity: 0.61, side: T.DoubleSide }),
);
sparkle.castShadow = false;

// Machined turret assemblies
const gunmetal = 0x313e4c,
  titanium = 0x8d979f,
  steel = 0x56616b,
  rubber = 0x141c23,
  brass = 0xc28c43;
let templates = [],
  icons3 = [];
const paintMetal = new T.MeshPhongMaterial({ vertexColors: true, specular: 0x6e737a, shininess: 38 });
function build(i) {
  let base = new T.Group(),
    head = new T.Group(),
    color = types[i][5];
  for (let [r, h, y, f, b] of [
    [21, 4, 2, rubber, 0.95],
    [20, 5, 6, steel, 0.88],
    [18, 1.8, 9, color, 1],
    [17, 2.6, 11, gunmetal, 1],
    [14, 2.5, 13, titanium, 0.94],
  ])
    cyl(base, 0, y, 0, r, h, f, b, 12);
  for (let k = 0; k < 12; k++) {
    let a = (k * tau) / 12;
    let part = box(base, Math.sin(a) * 18.5, 5.4, Math.cos(a) * 18.5, 6, 5, 4, gunmetal);
    part.rotation.y = a;
    cyl(base, Math.sin(a) * 15.3, 12.4, Math.cos(a) * 15.3, 1, 1.6, brass, 1, 6);
  }
  cyl(head, 0, 15, 0, 12, 5, gunmetal, 1, 16);
  function pipe(x, z, r, len, f, y = 23) {
    let p = cyl(head, x, y, z, r, len, f, 1, 16);
    p.rotation.z = pi / 2;
    return p;
  }
  if ([1, 3, 5, 7].includes(i)) {
    for (let j = 0; j < 4; j++) cyl(head, 0, 18 + j * 3, 0, 10 - j, 2.5, j % 2 ? color : steel, 1, 12);
    for (let k = 0; k < (i === 5 ? 3 : 6); k++) {
      let a = (k * tau) / (i === 5 ? 3 : 6),
        p = group(head);
      p.rotation.y = a;
      box(p, 12, 23, 0, 5, 16, 4, steel).rotation.z = -0.28;
      box(p, 14, 28, 0, 5.5, 8, 5, color).rotation.z = -0.28;
      if (i === 5) box(p, 16, 32, 0, 13, 2, 6, color).rotation.y = 0.6;
      if (i === 1) cyl(p, 15, 35, 0, 3, 11, 0xa8efff, 0.03, 5);
      if (i === 7) box(p, 13, 33, 0, 5, 6, 4, brass).rotation.z = 0.55;
    }
    if (i === 3) for (let j = 0; j < 4; j++) cyl(head, 0, 29 + j * 3, 0, 7 - j, 2, brass);
    orb(head, 0, i === 3 ? 42 : 32, 0, i === 7 ? 10 : 7, color);
  } else if (i === 9) {
    cyl(head, 0, 20, 0, 16, 8, steel, 0.8, 12);
    cyl(head, 0, 25, 0, 12, 5, color, 0.7, 12);
    for (let j = 0; j < 8; j++) {
      let p = group(head);
      p.rotation.y = (j * pi) / 4;
      cyl(p, 16, 18, 0, 3, 10, rubber).rotation.z = pi / 2;
      cyl(p, 21, 18, 0, 2, 1, titanium).rotation.z = pi / 2;
    }
  } else {
    for (let s of [-1, 1]) {
      box(head, -1, 20, 10 * s, 19, 12, 5, color);
      pipe(-6, s * 10, 3, 14, steel, 26);
      box(head, 1, 27, s * 10, 10, 1.4, 4, color);
      for (let j = 0; j < 4; j++) box(head, -7 + j * 3, 20, s * 12.6, 1, 6, 0.5, rubber);
    }
    pipe(-1, 0, 9, 17, gunmetal);
    pipe(-2, 0, 9.6, 10, color);
    for (let z of i === 6 ? [-5, 5] : [0]) {
      let len = i === 4 ? 33 : i === 2 ? 16 : 24,
        r = i === 2 ? 7 : i === 4 ? 2.5 : 3.8;
      pipe(8 + len / 2, z, r, len, titanium);
      pipe(12, z, r + 1.1, 10, steel);
      pipe(19, z, r + 0.5, 2, brass);
      pipe(len + 7, z, r + 1.1, 7, gunmetal);
      pipe(len + 9, z, r + 1.3, 1.6, color);
      pipe(len + 10.6, z, r * 0.78, 0.5, rubber);
    }
    if (i === 4 || i === 8) {
      pipe(1, 0, 2.5, 16, rubber, 34);
      pipe(9, 0, 2, 0.7, 0x37eaff, 34);
    }
    if (i === 8) for (let s of [-1, 1]) box(head, 20, 23, 6 * s, 18, 2, 3, color).rotation.y = s * 0.31;
  }
  bake(base, paintMetal);
  bake(head, paintMetal);
  if ([1, 3, 5, 7].includes(i))
    orb(head, 0, i === 3 ? 42 : 32, 0, i === 7 ? 8.8 : 6, new T.MeshBasicMaterial({ color }));
  templates.push({ base, head });
}
function unit(i) {
  let root = new T.Group(),
    head = templates[i].head.clone();
  root.add(templates[i].base.clone(), head);
  root.turret = head;
  return root;
}
const studio = new T.Scene(),
  eye = new T.OrthographicCamera(-39, 39, 39, -39, 0.1, 500);
light(studio);
eye.position.set(87, 85, 117);
eye.lookAt(2, 18, 0);
gl.setSize(200, 200, false);
for (let i = 0; i < 10; i++) {
  build(i);
  let model = unit(i);
  studio.add(model);
  gl.render(studio, eye);
  let cv = document.createElement("canvas");
  cv.width = cv.height = 200;
  cv.getContext("2d").drawImage(gl.domElement, 0, 0);
  icons3.push(cv);
  studio.remove(model);
}
function portrait(i) {
  let cv = document.createElement("canvas");
  cv.width = cv.height = 200;
  cv.getContext("2d").drawImage(icons3[i], 0, 0);
  return cv;
}
gl.setSize(1600, 1133, false);
const active = new Map(),
  ballPool = [],
  fxPool = [],
  orbGeo = new T.SphereGeometry(1, 30, 20);
let points = orbGeo.attributes.position;
for (let j = 0; j < points.count; j++) {
  let h = points.getY(j);
  points.setXYZ(j, points.getX(j) * (1 + h * 0.14), h * 1.24, points.getZ(j) * (1 + h * 0.14));
}
orbGeo.computeVertexNormals();
let skins = colors.map(
  (f, i) =>
    new T.MeshPhongMaterial({
      color: i === 8 ? 0x272444 : f,
      specular: 0xffffff,
      shininess: 78,
      emissive: new T.Color(f).multiplyScalar(0.09),
    }),
);
function newBall() {
  let body = group(scene),
    skin = mesh(body, orbGeo, skins[0]);
  skin.scale.setScalar(14.6);
  let knot = cyl(body, 0, -19, 0, 2.8, 4, skins[0], 0.2, 8);
  cyl(body, 0, -26, 0, 0.44, 12, 0xecdac1);
  let shield = mesh(
    body,
    new T.IcosahedronGeometry(22, 0),
    new T.MeshBasicMaterial({ color: 0x54f9ff, wireframe: true, transparent: true, opacity: 0.55 }),
  );
  shield.castShadow = false;
  return { body, skin, knot, shield };
}
function project(x, y, h = 0) {
  let v = new V(x, h, y).project(camera);
  return { x: (v.x + 1) * 480, y: (1 - v.y) * 340 };
}
const ray = new T.Raycaster(),
  plane = new T.Plane(new V(0, 1, 0), 0);
function groundPoint(u, v) {
  ray.setFromCamera({ x: u * 2 - 1, y: 1 - v * 2 }, camera);
  let a = ray.ray.intersectPlane(plane, new V());
  return { x: a.x, y: a.z };
}
function point(e) {
  let r = field.getBoundingClientRect(),
    u = (e.clientX - r.left) / r.width,
    v = (e.clientY - r.top) / r.height,
    p = groundPoint(u, v);
  p.px = u * 960;
  p.py = v * 680;
  return p;
}
function towerAt(p) {
  let best = null,
    min = 23 * mag;
  for (let t of towers) {
    let center = project(t.x, t.y, 15),
      d = Math.hypot(p.px - center.x, p.py - center.y);
    if (d < min) {
      best = t;
      min = d;
    }
  }
  return best;
}
let drag = null,
  ignore = false;
function move(e) {
  if (!drag) return;
  let dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (Math.abs(dx) + Math.abs(dy) < 4 && !ignore) return;
  ignore = true;
  hover = null;
  hideTip();
  if (drag.orbit) {
    yaw = drag.yaw - dx * 0.007;
    elevation = clamp(drag.el + dy * 0.005, 0.52, 1.54);
  } else {
    let r = field.getBoundingClientRect(),
      p = groundPoint(0.5 + dx / r.width, 0.5 + dy / r.height);
    target.x = clamp(drag.tx + target.x - p.x, 0, 960);
    target.z = clamp(drag.tz + target.z - p.y, 0, 680);
  }
  aim();
  redraw = true;
}
field.onpointerdown = (e) => {
  field.setPointerCapture(e.pointerId);
  ignore = false;
  drag = {
    x: e.clientX,
    y: e.clientY,
    orbit: e.button === 2 || e.altKey,
    yaw,
    el: elevation,
    tx: target.x,
    tz: target.z,
  };
};
field.onpointerup = field.onpointercancel = () => {
  drag = null;
};
function zoom(f, u = 0.5, v = 0.5) {
  let p = groundPoint(u, v);
  mag = clamp(mag * f, 0.88, 3.7);
  aim();
  let q = groundPoint(u, v);
  target.x = clamp(target.x + p.x - q.x, 0, 960);
  target.z = clamp(target.z + p.y - q.y, 0, 680);
  aim();
  redraw = true;
}
field.onwheel = (e) => {
  e.preventDefault();
  let r = field.getBoundingClientRect();
  zoom(Math.exp(-e.deltaY * 0.0019), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
};
function home() {
  yaw = 0;
  elevation = 0.86;
  mag = 1;
  target.set(480, 0, 340);
  aim();
  redraw = true;
}
$("home").onclick = home;
$("plus").onclick = () => zoom(1.3);
$("minus").onclick = () => zoom(1 / 1.3);
$("angle").onclick = () => {
  elevation = elevation > 0.95 ? 0.6 : elevation > 0.7 ? 1.49 : 0.86;
  aim();
  redraw = true;
};
let shadowCv = document.createElement("canvas");
shadowCv.width = shadowCv.height = 128;
let sc = shadowCv.getContext("2d"),
  sh = sc.createRadialGradient(64, 64, 12, 64, 64, 64);
sh.addColorStop(0, "#040707f0");
sh.addColorStop(0.55, "#050706ac");
sh.addColorStop(1, "#08100c00");
sc.fillStyle = sh;
sc.fillRect(0, 0, 128, 128);
let shadowMat = new T.MeshBasicMaterial({
  map: new T.CanvasTexture(shadowCv),
  transparent: true,
  depthWrite: false,
});
let previewMesh,
  previewIndex = -1;
function label(p, msg, bg = "#10212c", size = 12) {
  c.font = "bold " + size + "px Arial";
  let w = c.measureText(msg).width + 12;
  rect(p.x - w / 2, p.y - 10, w, 18, 5, bg, 0, 0);
  c.fillStyle = "white";
  c.textAlign = "center";
  c.fillText(msg, p.x, p.y + 3);
}
function ring(x, z, r, f, width = 2, fill = null) {
  c.beginPath();
  for (let k = 0; k <= 84; k++) {
    let p = project(x + Math.cos((k * tau) / 84) * r, z + Math.sin((k * tau) / 84) * r, 3);
    c.lineTo(p.x, p.y);
  }
  paint(fill, f, width);
}
function render() {
  c.clearRect(0, 0, 960, 680);
  wt.offset.y = clock * 0.018;
  sparkle.position.z = 2 * Math.sin(clock * 2.3);
  for (let [t, m] of active)
    if (!towers.includes(t)) {
      scene.remove(m);
      active.delete(t);
    }
  for (let t of towers) {
    let m = active.get(t);
    if (!m) {
      m = unit(t.i);
      active.set(t, m);
      scene.add(m);
      let shade = mesh(m, new T.PlaneGeometry(63, 63), shadowMat, 0, 3, 0);
      shade.rotation.x = -pi / 2;
      shade.castShadow = false;
      m.position.set(t.x, height(t.x, t.y) - 1.5, t.y);
    }
    m.turret.rotation.y = -t.a;
  }
  if (previewMesh) previewMesh.visible = false;
  if (selected || (pick >= 0 && hover)) {
    let p = selected || placement(hover),
      t = selected || tower(pick, (p || hover).x, (p || hover).y),
      ok = selected || (p && money >= types[pick][1]);
    ring(t.x, t.y, stats(t).r, ok ? "#fffaca" : "#ff7453", 1.5, ok ? "#c6fce116" : "#ff544629");
    ring(t.x, t.y, 24, ok ? "#78ffbe" : "#ff5036", 3);
    if (!selected && p) {
      if (previewIndex !== pick) {
        if (previewMesh) scene.remove(previewMesh);
        previewMesh = unit(pick);
        scene.add(previewMesh);
        previewIndex = pick;
      }
      previewMesh.visible = true;
      previewMesh.position.set(t.x, height(t.x, t.y), t.y);
    }
  }
  for (let j = 0; j < Math.max(enemies.length, ballPool.length); j++) {
    let e = enemies[j],
      b = (ballPool[j] ??= newBall());
    b.body.visible = !!e;
    if (!e) continue;
    let f = tier(e.hp),
      z = e.boss ? 1.48 : 1,
      h = 34 * z + Math.sin(clock * 4 + e.d * 0.017) * 2;
    b.skin.material = b.knot.material = skins[f];
    b.shield.visible = e.shield || e.slow > 0;
    b.body.scale.setScalar(z);
    b.body.position.set(e.x, h, e.y);
    b.body.rotation.z = Math.sin(e.d * 0.024) * 0.1;
    if (e.hp > 9 || e.boss) label(project(e.x, e.y, h), String(e.hp), "#0d1729c9", 12);
  }
  gl.render(scene, camera);
  for (let t of towers) {
    let p = project(t.x, t.y, 42);
    if (!$("ranks").hidden) {
      if (t === rankHover) ring(t.x, t.y, 27, "#fff583", 3);
      let n = ranked.indexOf(t) + 1;
      label(p, "#" + n, n === 1 ? "#be790c" : "#172434");
    } else if (t.up.some(Boolean))
      label(
        p,
        t.up
          .map((v, j) => (v ? "PSR"[j] + v : ""))
          .filter(Boolean)
          .join(" "),
        "#10212cdf",
        10,
      );
  }
  for (let p of fx) {
    let q = (clock - p.time) / 0.23;
    c.globalAlpha = 1 - q;
    let a = project(p.x, p.y, 30);
    if (p.pop) {
      for (let j = 0; j < 8; j++)
        at(a.x, a.y, (j * tau) / 8, () => poly([7 + q * 15, 0, 12 + q * 19, 0], null, "#fff3c7", 2));
    } else if (p.r) ring(p.x, p.y, p.r * (0.3 + 0.7 * q), p.f, 3, p.f + "36");
    else if (q < 0.65) {
      let b = project(p.u, p.v, 34);
      c.shadowBlur = 15;
      c.shadowColor = p.f;
      poly([a.x, a.y, b.x, b.y], null, p.f, 4);
      poly([a.x, a.y, b.x, b.y], null, "#fff9dd", 1.6);
      c.shadowBlur = 0;
    }
    c.globalAlpha = 1;
  }
}

let towers = [],
  enemies = [],
  fx = [],
  money = 200,
  lives = 30,
  level = 1,
  phase = "ready",
  speed = 1,
  auto = false,
  selected = null,
  pick = -1,
  hover = null,
  spawned = 0,
  timer = 0,
  checkpoint,
  clock = 0,
  muted = false,
  ac,
  noticeTimer;
function tower(i, x, y) {
  return { i, x, y, a: -0.6, up: [0, 0, 0], cd: 0, paid: types[i][1], mode: 0, pops: 0 };
}
function stats(t) {
  let b = types[t.i],
    u = t.up;
  return { r: b[2] * (1 + u[2] * 0.15), hit: Math.ceil(b[4] * 1.38 ** u[0]), delay: b[3] * 0.82 ** u[1] };
}
function count() {
  return Math.min(280, 16 + level * 4);
}
function shielded(j) {
  return level >= 10 && (j + level) % Math.max(4, 9 - Math.floor(level / 6)) === 0;
}
function bonus(n = level) {
  const base = n < 20 ? 96 + 4 * n : 200 + 5 * (n - 20);
  const extra = n < 20 ? 0 : n % 50 === 0 ? 20 * n : n % 10 === 0 ? 10 * n : n % 5 === 0 ? 5 * n : 0;
  return n < 20 ? base : 2 * (base + extra);
}
function announceClear(n, total) {
  const banner = $("payout");
  clearTimeout(announceClear.timer);
  banner.hidden = false;
  banner.innerHTML =
    coin +
    "Round " +
    n +
    (n >= 20 && n % 5 === 0 ? " milestone" : " clear") +
    "  ·  +" +
    total.toLocaleString("en-US") +
    " tokens";
  announceClear.timer = setTimeout(() => (banner.hidden = true), 2300);
}
function hp(j) {
  let max = 1 + Math.floor(level / 2) + Math.floor((level * level) / 90 + Math.max(0, level - 45) ** 2 / 45);
  return (
    Math.ceil(max * (0.5 + (0.5 * ((j * 7 + level) % 11)) / 10)) *
    (level % 5 === 0 && j === count() - 1 ? 5 : 1)
  );
}
function tier(h) {
  return Math.min(8, h - 1);
}
function show(msg, ms = 2200) {
  clearTimeout(noticeTimer);
  $("notice").textContent = msg;
  if (ms) noticeTimer = setTimeout(() => ($("notice").textContent = ""), ms);
}
function beep(freq, d = 0.07) {
  if (muted || !ac || ac.state !== "running") return;
  let o = ac.createOscillator(),
    g = ac.createGain(),
    s = ac.currentTime;
  o.frequency.value = freq;
  o.frequency.exponentialRampToValueAtTime(freq * 0.4, s + d);
  g.gain.value = 0.045;
  g.gain.exponentialRampToValueAtTime(0.001, s + d);
  o.connect(g).connect(ac.destination);
  o.start();
  o.stop(s + d);
}
document.addEventListener("pointerdown", () => {
  if (!ac && window.AudioContext) ac = new AudioContext();
  if (ac?.state === "suspended") ac.resume();
});
const key = "popPatrol3Dpreview01",
  clone = (x) => JSON.parse(JSON.stringify(x));
function state() {
  return clone({ towers, money, lives, level });
}
let lastSave = 0,
  warned = false;
function save() {
  lastSave = performance.now();
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        board: { towers, money, lives, level },
        checkpoint,
        lost: phase === "lost",
        wave: phase === "running" || phase === "paused" ? { enemies, spawned, timer, clock } : null,
        speed,
        auto,
        muted,
        cameraView: { yaw, elevation, mag, x: target.x, z: target.z },
      }),
    );
  } catch {
    if (!warned) {
      warned = true;
      show("Browser storage unavailable. Progress won't be saved.", 5000);
    }
  }
}
function restore(b) {
  $("payout").hidden = true;
  ({ towers, money, lives, level } = clone(b));
  phase = "ready";
  enemies = [];
  fx = [];
  pick = -1;
  selected = null;
  auto = false;
  show("");
  shop();
  hud();
}
function fresh() {
  speed = 1;
  clock = lastPop = 0;
  spawned = timer = 0;

  $("map").innerHTML = icon("map") + "Triple Crossing";

  home();
  let t = tower(0, 390, 245);
  t.paid = 0;
  checkpoint = { towers: [t], money: 200, lives: 30, level: 1 };
  restore(checkpoint);
  save();
}
const shieldHelp =
  "Cyan shields reduce damage from Nova splash, Bomb Cannon, Cyclone and Ice Tower by about 75% (minimum 1 damage). Direct Nova hits and other towers deal full damage. Select a direct-fire tower and switch its target to Shields to intercept them first.";
$("shieldInfo").onclick = () => dialog("Shielded balloons", "<p>" + shieldHelp + "</p>", [["Got it"]]);
function start() {
  hideTip();
  if (phase === "lost" || $("modal").open) return;
  if (phase === "ready") {
    checkpoint = state();
    spawned = timer = 0;
    phase = "running";
  } else phase = phase === "paused" ? "running" : "paused";
  save();
  hud();
}
function hud() {
  redraw = true;
  $("shieldInfo").hidden = level < 10;
  $("round").textContent = level;
  $("round").parentElement.title = "Clear this round for +" + bonus().toLocaleString("en-US") + " tokens";
  $("life").innerHTML = icon("heart") + lives;
  $("cash").innerHTML = coin + money.toLocaleString("en-US");
  $("speed").innerHTML = icon("fast") + speed + "×";
  $("auto").classList.toggle("on", auto);
  $("start").innerHTML =
    phase === "running"
      ? icon("pause") + "Pause"
      : icon("play") + (phase === "paused" ? "Resume" : "Start round");
  let w = $("wave");
  w.innerHTML = "<small>" + (phase === "ready" ? "UP NEXT" : "REMAINING") + "</small>";
  let groups = {};
  for (let j = phase === "ready" ? 0 : spawned; j < count(); j++) {
    let i = tier(hp(j));
    groups[i] = (groups[i] || 0) + 1;
  }
  if (phase !== "ready")
    for (let e of enemies) {
      let i = tier(e.hp);
      groups[i] = (groups[i] || 0) + 1;
    }
  let entries = Object.entries(groups);
  if (entries.length > 3) w.append(Object.values(groups).reduce((a, b) => a + b, 0) + " balloons");
  else for (let [i, n] of entries) w.append(balloon(+i), "×" + n);
  document
    .querySelectorAll(".card")
    .forEach((el) => el.classList.toggle("poor", money < types[el.dataset.type][1]));
  if (selected) updateDetail();
  if (!$("ranks").hidden) refreshRanks();
}
const order = [0, 8, 9, 1, 2, 3, 4, 5, 6, 7];
const tip = $("tip");
function hideTip() {
  tip.hidden = true;
}
function tooltip(i, x, y) {
  let [name, price, r, delay, hit, , , desc] = types[i];
  tip.innerHTML =
    "<strong>" +
    name +
    "</strong>" +
    desc +
    "<small>" +
    hit +
    " damage · " +
    (1 / delay).toFixed(1) +
    "/s · " +
    r +
    " range</small>";
  tip.hidden = false;
  tip.style.left =
    Math.max(
      6,
      Math.min(
        innerWidth - tip.offsetWidth - 6,
        x > tip.offsetWidth + 18 ? x - tip.offsetWidth - 12 : x + 12,
      ),
    ) + "px";
  tip.style.top = Math.max(6, Math.min(innerHeight - tip.offsetHeight - 6, y - tip.offsetHeight / 2)) + "px";
}
window.addEventListener("scroll", hideTip);
window.addEventListener("resize", hideTip);
let ranked = [],
  rankHover = null,
  fromRanks = false;
const rankRows = new WeakMap();
function sortedTowers() {
  return [...towers].sort((a, b) => b.pops - a.pops);
}
function towerLabel(t) {
  if (!t.serial) t.serial = 1 + Math.max(0, ...towers.filter((v) => v.i === t.i).map((v) => v.serial || 0));
  return types[t.i][0] + " #" + t.serial;
}
function refreshRanks() {
  const list = $("rankList");
  towers.forEach(towerLabel);
  ranked = sortedTowers();
  if (!ranked.length) {
    list.textContent = "Build a tower to start tracking pops.";
    return;
  }
  ranked.forEach((t, i) => {
    let row = rankRows.get(t);
    if (!row) {
      row = document.createElement("button");
      row.innerHTML =
        "<b></b><span></span><span>" +
        towerLabel(t) +
        "<small></small><i><em></em></i></span><strong></strong>";
      row.children[1].append(portrait(t.i));
      row.onpointerenter = row.onfocus = () => {
        rankHover = t;
        redraw = true;
      };
      row.onpointerleave = row.onblur = () => {
        rankHover = null;
        redraw = true;
      };
      row.onclick = () => detail(t);
      rankRows.set(t, row);
    }
    row.firstChild.textContent = i + 1;
    row.querySelector("small").textContent = "P" + t.up[0] + " · S" + t.up[1] + " · R" + t.up[2];
    row.querySelector("em").style.width = (100 * t.pops) / Math.max(1, ranked[0].pops) + "%";
    row.lastChild.textContent = t.pops.toLocaleString("en-US");
    if (list.children[i] !== row) list.insertBefore(row, list.children[i] || null);
  });
}
function showRanks() {
  hideTip();
  show("");
  pick = -1;
  selected = null;
  rankHover = null;
  fromRanks = true;
  $("detail").innerHTML = "";
  $("shop").style.display = "none";
  $("ranks").hidden = false;
  $("heading").innerHTML = "Most pops <button id=buildBtn>Build towers</button>";
  $("buildBtn").onclick = clearPick;
  $("rankList").replaceChildren();
  refreshRanks();
  redraw = true;
}
function shop() {
  $("ranks").hidden = true;
  rankHover = null;
  fromRanks = false;
  $("shop").style.display = "grid";
  $("detail").innerHTML = "";
  $("heading").innerHTML = 'Towers <button id=rankBtn title="Rank towers by pops (L)">▥ Pop ranks</button>';
  $("rankBtn").onclick = showRanks;
  if (!$("shop").children.length)
    order.forEach((i, n) => {
      let [name, price, , , , , bg, desc] = types[i],
        b = document.createElement("button");
      b.className = "card";
      b.style.setProperty("--tone", types[i][5] + "54");
      b.dataset.type = i;
      b.setAttribute("aria-description", desc);
      let explain = () => {
        let box = b.getBoundingClientRect();
        tooltip(i, box.left, box.top + box.height / 2);
      };
      b.onpointerenter = (e) => {
        if (e.pointerType !== "touch") explain();
      };
      b.onpointerleave = b.onblur = hideTip;
      b.onfocus = () => {
        if (b.matches(":focus-visible")) explain();
      };
      b.innerHTML =
        "<span class=num>" +
        ((n + 1) % 10) +
        "</span>" +
        name +
        "<span class=price>" +
        coin +
        price.toLocaleString("en-US") +
        "</span>";
      b.prepend(portrait(i));
      b.onclick = () => choose(i);
      $("shop").append(b);
    });
  Array.from($("shop").children).forEach((b) => {
    let i = +b.dataset.type;
    b.classList.toggle("active", pick === i);
    b.classList.toggle("poor", money < types[i][1]);
  });
}
function choose(i) {
  hideTip();
  selected = null;
  pick = pick === i ? -1 : i;
  shop();
  show(
    pick < 0
      ? ""
      : types[i][7] +
          (money < types[i][1]
            ? " Need " + (types[i][1] - money) + " more coins."
            : " Shift-click to build several."),
    0,
  );
}
function clearPick() {
  hideTip();
  selected = null;
  pick = -1;
  show("");
  shop();
}
function cost(t, j) {
  return Math.ceil((types[t.i][1] * [0.5, 0.4, 0.26][j] * 1.72 ** t.up[j]) / 5) * 5;
}
function updateDetail() {
  let t = selected,
    s = stats(t);
  $("popScore").textContent =
    "Rank " +
    (sortedTowers().indexOf(t) + 1) +
    " of " +
    towers.length +
    "  ·  " +
    t.pops.toLocaleString("en-US") +
    " pops";
  $("info").textContent =
    s.hit + " dmg  •  " + (1 / s.delay).toFixed(1) + "/s  •  " + Math.round(s.r) + " range";
  $("target").textContent = "Target   ·   " + ["First", "Strongest", "Last", "Shields"][t.mode];
  for (let j = 0; j < 3; j++) {
    let b = $("u" + j),
      max = t.up[j] >= 5;
    b.disabled = max || money < cost(t, j);
    b.innerHTML =
      "<span><span class=code>" +
      "PSR"[j] +
      "</span>" +
      ["Power", "Speed", "Range"][j] +
      " " +
      t.up[j] +
      "/5</span><span>" +
      (max ? "MAX" : "$" + cost(t, j)) +
      "</span>";
  }
  $("sell").textContent = "Sell for $" + Math.floor(t.paid * 0.8);
}
function detail(t) {
  hideTip();
  rankHover = null;
  $("ranks").hidden = true;
  selected = t;
  pick = -1;
  show("");
  $("shop").style.display = "none";
  $("heading").innerHTML =
    towerLabel(t) +
    "<span class=group><button id=returnRanks>Ranks</button><button id=back>✕</button></span>";
  $("returnRanks").onclick = showRanks;
  let d = $("detail");
  d.innerHTML =
    "<div id=popScore></div>" +
    types[t.i][7] +
    "<p id=info></p><button id=target></button>" +
    [0, 1, 2].map((j) => "<button class=upgrade id=u" + j + "></button>").join("") +
    "<button class=sell id=sell></button>";
  d.prepend(portrait(t.i));
  $("back").onclick = clearPick;
  $("target").onclick = () => {
    t.mode = (t.mode + 1) % 4;
    updateDetail();
    save();
  };
  for (let j = 0; j < 3; j++)
    $("u" + j).onclick = () => {
      let v = cost(t, j);
      if (t.up[j] >= 5 || money < v) return;
      money -= v;
      t.paid += v;
      t.up[j]++;
      beep(880);
      hud();
      save();
    };
  $("sell").onclick = () => {
    money += Math.floor(t.paid * 0.8);
    towers.splice(towers.indexOf(t), 1);
    if (fromRanks) showRanks();
    else clearPick();
    hud();
    save();
  };
  updateDetail();
}
const spacing = 46,
  modelScale = 0.69;
function valid(p) {
  let { x, y } = p;
  return (
    x > 23 &&
    x < 937 &&
    y > 23 &&
    y < 657 &&
    !(y < 68 && x < 196) &&
    !(y < 67 && x > 818) &&
    Math.abs(x - river(y)) > 63 &&
    !near(x, y, 50) &&
    !stones.some((s) => dist(s, p) < s.r + 17) &&
    !towers.some((t) => dist(t, p) < spacing)
  );
}
function placement(p) {
  if (valid(p)) return p;
  // Nudge a near miss into the closest free space, keeping the preview and click aligned.
  for (let r = 2; r <= 18; r += 2)
    for (let k = 0; k < 48; k++) {
      let a = (k * tau) / 48,
        q = { x: p.x + r * Math.cos(a), y: p.y + r * Math.sin(a) };
      if (valid(q)) return q;
    }
  return null;
}
field.onpointermove = (e) => {
  if (drag) return move(e);
  hover = point(e);
  let t = towerAt(hover);
  if (!t || pick >= 0 || e.pointerType === "touch") return hideTip();
  let box = field.getBoundingClientRect();
  let x = e.clientX;
  tooltip(t.i, x < 310 ? x + 42 : x - 42, e.clientY);
  if (x < 310) tip.style.left = Math.min(innerWidth - tip.offsetWidth - 6, x + 42) + "px";
  tip.querySelector("small").textContent =
    "Power " + t.up[0] + " · Speed " + t.up[1] + " · Range " + t.up[2] + " · " + t.pops + " pops";
};
field.onpointerleave = () => {
  hover = null;
  hideTip();
};
field.oncontextmenu = (e) => {
  e.preventDefault();
  if (!ignore) clearPick();
};
field.onclick = (e) => {
  if (ignore) return;
  let p = point(e),
    t = towerAt(p);
  if (t) return detail(t);
  if (pick < 0) return clearPick();
  if (money < types[pick][1]) return show("Need " + (types[pick][1] - money) + " more coins.");
  p = placement(p);
  if (!p) return show("Too crowded here. Try a nearby patch of grass.");
  money -= types[pick][1];
  towers.push(tower(pick, p.x, p.y));
  beep(660);
  if (!e.shiftKey || money < types[pick][1]) clearPick();
  hud();
  save();
};
function shoot(t) {
  let { r, hit, delay } = stats(t),
    i = t.i,
    targets = enemies.filter((e) => e.hp > 0 && dist(e, t) <= r);
  if (!targets.length) return;
  let priority = (e) =>
    t.mode === 1
      ? e.hp
      : (t.mode === 3 && e.shield ? 10000 : 0) + (t.mode === 2 ? 1 : -1) * (roads[e.lane].len - e.d);
  let a = targets.reduce((a, b) => (priority(b) > priority(a) ? b : a));
  t.a = Math.atan2(a.y - t.y, a.x - t.x);
  t.cd += delay;
  let victims = [a];
  if (i === 1 || i === 5) victims = targets;
  if (i === 2) victims = enemies.filter((e) => e.hp > 0 && dist(e, a) <= 68);
  if (i === 7)
    victims = [
      a,
      ...enemies
        .filter((e) => e !== a && e.hp > 0 && dist(e, a) <= 74)
        .sort((u, v) => dist(u, a) - dist(v, a))
        .slice(0, 6),
    ];
  if (i === 3)
    for (let j = 0; j < 3; j++) {
      let last = victims.at(-1),
        n = enemies
          .filter((e) => e.hp > 0 && !victims.includes(e) && dist(e, last) < 108)
          .sort((u, v) => dist(u, last) - dist(v, last))[0];
      if (!n) break;
      victims.push(n);
    }
  if (i === 9) {
    let spokes = new Map();
    for (let e of targets) {
      let angle = Math.atan2(e.y - t.y, e.x - t.x) - t.a,
        k = (Math.round((angle * 4) / Math.PI) + 8) % 8;
      if (Math.abs(Math.sin(angle - (k * Math.PI) / 4)) * dist(e, t) > 18) continue;
      if (!spokes.has(k) || dist(e, t) < dist(spokes.get(k), t)) spokes.set(k, e);
    }
    victims = [...spokes.values()];
  }
  if (i === 8)
    victims = targets
      .filter(
        (e) =>
          Math.abs(Math.sin(t.a) * (e.x - t.x) - Math.cos(t.a) * (e.y - t.y)) < 16 &&
          Math.cos(t.a) * (e.x - t.x) + Math.sin(t.a) * (e.y - t.y) > 0,
      )
      .sort((a, b) => dist(a, t) - dist(b, t))
      .slice(0, 3);
  if (i === 4)
    victims = targets.filter(
      (e) =>
        Math.abs(Math.sin(t.a) * (e.x - t.x) - Math.cos(t.a) * (e.y - t.y)) < 18 &&
        Math.cos(t.a) * (e.x - t.x) + Math.sin(t.a) * (e.y - t.y) > 0,
    );
  let f = types[i][5],
    prev = t;
  function beam(b) {
    fx.push({ x: prev.x, y: prev.y, u: b.x, v: b.y, f, time: clock });
  }
  if (i === 9) {
    for (let k = 0; k < 8; k++) {
      let ang = t.a + (k * tau) / 8;
      beam({ x: t.x + r * Math.cos(ang), y: t.y + r * Math.sin(ang) });
    }
  } else if (i === 8) beam(victims.at(-1));
  else if (i === 6) {
    for (let side of [-6, 6]) {
      prev = { x: t.x - side * Math.sin(t.a), y: t.y + side * Math.cos(t.a) };
      beam(a);
    }
  } else if (i !== 1 && i !== 5 && i !== 3) beam(a);
  if ([1, 2, 5, 7].includes(i)) {
    let p = i === 1 || i === 5 ? t : a;
    fx.push({ x: p.x, y: p.y, r: i === 2 ? 68 : i === 7 ? 74 : r, f, time: clock });
  }
  for (let e of victims) {
    if (i === 3) {
      beam(e);
      prev = e;
    }
    if (i === 1) {
      if (e.slow <= 0) e.freeze = 0.45;
      e.slow = 2.45;
    }
    if (i === 5) e.d = Math.max(52, e.d - 26);
    let damage = i === 7 && e !== a ? Math.ceil(hit * 0.6) : hit;
    if (e.shield && ([1, 2, 5].includes(i) || (i === 7 && e !== a)))
      damage = Math.max(1, Math.floor(damage * 0.25));
    e.hp -= damage;
    dirty = true;
    if (e.hp <= 0) {
      t.pops++;
      money += e.boss ? 30 : 2;
      fx.push({ x: e.x, y: e.y, pop: true, time: clock, f });
    }
  }
}
let dirty = true,
  lastPop = 0;
function tick(dt) {
  clock += dt;
  timer -= dt;
  while (spawned < count() && timer <= 0) {
    let j = spawned++,
      h = hp(j),
      lane =
        4 * ((j + level) % 2) + 2 * ((Math.floor(j / 2) + j + level) % 2) + Number((j + level * 3) % 5 === 0),
      boss = level % 5 === 0 && j === count() - 1;
    enemies.push({
      lane,
      shield: shielded(j),
      hp: h,
      boss,
      d: 25,
      x: -25,
      y: lane < 4 ? 140 : 540,
      slow: 0,
      freeze: 0,
      speed: (82 + Math.min(170, level * 3) + tier(h) * 6) * (boss ? 0.72 : 1),
    });
    if (spawned % 2 === 0) timer += Math.max(0.17, 0.74 * 0.973 ** (level - 1));
    dirty = true;
  }
  for (let e of enemies) {
    e.freeze -= dt;
    e.slow -= dt;
    e.d += e.speed * dt * (e.freeze > 0 ? 0 : e.slow > 0 ? 0.48 : 1);
    Object.assign(e, pos(roads[e.lane], e.d));
  }
  for (let t of towers) {
    t.cd = Math.max(-dt, t.cd - dt);
    if (t.cd <= 0) shoot(t);
  }
  let old = enemies.length;
  enemies = enemies.filter((e) => {
    if (e.hp <= 0) {
      if (clock - lastPop > 0.095) {
        beep(370 + Math.random() * 200, 0.044);
        lastPop = clock;
      }
      return false;
    }
    if (e.x > 976) {
      lives = Math.max(0, lives - Math.min(30, e.hp));
      beep(155, 0.19);
      return false;
    }
    return true;
  });
  dirty ||= old !== enemies.length;
  fx = fx.filter((p) => clock - p.time < 0.23);
  if (!lives) {
    phase = "lost";
    save();
    hud();
    loss();
    return;
  }
  if (spawned === count() && !enemies.length) {
    let reward = bonus();
    money += reward;
    level++;
    phase = "ready";
    towers.forEach((t) => (t.cd = 0));
    fx = [];
    checkpoint = state();
    save();
    hud();
    beep(1100, 0.2);
    announceClear(level - 1, reward);
    if (level === 10) show("Shields incoming! Use Dart, Ranger or Hyper. Tap Shields for details.", 5500);
    if (auto) start();
  }
}
const badges = ["#ff9576", "#ffdf50", "#72dcff"];
let prev = 0,
  hudTime = 0,
  redraw = true;
for (let event of ["pointermove", "pointerout", "click", "keydown"])
  document.addEventListener(event, () => (redraw = true), true);
function frame(now) {
  let delta = Math.min(0.1, (now - prev) / 1000) * speed;
  prev = now;
  if (phase === "running" && !$("modal").open) redraw = true;
  if (!$("modal").open)
    while (delta > 0 && phase === "running") {
      let dt = Math.min(delta, 1 / 60);
      tick(dt);
      delta -= dt;
    }
  if (phase === "running" && now - lastSave > 1000) save();
  if (dirty && now - hudTime > 110) {
    hud();
    dirty = false;
    hudTime = now;
  }
  if (redraw) {
    render();
    redraw = false;
  }
  requestAnimationFrame(frame);
}
function dialog(title, body, actions) {
  hideTip();
  let m = $("modal");
  m.innerHTML = "<h2>" + title + "</h2>" + body;
  for (let [name, fn] of actions) {
    let b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => {
      m.close();
      fn?.();
    };
    m.append(b);
  }
  m.showModal();
}
function loss() {
  dialog(
    "Round " + level + " lost",
    "<p>Retry with your starting towers and coins from this round, plus 30 lives. You can adjust your defenses before starting.</p>",
    [
      [
        "Retry round " + level,
        () => {
          restore({ ...checkpoint, lives: 30 });
          save();
        },
      ],
      ["New game", resetGame],
    ],
  );
}
function resetGame() {
  dialog("Start over?", "<p>This will erase your saved run and return you to round 1.</p>", [
    [
      "Keep run",
      () => {
        if (phase === "lost") loss();
      },
    ],
    ["Start over", fresh],
  ]);
}
$("modal").oncancel = (e) => {
  if (phase === "lost") e.preventDefault();
};
$("map").innerHTML = icon("map") + "Triple Crossing · Hard";
$("sound").innerHTML = icon("sound");
$("sound").onclick = () => {
  muted = !muted;
  save();
  $("sound").innerHTML = icon(muted ? "mute" : "sound");
  beep(660);
};
$("reset").innerHTML = icon("reset");
$("reset").onclick = resetGame;
$("help").innerHTML = icon("help");
$("help").onclick = () => {
  dialog(
    "How to play",
    "<p>Pick a tower (1–9 or 0), then click open grass. Hold Shift while clicking to build several of the same tower. Click a built tower to upgrade, aim or sell it. The free Blaster has no resale value. Badges show Power (P), Speed (S) and Range (R), each up to level 5.</p><div id=layers></div><p>Each color adds a layer, from red (1) to midnight (9+). Escapes cost one life per remaining layer. Every fifth round ends with a boss. Earn 2 tokens per balloon and 30 per boss. Clearing round 1 earns 100 extra tokens, increasing by 4 per round through round 19. From round 20, earn 400 plus 10 per round beyond 20. Milestones from round 20 add the round number times 10 every fifth round, times 20 every tenth, or times 40 every fiftieth. Only the largest multiplier applies.</p><p>From round 10, cyan shields resist area damage. Use Dart, Ranger or Hyper with Shields targeting.</p><p>Two entrances feed three bridges and two exits. Watch for shortcuts through the middle. Rounds get harder forever. Auto starts each next round.</p><p>Space plays or pauses. F changes speed. L toggles live pop rankings. Esc clears selection. Your browser saves progress locally. Refreshing during a round restores it paused. Press Resume to continue.</p>",
    [["Got it"]],
  );
  balls.forEach((b) => $("layers").append(b));
};
$("auto").onclick = () => {
  auto = !auto;
  save();
  hud();
};
$("speed").onclick = () => {
  speed = speed === 4 ? 1 : speed * 2;
  save();
  hud();
};
$("start").onclick = start;
document.addEventListener("keydown", (e) => {
  if ($("modal").open || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === "Space") {
    e.preventDefault();
    start();
  } else if (e.key === "Escape") clearPick();
  else if (e.key.toLowerCase() === "l") $("ranks").hidden ? showRanks() : clearPick();
  else if (e.key.toLowerCase() === "f") $("speed").click();
  else if (/^[0-9]$/.test(e.key)) choose(order[(+e.key + 9) % 10]);
});
function suspend() {
  if (phase === "running") {
    phase = "paused";
    hud();
  }
  save();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
window.addEventListener("pagehide", suspend);
let savedRun;
try {
  savedRun = JSON.parse(localStorage.getItem(key));
} catch {}
if (savedRun?.board && savedRun.checkpoint) {
  checkpoint = savedRun.checkpoint;
  restore(savedRun.board);
  speed = savedRun.speed ?? 1;
  auto = savedRun.auto ?? false;
  muted = savedRun.muted ?? false;
  $("sound").innerHTML = icon(muted ? "mute" : "sound");
  const view = savedRun.cameraView;
  if (view) {
    yaw = view.yaw;
    elevation = view.elevation;
    mag = view.mag;
    target.set(view.x, 0, view.z);
    aim();
  }
  // Older saves contain only the board and the original retry checkpoint.
  if (savedRun.lost) {
    phase = "lost";
    loss();
  } else if (savedRun.wave) {
    ({ enemies, spawned, timer, clock } = savedRun.wave);
    phase = "paused";
  }
  hud();
} else fresh();
requestAnimationFrame(frame);
