const held = new Set(),
  touchState = new Map();
let taps = {},
  swipe = null,
  prevTime = 0,
  accumulator = 0,
  drawnAt = -1;
const STEP = 1 / 90;
function clearInputs() {
  held.clear();
  touchState.clear();
  swipe = null;
  taps = {};
  $all('.held').forEach((n) => n.classList.remove('held'));
}
function resetClock() {
  accumulator = 0;
  prevTime = performance.now();
}
function input() {
  const c = { ...taps };
  taps = {};
  for (let code of held) c[code] = true;
  for (let item of touchState.values()) if (item.act) c[item.act] = true;
  return c;
}
const codes = {
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
  ArrowUp: 'sprint',
  KeyW: 'sprint',
  ArrowDown: 'brake',
  KeyS: 'brake',
  ShiftLeft: 'boost',
  ShiftRight: 'boost',
};
const presses = { KeyZ: 'shove', KeyX: 'trick', Space: 'jump', KeyR: 'reset' };
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || queued) return;
  const k = e.code;
  if (k === 'Tab') return;
  if (['Space', 'Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(k))
    e.preventDefault();
  if (e.repeat) return;
  audio.on();
  if (k === 'Escape' || (k === 'KeyP' && (screen === 'pause' || screen === 'race'))) {
    back();
    return;
  }
  if (
    k === 'Enter' &&
    document.activeElement?.matches('button:focus-visible') &&
    document.activeElement.getClientRects().length
  ) {
    document.activeElement.click();
    return;
  }
  if (modal) {
    if (k === 'Enter')
      act(modal === 'results' ? (cup ? (cup.stage === 3 ? 'newcup' : 'nextstage') : 'restart') : 'close');
    return;
  }
  if (screen === 'home') {
    if (k === 'Enter' || k === 'Space') act('play');
    return;
  }
  if (screens.includes(screen)) {
    if (k === 'Enter' || k === 'Space') act('continue');
    if (k === 'ArrowLeft' || k === 'KeyA') act('prev');
    if (k === 'ArrowRight' || k === 'KeyD') act('next');
    if (screen === 'track' && (k === 'ArrowUp' || k === 'ArrowDown'))
      act(k === 'ArrowUp' ? 'mode-prev' : 'mode-next');
    return;
  }
  if (screen !== 'race') return;
  if (codes[k]) held.add(codes[k]);
  else if (presses[k]) taps[presses[k]] = true;
  else if (k === 'KeyC') act('cam');
  else if (k === 'KeyM') act('sound');
  else if (/^Digit[1-4]$/.test(k)) {
    taps.trick = true;
    taps.special = +k.slice(-1) - 1;
  }
});
document.addEventListener('keyup', (e) => held.delete(codes[e.code]));
document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-act]');
  if (button) {
    let id = button.dataset.act;
    button.blur();
    act(id);
  } else if (e.target === $('#overlay') && modal !== 'results') back();
});
document.addEventListener('pointerdown', (e) => {
  if (queued) return;
  let btn = e.target.closest('[data-hold],[data-tap]');
  if (btn && screen === 'race') {
    e.preventDefault();
    audio.on();
    const { hold, tap } = btn.dataset;
    if (tap) taps[tap] = true;
    if (hold) taps[hold] = true;
    btn.setPointerCapture(e.pointerId);
    btn.classList.add('held');
    touchState.set(e.pointerId, { btn, act: hold });
    return;
  }
  if (e.target === surface && !modal && screens.includes(screen)) {
    surface.setPointerCapture(e.pointerId);
    swipe = { id: e.pointerId, x: e.clientX, start: drag };
  }
});
document.addEventListener('pointermove', (e) => {
  if (swipe?.id === e.pointerId && screen !== 'track') drag = swipe.start + (e.clientX - swipe.x) * 0.012;
  const old = touchState.get(e.pointerId);
  if (!old || !['left', 'right'].includes(old.act)) return;
  const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-hold]');
  if (b && b !== old.btn && ['left', 'right'].includes(b.dataset.hold)) {
    old.btn.classList.remove('held');
    b.classList.add('held');
    touchState.set(e.pointerId, { btn: b, act: b.dataset.hold });
  }
});
function release(e) {
  const t = touchState.get(e.pointerId);
  touchState.delete(e.pointerId);
  if (t && ![...touchState.values()].some((i) => i.btn === t.btn)) t.btn.classList.remove('held');
  if (swipe?.id === e.pointerId) {
    let dx = e.clientX - swipe.x;
    swipe = null;
    if (screen === 'track' && abs(dx) > 52 && e.type === 'pointerup') act(dx > 0 ? 'prev' : 'next');
  }
}
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
  document.addEventListener(event, release);
window.addEventListener('blur', () => {
  clearInputs();
  pauseGame();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInputs();
    pauseGame();
    audio.update();
  }
  resetClock();
});
document.addEventListener('fullscreenchange', () => {
  resize();
  if (modal === 'settings') settings();
});
function radar(g) {
  let map = $('#map'),
    c = map.getContext('2d');
  c.clearRect(0, 0, 170, 550);
  const xx = (s) => 84 + g.r.x(s) * 1.43,
    yy = (s) => 525 - 496 * clamp(s / g.L);
  c.lineJoin = c.lineCap = 'round';
  function line(end, w, col) {
    c.beginPath();
    c.moveTo(xx(0), yy(0));
    for (let s = 8; s < end; s += 8) c.lineTo(xx(s), yy(s));
    c.lineTo(xx(end), yy(end));
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
  line(g.L, 16, '#131423df');
  line(g.L, 5, '#dddde9');
  line(g.p.s, 6, '#ffef35');
  for (let m = 0; m < 4; m++)
    for (let n = 0; n < 3; n++) {
      c.fillStyle = (m + n) % 2 ? '#212334' : '#fff';
      c.fillRect(xx(g.L) + m * 8, yy(g.L) - 23 + n * 8, 8, 8);
    }
  for (let j = g.people.length - 1; j >= 0; j--) {
    let a = g.people[j];
    c.fillStyle = j ? '#ff6a51' : '#ffef35';
    c.strokeStyle = '#0b1022';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(xx(a.s) + a.l * 0.8, yy(a.s), j ? 6 : 12, 0, TAU);
    c.fill();
    c.stroke();
  }
}
function pop(id) {
  const el = $(id);
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}
function raceEvent(kind, text, points) {
  if (!race) return;
  audio.sound(kind, text);
  if (kind === 'count') {
    label('#count', text || 'VAI!');
    pop('#count');
    return;
  }
  if (kind === 'finish' || kind === 'jump' || kind === 'whoosh') return;
  if (kind === 'hit' || kind === 'crash') race.view.vibe = 0.15;
  if (kind === 'thump' || kind === 'land') {
    race.view.vibe = 0.061;
    puff(race, 0.37, 0, 11);
  }
  if (kind === 'bonus' || kind === 'boost' || kind === 'land') puff(race, 0.1, kind === 'boost' ? 1 : 2, 11);
  if (!text) return;
  if (noticeHold > 0 && (kind === 'boost' || kind === 'bonus')) return;
  noticeTimer = kind === 'land' ? 1.75 : kind === 'link' ? 0.58 : 1.19;
  if (kind === 'land') noticeHold = 0.9;
  label('#status span', text);
  label('#status div', points ? '+' + scoreText(points) + ' pts' : '');
  pop('#status');
}
function hud(g, dt) {
  let a = g.p,
    t = g.time;
  noticeTimer -= dt;
  noticeHold -= dt;
  show('#count', g.count > 0 || t < 0.74);
  show('#status', noticeTimer > 0 && t > 0);
  $('#guide').style.opacity = t > 6 ? '0' : '1';
  $('#speedfx').classList.toggle('on', a.boosting && a.speed > 19);
  label('#place', g.solo ? Math.floor((a.s / g.L) * 100) + '%' : rankOf(g) + 'º');
  label('#grid', g.solo ? '' : '/10');
  let meters = Math.round(g.L - a.s);
  label('#remain', meters >= 1000 ? (meters / 1000).toFixed(2).replace('.', ',') + ' km' : meters + ' m');
  $('#roadbar span').style.width = (100 * a.s) / g.L + '%';
  label('#timer', timeText(t));
  label('#points', String(g.score).padStart(6, '0'));
  label('#speed', Math.round(a.speed * 3.6));
  const jump = $('[data-tap="jump"]');
  jump.classList.toggle('trick', !a.ground);
  label('[data-tap="jump"] span', a.ground ? 'Saltar' : 'Manobra');
  show('[data-tap="shove"]', !g.solo);
  let k = 0;
  for (let b of $('#battery').children) {
    b.classList.toggle('full', a.boost > k * 10);
    b.classList.toggle('hot', a.boosting);
    k++;
  }
  let note = '';
  if (g.count > 0) note = touch ? 'Pedalada automática' : modes[prefs.mode];
  else if (!a.ground && a.trick < 0) note = touch ? 'Toque em Manobra' : 'X  •  Manobra';
  else if (a.offroad) note = 'Volte à trilha';
  else if (g.r.t.loop && g.r.t.loop - a.s < 85 && g.r.t.loop - a.s > 13)
    note = 'Looping  •  Centro ou esquerda';
  else if (g.r.ramps.some((o) => o.s - a.s < 34 && o.s - a.s > 9)) note = 'Rampa à frente';
  else if (a.boosting) note = 'Turbo';
  else if (meters < 150) note = 'Reta final';
  label('#notes', note);
  if (!g.nextMap || g.nextMap < t) {
    radar(g);
    g.nextMap = t + 0.064;
  }
}
function frame(now) {
  let elapsed = max(0, (now - prevTime) / 1000);
  prevTime = now;
  let dt = min(0.12, elapsed);
  clock += dt;
  if (!queued && !document.hidden) {
    if (screen === 'race') {
      adaptiveScale(elapsed);
      accumulator += dt;
      while (accumulator >= STEP && !race.done) {
        step(race, STEP, input());
        accumulator -= STEP;
      }
      paintRace(race, dt);
      hud(race, dt);
      drawScene();
      if (race.done) finishGame();
    } else if (screen === 'pause' || screen === 'results') {
      if (now - drawnAt > 185) {
        drawScene();
        drawnAt = now;
      }
    } else {
      if (screen === 'track') trackPreview(clock);
      else previewFrame(clock);
      drawScene();
    }
    audio.update();
  }
  requestAnimationFrame(frame);
}
async function boot() {
  try {
    setup();
    for (let n of $all('[data-icon]')) n.innerHTML = icon(n.dataset.icon);
    $('#battery').innerHTML = '<b></b>'.repeat(10);
    changeScreen('home');
    await Promise.all([
      document.fonts.load('italic 800 120px BarlowC'),
      document.fonts.load('700 32px Barlow'),
      document.fonts.load('600 30px Teko'),
    ]).catch(() => {});
    drawBrand();
    if (!dome.material.uniforms.pano.value.image)
      await new Promise((resolve) => {
        const img = new Image();
        img.onload = img.onerror = resolve;
        img.src = SKY[0];
      });
    previewFrame(0);
    drawScene();
    show('#loading', false);
    resetClock();
    requestAnimationFrame(frame);
  } catch (e) {
    console.error(e);
    show('#failure', true);
  }
}
boot();
