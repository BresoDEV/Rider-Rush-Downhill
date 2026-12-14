'use strict';
const T = THREE,
  PI = Math.PI,
  TAU = PI * 2;
const { sin, cos, atan2, sqrt, abs, min, max, floor, pow, exp } = Math;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)),
  lerp = (a, b, t) => a + (b - a) * t;
const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));
const ease = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const V = (a) => new T.Vector3(...a);
const group = (parent) => {
  const g = new T.Group();
  if (parent) parent.add(g);
  return g;
};
const $ = (s) => document.querySelector(s);
const $all = (s) => [...document.querySelectorAll(s)];
function rng(seed) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const two = (n) => String(n).padStart(2, '0');
const timeText = (t) =>
  t == null
    ? '–:––,––'
    : two(floor(t / 60)) + ':' + two(floor(t) % 60) + ',' + two(floor((t + 1e-7) * 100) % 100);
const scoreText = (n) => Math.round(n).toLocaleString('pt-BR');
const pageTouch = () => navigator.maxTouchPoints > 0 || matchMedia('(pointer:coarse)').matches;
const key = 'ridge-rush-v1';
let prefs = {
  driver: 0,
  bike: 0,
  track: 0,
  paint: 0,
  mode: 0,
  quality: 0,
  camera: 0,
  sound: true,
  music: false,
  help: 1,
  records: {},
  cups: 0,
  touch: false,
};
try {
  Object.assign(prefs, JSON.parse(localStorage.getItem(key) || '{}'));
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(prefs));
  } catch (e) {}
};
const drivers = [
  // nome, procedência, número, paleta, velocidade, controle, manobra, estilo
  ['Kai Costa', 'Brasil', 27, 0x173c6b, 0xff531d, 0xf2f4e8, 0x152039, 8, 8, 8, 'Versátil'],
  ['Luna Vega', 'Chile', 14, 0x5e236b, 0xff3478, 0x68f5ea, 0x15162d, 7, 8, 10, 'Freestyle'],
  ['Enzo Riva', 'Itália', 8, 0xd62123, 0xfffcdf, 0x241c28, 0x272638, 10, 6, 7, 'Velocista'],
  ['Hana Mori', 'Japão', 55, 0xf0eee5, 0x12b9c9, 0xff5727, 0x224f69, 7, 10, 8, 'Técnica'],
  ['Malik Cole', 'Canadá', 91, 0x252432, 0xebff22, 0xeeddc7, 0x353445, 9, 9, 6, 'Enduro'],
  ['Nina Reis', 'Brasil', 38, 0x117453, 0xffc322, 0xffffff, 0x102d37, 8, 7, 10, 'Acrobata'],
  ['Ivo Cruz', 'Portugal', 64, 0x174fa3, 0x63c7f0, 0xffffff, 0x18263c, 9, 7, 8, 'Sprint'],
  ['Zoe Hart', 'Austrália', 19, 0xff7537, 0x292337, 0xffe348, 0x852238, 8, 9, 7, 'Enduro'],
  ['Emil Berg', 'Noruega', 42, 0x5439c4, 0xf2ebea, 0x94ff78, 0x241943, 10, 7, 6, 'Velocista'],
  ['Sam Lima', 'Brasil', 3, 0xba1f49, 0x102b52, 0xfee4bc, 0x18233b, 7, 9, 9, 'Freestyle'],
].map(([name, place, no, main, accent, trim, pants, speed, grip, trick, type], i) => ({
  name,
  place,
  no,
  main,
  accent,
  trim,
  pants,
  speed,
  grip,
  trick,
  type,
  i,
}));
const bikes = [
  ['Vértice DH', 'Alumínio', 0xff520e, 0xe9f1f2, 8, 8, 8],
  ['Órbita MX', 'Carbono', 0xeaeef6, 0x2bbcff, 9, 7, 9],
  ['Brasa 9', 'Liga de cromo', 0xe72332, 0xffdc00, 10, 6, 7],
  ['Víbora FR', 'Alumínio', 0x794de6, 0xd9ff1c, 7, 8, 10],
  ['Trovão X', 'Titânio', 0x1aaf9e, 0xfdf7ce, 8, 10, 7],
  ['Falcão RS', 'Carbono', 0xffc323, 0x191b26, 9, 9, 6],
].map(([name, metal, main, trim, speed, grip, trick], i) => ({
  name,
  metal,
  main,
  trim,
  speed,
  grip,
  trick,
  i,
}));
const paints = [null, 0xff4829, 0xe4fd27, 0x21cfbd, 0x5675f0, 0xf5f5e9, 0x262733];
const tracks = [
  {
    name: 'Pico Aurora',
    place: 'Cordilheira • Entardecer',
    type: 'Intermediária',
    length: 1920,
    grade: 0.155,
    seed: 1008,
    width: 6.2,
    fog: 0xedb9ad,
    mark: 0xff5922,
    about: 'Cruze as pontes entre os pinheiros e pegue as rampas na crista da serra.',
  },
  {
    name: 'Mata Brava',
    place: 'Floresta • Manhã',
    type: 'Técnica',
    length: 2160,
    grade: 0.135,
    seed: 315,
    width: 5.7,
    fog: 0xb5d0cd,
    mark: 0xd4ff25,
    loop: 1020,
    about: 'Passe pelo looping de madeira no meio da mata. A entrada fica no centro da trilha.',
  },
  {
    name: 'Fenda Solar',
    place: 'Cânion • Meio-dia',
    type: 'Avançada',
    length: 2280,
    grade: 0.181,
    seed: 708,
    width: 5.5,
    fog: 0xf3c9a2,
    mark: 0x0ec4ee,
    about: 'Procure as bandeiras azuis nas curvas entre os paredões de arenito.',
  },
  {
    name: 'Distrito Neon',
    place: 'Cidade • Noite',
    type: 'Velocidade',
    length: 2040,
    grade: 0.145,
    seed: 1001,
    width: 6.5,
    fog: 0x463766,
    mark: 0xff3385,
    about: 'Use as faixas rápidas entre os prédios e salte sobre as barreiras de trânsito.',
  },
].map((t, i) => ({ ...t, i }));
const modes = ['Corrida', 'Contra o tempo', 'Copa das serras', 'Estilo livre'];
const rules = [
  'Dispute a chegada com nove rivais.',
  'Bata seu melhor tempo sem rivais.',
  'Some pontos nas quatro pistas, começando aqui.',
  'Supere seu recorde de manobras em uma descida solo.',
];
const isSolo = () => prefs.mode === 1 || prefs.mode === 3;
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function canvasTexture(w, h, draw, repeat = false) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
const cached = new Map();
function memo(id, fn) {
  if (!cached.has(id)) {
    const value = fn();
    value.userData.retained = true;
    cached.set(id, value);
  }
  return cached.get(id);
}
function removeTree(root) {
  if (!root) return;
  root.removeFromParent();
  const rm = new Set();
  root.traverse((o) => {
    if (o.geometry) rm.add(o.geometry);
    if (o.material) {
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m.userData.retained) {
          rm.add(m);
          if (m.map) rm.add(m.map);
        }
      }
    }
  });
  rm.forEach((m) => {
    if (!m.userData.retained) m.dispose();
  });
}
function mesh(parent, g, m, xyz) {
  const o = new T.Mesh(g, m);
  if (xyz) o.position.fromArray(xyz);
  if (parent) parent.add(o);
  return o;
}
const solid = () => memo('solid', () => new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }));
const gloss = () =>
  memo(
    'gloss',
    () => new T.MeshPhongMaterial({ vertexColors: true, specular: 0x24232c, shininess: 33, side: T.DoubleSide })
  );
const flat = () => memo('flat', () => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
const up = v3(0, 1, 0);
const baseBox = new T.BoxGeometry(1, 1, 1);
const primaryColor = new T.Color();
const color = (n) => primaryColor.set(n);
function geom(pos, index, colors, uv, norm) {
  const g = new T.BufferGeometry();
  const set = (key, a, n) => g.setAttribute(key, new T.Float32BufferAttribute(a, n));
  set('position', pos, 3);
  g.setIndex(index);
  if (colors) set('color', colors, 3);
  if (uv) set('uv', uv, 2);
  if (norm) set('normal', norm, 3);
  else g.computeVertexNormals();
  return g;
}
// One indexed draw for every rigid assembly. Matrices are baked only during construction.
class Batch {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.i = [];
  }
  add(g, col, pos = [0, 0, 0], scale = [1, 1, 1], rot = null) {
    const q = rot?.isQuaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...(rot || [0, 0, 0])));
    const m = new T.Matrix4().compose(V(pos), q, V(scale)),
      nm = new T.Matrix3().getNormalMatrix(m);
    const v = v3(),
      a = g.attributes,
      k = this.p.length / 3,
      c = color(col);
    for (let j = 0; j < a.position.count; j++) {
      v.fromBufferAttribute(a.position, j).applyMatrix4(m);
      this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, j).applyMatrix3(nm).normalize();
      this.n.push(v.x, v.y, v.z);
      this.c.push(c.r, c.g, c.b);
    }
    if (g.index) for (const l of g.index.array) this.i.push(k + l);
    else for (let j = 0; j < a.position.count; j++) this.i.push(k + j);
    return this;
  }
  box(pos, sz, col, rot) {
    return this.add(baseBox, col, pos, sz, rot);
  }
  oval(pos, sz, col, rot, n = 10) {
    return this.add(
      memo('s' + n, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))),
      col,
      pos,
      sz,
      rot
    );
  }
  rod(a, b, r, col, r2 = r, n = 8) {
    const d = V(b).sub(V(a)),
      l = d.length();
    if (l < 1e-5) return this;
    const f = (r2 / r).toFixed(3);
    const g = memo('c' + f + '-' + n, () => new T.CylinderGeometry(+f, 1, 1, n));
    return this.add(
      g,
      col,
      V(a).lerp(V(b), 0.5).toArray(),
      [r, l, r],
      new T.Quaternion().setFromUnitVectors(up, d.normalize())
    );
  }
  ring(pos, r, w, col, n = 32, s = 7, rot = [0, PI / 2, 0]) {
    let ratio = (w / r).toFixed(4);
    return this.add(
      memo('t' + n + ':' + s + ':' + ratio, () => new T.TorusGeometry(1, +ratio, s, n)),
      col,
      pos,
      [r, r, r],
      rot
    );
  }
  // Elliptical cross sections [height, half width, half depth, z, color, x].
  loft(rows, n = 12) {
    let p = [],
      i = [],
      c = [];
    rows.forEach(([y, w, d, z = 0, col = 0xffffff, x = 0], j) => {
      let rgb = color(col);
      for (let k = 0; k < n; k++) {
        let a = (k * TAU) / n;
        p.push(x + w * sin(a), y, z + d * cos(a));
        c.push(rgb.r, rgb.g, rgb.b);
        if (j) {
          let a = (j - 1) * n + k,
            b = (j - 1) * n + ((k + 1) % n);
          i.push(a, b, a + n, b, b + n, a + n);
        }
      }
    });
    const g = geom(p, i, c);
    let base = this.p.length / 3;
    this.p.push(...p);
    this.i.push(...i.map((t) => t + base));
    this.c.push(...c);
    this.n.push(...g.attributes.normal.array);
    g.dispose();
    return this;
  }
  build(parent, mat = solid(), pos) {
    return this.p.length ? mesh(parent, geom(this.p, this.i, this.c, null, this.n), mat, pos) : null;
  }
}
class Quads {
  constructor() {
    this.p = [];
    this.i = [];
    this.c = [];
    this.u = [];
  }
  add(a, b, c, d, col = 0xffffff, repeat = 1, v0 = 0, v1 = 1) {
    let k = this.p.length / 3;
    this.p.push(...a, ...b, ...c, ...d);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
    this.u.push(0, v0, repeat, v0, repeat, v1, 0, v1);
    const t = color(col);
    for (let j = 0; j < 4; j++) this.c.push(t.r, t.g, t.b);
  }
  build(parent, m) {
    if (!this.p.length) return;
    return mesh(parent, geom(this.p, this.i, this.c, this.u), m);
  }
}
function textured(map, options = {}) {
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide, vertexColors: true, ...options });
}
function card(parent, map, w, h, pos, angle = 0) {
  const m = new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.35 });
  let o = mesh(
    parent,
    memo('quad', () => new T.PlaneGeometry(1, 1)),
    m,
    pos
  );
  o.scale.set(w, h, 1);
  o.rotation.y = angle;
  return o;
}
function shadowMap() {
  return memo('shade', () =>
    canvasTexture(64, 64, (c) => {
      let g = c.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, 'rgba(9,7,22,.8)');
      g.addColorStop(0.52, 'rgba(11,9,18,.6)');
      g.addColorStop(1, 'rgba(10,9,19,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
    })
  );
}
function shadow(parent, w, d) {
  const o = mesh(
    parent,
    memo('quad', () => new T.PlaneGeometry(1, 1)),
    new T.MeshBasicMaterial({
      map: shadowMap(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  o.scale.set(w, d, 1);
  o.rotation.x = -PI / 2;
  return o;
}
