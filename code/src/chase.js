// A baked silhouette stays cheap even when the whole pack is on screen.
function raceShadow(parent) {
  const obj = shadow(parent, 3.7, 3.7);
  obj.material.map = memo('raceShadow', () =>
    canvasTexture(256, 256, (c, w) => {
      c.translate(128, 128);
      c.scale(w / 3.7, w / 3.7);
      c.fillStyle = c.strokeStyle = '#0b0a1a';
      c.lineCap = 'round';
      c.lineJoin = 'round';
      function line(a, b, d) {
        c.lineWidth = d;
        c.beginPath();
        c.moveTo(...a);
        c.lineTo(...b);
        c.stroke();
      }
      function oval(x, y, a, b, fill = true) {
        c.beginPath();
        c.ellipse(x, y, a, b, 0, 0, TAU);
        if (fill) c.fill();
        else c.stroke();
      }
      let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, '#09091bc9');
      g.addColorStop(0.54, '#09091b69');
      g.addColorStop(1, '#09091b00');
      c.save();
      c.fillStyle = g;
      c.scale(0.39, 1.36);
      c.fillRect(-1, -1, 2, 2);
      c.restore();
      c.globalAlpha = 0.69;
      c.shadowColor = '#07051c7a';
      c.shadowBlur = 3;
      for (const z of [-0.63, 0.59]) {
        c.lineWidth = 0.059;
        oval(0.29, z + 0.05, 0.273, 0.345, false);
      }
      line([0.29, 0.64], [0.58, 0.21], 0.056);
      line([0.28, 0.64], [0.28, 0.03], 0.07);
      line([0.29, -0.58], [0.83, -0.34], 0.07);
      line([0.29, 0.05], [0.73, -0.36], 0.07);
      line([0.29, 0.05], [0.73, 0.32], 0.08);
      line([0.89, 0.28], [1.17, -0.11], 0.34);
      line([0.95, 0.17], [0.55, -0.12], 0.151);
      line([0.55, -0.12], [0.32, 0.09], 0.105);
      line([0.93, 0.35], [0.62, 0.22], 0.16);
      line([0.62, 0.22], [0.31, 0.31], 0.121);
      line([1.2, -0.04], [0.57, -0.37], 0.097);
      line([1.23, -0.08], [1.09, -0.34], 0.113);
      line([0.49, -0.37], [1.15, -0.37], 0.048);
      oval(1.33, -0.31, 0.14, 0.156);
    })
  );
  return obj;
}
function setupRace(g) {
  g.root = group(scene);
  g.view = { yaw: 0, angle: 0, vibe: 0, dist: 0, alt: 0, roll: 0, tilt: 0, fresh: true, loop: 0 };
  g.fx = group(g.root);
  g.dust = [];
  for (let a of g.people) {
    a.model = rider(g.root, a.d, a.b, a.i ? 0 : prefs.paint, a.i > 0);
    a.sh = raceShadow(g.root);
  }
  drawZone(g.r, 0);
  for (let o of g.r.items) {
    const obj = group(g.root);
    o.art = obj;
    let base = g.r.world(o.s, o.l, 1.15 + (o.h || 0));
    obj.position.fromArray(base);
    o.base = base[1];
    let f = new Batch(),
      boost = o.kind === 'boost',
      col = boost ? 0x46fed2 : 0xffda38;
    f.ring([0, 0, 0], 0.43, 0.029, col, 8, 5, [0, 0, 0]);
    if (boost) {
      f.rod([0.077, 0.279, 0], [-0.1, 0.007, 0], 0.07, 0xefffff, 0.082, 4);
      f.rod([-0.115, 0.012, 0], [0.1, 0.012, 0], 0.078, 0xd4ffff, 0.079, 4);
      f.rod([0.107, 0.016, 0], [-0.08, -0.28, 0], 0.081, col, 0.06, 4);
    } else {
      for (let i = 0; i < 5; i++) {
        let a = (i * TAU) / 5;
        f.rod([0, 0, 0], [sin(a) * 0.342, cos(a) * 0.342, 0], 0.121, col, 0.005, 5);
      }
    }
    f.build(obj, flat());
    let halo = new T.Sprite(
      memo(
        'item' + boost,
        () =>
          new T.SpriteMaterial({
            map: glowing(),
            color: col,
            transparent: true,
            blending: T.AdditiveBlending,
            depthWrite: false,
            opacity: 0.67,
          })
      )
    );
    halo.scale.setScalar(2.43);
    obj.add(halo);
  }
  let gs = memo('smokeShape', () => new T.IcosahedronGeometry(1, 0));
  for (let j = 0; j < 55; j++) {
    const tint = [0xc59784, 0xc7a16c, 0xffbb6a, 0x826fb7][g.r.t.i];
    let m = mesh(
      g.fx,
      gs,
      new T.MeshBasicMaterial({ color: tint, transparent: true, opacity: 0.64, depthWrite: false })
    );
    m.visible = false;
    g.dust.push({ mesh: m, v: v3(), life: 0, tint });
  }
  g.emit('count', 3, 0);
  paintRace(g, 0);
}
function puff(g, local, kind, count) {
  let rand = Math.random,
    origin = g.p.model.root.position;
  for (let i = 0; i < count; i++) {
    const p = g.dust.find((x) => x.life <= 0);
    if (!p) return;
    let size = kind === 1 ? 0.033 : 0.038;
    p.life = 0.31 + rand() * 0.28;
    p.start = p.life;
    p.type = kind;
    p.mesh.visible = true;
    p.mesh.position.copy(origin).add(v3((rand() - 0.5) * 0.38, 0.17 + rand() * 0.067, local));
    p.mesh.scale.setScalar(size);
    p.mesh.material.color.set(kind === 1 ? 0x5bffdf : kind === 2 ? 0xffdb47 : p.tint);
    p.v.set((rand() - 0.5) * (kind ? 6 : 2), rand() * (kind ? 7 : 2), 0.67 + rand() * 1.1);
  }
}
function particles(g, dt) {
  const a = g.p;
  if (a.speed > 7 && !a.crash && a.loop < 0 && a.ground) {
    if (a.boosting) puff(g, 0.36, 1, 1);
    else if (Math.random() < min(1, dt * (8 + abs(a.lean) * 51))) puff(g, 0.51, 0, 1);
  }
  for (let p of g.dust)
    if (p.life > 0) {
      p.life -= dt;
      p.mesh.visible = p.life > 0;
      p.mesh.position.addScaledVector(p.v, dt);
      p.v.y -= dt * (p.type ? 11 : 1.4);
      p.mesh.material.opacity = (p.type ? 1 : 0.38) * clamp(p.life / p.start);
      p.mesh.scale.setScalar(p.type ? 0.047 : 0.03 + 0.18 * (1 - clamp(p.life / p.start)));
    }
}
function updateRider(a, g) {
  const { r, p } = g,
    { root, lean, spin, pose } = a.model;
  let d = a.s - p.s;
  root.visible = a === p || (d > -1.91 && d < 97 && !(d < -1.27 && abs(a.l - p.l) < 0.88));
  a.sh.visible = root.visible && a.loop < 0;
  if (!root.visible) return;
  if (a.loop >= 0) {
    root.position.fromArray(loopPoint(r, a.loop, 0, 0.056));
    root.rotation.set(a.loop * TAU - 0.068, -0.1, 0, 'YXZ');
  } else {
    root.position.set(r.x(a.s) + a.l, a.y + 0.028, -a.s);
    root.rotation.set(a.pitch, -Math.atan(r.slope(a.s)) - a.yaw, Math.atan(r.bank(a.s)) * 0.69, 'YXZ');
    let ground = r.getGround(a.s, a.l),
      h = max(0, a.y - ground);
    a.sh.position.set(root.position.x, ground + 0.061, -a.s);
    let pitch = a.ground ? a.pitch : r.angle(a.s, a.l);
    a.sh.rotation.set(
      pitch,
      -Math.atan(r.slope(a.s)),
      clamp(r.bank(a.s) - r.slope(a.s) * sin(pitch), -0.27, 0.27),
      'YXZ'
    );
    a.sh.rotateX(-PI / 2);
    a.sh.material.opacity = 0.69 * exp(-h * 0.31);
  }
  let f = a.trick < 0 ? 0 : clamp(a.trickT / a.trickDur);
  let move = sin(PI * smooth(f)) ** 0.69;
  let tumble = a.crash > 0 ? clamp(1 - a.crash / 0.94) : 0;
  lean.rotation.set(0, 0, -a.lean * 0.47);
  spin.rotation.set(
    -tumble * TAU,
    a.trick === 3 ? TAU * smooth(f) : 0,
    (a.trick === 0 ? 0.305 : a.trick === 2 ? -0.28 : 0) * move - tumble * 1.51 * a.side,
    'YXZ'
  );
  if (tumble > 0) root.position.y += sin(tumble * PI) * 0.964;
  if (a.immune > 0.82 && !a.crash && a !== p && sin(g.time * 35) < -0.48) root.visible = false;
  const arm = a.shove > 0 ? sin((PI * a.shove) / 0.41) * a.side : 0;
  const idle = g.count > 0 ? 0.084 * cos(clock * 3.3 + a.i) + 0.12 : 0;
  pose(a.dist, a.pedal, a.lean, a.pump + idle, a.trick, move, arm, a.boosting ? 1 : 0);
}
function chase(g, dt) {
  const { p, r, view: v } = g;
  const pos = p.model.root.position;
  const rampHeight = r.rampHeight(p.s, p.l);
  let chaseDist = prefs.camera === 0 ? 3.48 : 5.53;
  if (portrait) chaseDist += 0.36;
  let lift = prefs.camera === 0 ? 1.88 : 2.71;
  let beta = Math.atan((r.x(p.s + 8) - r.x(p.s - 3)) / 11) + p.yaw * 0.31;
  let speed = clamp(p.speed / 32),
    jump = p.ground ? 0 : clamp(p.air * 4);
  let angle = r.angle(p.s, 0, 10);
  let height = p.y - r.height(p.s, p.l);
  let follow = (k, value, how) => (v[k] = v.fresh ? value : ease(v[k], value, how, dt));
  let heading = follow('yaw', beta, 6.9),
    incline = follow('angle', angle, 5.75);
  let distance = follow('dist', chaseDist + speed * 0.67 + jump * 0.85 + (p.crash ? 1 : 0), 6);
  let amp = follow('alt', clamp(height, -0.76, 10), 10);
  let lean = follow('roll', p.lean * 0.046, 5.6);
  let fov = follow('tilt', (portrait ? 75 : 58) + speed * 7 + (p.boosting ? 6 : 0) + jump * 2, 6.5);
  v.vibe = ease(v.vibe, 0, 5, dt);
  let vib = sin(clock * 87) * v.vibe;
  let y = r.height(p.s, p.l) + amp;
  let px = r.x(p.s) + p.l;
  let target = v3(px + sin(heading) * 3.5, y + 1.12 + incline * 3.5 - jump * 0.44, -p.s - cos(heading) * 3.5);
  let cp = v3(
    px - sin(heading) * distance,
    y + lift - incline * distance + 0.071 * sin(17 * clock) * speed * 0.15 + vib,
    -p.s + cos(heading) * distance
  );
  // A trackside camera keeps the horizon steady on the vertical loop.
  const inLoop = p.loop >= 0;
  let before = r.t.loop && !p.loopDone && p.s > r.t.loop - 15 && p.l < 1.12;
  let cut = inLoop ? 1 : before ? smooth((p.s - r.t.loop + 15) / 15) * 0.98 : 0;
  if (r.t.loop && p.loopDone && p.s < r.t.loop + 18) cut = 1 - smooth((p.s - r.t.loop) / 18);
  if (cut > 0) {
    const f = inLoop ? p.loop : p.loopDone ? 1 : 0;
    let center = V(r.world(r.t.loop, 0, 7.6)),
      look = pos.clone().add(v3(0, 0.71, 0));
    let c = V(r.world(r.t.loop, 0, 4.36 + sin(f * PI) * 5.41));
    c.x += portrait ? 16.7 : 19.91;
    c.z += 7 - f * 7;
    cp.lerp(c, cut);
    target.lerp(look.lerp(center, portrait ? 0.12 : 0.68), cut);
    fov = lerp(fov, portrait ? 83 : 63, cut);
  }
  camera.position.copy(cp);
  camera.lookAt(target);
  camera.rotateZ(lean + vib * 0.17);
  camera.fov = fov;
  v.fresh = false;
}
function paintRace(g, dt) {
  drawZone(g.r, g.p.s);
  for (let a of g.people) updateRider(a, g);
  for (let o of g.r.items) {
    const visible = !o.taken && o.s > g.p.s - 4 && o.s < g.p.s + 90;
    o.art.visible = visible;
    if (!visible) continue;
    o.art.rotation.y = sin(clock * 2.5 + o.s) * 0.83;
    o.art.position.y = o.base + 0.123 * sin(clock * 3.3 + o.s);
  }
  particles(g, dt);
  chase(g, dt);
}
