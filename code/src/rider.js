// Model coordinates are in metres. Forward is -Z, cranks and wheels pivot around X.
const rubber = 0x141520,
  shadowInk = 0x0c0e17,
  alloy = 0xb7c3c9,
  bronze = 0xe69733;
const sides = [-1, 1];
function makeBike(parent, b, paint, low) {
  const body = group(parent),
    f = new Batch(),
    wheels = [];
  const main = paints[paint] || b.main,
    trim = b.trim,
    variant = b.i,
    black = 0x222633;
  const front = [0, 0.365, -0.638],
    back = [0, 0.365, 0.59],
    crank = [0, 0.355, 0.052],
    steer = [0, 0.81, -0.407];
  for (const axle of [back, front]) {
    let w = new Batch(),
      n = low ? 20 : 48;
    w.ring([0, 0, 0], 0.327, 0.038, rubber, n, low ? 5 : 10);
    w.ring([0, 0, 0], 0.29, 0.017, black, n, 6);
    w.rod([-0.075, 0, 0], [0.075, 0, 0], 0.027, 0x414652);
    w.ring([-0.055, 0, 0], 0.087, 0.009, alloy, low ? 10 : 26, 4);
    for (let i = 0; i < (low ? 10 : 28); i++) {
      let a = (i * TAU) / (low ? 10 : 28),
        side = i % 2 ? 1 : -1;
      w.rod(
        [0.037 * side, 0.022 * cos(a + side), 0.022 * sin(a + side)],
        [0, 0.285 * cos(a), 0.285 * sin(a)],
        low ? 0.005 : 0.0023,
        0x60616a,
        undefined,
        3
      );
      if (!low && i % 4 === 0)
        w.rod([-0.055, 0, 0], [-0.055, 0.09 * cos(a), 0.09 * sin(a)], 0.008, 0x79858a, undefined, 4);
    }
    if (!low) {
      for (let i = 0; i < 60; i++) {
        let a = (i * TAU) / 60,
          side = i % 2 ? 1 : -1;
        w.box([side * 0.009, 0.363 * cos(a), 0.363 * sin(a)], [0.057, 0.011, 0.021], 0x24262d, [
          a,
          side * 0.24,
          0,
        ]);
        if (i % 10 < 3)
          for (const s of sides)
            w.box(
              [s * 0.017, 0.286 * cos(a), 0.286 * sin(a)],
              [0.004, 0.017, 0.031],
              i % 10 === 0 ? 0xfaf2d5 : main,
              [a, 0, 0]
            );
      }
      for (const s of sides) w.ring([s * 0.022, 0, 0], 0.301, 0.0035, trim, 48, 4);
      if (axle === back) w.rod([0.043, 0, 0], [0.078, 0, 0], 0.081, 0x696774, 0.032, 16);
    } else w.ring([0, 0, 0], 0.295, 0.005, trim, 20, 4);
    wheels.push(w.build(body, gloss(), axle));
  }
  const seat = [0, 0.787 + 0.018 * (variant % 3), 0.19],
    pivot = [0, 0.48, 0.07],
    head = [0, 0.915, -0.368];
  const mount = [0, 0.648, 0.132],
    link = [0, 0.676 + variant * 0.013, -0.108];
  f.rod(crank, seat, 0.034, main, 0.027);
  f.rod(seat, [0, 0.91, 0.224], 0.019, alloy);
  f.oval([0, 0.927, 0.196], [0.077, 0.027, 0.132], rubber, [0.09, 0, 0]);
  f.rod([0, 0.918, 0.206], [0, 0.921, 0.042], 0.032, black, 0.022);
  f.rod(steer, head, 0.05, main, 0.042);
  if (variant === 1 || variant === 4) {
    f.rod(crank, link, 0.055, main, 0.037);
    f.rod(link, steer, 0.042, main, 0.061);
    f.rod(seat, link, 0.027, trim, 0.036);
    f.rod(mount, pivot, 0.051, black, 0.026);
  } else if (variant === 2 || variant === 5) {
    f.rod(seat, head, 0.033, main, 0.056);
    f.rod([0, 0.71, 0.155], head, 0.032, main, 0.025);
    f.rod(crank, steer, 0.036, variant === 2 ? black : main, 0.055);
  } else {
    f.rod(crank, [0, 0.435, -0.103], 0.044, main, 0.053);
    f.rod([0, 0.435, -0.103], steer, 0.043, main, 0.059);
    f.rod([0, 0.725, 0.17], head, 0.029, main, 0.051);
    f.rod([0, 0.7, 0.15], link, 0.023, trim);
  }
  f.rod(pivot, link, 0.029, black);
  f.rod(link, [0, 0.74, -0.18], 0.026, alloy);
  if (!low) {
    for (let j = 0; j < 8; j++) {
      let a = V(pivot).lerp(V(link), j / 10 + 0.04),
        d = V(pivot).lerp(V(link), j / 10 + 0.09);
      f.rod(a.toArray(), d.toArray(), 0.041, bronze, 0.041, 9);
    }
    for (let j = 0; j < 4; j++)
      for (const s of sides) {
        const p = V([0, 0.435, -0.103]).lerp(V(steer), 0.46 + j * 0.072);
        f.box([s * 0.05, p.y, p.z], [0.006, 0.071, 0.014], j ? trim : black, [0.52, 0, 0]);
      }
  }
  for (const side of sides) {
    const axle = [side * 0.065, 0.365, 0.59],
      s = side * 0.047;
    f.rod(axle, [s, 0.39, 0.04], 0.014, variant % 2 ? black : main, 0.024);
    f.rod(axle, [s, 0.649, 0.132], 0.016, variant % 2 ? main : black, 0.021);
    f.rod([s, 0.649, 0.132], [s, 0.53, 0.09], 0.023, black);
    f.rod([s, 0.53, 0.09], [0, 0.48, 0.07], 0.021, main);
    f.rod([0, 0.53, 0.09], [s * 1.4, 0.53, 0.09], 0.023, alloy);
    f.rod(
      [side * 0.064, 0.365, -0.638],
      [side * 0.065, 0.595, -0.524],
      0.024,
      variant === 1 ? main : black,
      0.03
    );
    f.rod([side * 0.065, 0.569, -0.537], [side * 0.065, 0.633, -0.51], 0.031, main);
    f.rod([side * 0.065, 0.633, -0.51], [side * 0.065, 0.922, -0.371], 0.019, variant % 2 ? alloy : bronze);
    for (let j of [0.8, 0.919])
      f.rod([0, j, j > 0.85 ? -0.37 : -0.424], [side * 0.076, j, j > 0.85 ? -0.37 : -0.424], 0.023, black);
    f.rod([0, 0.982, -0.434], [side * 0.23, 1.015, -0.462], 0.016, black, 0.011);
    f.rod([side * 0.23, 1.015, -0.462], [side * 0.4, 1.026, -0.438], 0.018, rubber);
    f.rod([side * 0.38, 1.026, -0.44], [side * 0.405, 1.026, -0.437], 0.018, trim);
    f.rod([side * 0.231, 1.015, -0.463], [side * 0.327, 0.994, -0.52], 0.007, alloy);
    if (!low) {
      let cable = new T.CatmullRomCurve3(
        [
          [side * 0.232, 1.015, -0.46],
          [side * 0.156, 0.979, -0.557],
          [side * 0.04, 0.821, -0.583],
          [-side * 0.045, 0.776, -0.455],
        ].map(V)
      );
      f.add(new T.TubeGeometry(cable, 12, 0.004, 4, false), rubber);
    }
  }
  f.rod(head, [0, 0.99, -0.35], 0.021, black);
  f.rod([0, 0.973, -0.356], [0, 0.982, -0.434], 0.024, black);
  f.rod([-0.09, 0.355, 0.052], [0.09, 0.355, 0.052], 0.037, black);
  f.ring([0.077, 0.355, 0.052], 0.073, 0.012, 0x373940, low ? 10 : 22);
  f.rod([0.077, 0.428, 0.052], [0.076, 0.427, 0.59], 0.005, alloy);
  f.rod([0.077, 0.282, 0.052], [0.077, 0.251, 0.563], 0.005, 0x888c9a);
  f.rod([0.077, 0.251, 0.563], [0.076, 0.365, 0.59], 0.014, black);
  f.build(body, gloss());
  const cranks = new Batch();
  for (const s of sides) {
    cranks.rod([s * 0.083, 0, 0], [s * 0.102, 0.167 * s, 0], 0.017, black, 0.012);
    cranks.rod([s * 0.095, 0.167 * s, 0], [s * 0.175, 0.167 * s, 0], 0.012, alloy);
  }
  const pedals = cranks.build(body, solid(), crank);
  const blocks = sides.map((s) =>
    new Batch().box([0, 0, 0], [0.115, 0.021, 0.098], black).build(body, solid())
  );
  const handle = group(body);
  function move(dist, phase) {
    for (const w of wheels) w.rotation.x = -dist / 0.363;
    pedals.rotation.x = phase;
    sides.forEach((s, k) =>
      blocks[k].position.set(0.143 * s, 0.355 + 0.167 * cos(phase) * s, 0.052 + 0.167 * sin(phase) * s)
    );
  }
  move(0, 1.29);
  return { body, wheels, move, blocks, main };
}
function bib(d, front) {
  return memo('bib' + d.i + front, () =>
    canvasTexture(256, 256, (c, w, h) => {
      c.fillStyle = hex(d.trim);
      c.textAlign = 'center';
      c.translate(128, 0);
      c.font = '900 italic 39px Arial';
      c.fillText(front ? 'RIDGE' : d.name.split(' ')[1].toUpperCase(), 0, 47, 217);
      c.font = '900 italic 185px Arial';
      c.lineWidth = 14;
      c.strokeStyle = hex(d.pants);
      c.strokeText(two(d.no), 0, 206, 196);
      c.fillStyle = d.i === 3 ? hex(d.accent) : 'white';
      c.fillText(two(d.no), 0, 206, 196);
      c.fillStyle = hex(d.accent);
      c.fillRect(-94, 220, 171, 11);
    })
  );
}
function helmet(torso, d, low) {
  const g = group(torso),
    h = new Batch(),
    a = d.accent,
    k = d.main,
    t = d.trim;
  const shell = d.i % 2 ? a : k;
  h.loft(
    [
      [-0.13, 0.045, 0.054, 0.01, blackish()],
      [-0.097, 0.116, 0.12, 0.001, shell],
      [-0.037, 0.14, 0.154, 0.004, shell],
      [0.045, 0.147, 0.16, -0.002, shell],
      [0.105, 0.117, 0.119, 0, a],
      [0.139, 0.062, 0.065, 0, a],
      [0.147, 0, 0, 0, t],
    ],
    low ? 9 : 16
  );
  function blackish() {
    return 0x18182a;
  }
  // strap, wraparound lens and chin guard
  h.oval([0, -0.002, 0.008], [0.148, 0.041, 0.162], rubber, null, low ? 8 : 14);
  h.oval([0, -0.017, -0.108], [0.144, 0.068, 0.088], 0x121625);
  h.oval([0, -0.011, -0.124], [0.136, 0.054, 0.083], d.i % 2 ? 0xff9e23 : 0x41c0db, null, 16);
  h.oval([0, 0.006, -0.137], [0.128, 0.026, 0.078], d.i % 2 ? 0xffdf61 : 0x8beaf7, null, 12);
  h.oval([0, -0.036, -0.154], [0.114, 0.02, 0.049], d.i % 2 ? 0xba4029 : 0x226590);
  h.oval([0, -0.06, -0.113], [0.065, 0.035, 0.076], rubber);
  h.box([0, -0.11, -0.174], [0.154, 0.076, 0.061], shell, [0.25, 0, 0]);
  for (let s of sides) {
    h.rod([s * 0.114, -0.067, -0.038], [s * 0.059, -0.117, -0.192], 0.05, shell, 0.042, 6);
    h.box([s * 0.137, -0.006, -0.041], [0.024, 0.049, 0.072], a, [0, -s * 0.27, 0]);
    h.box([s * 0.12, 0.076, -0.116], [0.026, 0.018, 0.143], t, [-0.12, -s * 0.35, 0]);
    h.rod([s * 0.13, 0.064, 0.065], [s * 0.08, 0.101, -0.104], 0.018, t, 0.009);
    h.rod([s * 0.147, -0.015, 0.036], [s * 0.148, 0.014, -0.02], 0.009, t);
    h.rod([s * 0.128, -0.065, 0.031], [s * 0.129, -0.083, -0.086], 0.012, t);
    h.rod([s * 0.035, 0.115, 0.102], [s * 0.028, 0.145, -0.02], 0.015, t, 0.011);
    if (!low) {
      h.box([s * 0.037, -0.101, -0.206], [0.012, 0.039, 0.01], rubber, [0.25, 0, -s * 0.24]);
      h.box([s * 0.152, -0.002, -0.036], [0.01, 0.022, 0.034], t);
      h.rod([s * 0.031, 0.105, 0.104], [s * 0.021, 0.025, 0.161], 0.014, t);
    }
  }
  h.box([0, 0.077, -0.16], [0.263, 0.022, 0.159], a, [-0.052, 0, 0]);
  h.box([0, 0.064, -0.206], [0.256, 0.007, 0.082], shadowInk, [-0.05, 0, 0]);
  h.box([0, 0.092, -0.196], [0.066, 0.009, 0.067], t);
  h.box([0, -0.11, -0.208], [0.02, 0.052, 0.011], rubber, [0.25, 0, 0]);
  if ([1, 3, 5, 7].includes(d.i)) {
    const hair = d.i === 7 ? 0xb55526 : 0x302027;
    h.rod([0, -0.07, 0.095], [0, -0.11, 0.235], 0.045, hair, 0.033);
    h.rod([0, -0.11, 0.235], [0, -0.224, 0.316], 0.044, hair, 0.019);
  }
  h.build(g, gloss());
  return g;
}
// The local Y of each limb points from the proximal joint toward the extremity.
function segment(parent, d, part, s, low) {
  const b = new Batch(),
    a = d.accent,
    k = d.main,
    t = d.trim,
    p = d.pants;
  const n = low ? 6 : 10;
  if (part === 0) {
    b.loft(
      [
        [-0.17, 0.04, 0.04, 0, k],
        [0.035, 0.092, 0.097, 0, k],
        [0.31, 0.092, 0.088, 0, k],
        [0.32, 0.094, 0.089, 0, a],
        [0.52, 0.091, 0.082, 0, a],
        [0.54, 0.085, 0.082, 0, t],
        [0.6, 0.084, 0.079, 0, t],
        [0.62, 0.08, 0.078, 0, k],
        [0.94, 0.062, 0.06, 0, k],
        [1.08, 0.046, 0.05, 0, p],
      ],
      n
    );
    b.oval([0, 0.06, 0], [0.091, 0.28, 0.088], k, null, n);
  } else if (part === 1) {
    b.loft(
      [
        [-0.07, 0.042, 0.043, 0, rubber],
        [0.13, 0.066, 0.063, 0, rubber],
        [0.3, 0.064, 0.061, 0, p],
        [0.32, 0.061, 0.06, 0, a],
        [0.67, 0.05, 0.05, 0, a],
        [0.7, 0.051, 0.05, 0, t],
        [0.8, 0.048, 0.046, 0, t],
        [0.81, 0.048, 0.044, 0, rubber],
        [1, 0.038, 0.037, 0, p],
      ],
      n
    );
  } else if (part === 2) {
    b.loft(
      [
        [-0.04, 0.086, 0.09, 0, p],
        [0.12, 0.106, 0.109, 0, p],
        [0.33, 0.105, 0.101, 0, p],
        [0.68, 0.091, 0.096, 0, p],
        [0.71, 0.092, 0.096, 0, a],
        [0.78, 0.09, 0.09, 0, a],
        [0.8, 0.085, 0.083, 0, p],
        [0.95, 0.067, 0.066, 0, p],
        [1, 0.061, 0.058, 0, rubber],
      ],
      n
    );
    b.rod([s * 0.098, 0.1, 0.01], [s * 0.085, 0.66, 0.007], 0.015, t, 0.011, 5);
  } else {
    b.loft(
      [
        [-0.05, 0.04, 0.042, 0, p],
        [0.08, 0.074, 0.08, 0, rubber],
        [0.32, 0.076, 0.072, 0, rubber],
        [0.33, 0.075, 0.072, 0, p],
        [0.51, 0.068, 0.068, 0, p],
        [0.52, 0.066, 0.066, 0, k],
        [0.66, 0.052, 0.052, 0, k],
        [0.68, 0.054, 0.054, 0, t],
        [0.73, 0.053, 0.052, 0, t],
        [0.74, 0.05, 0.052, 0, rubber],
        [1, 0.043, 0.042, 0, rubber],
      ],
      n
    );
    b.oval([0, 0.038, -0.042], [0.071, 0.207, 0.056], 0x252938, null, n);
  }
  return b.build(parent, solid());
}
function linkSegment(piece, a, b) {
  const dir = v3().subVectors(b, a);
  piece.position.copy(a);
  piece.scale.y = dir.length();
  piece.quaternion.setFromUnitVectors(up, dir.normalize());
}
function joint(a, b, out, l) {
  const axis = b.clone().sub(a),
    len = axis.length();
  axis.normalize();
  out.addScaledVector(axis, -out.dot(axis)).normalize();
  return a
    .clone()
    .lerp(b, 0.5)
    .addScaledVector(out, sqrt(max(0.001, l * l - len * len * 0.25)));
}
function rider(parent, d, bike, paint = 0, low = false) {
  const root = group(parent),
    lean = group(root),
    spin = group(lean),
    rig = group(spin);
  spin.position.y = 0.78;
  rig.position.y = -0.78;
  const bikeRig = makeBike(rig, bike, paint, low),
    chest = group(rig),
    b = new Batch(),
    k = d.main,
    a = d.accent,
    t = d.trim,
    p = d.pants;
  const bulk = [1, 0.91, 1.02, 0.92, 1.11, 0.94, 1.04, 0.94, 1.08, 0.98][d.i];
  b.loft(
    [
      [-0.03, 0.122, 0.094, 0.004, p],
      [0.01, 0.157, 0.118, 0.01, k],
      [0.044, 0.17, 0.115, 0, a],
      [0.066, 0.158, 0.116, 0, t],
      [0.08, 0.156, 0.117, 0, k],
      [0.145, 0.144, 0.111, 0, k],
      [0.264, 0.162, 0.113, 0, k],
      [0.383, 0.202, 0.127, -0.003, k],
      [0.43, 0.21, 0.117, 0, k],
      [0.452, 0.209, 0.113, 0, a],
      [0.502, 0.131, 0.081, 0, a],
      [0.525, 0.076, 0.068, 0, p],
    ],
    low ? 8 : 16
  );
  b.rod([0, 0.476, 0], [0, 0.596, -0.022], 0.069, p, 0.064);
  for (const s of sides) {
    b.rod([s * 0.153, 0.081, 0], [s * 0.15, 0.27, 0], 0.019, a, 0.03);
    b.rod([s * 0.15, 0.26, 0], [s * 0.197, 0.41, 0], 0.03, a, 0.038);
    b.rod([s * 0.138, 0.088, 0.039], [s * 0.177, 0.414, 0.056], 0.017, t, 0.009);
  }
  b.build(chest, solid());
  chest.scale.x = bulk;
  const head = helmet(chest, d, low);
  head.position.set(0, 0.628, -0.047);
  for (let s of sides) {
    if (s < 0 && low) continue;
    const num = card(chest, bib(d, s === -1), 0.214, 0.24, [0, 0.286, s * 0.133], s < 0 ? PI : 0);
    num.rotation.x = s * 0.052;
  }
  let hip = new Batch().oval([0, 0, 0], [0.169 * bulk, 0.117, 0.138], p, null, low ? 8 : 12).build(rig);
  let limbs = sides.map((s) => {
    let parts = [0, 1, 2, 3].map((j) => segment(rig, d, j, s, low));
    let shoe = new Batch()
      .oval([0, 0.011, -0.026], [0.065, 0.055, 0.133], p, [0.03, 0, 0], 8)
      .box([0, -0.016, -0.029], [0.12, 0.023, 0.226], rubber)
      .box([0, 0.005, 0.078], [0.098, 0.037, 0.024], a)
      .box([0, 0.053, -0.042], [0.096, 0.015, 0.052], t, [0.25, 0, 0])
      .build(rig);
    let hand = new Batch()
      .oval([0, 0, 0], [0.054, 0.052, 0.065], a, null, 8)
      .box([0, 0.043, 0], [0.079, 0.016, 0.056], p)
      .build(rig);
    return { parts, shoe, hand };
  });
  function pose(dist, phase, tilt = 0, pump = 0, trick = -1, move = 0, bash = 0, crouch = 0) {
    bikeRig.move(dist, phase);
    const superman = trick === 2 ? move : 0,
      nofeet = trick === 0 ? move : 0,
      nohands = trick === 1 ? move : 0;
    const y = 1.055 + 0.021 * cos(phase * 2) - 0.096 * pump + 0.063 * move - 0.052 * crouch;
    hip.position.set(-tilt * 0.052, y + superman * 0.196, 0.173 + 0.03 * pump + superman * 0.38);
    chest.position.copy(hip.position);
    chest.position.y += 0.018;
    chest.rotation.set(
      -0.92 - 0.17 * pump - 0.14 * crouch - 0.44 * superman + 0.31 * nohands,
      tilt * 0.11,
      tilt * 0.12
    );
    head.rotation.x = 0.79 + 0.13 * pump + 0.105 * crouch + 0.38 * superman - 0.23 * nohands;
    head.rotation.y = -tilt * 0.32;
    for (let j = 0; j < 2; j++) {
      let s = sides[j],
        { hand, shoe, parts } = limbs[j];
      const shoulder = v3(s * 0.19 * bulk, 0.417, 0)
        .applyQuaternion(chest.quaternion)
        .add(chest.position);
      let reach = clamp(bash * s);
      hand.position.set(
        s * (0.335 + 0.503 * nohands + 0.417 * reach),
        1.023 + 0.48 * nohands + 0.159 * reach,
        -0.445 + 0.161 * nohands + 0.39 * reach
      );
      let elbow = joint(shoulder, hand.position, v3(s * 0.85, -0.56, 0.6), 0.325);
      linkSegment(parts[0], shoulder, elbow);
      linkSegment(parts[1], elbow, hand.position);
      const thigh = hip.position.clone().add(v3(s * 0.094, 0, 0.002));
      let pedal = bikeRig.blocks[j].position;
      let foot = pedal.clone().add(v3(0, 0.046, 0.061));
      foot.lerp(v3(s * 0.143, 1.204, 1.354), superman);
      if (s === 1) foot.lerp(v3(0.815, 1.081, -0.218), nofeet);
      shoe.position.copy(foot);
      shoe.rotation.x = -0.133 * cos(phase) * s + superman * 0.93 + nofeet * 0.37;
      let ankle = foot.clone().add(v3(0, 0.057, 0.012));
      let knee = joint(thigh, ankle, v3(s * 0.26, -0.15, -1), 0.447);
      linkSegment(parts[2], thigh, knee);
      linkSegment(parts[3], knee, ankle);
    }
  }
  pose(0, 1.05);
  return { root, lean, rig, spin, bikeRig, pose };
}
