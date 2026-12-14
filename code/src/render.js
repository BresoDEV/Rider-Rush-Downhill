const surface = $('#view');
let renderer, scene, camera, dome, sun, light, edge, fill;
let screen = 'home',
  stage = null,
  level = null,
  race = null,
  display = null;
let aspect = 1,
  portrait = false,
  touch = false,
  clock = 0,
  drag = 0,
  adaptive = 1,
  frameCost = 0,
  qualityTime = 0;
const skyMaps = new Map();
function setup() {
  renderer = new T.WebGLRenderer({
    canvas: surface,
    antialias: !pageTouch(),
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.setPixelRatio(1);
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(62, 1, 0.048, 420);
  dome = mesh(
    scene,
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { pano: { value: null }, turn: { value: 0 }, lens: { value: new T.Vector2() } },
      vertexShader: `varying vec2 xy;
   void main(){xy=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `uniform sampler2D pano; uniform float turn; uniform vec2 lens;
   varying vec2 xy;
   void main(){
    vec3 d=vec3(xy*lens,-1.)*mat3(viewMatrix);
    float u=atan(d.x,-d.z)*.159154943+.5+turn*.159154943;
    float h=d.y/max(.01,length(d.xz));
    gl_FragColor=texture2D(pano,vec2(fract(u),clamp((h+.91)/2.36,.001,.999)));
   }`,
    })
  );
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  light = new T.HemisphereLight(0xf9f4ff, 0xfad6de, 1.57);
  sun = new T.DirectionalLight(0xffe5c5, 2.04);
  sun.position.set(-4, 7, 3);
  edge = new T.DirectionalLight(0xffad65, 3.05);
  edge.position.set(3, 2, -4);
  fill = new T.DirectionalLight(0x9cc9ff, 1);
  fill.position.set(3, 2, 2);
  scene.add(light, sun, edge, fill);
  resize();
  window.addEventListener('resize', resize);
  surface.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (race) pauseGame();
    $('#failure').hidden = false;
  });
  surface.addEventListener('webglcontextrestored', () => {
    $('#failure').hidden = true;
    resize();
  });
}
function resize() {
  let w = innerWidth,
    h = innerHeight;
  aspect = w / max(1, h);
  portrait = aspect < 0.94;
  touch = pageTouch() || prefs.touch;
  document.body.classList.toggle('touch', touch);
  let scale = min(
    devicePixelRatio || 1,
    2,
    sqrt((prefs.quality === 2 ? 2450000 : prefs.quality === 1 ? 440000 : touch ? 920000 : 1760000) / (w * h))
  );
  if (!prefs.quality) scale *= adaptive;
  renderer.setSize(max(1, Math.round(w * scale)), max(1, Math.round(h * scale)), false);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}
function adaptiveScale(dt) {
  if (!race || screen !== 'race' || prefs.quality || dt > 0.3) return;
  frameCost = frameCost ? lerp(frameCost, dt, 0.06) : dt;
  qualityTime += dt;
  if (qualityTime > 2) {
    qualityTime = 0;
    let prev = adaptive;
    if (frameCost > 0.034) adaptive = max(0.62, adaptive - 0.12);
    if (frameCost < 0.019) adaptive = min(1, adaptive + 0.06);
    if (prev !== adaptive) resize();
  }
}
function skyline(i, inMenu = false) {
  if (!skyMaps.has(i)) {
    let tex = new T.TextureLoader().load(SKY[i]);
    tex.wrapS = T.RepeatWrapping;
    tex.minFilter = T.LinearFilter;
    tex.generateMipmaps = false;
    skyMaps.set(i, tex);
    if (skyMaps.size > 2) {
      const k = skyMaps.keys().next().value;
      skyMaps.get(k).dispose();
      skyMaps.delete(k);
    }
  }
  dome.material.uniforms.pano.value = skyMaps.get(i);
  dome.material.uniforms.turn.value = 0;
  const night = i === 3;
  scene.fog = inMenu ? null : new T.FogExp2(tracks[i].fog, [0.009, 0.013, 0.0085, 0.011][i]);
  light.color.set([0xffecff, 0xdff2ff, 0xfffafa, 0xc0bfff][i]);
  light.groundColor.set([0xc692a0, 0x87a37b, 0xffc293, 0xc370b4][i]);
  light.intensity = inMenu ? 1.55 : night ? 1.27 : 1.74;
  sun.color.set([0xffd9bc, 0xfff6d7, 0xfff4dc, 0xf4d6ff][i]);
  sun.position.set(-4, 7, 2.5);
  sun.intensity = inMenu ? 2.25 : night ? 1.33 : 1.95;
  edge.color.set([0xffab5c, 0xc2fbff, 0xffdb85, 0xff2987][i]);
  edge.intensity = inMenu ? 4.45 : night ? 2.88 : i === 0 ? 1.68 : 1.03;
  fill.intensity = inMenu ? 1.32 : night ? 2.18 : 0.54;
  fill.color.set(night ? 0x29bbff : 0xaed1ff);
}
function drawScene() {
  const y = Math.tan((camera.fov * PI) / 360);
  dome.material.uniforms.lens.value.set(aspect * y, y);
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
}
function clearStage() {
  if (stage) removeTree(stage);
  stage = null;
  display = null;
}
function showroom() {
  clearStage();
  skyline(0, true);
  stage = group(scene);
  const d = drivers[prefs.driver],
    b = bikes[prefs.bike],
    only = screen === 'bike';
  let axis = group(stage),
    model = group(axis),
    stand = group(stage);
  let rig = only ? makeBike(model, b, prefs.paint, false) : rider(model, d, b, prefs.paint);
  model.position.y = only ? -0.53 : -0.83;
  display = { axis, rig, only, stand };
  drag = 0;
  if (screen !== 'home') {
    const f = new Batch();
    f.rod([0, -0.32, 0], [0, -0.13, 0], 1.54, 0x0c1120, 1.53, 80);
    f.rod([0, -0.13, 0], [0, -0.11, 0], 1.527, 0xeedb34, 1.52, 80);
    f.rod([0, -0.11, 0], [0, 0, 0], 1.52, 0x212334, 1.5, 80);
    f.ring([0, 0.002, 0], 1.382, 0.009, 0x9a9397, 72, 4, [PI / 2, 0, 0]);
    for (let i = 0; i < 80; i++) {
      let a = (i * TAU) / 80;
      f.box([sin(a) * 1.425, 0.005, cos(a) * 1.425], [0.011, 0.009, i % 4 === 0 ? 0.074 : 0.042], 0xcdc4ac, [
        0,
        a,
        0,
      ]);
    }
    f.build(stand, solid());
    let sh = shadow(stand, 1.05, 2.51);
    sh.position.y = 0.015;
  }
}
function previewFrame(t) {
  if (!display) return;
  const { axis, rig, only, stand } = display,
    hero = screen === 'home';
  let fov = hero ? 52 : 40;
  let fit = portrait
    ? min(hero ? 0.5 : only ? 0.55 : 0.45, aspect * 0.95)
    : min(1, aspect * (only ? 0.607 : hero ? 0.638 : 0.68));
  const objHeight = hero ? 2.29 : only ? 2.35 : 2.55;
  const z = objHeight / (2 * Math.tan((fov * PI) / 360) * fit);
  camera.fov = fov;
  camera.position.set(0, 0, z);
  camera.rotation.set(0, 0, 0);
  let h = z * Math.tan((fov * PI) / 360),
    w = h * aspect;
  let x = portrait ? 0 : w * (hero ? (aspect < 1.31 ? 0.463 : 0.413) : 0.417),
    y = portrait ? h * (hero ? 0.082 : 0.383) : h * (hero ? 0.151 : only ? 0.067 : 0.071);
  dome.material.uniforms.turn.value = hero ? (portrait ? 0.05 : -0.144) : -0.04;
  if (hero) {
    axis.rotation.order = 'ZXY';
    axis.rotation.set(
      0.23 + 0.041 * sin(t * 0.76),
      2.19 + 0.127 * sin(t * 0.45) + drag,
      0.282 + 0.038 * sin(t * 0.89)
    );
    axis.position.set(x, y + 0.042 * sin(t * 1.2), 0);
    rig.pose(t * 1.25, 1.89 + 0.19 * sin(t * 1.4), 0.3, 0.083 + 0.071 * sin(t * 1.1));
    rig.spin.rotation.z = -0.27;
    rig.bikeRig.body.rotation.z = -0.13;
  } else {
    axis.rotation.order = 'YXZ';
    axis.rotation.set(0.012, (only ? 1.33 : 2.32) + 0.204 * sin(t * 0.64) + drag, 0);
    axis.position.set(x, y, 0);
    if (!only) rig.pose(0, 1.13, -0.08, 0.17 + 0.073 * sin(t * 2.2));
    stand.position.set(x, y - (only ? 0.53 : 0.83), 0);
    stand.rotation.y = axis.rotation.y;
  }
}
