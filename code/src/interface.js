const icons = {
  back: 'M20 12H4m7-7-7 7 7 7',
  left: 'M16 4 8 12l8 8',
  right: 'M8 4l8 8-8 8',
  fast: 'm4 5 7 7-7 7m9-14 7 7-7 7',
  rotate: 'M18 5l3 3-3 3M3 12C3 6 13 5 20 8M6 19l-3-3 3-3m15-1c0 6-10 7-17 4',
  pad: 'M8 5h8c3 0 4 1 5 6s2 8-1 8c-2 0-4-4-5-4H9c-1 0-3 4-5 4-3 0-2-3-1-8s2-6 5-6zm0 3v5m-2.5-2.5h5M16 9h.2m2 3h.2',
  bolt: 'M13 2 4 14h7l-1 8 10-13h-7z',
  jump: 'M4 19h16M12 15V3M5 10l7-7 7 7',
  brake: 'M4 6C-1 13 4 22 12 22s13-9 8-16M7 6v10m10-10v10M3 2h18',
  shove: 'm3 16 4-8 7 0 2 3h5l-1 5h-7l-2-3-2 6H3Zm18-9-2-3m-1 4-3-4',
  cam: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 0-8 0 4 4 0 1 0 8 0',
  pause: 'M8 5h1v14H8zM15 5h1v14h-1z',
  close: 'M5 5l14 14M5 19 19 5',
  audio: 'M3 9h4l5-5v16l-5-5H3Zm12-1q4 4 0 8m3-11q7 7 0 14',
  mute: 'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  settings: 'M3 6h11m5 0h2M3 12h2m5 0h11M3 18h9m5 0h4M17 4v4M8 10v4m6 2v4',
  cup: 'M6 3h12v5a6 7 0 0 1-12 0V3zM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 4v5m-5 1h10',
  flag: 'M5 22V3q4-3 8 0t8 0v10q-4 3-8 0t-8 0',
};
const icon = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[k] + '"/></svg>';
const ico = (k) => '<i data-icon="' + k + '">' + icon(k) + '</i>';
const square = (key, act, label) =>
  '<button class="square ' +
  (act === 'close' ? 'close' : '') +
  '" data-act="' +
  act +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  ico(key) +
  '</button>';
function drawBrand() {
  const c = $('#brand').getContext('2d'),
    r = rng(2003);
  c.clearRect(0, 0, 1080, 734);
  c.save();
  c.transform(1, 0, -0.055, 1, 44, 0);
  function type(text, x, b, w, h, ink) {
    c.save();
    c.font = 'italic 800 380px BarlowC, Arial';
    const measured = c.measureText(text);
    c.translate(x, b);
    c.scale(w / measured.width, h / (measured.actualBoundingBoxAscent || 265));
    c.lineJoin = 'round';
    c.strokeStyle = '#0f1020';
    c.lineWidth = 30;
    c.strokeText(text, 0, 15);
    c.strokeText(text, 0, 0);
    c.strokeStyle = ink;
    c.fillStyle = ink;
    c.lineWidth = 3;
    c.strokeText(text, 0, 0);
    c.fillText(text, 0, 0);
    c.restore();
  }
  const white = '#fffcf2',
    gold = '#ffeb26';
  let polygon = (pts, fill) => {
    c.beginPath();
    for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  polygon([87, 240, 969, 175, 884, 542, 57, 560], '#101020');
  type('RIDGE', 132, 306, 830, 257, white);
  type('RUSH', 110, 583, 839, 263, gold);
  for (let k = 0; k < 3; k++) {
    let v = k * 43;
    polygon(
      [6 + v * 0.27, 159 + v, 169 - v * 0.13, 146 + v, 160 - v * 0.13, 177 + v, 24 + v * 0.27, 172 + v],
      white
    );
    polygon(
      [v * 0.11, 431 + v, 133 - v * 0.13, 421 + v, 130 - v * 0.14, 453 + v, 13 + v * 0.11, 442 + v],
      gold
    );
  }
  c.save();
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1290; i++) {
    let x = 100 + r() * 853,
      y = 38 + r() * 539;
    c.globalAlpha = 0.04 + r() * 0.63;
    c.fillStyle = '#000';
    c.fillRect(x, y, r() ** 3 * 9 + 1, r() * 3.8 + 0.44);
  }
  for (let j = 0; j < 22; j++) {
    let x = 7 + r() * 890,
      y = 52 + r() * 513;
    polygon([x, y, x + 50 + r() * 112, y - r() * 19, x + 14, y + 4], '#000');
  }
  c.restore();
  c.fillStyle = white;
  c.font = '700 47px Barlow,Arial';
  c.textAlign = 'center';
  let x = 191;
  for (let letter of 'DOWNHILL RACING') {
    c.fillText(letter, x, 678);
    x += 41;
  }
  for (let j = 0; j < 3; j++) {
    let x = 830 + j * 35;
    polygon([x, 642, x + 24, 642, x + 5, 676, x - 19, 676], gold);
  }
  c.restore();
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 144;
  let ctx = canvas.getContext('2d'),
    im = ctx.createImageData(144, 144);
  for (let j = 0; j < im.data.length; j += 4) {
    let v = r() * 255;
    im.data.set([v, v, v, 255], j);
  }
  ctx.putImageData(im, 0, 0);
  $('#grain').style.backgroundImage = 'url(' + canvas.toDataURL() + ')';
}
const show = (sel, value) => ($(sel).hidden = !value);
const label = (sel, text) => {
  let n = $(sel);
  text = String(text);
  if (n.textContent !== text) n.textContent = text;
};
const screens = ['driver', 'bike', 'track'],
  fields = ['Piloto', 'Bike', 'Pista'],
  catalog = [drivers, bikes, tracks];
let modal = '',
  lastModal = '',
  cup = null,
  queued = false,
  noticeTimer = 0,
  noticeHold = 0;
const primary = (text, act) =>
  '<button class="stripe primary" data-act="' + act + '"><span>' + text + '</span>' + ico('fast') + '</button>';
const minor = (text, act) =>
  '<button class="stripe minor" data-act="' + act + '"><span>' + text + '</span></button>';
function utilities() {
  $('#utilities').innerHTML =
    square(prefs.sound ? 'audio' : 'mute', 'sound', prefs.sound ? 'Desligar efeitos' : 'Ligar efeitos') +
    (document.fullscreenEnabled || document.webkitFullscreenEnabled
      ? square('full', 'full', 'Tela cheia')
      : '') +
    square('settings', 'settings', 'Opções');
}
function changeScreen(id) {
  screen = id;
  document.body.dataset.screen = id;
  show('#menu', id === 'home' || screens.includes(id));
  show('#home', id === 'home');
  show('#garage', screens.includes(id));
  show('#hud', id === 'race' || id === 'pause');
  $('#speedfx').classList.remove('on');
  utilities();
  if (screens.includes(id)) garage();
  if (id === 'home' || id === 'driver' || id === 'bike') {
    if (level) {
      removeTree(level.root);
      level = null;
    }
    showroom();
  } else if (id === 'track') {
    clearStage();
    newLevel(prefs.track);
  }
}
function garage() {
  const j = screens.indexOf(screen),
    k = prefs[screen],
    o = catalog[j][k];
  $('#steps').innerHTML = screens
    .map(
      (s, i) =>
        '<button class="tab ' +
        (j === i ? 'active' : '') +
        '" data-act="to-' +
        s +
        '"><span>0' +
        (i + 1) +
        '</span>' +
        fields[i] +
        '</button>'
    )
    .join('');
  const stat = (s, n) =>
    '<div class="stat"><span>' +
    s +
    '</span><div class="meter">' +
    Array.from({ length: 10 }, (_, i) => '<i class="' + (i < n ? 'lit' : '') + '"></i>').join('') +
    '</div><b>' +
    n +
    '</b></div>';
  const over =
    j === 0 ? 'Piloto  ' + two(k + 1) + ' / 10' : j === 1 ? 'Bike  ' + two(k + 1) + ' / 06' : o.place;
  const info =
    j === 0
      ? ['#' + two(o.no), o.place, o.type]
      : j === 1
        ? [o.metal, 'Suspensão dupla']
        : [o.type, (o.length / 1000).toFixed(2).replace('.', ',') + ' km', '↓ ' + route(o).drop + ' m'];
  let txt =
    '<div class="overline">' +
    over +
    '</div><h2>' +
    o.name +
    '</h2><div class="badges"><b>' +
    info[0] +
    '</b><span>' +
    info.slice(1).join(' • ') +
    '</span></div>';
  const arrow = (s, act) =>
    '<button aria-label="' +
    (s < 0 ? 'Anterior' : 'Próximo') +
    '" class="change" data-act="' +
    act +
    '">' +
    ico(s < 0 ? 'left' : 'right') +
    '</button>';
  if (j < 2)
    txt +=
      '<div class="stats">' +
      stat('Velocidade', o.speed) +
      stat('Controle', o.grip) +
      stat('Manobras', o.trick) +
      '</div>';
  if (j === 1)
    txt +=
      '<div class="colors">' +
      paints
        .map(
          (color, i) =>
            '<button aria-label="' +
            ['Pintura original', 'Vermelho', 'Amarelo', 'Verde', 'Azul', 'Branco', 'Preto'][i] +
            '" class="paint ' +
            (i === prefs.paint ? 'chosen' : '') +
            '" data-act="paint-' +
            i +
            '" style="--swatch:' +
            (i ? hex(color) : 'linear-gradient(115deg,' + hex(o.main) + ' 50%,' + hex(o.trim) + ' 51%)') +
            '"></button>'
        )
        .join('') +
      '</div>';
  if (j === 2) {
    txt +=
      '<p class="description">' +
      o.about +
      '</p><div class="chooseMode">' +
      arrow(-1, 'mode-prev') +
      '<button data-act="mode-next" class="modeName">' +
      modes[prefs.mode] +
      '</button>' +
      arrow(1, 'mode-next') +
      '</div><div class="rule">' +
      rules[prefs.mode] +
      '</div>';
  }
  txt +=
    '<div class="pager">' +
    arrow(-1, 'prev') +
    '<div class="dots">' +
    catalog[j]
      .map(
        (p, i) =>
          '<button data-act="select-' +
          i +
          '" aria-label="' +
          p.name +
          '" class="dot ' +
          (i === k ? 'active' : '') +
          '"></button>'
      )
      .join('') +
    '</div>' +
    arrow(1, 'next') +
    '</div>';
  txt += primary(['Escolher bike', 'Escolher pista', 'Largar'][j], 'continue');
  $('#data').innerHTML = '<section>' + txt + '</section>';
}
function switchChoice(dir, to) {
  const n = catalog[screens.indexOf(screen)].length;
  prefs[screen] = to ?? (prefs[screen] + dir + n) % n;
  if (screen === 'bike') prefs.paint = 0;
  save();
  changeScreen(screen);
}
function sheet(id, title, html, close = true) {
  if (modal && id !== modal) lastModal = modal;
  modal = id;
  show('#overlay', true);
  $('#sheet').innerHTML = (close ? square('close', 'close', 'Fechar') : '') + '<h2>' + title + '</h2>' + html;
  $('#sheet').scrollTop = 0;
}
function dismiss(force = false) {
  let prev = lastModal;
  modal = '';
  lastModal = '';
  show('#overlay', false);
  if (!force && screen === 'pause' && prev === 'pause') pauseSheet();
}
function instructions() {
  const row = (a, b) => '<div class="keyrow"><span>' + a + '</span><b>' + b + '</b></div>';
  sheet(
    'controls',
    'Como <em>jogar</em>',
    '<p>A bike pedala sozinha. Desvie das pedras, pegue os raios verdes para recuperar turbo e colete estrelas para marcar pontos.</p>' +
      (touch
        ? row('Virar e frear', 'Setas e Freio') +
          row('Acelerar', 'Segure Turbo') +
          row('Saltar', 'Toque em Saltar') +
          row('Manobra', 'Toque de novo no ar') +
          (!isSolo() ? row('Disputar espaço', 'Tranco perto de um rival') : '')
        : row('Virar • pedalar forte', '← → ou A D • ↑ ou W') +
          row('Frear • turbo', '↓ ou S • Shift') +
          row('Saltar • manobra no ar', 'Espaço • X') +
          (!isSolo() ? row('Disputar espaço', 'Z perto de um rival') : '') +
          row('Câmera • pausa • voltar à pista', 'C • Esc • R')) +
      '<p>Faça a manobra cedo para completá-la antes de tocar o chão. Em rampas, a bike salta sozinha. Combine direção ou turbo com a manobra para escolher o movimento.</p><div class="actionRow">' +
      primary('Entendi', 'close') +
      '</div>'
  );
}
function settings() {
  let item = (t, x, id) =>
    '<button class="option" data-act="' + id + '"><span>' + t + '</span><b>' + x + ' ›</b></button>';
  const yes = (b) => (b ? 'Ligado' : 'Desligado');
  sheet(
    'settings',
    'Opções',
    item('Qualidade gráfica', ['Automática', 'Leve', 'Alta'][prefs.quality], 'quality') +
      item('Câmera', ['Próxima', 'Aberta'][prefs.camera], 'cam') +
      item('Auxílio nas curvas', yes(prefs.help), 'help') +
      item('Som do jogo', yes(prefs.sound), 'sound') +
      item('Música', prefs.music ? 'Ligada' : 'Desligada', 'music') +
      (!pageTouch() ? item('Controles na tela', yes(prefs.touch), 'touch') : '') +
      (document.fullscreenEnabled || document.webkitFullscreenEnabled
        ? item(
            'Tela cheia',
            document.fullscreenElement || document.webkitFullscreenElement ? 'Sair' : 'Ativar',
            'full'
          )
        : '') +
      '<div class="actionRow">' +
      primary('Pronto', 'close') +
      '</div>'
  );
}
function records() {
  let html = '<table><tr><th>Pista</th><th>Tempo</th><th>Pontos</th><th>Vitórias</th></tr>';
  for (let t of tracks) {
    const row = prefs.records[t.i] || {};
    html +=
      '<tr><td>' +
      t.name +
      '</td><td>' +
      timeText(row.time) +
      '</td><td>' +
      scoreText(row.score || 0) +
      '</td><td>' +
      (row.wins || 0) +
      '</td></tr>';
  }
  html +=
    '</table><p>Copas vencidas  •  ' +
    prefs.cups +
    '</p><p>Melhores marcas de todas as modalidades neste navegador.</p>';
  sheet('records', 'Recordes', html);
}
function pauseSheet() {
  sheet(
    'pause',
    'Pausa',
    '<p>' +
      race.r.t.name +
      ' • ' +
      modes[prefs.mode] +
      ' • ' +
      timeText(race.time) +
      '</p><div class="compact">' +
      primary('Continuar', 'resume') +
      minor('Reiniciar prova', 'restart') +
      minor('Opções', 'settings') +
      minor('Como jogar', 'controls') +
      minor('Voltar ao menu', 'home') +
      '</div>',
    false
  );
}
function pauseGame() {
  if (!race || screen !== 'race' || race.done) return;
  clearInputs();
  changeScreen('pause');
  pauseSheet();
  audio.update();
}
function resume() {
  if (screen !== 'pause') return;
  dismiss(true);
  changeScreen('race');
  clearInputs();
  resetClock();
}
function finishGame() {
  const g = race,
    i = g.r.t.i;
  if (screen === 'results') return;
  clearInputs();
  changeScreen('results');
  const us = drivers[prefs.driver],
    entry = prefs.records[i] || { wins: 0, score: 0 };
  let best = !entry.time || entry.time > g.time,
    bestPts = g.score > entry.score;
  if (best) entry.time = g.time;
  if (bestPts) entry.score = g.score;
  if (g.rank === 1 && !g.solo) entry.wins++;
  prefs.records[i] = entry;
  const free = prefs.mode === 3;
  let headline = g.solo
    ? free
      ? scoreText(g.score) + ' pontos'
      : timeText(g.time)
    : g.rank === 1
      ? 'Vitória!'
      : g.rank + 'º lugar';
  let ranks = g.people.slice().sort((a, b) => (a.finish || 1e6 - a.s) - (b.finish || 1e6 - b.s));
  let names = ranks.map((a) => a.d.i),
    more = false;
  if (cup) {
    const places = [20, 16, 13, 11, 9, 7, 5, 3, 2, 1];
    names.forEach((d, place) => {
      cup.points[d] += places[place];
    });
    names.sort((a, b) => cup.points[b] - cup.points[a]);
    more = cup.stage < 3;
    if (!more) {
      headline = names[0] === us.i ? 'Copa conquistada!' : names.indexOf(us.i) + 1 + 'º na copa';
      if (names[0] === us.i) prefs.cups++;
    }
  }
  save();
  let detail =
    (best ? 'Novo recorde de tempo' : '') +
    (best && bestPts ? ' • ' : '') +
    (bestPts ? 'Recorde de pontos' : '');
  let stat = (name, val) => '<div><span>' + name + '</span><b>' + val + '</b></div>';
  let txt =
    '<p>' +
    g.r.t.name +
    ' • ' +
    (cup ? 'Etapa ' + (cup.stage + 1) + '/4 • ' + g.rank + 'º nesta prova' : modes[prefs.mode]) +
    '</p>' +
    '<div class="result-grid">' +
    stat('Tempo', timeText(g.time)) +
    stat('Pontos', scoreText(g.score)) +
    stat('Manobras', g.stunts) +
    '</div>';
  if (detail) txt += '<p class="record">' + detail + '</p>';
  txt +=
    '<div class="actionRow">' +
    primary(
      more ? 'Próxima etapa' : cup ? 'Nova copa' : 'Correr de novo',
      more ? 'nextstage' : cup ? 'newcup' : 'restart'
    ) +
    minor('Menu', 'home') +
    '</div>';
  if (!g.solo) {
    txt +=
      '<p>' + (cup ? 'Classificação da copa' : 'Classificação na chegada') + '</p><table class="resultlist">';
    for (let [j, id] of names.entries()) {
      let a = ranks.find((r) => r.d.i === id);
      txt +=
        '<tr class="' +
        (us.i === id ? 'active' : '') +
        '"><td>' +
        two(j + 1) +
        '  •  ' +
        drivers[id].name +
        (us.i === id ? '  (você)' : '') +
        '</td><td>' +
        (cup ? cup.points[id] + ' pts' : a.finish ? timeText(a.finish) : Math.floor((a.s / g.L) * 100) + '%') +
        '</td></tr>';
    }
    txt += '</table>';
  } else
    txt += '<p>Maior salto • ' + Math.round(g.bestJump) + ' m &nbsp; / &nbsp; Quedas • ' + g.crashes + '</p>';
  sheet('results', headline, txt, false);
}
function clearRace() {
  if (race) {
    removeTree(race.root);
    race = null;
  }
}
function startGame(what) {
  if (queued) return;
  if (what === 'new')
    cup = prefs.mode === 2 ? { stage: 0, start: prefs.track, points: new Array(10).fill(0) } : null;
  if (what === 'next') cup.stage++;
  let tid = cup ? (cup.start + cup.stage) % 4 : prefs.track;
  queued = true;
  clearInputs();
  dismiss(true);
  show('#loading', true);
  show('#hud', false);
  label('#loading span', tracks[tid].name + ' • ' + modes[prefs.mode]);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      try {
        clearStage();
        clearRace();
        newLevel(tid);
        race = simulation(level.r, drivers[prefs.driver], bikes[prefs.bike], isSolo(), raceEvent);
        changeScreen('race');
        noticeTimer = 0;
        noticeHold = 0;
        setupRace(race);
        hud(race, 0);
        drawScene();
        show('#loading', false);
        resetClock();
      } catch (e) {
        console.error(e);
        show('#failure', true);
      }
      queued = false;
    })
  );
}
function goHome() {
  clearInputs();
  dismiss(true);
  clearRace();
  cup = null;
  changeScreen('home');
}
function back() {
  if (modal === 'results') {
    goHome();
    return;
  }
  if (modal === 'pause') {
    resume();
    return;
  }
  if (modal) {
    dismiss();
    return;
  }
  if (screen === 'race') {
    pauseGame();
    return;
  }
  if (screens.includes(screen)) changeScreen(screens[screens.indexOf(screen) - 1] || 'home');
}
async function full() {
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen?.() || document.webkitExitFullscreen?.());
    else {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else el.webkitRequestFullscreen?.();
    }
  } catch (e) {
    if (modal === 'settings') label('[data-act="full"] b', 'Indisponível');
  }
  resize();
}
function act(id) {
  if (queued) return;
  audio.on();
  if (id !== 'pause' && id !== 'sound') audio.sound('click');
  if (id.startsWith('to-')) return changeScreen(id.slice(3));
  if (id.startsWith('select-')) return switchChoice(0, +id.slice(7));
  if (id.startsWith('paint-')) {
    prefs.paint = +id.slice(6);
    save();
    return changeScreen('bike');
  }
  if (id === 'mode-next' || id === 'mode-prev') {
    prefs.mode = (prefs.mode + (id === 'mode-prev' ? 3 : 1)) % 4;
    save();
    return garage();
  }
  switch (id) {
    case 'play':
      changeScreen('driver');
      return;
    case 'back':
    case 'close':
      back();
      return;
    case 'prev':
    case 'next':
      switchChoice(id === 'prev' ? -1 : 1);
      return;
    case 'continue':
      if (screen === 'track') startGame('new');
      else changeScreen(screens[screens.indexOf(screen) + 1]);
      return;
    case 'controls':
      instructions();
      return;
    case 'records':
      records();
      return;
    case 'settings':
      settings();
      return;
    case 'full':
      full();
      return;
    case 'pause':
      pauseGame();
      return;
    case 'resume':
      resume();
      return;
    case 'restart':
      startGame('same');
      return;
    case 'nextstage':
      startGame('next');
      return;
    case 'newcup':
      startGame('new');
      return;
    case 'home':
      goHome();
      return;
    case 'quality':
      prefs.quality = (prefs.quality + 1) % 3;
      adaptive = 1;
      break;
    case 'help':
      prefs.help = 1 - prefs.help;
      break;
    case 'touch':
    case 'sound':
    case 'music':
      prefs[id] = !prefs[id];
      audio.sync();
      break;
    case 'cam':
      prefs.camera = 1 - prefs.camera;
      break;
    default:
      return;
  }
  save();
  resize();
  utilities();
  if (modal === 'settings') settings();
}
