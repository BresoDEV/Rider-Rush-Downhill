function loopPoint(r, t, x = 0, y = 0) {
  const a = t * TAU,
    R = 8,
    z = r.t.loop;
  return [
    r.x(z) + lerp(-2.55, 2.55, t) + x,
    r.height(z) + 0.09 + R - (R - y) * cos(a) - 0.56 * sin(a),
    -z - (R - y) * sin(a),
  ];
}
function buildLoop(r, root) {
  const surf = new Quads(),
    frame = new Batch();
  const P = (f, s = 0, h = 0) => loopPoint(r, f, s, h);
  for (let j = 0; j < 80; j++) {
    let f = j / 80,
      b = (j + 1) / 80;
    surf.add(P(f, -2.43), P(f, 2.43), P(b, 2.43), P(b, -2.43), 0xc6895c, 1, j * 0.16, (j + 1) * 0.16);
    for (let s of [-2.42, 2.42]) {
      frame.rod(P(f, s, 0.09), P(b, s, 0.09), 0.117, j % 6 < 3 ? 0xffc516 : 0x241629);
      frame.rod(P(f, s, -0.14), P(b, s, -0.14), 0.166, 0x482d24);
    }
    if (j % 4 === 0) frame.rod(P(f, -2.44, -0.18), P(f, 2.44, -0.18), 0.14, 0x45261a);
  }
  for (let s of [-1]) {
    const x = r.x(r.t.loop) + s * 5.7,
      y = r.height(r.t.loop),
      z = -r.t.loop;
    frame.rod([x, y - 1, z + 4], [x, y + 15.5, z], 0.18, 0x222637);
    frame.rod([x, y - 1, z - 4], [x, y + 15.5, z], 0.18, 0x222637);
    frame.rod([x, y + 15.5, z], P(0.5, s * 2.5, -0.17), 0.175, 0xa7a1a6);
    frame.rod([x, y - 1, z], [x, y + 15.5, z], 0.115, 0xdcea24);
  }
  frame.build(root);
  surf.build(root, textured(groundTex('wood')));
  card(root, signTex('LOOP    +750', '#d5fc27', '#141726', true), 8, 1.28, r.world(r.t.loop, 0, 17.47));
}
function buildRamp(r, chunk, o, frame, glow, planks) {
  const P = (t, l, h = 0) => r.world(o.s - o.len + t * o.len, o.l + l, o.h * pow(t, 1.47) + 0.036 + h);
  for (let j = 0; j < 10; j++) {
    let a = j / 10,
      b = a + 0.1;
    planks.add(
      P(a, -o.r),
      P(a, o.r),
      P(b, o.r),
      P(b, -o.r),
      r.t.i === 3 ? 0x9982aa : 0xc9986c,
      1,
      j * 0.17,
      (j + 1) * 0.17
    );
    for (let s of sides) {
      glow.rod(P(a, o.r * s), P(b, o.r * s), 0.057, j % 4 < 2 ? 0x252234 : r.t.mark, undefined, 5);
      if (j % 2 === 1)
        frame.rod(
          P(b, o.r * s),
          r.world(o.s - o.len + b * o.len, o.l + o.r * s, -0.18),
          0.077,
          0x603725,
          undefined,
          5
        );
    }
  }
  for (let a of [0.29, 0.48, 0.67])
    for (let s of sides)
      glow.rod(P(a, o.r * s * 0.49, 0.034), P(a + 0.114, 0, 0.041), 0.115, 0xfbff72, undefined, 4);
  frame.rod(P(1, -o.r), P(1, o.r), 0.091, r.t.mark);
}
function arch(r, parent, frame, neon, s, label, main) {
  let width = r.w(s) + 0.53,
    h = main ? 5.9 : 4.78;
  let pos = r.world(s),
    color = main ? 0xf9ed2f : 0xeff4f0;
  for (let d of sides) {
    for (let a of [-0.27, 0.27]) {
      let x = pos[0] + width * d + a;
      frame.rod([x, pos[1] - 1.7, -s], [x, pos[1] + h, -s], 0.115, 0x323447);
      for (let j = 0; j < 7; j++)
        frame.rod(
          [x, pos[1] + j * 0.73, -s],
          [x - 2 * a, pos[1] + (j + 1) * 0.73, -s],
          0.04,
          0x6d727b,
          undefined,
          4
        );
    }
    frame.box([pos[0] + width * d, pos[1] + 0.31, -s], [1, 3.2, 0.97], 0x191b2c);
    neon.box([pos[0] + width * d, pos[1] + 1.55, -s + 0.5], [0.82, 0.44, 0.023], color);
  }
  frame.box([pos[0], pos[1] + h, -s], [2 * width + 1, main ? 1.93 : 1.26, 0.44], 0x171627);
  let banner = card(parent, signTex(label, '#161727', hex(color), true), 2 * width + 0.82, main ? 1.9 : 1.24, [
    pos[0],
    pos[1] + h,
    -s + 0.23,
  ]);
  if (main)
    for (let k = 0; k < 28; k++)
      for (let j = 0; j < 2; j++) {
        const l = ((k - 13.5) * r.w(s) * 2) / 28;
        neon.box(
          r.world(s + j * 0.42, l, 0.046),
          [(r.w(s) * 2) / 28 + 0.004, 0.027, 0.425],
          (k + j) % 2 ? 0xf7f7e6 : 0x131324,
          [r.angle(s, l), 0, Math.atan(r.bank(s))]
        );
      }
}
function scenery(r, chunk, lo, hi) {
  let { t, w, x, land, height, world, bridge, sideGrade } = r,
    { i, length: L, mark } = t;
  const rand = rng(t.seed + lo * 343),
    canyon = i === 2,
    city = i === 3;
  const stone = new Batch(),
    frame = new Batch(),
    bright = new Batch(),
    shades = new Quads(),
    trees = new Quads(),
    grass = new Quads(),
    planks = new Quads(),
    signs = new Quads(),
    windows = [new Quads(), new Quads(), new Quads()],
    halo = new Quads();
  const cityTint = [0x111027, 0x26203c, 0x1f2641];
  const sidesign = signTex('RIDGE / RUSH', hex(mark), '#171327', true);
  const check = (s) => s >= lo && s < hi;
  const geo = memo('crag', () => new T.DodecahedronGeometry(1, 0));
  const shade = (s, l, radius, squash = 1) => {
    const p = (u, v) => world(s + v, l + u, 0.045);
    let a = radius,
      b = a * squash;
    shades.add(p(-a, -b), p(a, -b), p(a, b), p(-a, b));
  };
  const boulder = (s, l, radius, high) => {
    let h = land(s, l),
      c = [0x83777d, 0x73736b, 0xad5844, 0x3c4056][i];
    if (city && high) {
      const pos = world(s, l, 0.424);
      frame.box(pos, [radius * 2.16, 0.84, 0.82], 0xdb4714);
      for (let a of [-1, 0, 1])
        bright.box([pos[0] + a * 0.53, pos[1], pos[2] + 0.415], [0.31, 0.72, 0.01], 0xffdf9c, [0, 0, -0.37]);
    } else {
      stone.add(
        geo,
        high ? 0x685054 : c,
        [x(s) + l, h + (high ? 0.23 : -0.114) * radius, -s],
        [radius * 1.16, radius * (high ? 0.94 : 0.86), radius * 0.93],
        [rand() * 0.45, rand() * 6, rand() * 0.18]
      );
      if (high)
        bright.rod(
          [x(s) + l - 0.3, h + radius * 0.9, -s + 0.27],
          [x(s) + l + 0.3, h + radius * 0.89, -s + 0.27],
          0.05,
          0xff9c40
        );
    }
    if (high) shade(s, l, 1.84 * radius);
  };
  const tower = (s, l, width, h, k) => {
    let xx = x(s) + l,
      y = land(s, l) - 2,
      z = -s,
      depth = width * 0.9;
    frame.box([xx, y + h * 0.5, z], [width, h, depth], cityTint[k]);
    if (k === 2) frame.box([xx, y + h + 1, z], [width * 0.63, 2, width * 0.56], 0x303757);
    let tint = [0x01dbff, 0xef2384, 0x636fff][k];
    bright.box([xx, y + h, z], [width + 0.19, 0.19, depth + 0.19], tint);
    if (rand() < 0.4)
      bright.box(
        [xx - Math.sign(l) * width * 0.5, y + h * 0.53, z + depth * 0.43],
        [0.18, h * 0.9, 0.32],
        tint
      );
    for (let a of [0, 1]) {
      let b = width * 0.5 + 0.064,
        d = depth * 0.5 + 0.064;
      let dx = xx - Math.sign(l) * b;
      let p = a ? [dx, z - d] : [xx - b, z + d],
        q = a ? [dx, z + d] : [xx + b, z + d];
      windows[k].add(
        [p[0], y, p[1]],
        [q[0], y, q[1]],
        [q[0], y + h - 0.4, q[1]],
        [p[0], y + h - 0.4, p[1]],
        0xffffff,
        1,
        0,
        h / 44
      );
    }
  };
  for (let s = lo; s < hi; s += 2) {
    const wood = bridge(s) || s < 10;
    for (let dir of sides) {
      const sg = sideGrade(s, dir),
        width = w(s);
      const edge = (v = 0, h = 0, d = 0) => world(s + v, dir * (w(s + v) + d), h);
      const curve = r.slope(s + 8) - r.slope(s - 8);
      let fence =
        wood || s > L - 45 || s < 38 || sg < -0.41 || (!city && Math.sign(curve) === -dir && abs(curve) > 0.19);
      if (fence) {
        const pole = wood ? 0x51362c : 0x252438;
        frame.rod(edge(0, -0.24), edge(0, 1.12), 0.061, pole, undefined, 5);
        frame.rod(edge(0, 1), edge(2, 1), 0.071, wood ? 0x8f6141 : pole, undefined, 6);
        if (wood) {
          frame.rod(edge(0, 0.45), edge(2, 0.45), 0.062, 0xaa7a52, undefined, 5);
          frame.rod(edge(0, -0.114), edge(2, -0.114), 0.139, 0x402a21, undefined, 4);
          if (s % 10 === 0 && s > 0) frame.rod(edge(0, -25), edge(0, 0), 0.28, 0x392933, undefined, 5);
        } else {
          bright.rod(edge(0, 0.91), edge(2, 0.91), 0.045, s % 6 === 0 ? 0x202137 : mark, undefined, 4);
          if (((s % 12) + 12) % 12 === 0 || ((s > L - 40 || s < 34) && s % 4 === 0)) {
            let a = dir < 0 ? 0 : 4,
              b = 4 - a;
            signs.add(edge(a, 0.18, -0.08), edge(b, 0.18, -0.08), edge(b, 0.88, -0.08), edge(a, 0.88, -0.08));
          }
        }
      } else if (s % 8 === 0) {
        frame.rod(edge(0, -0.13, 0.23), edge(0, 0.85, 0.23), 0.06, 0x323348);
        bright.rod(edge(0, 0.58, 0.23), edge(0, 0.92, 0.23), 0.065, mark);
      }
      if (s % 24 === 0 && (s < 46 || s > L - 44 || (abs(curve) > 0.22 && Math.sign(curve) === -dir))) {
        const banner = s < 46 || s > L - 44;
        const p = edge(0, 0, 0.56),
          xx = p[0],
          y = p[1];
        let h = banner ? 4.35 : 2;
        frame.rod([xx, y - 0.2, -s], [xx, y + h, -s], 0.057, 0x292634);
        if (banner) {
          bright.box([xx, y + 2.99, -s], [0.71, 2.75, 0.046], mark);
          for (let j of [0, 1, 2])
            bright.box([xx, y + 2.01 + j * 0.35, -s + 0.04], [0.65, 0.139, 0.048], 0x131626, [
              0,
              0,
              dir * 0.31,
            ]);
          bright.box([xx, y + 3.88, -s + 0.04], [0.59, 0.69, 0.044], 0xfaf9eb);
        } else {
          frame.box([xx, y + 1.86, -s], [2.08, 1.11, 0.096], shadowInk);
          for (let a of [-0.39, 0.39])
            for (let b of [-1, 1])
              bright.rod(
                [xx + a + dir * 0.21, y + 1.86 + b * 0.42, -s + 0.084],
                [xx + a - dir * 0.19, y + 1.86, -s + 0.084],
                0.113,
                0xffef2e,
                undefined,
                5
              );
        }
      }
      if (wood) continue;
      if (city) {
        if (s % 20 === 0) {
          const p = edge(0, 0.16, 1.11),
            xx = p[0],
            y = p[1];
          frame.rod(p, [xx, y + 6, -s], 0.109, 0x161623, 0.082);
          frame.rod([xx, y + 6, -s], [xx - dir * 1.74, y + 6.43, -s], 0.071, 0x252339);
          bright.box([xx - 1.66 * dir, y + 6.36, -s], [1, 0.135, 0.28], 0xb9faff);
          let cx = xx - 1.66 * dir;
          halo.add(
            [cx - 3, y + 3.3, -s],
            [cx + 3, y + 3.3, -s],
            [cx + 3, y + 9.4, -s],
            [cx - 3, y + 9.4, -s],
            0x57cbff
          );
        }
        if (s % 16 === 0) {
          tower(s, dir * (width + 12 + rand() * 3), 10 + rand() * 5, 10 + rand() * 27, floor(3 * rand()));
          tower(s + 5, dir * (width + 37 + rand() * 14), 21, 23 + rand() * 65, floor(3 * rand()));
        }
        bright.rod(
          edge(0, 0.04, -0.21),
          edge(2, 0.04, -0.21),
          0.063,
          dir < 0 ? 0xff47ba : 0x1cd4fc,
          undefined,
          4
        );
        if (dir === 1 && s % 6 === 0)
          bright.rod(world(s, 0, 0.056), world(s + 2, 0, 0.056), 0.062, 0xffc357, undefined, 4);
        continue;
      }
      if (s >= 0 && (i !== 0 || s > 330))
        for (let a = 0; a < 3; a++) {
          let st = s + rand() * 2,
            l = dir * (w(st) + rand() * 2.9 + 0.05),
            cx = x(st) + l,
            y = land(st, l) - 0.07,
            sz = 0.24 + rand() * 0.47;
          grass.add(
            [cx - sz, y, -st],
            [cx + sz, y, -st],
            [cx + sz, y + sz, -st],
            [cx - sz, y + sz, -st],
            rand() > 0.4 ? 0xf4f5bb : 0xa2ac9c
          );
        }
      if (!canyon) {
        const pop = i === 1 ? 2.68 : 0.98 + 1.14 * smooth((s - 43) / 145);
        for (let n = 0; n < 3; n++)
          if (rand() < pop / 3) {
            let st = s + rand() * 2,
              l = dir * (w(st) + 1.98 + rand() ** 1.44 * (i === 1 ? 29 : 38)),
              cx = x(st) + l,
              y = land(st, l) - 0.39;
            let ht = 4.3 + rand() * 10,
              d = ht * (0.196 + 0.087 * rand());
            const tint = rand() > 0.34 ? 0xf1efe9 : 0xb7bfcc;
            trees.add([cx - d, y, -st], [cx + d, y, -st], [cx + d, y + ht, -st], [cx - d, y + ht, -st], tint);
            if (abs(l) < width + 11) {
              trees.add([cx, y, -st - d], [cx, y, -st + d], [cx, y + ht, -st + d], [cx, y + ht, -st - d], tint);
              if (abs(l) < width + 4.9) {
                r.rocks.push({ s: st, l, r: 0.51, tree: true });
                shade(st, l * 0.84, 2.3, 1.33);
              }
            }
          }
      } else if (rand() < 0.25) {
        let l = dir * (width + 1.6 + rand() * 5),
          xx = x(s) + l,
          y = land(s, l),
          h = 1 + rand() * 2.33;
        frame.rod([xx, y - 0.35, -s], [xx, y + h, -s], 0.18, 0x435831, 0.13, 6);
        for (let k of sides)
          frame
            .rod([xx, y + h * 0.35, -s], [xx + k * 0.43, y + h * 0.53, -s], 0.12, 0x486535)
            .rod(
              [xx + k * 0.43, y + h * 0.53, -s],
              [xx + k * 0.43, y + h * (0.66 + rand() * 0.26), -s],
              0.108,
              0x486535
            );
      }
      if (rand() < (canyon ? 0.53 : 0.24)) {
        let l = dir * (width + 1.78 + rand() * 7.2),
          r0 = 0.44 + rand() * 1.5;
        boulder(s, l, r0, false);
        if (abs(l) - w(s) < 4.5) r.rocks.push({ s, l, r: r0 * 0.9, tree: true });
      }
      if (s % 6 === 0 && (canyon || sg > 0.48) && s > 34) {
        let l = dir * (width + 12 + rand() * 5),
          scale = rand() * 5 + 5,
          mid = land(s, l);
        const xx = x(s) + l,
          col = canyon ? (rand() > 0.45 ? 0xbd6244 : 0xcb7951) : i === 0 ? 0x8c7d80 : 0x727576;
        if (canyon) {
          let z = mid - 9;
          for (let j = 0; j < 5; j++) {
            let dh = 2 + rand() * 6;
            stone.rod([xx, z, -s], [xx, z + dh, -s], scale, col, scale * 0.84, 7);
            z += dh - 0.19;
            scale *= 0.89;
          }
        } else
          stone.add(
            geo,
            col,
            [xx, mid - 2, -s],
            [scale * 0.65, scale * (0.65 + rand()), scale * 0.86],
            [0.12, rand(), -0.17 * dir]
          );
      }
    }
    if ((city || canyon) && s > 59 && s < L - 40 && s % 312 === 0) {
      for (let dir of sides) {
        if (canyon)
          stone.add(geo, 0xb66740, world(s, dir * 13.3, 4.5), [5.1, 11.6, 7.24], [0.12, 0.13, dir * 0.18]);
        else frame.box(world(s, dir * 8.9, 3.6), [0.83, 10, 2.5], 0x434057);
      }
      if (canyon) stone.add(geo, 0xbf6748, world(s, 0.4, 13.8), [16, 4.41, 5.15], [0.05, 0.11, -0.04]);
      else {
        frame.box(world(s, 0, 8.5), [44, 1.55, 6.4], 0x383151);
        bright.box(world(s, 0, 8.55), [44, 0.145, 6.73], 0x15edfe);
      }
    }
  }
  for (let o of r.rocks) if (check(o.s) && o.high) boulder(o.s, o.l, o.r, true);
  for (let o of r.ramps) if (check(o.s)) buildRamp(r, chunk, o, frame, bright, planks);
  if (check(9)) arch(r, chunk, frame, bright, 9, 'RIDGE   /   RUSH', true);
  for (let [j, s] of r.checkpoints.entries())
    if (check(s)) arch(r, chunk, frame, bright, s, 'PARCIAL    ' + two(j + 1), false);
  if (check(L)) arch(r, chunk, frame, bright, L, 'C H E G A D A', true);
  if (t.loop && check(t.loop)) buildLoop(r, chunk);
  frame.build(chunk);
  bright.build(chunk, flat());
  if (stone.p.length) {
    const uv = [];
    for (let j = 0; j < stone.p.length; j += 3) {
      const [a, b, c] = [stone.p[j], stone.p[j + 1], stone.p[j + 2]];
      let f = abs(stone.n[j + 1]) > 0.769 ? 1 : 0;
      uv.push((a + c * 0.75) / 5, (f ? c - a * 0.39 : b + 0.09 * a) / 5);
      let e = 0.94 + 0.12 * noise(a * 0.87, b * 0.68 + c) + 0.09 * noise(a * 2, b * 3);
      for (let k = 0; k < 3; k++) stone.c[j + k] *= e;
    }
    mesh(
      chunk,
      geom(stone.p, stone.i, stone.c, uv, stone.n),
      memo(
        'stones',
        () => new T.MeshLambertMaterial({ map: groundTex('rock'), vertexColors: true, side: T.DoubleSide })
      )
    );
  }
  const qmesh = (q, k, tex, params = {}) => {
    if (q.p.length)
      q.build(
        chunk,
        memo('mat' + k, () => textured(tex(), params))
      );
  };
  qmesh(shades, 'shadow', shadowMap, { transparent: true, depthWrite: false, opacity: 0.57 });
  const snowy = i === 0 && lo < 390;
  qmesh(trees, 'pine' + snowy, () => pineTex(snowy), { alphaTest: 0.42 });
  qmesh(grass, 'grass' + canyon, () => blades(canyon), { alphaTest: 0.46 });
  qmesh(planks, 'planks', () => groundTex('wood'));
  qmesh(signs, 'sign' + i, () => sidesign);
  qmesh(halo, 'halo', glowing, { transparent: true, blending: T.AdditiveBlending, depthWrite: false });
  windows.forEach((q, i) => qmesh(q, 'windows' + i, () => towerTex(i)));
}
function newLevel(index) {
  if (level && level.t.i === index) {
    skyline(index);
    return level;
  }
  if (level) removeTree(level.root);
  let root = group(scene),
    t = tracks[index],
    r = route(t),
    chunks = [];
  skyline(index);
  for (let s = -72; s < t.length + 168; s += 72) {
    let g = group(root);
    g.visible = false;
    chunks.push({ g, s });
  }
  level = { root, r, t, chunks };
  return level;
}
function drawZone(r, s, pre = false) {
  for (let ch of level.chunks) {
    let delta = ch.s - s;
    let load = delta > -120 && delta < (pre ? 183 : 226);
    if (load && !ch.done) {
      makeSurface(r, ch.g, ch.s, ch.s + 72);
      scenery(r, ch.g, ch.s, ch.s + 72);
      ch.done = true;
    }
    ch.g.visible = delta > -101 && delta < (prefs.quality === 1 ? 134 : 190);
    if (ch.done && !load && abs(delta) > 353) {
      removeTree(ch.g);
      ch.g = group(level.root);
      ch.done = false;
      r.rocks = r.rocks.filter((o) => !o.tree || o.s < ch.s || o.s >= ch.s + 72);
    }
  }
}
function trackPreview(t) {
  const { r } = level;
  let s = 32 + sin(t * 0.24) * 13;
  if (r.t.i === 1) s = r.t.loop - 39 + sin(t * 0.24) * 5;
  if (r.t.i === 2) s = 269 + sin(t * 0.24) * 10;
  drawZone(r, s, true);
  let h = portrait ? 7 : 4.3;
  camera.position.fromArray(r.world(s, -3.3, h));
  camera.fov = portrait ? 78 : 63;
  let target = V(r.world(s + 26, portrait ? 0 : -9.4, portrait ? -3 : 2.3));
  camera.lookAt(target);
}
