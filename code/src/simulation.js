const stuntNames = ['Uma perna', 'Sem as mãos', 'Superman', 'Giro 360°'];
const trickPoints = [120, 175, 280, 400],
  trickTimes = [0.47, 0.57, 0.78, 0.94];
function simulation(r, driver, bike, solo, emit) {
  let people = [],
    L = r.t.length,
    seed = rng(93 + r.t.i);
  const g = {
    r,
    L,
    solo,
    emit,
    people,
    time: 0,
    count: 3,
    done: false,
    score: 0,
    bestJump: 0,
    stunts: 0,
    crashes: 0,
    chain: 0,
    chainTime: 0,
    split: 0,
  };
  let choices = [driver, ...drivers.filter((o) => o !== driver)];
  const grid = [0, -1.88, 1.88, -3.8, 3.8, -0.91, 0.91, -2.82, 2.82, 4.65];
  for (let i = 0; i < (solo ? 1 : 10); i++) {
    const d = choices[i],
      b = i === 0 ? bike : bikes[(i * 5 + 2) % 6];
    const s = i < 5 ? 0 : -2.64,
      l = grid[i];
    const speed = d.speed + b.speed,
      grip = d.grip + b.grip,
      trick = d.trick + b.trick;
    people.push({
      i,
      d,
      b,
      s,
      l,
      y: r.height(s, l),
      dist: 0,
      pedal: 1.26 + i * 2.4,
      speed: 0,
      vx: 0,
      vy: 0,
      lean: 0,
      yaw: 0,
      pitch: 0,
      pump: 0,
      air: 0,
      launch: 0,
      trick: -1,
      trickT: 0,
      trickDur: 0,
      landed: [],
      next: 0,
      ground: true,
      loop: -1,
      loopDone: false,
      lap: 0,
      crash: 0,
      immune: 0,
      shove: 0,
      side: 1,
      cool: 0,
      boost: 72,
      boosting: false,
      wait: 0,
      offroad: false,
      finish: 0,
      steer: 0,
      pace: 24.32 - i * 0.39 + seed() * 0.71,
      pass: (i % 2 ? 1 : -1) * (0.55 + seed() * 3.37),
      skill: seed(),
      watt: 6.55 + 0.166 * (speed - 16),
      handling: 8.25 + (grip - 16) * 0.36,
      ability: 1 + 0.038 * (trick - 16),
    });
  }
  g.p = people[0];
  r.items.forEach((o) => (o.taken = false));
  return g;
}
const rankOf = (g) => 1 + g.people.slice(1).filter((a) => a.finish || a.s > g.p.s + 0.01).length;
function give(g, points, txt, energy = 0, kind = 'points') {
  g.score += points;
  g.p.boost = clamp(g.p.boost + energy, 0, 100);
  g.emit(kind, txt, points);
}
function recover(g, a, manual = false) {
  let r = g.r;
  if (a.loop >= 0) {
    a.s = r.t.loop + 2;
    a.loop = -1;
    a.loopDone = true;
  }
  a.l = 0;
  a.vx = 0;
  a.vy = 0;
  a.y = r.getGround(a.s, 0);
  a.immune = 1.48;
  a.ground = true;
  a.air = 0;
  a.crash = 0;
  a.trick = -1;
  a.landed = [];
  a.boosting = false;
  a.lean = 0;
  a.pump = 0.48;
  a.speed = manual ? 5 : 8;
  if (a === g.p && manual) {
    g.chain = 0;
    g.emit('info', 'De volta à pista', 0);
  }
}
function wipe(g, a, side) {
  if (a.immune || a.crash || a.loop >= 0) return;
  a.crash = 0.94;
  a.speed *= 0.34;
  a.vx = 0;
  a.air = 0;
  a.side = side || 1;
  a.trick = -1;
  a.landed = [];
  a.boosting = false;
  a.ground = true;
  if (a === g.p) {
    g.crashes++;
    g.chain = 0;
    g.emit('crash', 'Queda!', 0);
  }
}
function fly(g, a, vel) {
  a.ground = false;
  a.vy = vel;
  a.launch = a.s;
  a.air = 0.001;
  a.trick = -1;
  a.landed = [];
  if (a === g.p) g.emit('jump', '', 0);
}
function trick(g, a, id) {
  if (a.trick >= 0 || a.ground || a.crash || a.loop >= 0) return;
  a.trick = id;
  a.trickT = 0;
  a.trickDur = trickTimes[id] / a.ability;
  a.next = (id + 1) % 4;
  if (a === g.p) g.emit('trick', stuntNames[id], 0);
}
function landed(g, a) {
  let length = a.s - a.launch;
  if (a === g.p) {
    g.bestJump = max(g.bestJump, length);
    if (a.trick >= 0 && a.trickT / a.trickDur < 0.68) {
      g.emit('miss', 'Manobra incompleta', 0);
      a.speed *= 0.79;
      g.chain = 0;
      a.landed = [];
    } else if (a.trick >= 0) a.landed.push(a.trick);
    let points = a.landed.reduce((sum, id) => sum + trickPoints[id], 0);
    if (points) {
      g.stunts += a.landed.length;
      g.chain = g.chainTime > 0 ? min(4, g.chain + 1) : 1;
      g.chainTime = 9;
      let total = Math.round((points + length * 2) * a.ability * g.chain);
      give(
        g,
        total,
        a.landed.map((k) => stuntNames[k]).join(' + ') + (g.chain > 1 ? '  ×' + g.chain : ''),
        19 * a.landed.length,
        'land'
      );
    } else if (length > 13 && a.trick < 0)
      give(g, Math.round(length * 2), 'Voo de ' + Math.round(length) + ' m', 6, 'land');
    else g.emit('thump', '', 0);
  }
  a.trick = -1;
  a.landed = [];
  a.ground = true;
  a.air = 0;
  a.pump = clamp(abs(a.vy) / 9, 0.34, 1);
  a.vy = 0;
}
function shove(g, a) {
  if (a.cool > 0 || a.crash > 0 || a.loop >= 0 || !a.ground) return;
  let nearest = null,
    best = 4;
  for (let b of g.people) {
    if (a === b || b.finish || b.crash || b.immune || !b.ground || b.loop >= 0) continue;
    let dl = b.l - a.l,
      ds = b.s - a.s;
    let range = Math.hypot(dl, ds);
    if (abs(ds) < 1.91 && abs(dl) < 2.52 && range < best) {
      nearest = b;
      best = range;
    }
  }
  a.side = nearest ? Math.sign(nearest.l - a.l) || 1 : a.lean < 0 ? -1 : 1;
  a.shove = 0.41;
  a.cool = 1.39;
  if (nearest) {
    nearest.vx += a.side * 13;
    nearest.speed *= 0.67;
    nearest.immune = 0.81;
    if (a === g.p) give(g, 90, 'Ombro a ombro', 8, 'shove');
    else if (nearest === g.p) g.emit('hit', 'Tranco!', 0);
  } else if (a === g.p) g.emit('whoosh', '', 0);
}
function aiControl(g, a, dt) {
  const r = g.r;
  let aim = a.pass * 0.83 + sin(a.s * 0.037 + a.i * 8) * 0.91;
  let look = clamp(a.speed * 0.63, 6, 16),
    wd = r.w(a.s + look);
  if (a.s < 18) aim = lerp(a.l, aim, smooth(a.s / 18));
  for (const obstacle of r.rocks) {
    if (!obstacle.high) continue;
    let gap = obstacle.s - a.s;
    if (gap <= -2.2 || gap > look + 5) continue;
    if (abs(aim - obstacle.l) < obstacle.r + 1.36) {
      let dif = aim > obstacle.l ? 1 : -1;
      if (abs(obstacle.l) > wd - 2.52) dif = -Math.sign(obstacle.l);
      aim = obstacle.l + dif * (obstacle.r + 1.39);
    }
  }
  for (const b of g.people) {
    if (b === a || b.crash || b.finish || abs(b.s - a.s) > 7 || abs(b.l - a.l) > 1.28) continue;
    if (b.s >= a.s && a.speed > b.speed - 0.22) aim += a.l > b.l ? 1.4 : -1.4;
  }
  if (r.t.loop && abs(a.s - r.t.loop) < 29) aim = a.i % 3 ? 3.7 : -2.55;
  aim = clamp(aim, 1.11 - wd, wd - 1.11);
  let wish = a.pace + 1.53 * sin(g.time * 0.74 + 3 * a.i) + 1.14 * cos(a.s * 0.021 + a.i);
  wish += clamp((g.p.s - a.s) * 0.068, -1.18, 3.83);
  if (a.s < 64) wish += 2.5;
  if (a.s > 64 && (a.s + 31 * a.i) % 238 < 48) wish += 2.54;
  if (a.ground) {
    a.speed +=
      (wish - a.speed) * 0.9 * (1 - exp(-0.05 * max(a.speed, 1))) * dt +
      max(0, 1 - a.speed / 14) * (6.4 + a.skill * 1.96) * dt;
    if (
      a.cool <= 0 &&
      a.i % 3 === 2 &&
      g.time > 6 &&
      abs(g.p.s - a.s) < 0.76 &&
      abs(g.p.l - a.l) < 1.2 &&
      a.skill > 0.53
    )
      shove(g, a);
  } else if (a.trick < 0 && a.air > 0.136 && a.air < 0.2 && a.landed.length === 0) trick(g, a, a.i % 4);
  return clamp((aim - a.l) * 2.15, -5.7, 5.7);
}
function playerControl(g, a, dt, c) {
  let r = g.r;
  if (c.reset) {
    recover(g, a, true);
    return 0;
  }
  const bend = r.slope(a.s + 5) - r.slope(a.s - 4.5);
  let direction = (c.right ? 1 : 0) - (c.left ? 1 : 0);
  let rough = abs(a.l) > r.w(a.s) + 0.18;
  a.offroad = rough;
  a.boosting = !!c.boost && a.boost > 0.07 && !c.brake && a.wait <= 0;
  if (a.boosting) {
    a.boost = max(0, a.boost - 26 * dt);
    if (a.boost < 0.15) a.wait = 0.85;
  } else a.boost = min(100, a.boost + dt * (a.ground ? 2.45 : 4.33));
  let down = -sin(r.angle(a.s, a.l, 3));
  if (a.ground) {
    const push = a.watt + (c.sprint ? 0.73 : 0),
      resist = 0.01395 + (rough ? 0.013 : 0);
    let accel = push + clamp(down * 11, -3.1, 5.2) - resist * a.speed * a.speed;
    if (a.boosting) accel += 8.78;
    if (c.brake) accel = -12.78 - 5 * min(a.speed / 25, 1);
    a.speed = clamp(a.speed + accel * dt, 0, 36.5);
    if (c.jump) fly(g, a, 5.4 + min(1, a.speed * 0.052) * 0.8 - down * a.speed);
  } else if (a.boosting) a.speed = min(36.5, a.speed + 2.8 * dt);
  if (!a.ground && (c.trick || (c.jump && a.air > 0.03))) {
    let choice = c.special ?? (c.left ? 0 : c.right ? 1 : c.boost ? 3 : a.next);
    trick(g, a, choice);
  }
  if (c.shove && !g.solo) shove(g, a);
  const assist = prefs.help ? 1 : 0;
  let drift = -bend * a.speed * (assist ? 0.65 : 1.03);
  let towardsMiddle = direction === 0 ? -a.l * (assist ? 0.41 : 0.092) : 0;
  return (
    (direction * (a.handling + (c.brake ? 1.41 : 0)) + drift + towardsMiddle) * clamp(a.speed / 7, 0.15, 1)
  );
}
function inLoop(g, a, dt) {
  let r = g.r;
  a.speed = ease(a.speed, 24.5, 1.6, dt);
  a.loop += (dt * a.speed) / (TAU * 8);
  a.dist += a.speed * dt;
  a.l = lerp(-2.55, 2.55, a.loop);
  a.pump = 0;
  a.lean = 0;
  a.yaw = 0;
  a.boosting = false;
  if (a.loop >= 1) {
    a.loop = -1;
    a.loopDone = true;
    a.l = 2.55;
    a.s = r.t.loop + 0.09;
    a.y = r.height(a.s, a.l);
    a.vx = 0;
    a.speed = 32;
    a.immune = 0.55;
    if (a === g.p) give(g, 750, 'Looping perfeito', 57, 'land');
  }
}
function advance(g, a, dt, c) {
  if (a.finish) return;
  const me = a === g.p,
    r = g.r,
    loop = r.t.loop;
  a.immune = max(0, a.immune - dt);
  a.cool = max(0, a.cool - dt);
  a.shove = max(0, a.shove - dt);
  a.wait = max(0, a.wait - dt);
  a.pump = ease(a.pump, 0, 6.9, dt);
  if (a.loop >= 0) {
    inLoop(g, a, dt);
    return;
  }
  if (a.crash > 0) {
    a.crash -= dt;
    a.s += a.speed * dt * 0.61;
    a.y = r.getGround(a.s, a.l);
    a.speed *= exp(-dt * 1.65);
    if (a.crash <= 0) recover(g, a);
    return;
  }
  const goal = me ? playerControl(g, a, dt, c) : aiControl(g, a, dt);
  a.vx = ease(a.vx, goal, a.ground ? 8.4 : 2.57, dt);
  a.l += a.vx * dt;
  let old = a.s;
  let v = a.speed / sqrt(1 + r.slope(a.s) ** 2 * 0.86);
  v *= 1 - 0.058 * clamp(abs(a.vx) / 9);
  a.s += v * dt;
  a.dist += a.speed * dt;
  if ((!me || !c.brake) && a.ground) a.pedal -= (a.speed * 0.51 + 1.63) * dt * (a.boosting ? 1.28 : 1);
  let bend = r.slope(a.s + 4) - r.slope(a.s - 5);
  a.lean = ease(a.lean, clamp(a.vx * 0.087 + bend * 1.56, -1, 1), 7.56, dt);
  a.yaw = ease(a.yaw, atan2(a.vx, max(8, a.speed)) * 0.79, 9.6, dt);
  if (loop && !a.loopDone) {
    if (a.s > loop - 15 && a.s < loop && a.l < 1.02 && a.ground) {
      a.l = lerp(a.l, -2.55, clamp(dt * 5 + smooth((a.s - loop + 10) / 10) * dt * 18));
    }
    if (old < loop && a.s >= loop) {
      if (a.l < 1.12 && (a.ground || a.y - r.height(a.s, a.l) < 1.67)) {
        a.ground = true;
        a.air = 0;
        a.s = loop;
        a.loop = 0;
        a.speed = max(20, a.speed);
        a.lean = 0;
        a.trick = -1;
        a.landed = [];
        a.vx = 0;
        if (me) g.emit('trick', 'Looping', 0);
        return;
      }
      a.loopDone = true;
    }
  }
  let wd = r.w(a.s);
  const wall =
    r.bridge(a.s) || a.s < 13 || a.s > g.L - 44 || r.t.i === 3 || r.sideGrade(a.s, Math.sign(a.l)) < -0.41;
  if (abs(a.l) > wd + (wall ? -0.21 : 3.58)) {
    let sign = Math.sign(a.l);
    if (!wall && a.ground && me && a.speed > 14.8 && !a.immune) wipe(g, a, sign);
    else {
      a.l = sign * (wd - (wall ? 0.25 : -3.27));
      a.vx = -sign * (wall ? 3.5 : 4.81);
      if (!a.immune) {
        a.speed *= wall ? 0.78 : 0.64;
        a.immune = 0.56;
        if (me) g.emit('hit', wall ? 'Barreira' : 'Fora da pista', 0);
      }
    }
  }
  if (a.ground) {
    for (let o of r.ramps)
      if (old <= o.s && a.s > o.s && abs(a.l - o.l) < o.r + 0.07) {
        a.y = r.height(o.s, a.l) + o.h;
        fly(g, a, sin(r.angle(a.s, a.l)) * a.speed + 3.12 + o.h * 2.19 + a.speed * 0.128);
        break;
      }
  }
  let gy = r.getGround(a.s, a.l);
  if (!a.ground) {
    a.air += dt;
    a.vy -= 14.6 * dt;
    a.y += a.vy * dt;
    if (a.trick >= 0) {
      a.trickT += dt;
      if (a.trickT > a.trickDur) {
        a.landed.push(a.trick);
        a.trick = -1;
        if (me) g.emit('link', 'Combo ×' + a.landed.length, 0);
      }
    }
    if (a.y <= gy && a.air > 0.077) landed(g, a);
  }
  if (a.ground) a.y = gy;
  let tilt = a.ground
    ? Math.atan((r.getGround(a.s + 0.54, a.l) - r.getGround(a.s - 0.54, a.l)) / 0.998)
    : Math.atan2(a.vy, max(12, a.speed)) * 0.84;
  if (r.rampHeight(a.s, a.l) > 0 && a.ground && r.rampHeight(a.s + 0.54, a.l) === 0) tilt = a.pitch;
  a.pitch = ease(a.pitch, clamp(tilt, -0.63, 0.47), a.ground ? 14 : 6, dt);
  if (!a.immune)
    for (let o of r.rocks) {
      if (abs(o.s - a.s) > 1.48 || abs(a.l - o.l) > o.r + 0.24) continue;
      if (a.y - gy > 1.24 && !o.tree) continue;
      if ((o.s - a.s) ** 2 + (a.l - o.l) ** 2 < (o.r + 0.27) ** 2) {
        if (me && a.speed > 10) wipe(g, a, Math.sign(a.l - o.l));
        else {
          a.speed *= 0.6;
          a.vx = a.l < o.l ? -6 : 6;
          a.immune = 1;
        }
        break;
      }
    }
  if (me) {
    for (let o of r.items) {
      if (
        o.taken ||
        abs(a.s - o.s) > 1.43 ||
        abs(a.l - o.l) > 1.24 ||
        abs(a.y - r.height(o.s, o.l) - (o.h || 0)) > 1.92
      )
        continue;
      o.taken = true;
      if (o.kind === 'boost') give(g, 25, 'Turbo +35%', 35, 'boost');
      else give(g, 150, 'Bônus', 7, 'bonus');
    }
    if (a.s >= r.checkpoints[g.split]) {
      g.split++;
      g.emit('split', 'Parcial ' + two(g.split) + '  /  ' + timeText(g.time), 0);
    }
  }
  if (a.s >= g.L) {
    a.finish = g.time;
    a.s = g.L;
    if (me) {
      g.done = true;
      g.rank = rankOf(g);
      g.emit('finish', 'Chegada', 0);
    }
  }
}
function step(g, dt, c) {
  if (g.done) return;
  if (g.count > 0) {
    const n = Math.ceil(g.count);
    g.count = max(0, g.count - dt);
    if (n !== Math.ceil(g.count)) g.emit('count', Math.ceil(g.count), 0);
    return;
  }
  g.time += dt;
  g.chainTime -= dt;
  for (let a of g.people) {
    advance(g, a, dt, c);
    if (g.done) return;
  }
  for (let i = 0; i < g.people.length; i++) {
    let a = g.people[i];
    if (a.crash || a.finish || a.loop >= 0) continue;
    for (let b of g.people.slice(i + 1)) {
      if (b.crash || b.finish || b.loop >= 0 || abs(a.s - b.s) > 1.52 || abs(a.y - b.y) > 0.78) continue;
      let d = b.l - a.l;
      if (abs(d) < 0.85) {
        let correction = Math.sign(d || 1) * (0.85 - abs(d)) * 0.27;
        a.l -= correction;
        b.l += correction;
        a.vx -= correction * 0.83;
        b.vx += correction * 0.83;
      }
    }
  }
}
