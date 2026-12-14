// Tiling surface noise, tire ruts, gravel, leaves and route signage.
const noiseField = new Float32Array(256 * 256);
{
  let r = rng(957);
  for (let i = 0; i < noiseField.length; i++) noiseField[i] = 2 * r() - 1;
}
function noise(x, z, mask = 255) {
  let i = floor(x),
    j = floor(z),
    u = smooth(x - i),
    v = smooth(z - j);
  const a = (j & mask) * 256,
    b = ((j + 1) & mask) * 256,
    f = i & mask,
    g = (i + 1) & mask;
  return lerp(lerp(noiseField[a + f], noiseField[a + g], u), lerp(noiseField[b + f], noiseField[b + g], u), v);
}
function groundTex(kind) {
  return memo('tex' + kind, () =>
    canvasTexture(
      512,
      512,
      (c, w, h) => {
        const r = rng(226),
          im = c.createImageData(w, h);
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            let x = i / w,
              y = j / h,
              m = 0;
            for (let f = 4, a = 1; f <= 256; f *= 2, a *= 0.78) m += noise(x * f, y * f, f - 1) * a;
            let v = 193 + 17 * m + (r() - 0.5) * 49;
            if (kind === 'dirt') {
              let offset = sin(y * TAU) * 0.009 + sin(y * TAU * 3) * 0.004;
              for (let lane of [0.095, 0.27, 0.32, 0.48, 0.706, 0.77, 0.9]) {
                let d = x - lane - offset * cos(lane * 11);
                v -= 31 * exp(-d * d * 1320) + 13 * exp(-d * d * 24000);
                if (abs(d) < 0.008 && (j + floor(abs(d) * 350)) % 8 < 3) v -= 14;
              }
              v += 16 * noise(x * 128, y * 8, 7);
            }
            if (kind === 'rock') v += 20 * m + 26 * sin(67 * y + m * 0.74 + cos(TAU * x * 3) * 0.57);
            if (kind === 'city') v = 177 + m * 5 + r() * 28;
            if (kind === 'wood') v = 206 + 11 * m + 14 * noise(x * 8, y * 128, 7);
            if (kind === 'grass') v += 12 * m + (r() - 0.5) * 41;
            let q = (j * w + i) * 4;
            im.data[q] = v;
            im.data[q + 1] = v;
            im.data[q + 2] = v;
            im.data[q + 3] = 255;
          }
        c.putImageData(im, 0, 0);
        if (kind === 'wood') {
          for (let y = 0; y < 512; y += 32) {
            c.fillStyle = 'rgba(56,43,52,.84)';
            c.fillRect(0, y, 512, 3);
            c.fillStyle = 'rgba(255,255,242,.64)';
            c.fillRect(0, y + 3, 512, 3);
            for (let x of [12, 500]) {
              c.fillStyle = '#44424c';
              c.beginPath();
              c.arc(x, y + 17, 3, 0, TAU);
              c.fill();
            }
          }
        } else if (kind === 'grass' || kind === 'dirt') {
          for (let k = 0; k < 5100; k++) {
            let x = r() * 512,
              y = r() * 512,
              v = r() ** 4 * 2.9 + 0.3,
              d = kind === 'grass';
            c.fillStyle = d ? 'rgba(32,48,15,.38)' : 'rgba(28,13,10,.42)';
            c.beginPath();
            c.ellipse(x, y + 1, v, d ? v * 2.1 : v * 0.69, r() * 0.61, 0, TAU);
            c.fill();
            c.fillStyle = d ? 'rgba(248,255,187,.59)' : 'rgba(255,255,235,.56)';
            c.fillRect(x - v * 0.6, y - v * 0.527, v * 1.12, v * 0.92);
          }
        }
      },
      true
    )
  );
}
function pineTex(snow) {
  return memo('pine' + snow, () =>
    canvasTexture(320, 640, (c, w, h) => {
      let rand = rng(snow ? 339 : 47);
      let grad = c.createLinearGradient(149, 0, 171, 0);
      grad.addColorStop(0, '#302533');
      grad.addColorStop(1, '#88665b');
      c.fillStyle = grad;
      c.beginPath();
      c.moveTo(151, h);
      c.lineTo(160, 10);
      c.lineTo(171, h);
      c.fill();
      const line = (x, y, u, v, width, style) => {
        c.lineWidth = width;
        c.strokeStyle = style;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(u, v);
        c.stroke();
      };
      for (let k = 0; k < 157; k++) {
        let y = (1 - k / 159) * 503 + 9,
          s = k % 2 ? 1 : -1,
          x = 160 + 6 * sin(y * 0.037);
        let len = (6 + 138 * pow(y / 526, 0.72)) * (0.15 + 0.85 * rand()),
          dy = len * (0.23 + 0.35 * rand());
        let light = rand() * 0.21 + 0.12 * (1 - y / 512) + 0.13 * (s < 0 ? 1 : 0);
        const tint = (l) =>
          'rgb(' + floor(11 + 69 * l) + ',' + floor(29 + 93 * l) + ',' + floor(33 + 37 * l) + ')';
        line(x, y, x + s * len, y + dy, 4, '#463332');
        for (let i = 0; i < 32; i++) {
          let a = i * 0.031,
            u = x + s * len * a,
            v = y + dy * a + sin(a * PI) * len * 0.102;
          let length = (0.17 + rand() * 0.33) * len * (1 - a * 0.77) + 3,
            ang = rand() * 2.26 - 0.57;
          let rx = cos(ang) * s * length,
            ry = sin(ang) * length;
          let col = tint(light + (ang < 0.32 ? 0.18 : 0));
          line(u, v, u + rx, v + ry, 4, col);
          for (let j = 0; j < 13; j++) {
            let f = rand(),
              dx = u + rx * f,
              dy2 = v + ry * f,
              sz = (length * 0.31 + 3) * (1 - f * 0.47);
            line(
              dx,
              dy2,
              dx + s * sz * (rand() - 0.25),
              dy2 + sz * (rand() * 1.65 - 0.86),
              1.7 + rand() * 1.9,
              col
            );
          }
          if (snow && ang < 0.61 && rand() > 0.38)
            line(u, v - 2, u + rx, v + ry - 3, 1 + rand() * 5, rand() > 0.54 ? '#c9c5ce' : '#8290a9');
        }
      }
    })
  );
}
function blades(dry) {
  return memo('blades' + dry, () =>
    canvasTexture(128, 96, (c) => {
      let r = rng(37);
      for (let k = 0; k < 73; k++) {
        let x = r() * 83 + 23,
          y = 90 - (r() * 66 + 18) * sin((x * PI) / 128);
        c.fillStyle = (
          dry ? ['#813e24', '#b77539', '#f1b465', '#fbd18f'] : ['#273c22', '#556624', '#96a438', '#bfc64e']
        )[k % 4];
        c.beginPath();
        c.moveTo(x, 96);
        c.lineTo(x + (r() - 0.5) * 45, y);
        c.lineTo(x + 1 + r() * 6, 96);
        c.fill();
      }
    })
  );
}
function signTex(text, bg, fg = '#111523', wide = false) {
  return memo('sign' + text + bg + fg + wide, () =>
    canvasTexture(wide ? 1024 : 384, 160, (c, w, h) => {
      c.fillStyle = bg;
      c.fillRect(0, 0, w, h);
      c.fillStyle = fg;
      for (let s of sides) {
        c.save();
        c.translate(s < 0 ? 10 : w - 10, 0);
        c.scale(-s, 1);
        for (let x = 0; x < 3; x++) c.fillRect(x * 18, 10, 9, 140);
        c.restore();
      }
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'italic 800 117px "BarlowC", Arial';
      c.fillText(text, w / 2, 70, w - 135);
    })
  );
}
function towerTex(k) {
  return memo('tower' + k, () =>
    canvasTexture(
      256,
      512,
      (c, w, h) => {
        let r = rng(77 + k);
        c.fillStyle = ['#222141', '#181932', '#222944'][k];
        c.fillRect(0, 0, w, h);
        for (let j = 0; j < 32; j++)
          for (let i = 0; i < 12; i++) {
            c.fillStyle = r() > 0.73 ? ['#ffd797', '#56deff', '#928ffe', '#fbb5e4'][floor(r() * 4)] : '#090e26';
            c.fillRect(i * 21 + 5, j * 16 + 2, 15, 8);
          }
      },
      true
    )
  );
}
function glowing() {
  return memo('glow', () =>
    canvasTexture(128, 128, (c) => {
      let g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
      g.addColorStop(0, '#fff');
      g.addColorStop(0.15, '#ffffff99');
      g.addColorStop(0.5, '#ffffff25');
      g.addColorStop(1, '#ffffff00');
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    })
  );
}
