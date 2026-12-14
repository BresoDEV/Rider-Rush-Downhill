// Run from any directory with Node. Uses the same route and motion code as the browser.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const THREE = require('../vendor/three.min.js');
const game = ['core', 'materials', 'route', 'simulation']
  .map((name) => fs.readFileSync(path.join(__dirname, '../src/' + name + '.js'), 'utf8'))
  .join('\n');
function smoke() {
  assert.equal(drivers.length, 10);
  assert.equal(bikes.length, 6);
  assert.equal(tracks.length, 4);
  for (let t of tracks) {
    let r = route(t);
    for (let style of [0, 1, 2]) {
      let events = [];
      let g = simulation(r, drivers[style], bikes[style], style === 1, (k, v) => events.push(k));
      assert.equal(g.people.length, style === 1 ? 1 : 10);
      const p = g.p;
      for (let frame = 0; frame < 90 * 250 && !g.done; frame++) {
        let c = {};
        if (style > 0) {
          let rock = r.rocks.find((o) => o.s > p.s - 2 && o.s - p.s < 17 && Math.abs(o.l) < 1.75);
          let ramp = r.ramps.find((o) => o.s >= p.s && o.s - p.s < 26);
          let target = rock ? Math.sign(-rock.l || 1) * 2.6 : ramp ? ramp.l : 0;
          c.left = p.l > target + 0.41;
          c.right = p.l < target - 0.41;
          if (style === 2) {
            c.boost = true;
            if (p.air > 0.17 && p.air < 0.2) c.trick = true;
          }
        }
        step(g, 1 / 90, c);
        assert.ok(Number.isFinite(p.s + p.y + p.l + p.vx + p.vy));
        assert.ok(p.boost <= 100 && p.boost >= 0);
      }
      assert.ok(g.done && g.p.finish > 0 && g.rank <= g.people.length);
      assert.equal(events.filter((e) => e === 'finish').length, 1);
      assert.ok(!style || !t.loop || p.loopDone);
      assert.ok(style !== 2 || g.stunts > 0);
      console.log(t.name, style, timeText(g.time), g.rank, g.score);
    }
  }
}
new Function('THREE', 'assert', game + '\n(' + smoke.toString() + ')()')(THREE, assert);
