// Physics, terrain and route radar use the same sampled centreline.
// s advances toward -Z, x is a lateral offset in metres.
function route(t) {
  const { length: L, i, seed, grade, width, loop } = t,
    city = i === 3;
  const random = rng(seed),
    H = [],
    X = [],
    W = [],
    B = [],
    A = [],
    bridges = [],
    ramps = [],
    rocks = [],
    items = [],
    checkpoints = [];
  const amp = [1, 1.15, 1.24, 0.93][i];
  const start = -96,
    end = L + 288;
  let offset = 0,
    h = 0;
  for (let s = start; s <= end; s++) {
    let j = s - start,
      m = smooth((s - 12) / 48) * smooth((L - s) / 46);
    let flat = loop ? smooth((abs(s - loop) - 20) / 34) : 1;
    let heading =
      m *
      flat *
      amp *
      (0.503 * sin(s * 0.024 + i * 1.74) +
        0.229 * sin(s * 0.049 + i * 3.14) +
        0.14 * cos(s * 0.072 + i * 0.63));
    offset += heading;
    X.push(offset);
    let slope = grade + 0.068 * sin(0.017 * s + 1.8 * i) + 0.062 * sin(0.06 * s + i) + 0.034 * cos(0.12 * s);
    if (i === 2) slope += 0.028 * sin(s * 0.21);
    if (s < 18) slope = lerp(0.022, 0.24, smooth((s - 3) / 13));
    if (s > L - 57) slope = lerp(slope, 0.02, smooth((s - L + 57) / 58));
    if (loop) slope = lerp(0.07, slope, flat);
    h -= slope;
    H.push(h);
    W.push(lerp(7.65, city ? width : width + 1.08 * sin(s * 0.029 + i) + 0.56 * sin(0.063 * s), m * flat));
    A.push(heading);
  }
  let zero = H[-start];
  for (let j = 0; j < H.length; j++) {
    H[j] -= zero;
    B[j] = clamp(((A[max(0, j - 5)] || 0) - (A[min(A.length - 1, j + 5)] || 0)) * 0.38, -0.123, 0.123);
  }
  const at = (arr, s) => {
    let f = clamp(s - start, 0, arr.length - 1.001),
      a = floor(f);
    return lerp(arr[a], arr[a + 1], f - a);
  };
  const x = (s) => at(X, s),
    slope = (s) => at(A, s),
    w = (s) => at(W, s),
    bank = (s) => at(B, s);
  const height = (s, l = 0) =>
    at(H, s) + bank(s) * l + (city ? 0 : 0.026 * sin(l * 1.58 + s * 0.52) * smooth(s / 17));
  const angle = (s, l = 0, dist = 1.5) =>
    Math.atan((height(s + dist, l) - height(s - dist, l)) / (2 * dist * sqrt(1 + slope(s) ** 2)));
  const world = (s, l = 0, y = 0) => [x(s) + l, height(s, l) + y, -s];
  const resetZone = (s) => loop && abs(s - loop) < 73;
  if (!city)
    for (let k = 0; k < 3; k++) {
      let a = [312 + i * 48, 894 + 24 * i, 1512 + i * 60][k];
      if (resetZone(a)) a -= 108;
      bridges.push([a, a + 48 + (i === 1 ? 24 : 0)]);
    }
  const bridge = (s) => bridges.some((e) => s >= e[0] && s < e[1]);
  const sideGrade = (s, side) => {
    if (city) return 0;
    let a = sin(s * 0.013 + 2 + i * 1.1) * side;
    if (i === 2) return 0.28 + 0.75 * smooth(a + 0.3) + 0.24 * cos(s * 0.07);
    return lerp(-0.73, 1.04, smooth((a + 0.64) * 0.72)) + 0.16 * sin(0.1 * s);
  };
  const land = (s, l) => {
    const d = max(0, abs(l) - w(s)),
      sg = Math.sign(l),
      b = height(s, sg * w(s));
    if (d <= 0) return height(s, l);
    if (city) return b + 0.136 * smooth(d / 0.31);
    const u = smooth(d / 9);
    let mult = 1;
    for (let range of bridges) mult = min(mult, smooth(max(range[0] - s, s - range[1]) / 25));
    if (s < 32) mult *= smooth((s - 3) / 29);
    return (
      b +
      min(d, 47) * (0.026 + lerp(-0.53, sideGrade(s, sg), mult) * u) +
      (0.28 + min(18, d) * 0.33) *
        smooth(d / 2) *
        (noise(l * 0.092, s * 0.079) + 0.38 * noise(l * 0.41, s * 0.196) + 0.13 * noise(l * 1.42, s * 0.67))
    );
  };
  for (let k = 0, s = 76; s < L - 64; k++, s += floor((99 + random() * 55) / 2) * 2) {
    if (resetZone(s) || bridge(s) || bridge(s - 16)) continue;
    let l = k === 0 ? 0 : [0, -2.46, 2.31, -1.95, 2.65, 0][k % 6];
    const big = k % 4 === 0;
    ramps.push({ s, l, r: big ? 2.7 : 1.85, h: big ? 2.15 : 1.36, len: big ? 10 : 8, k });
  }
  const nearRamp = (s, r = 24) => ramps.some((o) => abs(o.s - s) < r);
  for (let s = 126, k = 0; s < L - 35; s += floor(39 + random() * 45), k++) {
    if (resetZone(s) || nearRamp(s, 24) || bridge(s)) continue;
    let l = (k % 3 === 2 ? 1.2 : w(s) * 0.64) * (k % 2 ? 1 : -1);
    if (k % 5 === 3) l = 0;
    rocks.push({ s, l, r: 0.64 + random() * 0.39, high: true });
  }
  for (let k = 0, s = 39; s < L - 28; k++, s += floor(28 + random() * 11)) {
    if (resetZone(s) || nearRamp(s, 15) || rocks.some((o) => abs(o.s - s) < 8)) continue;
    let l = [0, -2.2, 1.95, 0, 2.08, -1.7][k % 6];
    items.push({ s, l, kind: k % 3 === 1 ? 'score' : 'boost' });
  }
  for (let r of ramps) items.push({ s: r.s - 1, l: r.l, kind: 'score', h: r.h * 0.9 });
  for (let s = 480; s < L - 180; s += 480) if (!resetZone(s)) checkpoints.push(s);
  const rampHeight = (s, l) => {
    let r = ramps.find((o) => s > o.s - o.len && s <= o.s && abs(o.l - l) < o.r + 0.09);
    return r ? r.h * pow(1 + (s - r.s) / r.len, 1.47) : 0;
  };
  const getGround = (s, l) => (bridge(s) || s < 10 ? height(s, l) : land(s, l) + rampHeight(s, l));
  return {
    t,
    x,
    w,
    bank,
    height,
    slope,
    angle,
    world,
    land,
    sideGrade,
    bridges,
    bridge,
    ramps,
    rocks,
    items,
    checkpoints,
    rampHeight,
    getGround,
    drop: Math.round(-height(L)),
  };
}
function makeSurface(r, chunk, lo, hi) {
  const { t, world, w, x, height, land } = r,
    { i } = t,
    city = i === 3;
  const road = [],
    side = [],
    roadWidth = 22;
  let ground = Array.from({ length: 5 }, () => ({ p: [], i: [], c: [], u: [] }));
  const rockColors = [0xad9ea2, 0x818477, 0xe69269, 0x464968];
  const baseColors = [0xc89878, 0xb68359, 0xf4af74, 0x51506d];
  const grass = [0xa4a451, 0x8da549, 0xffbb75, 0x7f7799],
    dirt = new T.Color(),
    c2 = new T.Color();
  const vert = (g, p, c, u, v, br) => {
    g.p.push(...p);
    g.c.push(c.r * br, c.g * br, c.b * br);
    g.u.push(u, v);
  };
  const strip = (g, n, reverse = false) => {
    let j = g.p.length / 3 - 2 * n;
    for (let k = 0; k < n - 1; k++, j++) {
      if (reverse) g.i.push(j, j + n, j + 1, j + 1, j + n, j + n + 1);
      else g.i.push(j, j + 1, j + n, j + 1, j + n + 1, j + n);
    }
  };
  function tint(s, l) {
    let n = noise(l * 0.147, s * 0.11),
      m = noise((l + s * 0.51) * 0.43, s * 0.19);
    let q = 1 + 0.19 * n + 0.103 * m;
    if (!city) q *= 1 - 0.33 * smooth((noise((s - l * 0.42) * 0.17, l * 0.043) + m * 0.17 - 0.025) * 2.6);
    else q *= 0.75 + 0.35 * cos(s * 0.24);
    return q;
  }
  for (let s = lo; s < hi; s += 2) {
    let wood = s < 10 || r.bridge(s),
      type = wood ? 2 : 0,
      g = ground[type];
    let count = city ? 9 : wood ? 8 : roadWidth;
    for (let y of [s, s + 2]) {
      let width = w(y);
      for (let k = 0; k <= count; k++) {
        let l = ((k / count) * 2 - 1) * width,
          edgeDist = width - abs(l),
          c;
        if (wood) c = dirt.set(0xb78465);
        else {
          c = dirt.set(baseColors[i]);
          const wear = abs(sin((l + sin(y * 0.061) * 0.75) * 0.91));
          if (!city) {
            c.lerp(c2.set(i === 2 ? 0xbf704f : 0x624941), 0.17 * wear + 0.2 * noise(l, y * 0.14));
            if (i === 0 && y > 40) c.lerp(c2.set(0xc8b4a4), 0.33 * smooth(1 - y / 530));
            c.lerp(c2.set(grass[i]), smooth(1.2 - edgeDist + noise(l, y * 0.21) * 0.72) * 0.97);
          }
        }
        vert(
          g,
          world(y, l),
          c,
          wood ? k / count : l / 8,
          wood ? y / 4 : y / 9,
          tint(y, l) * (wood ? 1.17 : 1.19)
        );
      }
    }
    strip(g, count + 1);
    if (r.bridge(s)) {
      for (let y of [s, s + 2]) {
        let a = y === s ? 1 : -1;
        if (!r.bridge(y - a)) {
          for (let l of [-w(y), w(y)])
            for (let h of [0, -47])
              vert(ground[1], world(y, l, h), dirt.set(rockColors[i]), l / 7, h / 7, 0.75);
          strip(ground[1], 2);
        }
      }
      continue;
    }
    for (let dir of sides) {
      let offsets = city
        ? [0, 0.4, 3.3, 9, 31, 75]
        : [0, 0.8, 1.9, 3.4, 5.4, 8, 11, 15, 20, 27, 35, 46, 63, 83, 107];
      const grad = r.sideGrade(s, dir);
      for (let y of [s, s + 2]) {
        for (let d of offsets) {
          const l = dir * (w(y) + d),
            e = land(y, l),
            isRock = grad > 0.44 && d > 4;
          let c = dirt.set(grass[i]),
            ns = noise(l * 0.23, y * 0.18);
          if (!city) {
            c.lerp(c2.set(rockColors[i]), smooth((abs(grad) * d - 3.2 + ns * 1.8) * 0.28));
            if (i === 0)
              c.lerp(
                c2.set(0xe0e3ef),
                smooth((386 - y + noise(l * 0.04, y * 0.11) * 102 + d * 4) / 123) * 0.98
              );
            c.multiplyScalar(clamp(1 + ns * 0.34, 0.53, 1.4));
          }
          vert(
            ground[1],
            [x(y) + l, e, -y],
            c,
            (l + e * 0.183) / 6,
            y / 6,
            tint(y, l) * (isRock ? 0.95 : 1.16)
          );
        }
      }
      strip(ground[1], offsets.length, dir < 0);
    }
  }
  for (const [k, g] of ground.entries())
    if (g.p.length) {
      const kind = [city ? 'city' : 'dirt', city ? 'city' : i === 2 ? 'rock' : 'grass', 'wood'][k];
      let mat = memo(
        'terrain' + kind,
        () => new T.MeshLambertMaterial({ map: groundTex(kind), vertexColors: true, side: T.DoubleSide })
      );
      mesh(chunk, geom(g.p, g.i, g.c, g.u), mat);
    }
}
