const fs = require('fs');
const vm = require('vm');
const path = require('path');

function makeClassList(el) {
  return {
    add(c) { el._cls.add(c); },
    remove(c) { el._cls.delete(c); },
    contains(c) { return el._cls.has(c); },
    toggle(c) { el._cls.has(c) ? el._cls.delete(c) : el._cls.add(c); }
  };
}

function makeEl(tag) {
  const el = {
    tagName: (tag || 'div').toUpperCase(),
    className: '',
    children: [],
    parent: null,
    _cls: new Set(),
    _h: {},
    dataset: {},
    style: { setProperty() {}, removeProperty() {} },
    textContent: '',
    innerHTML: '',
    width: 0,
    height: 0,
    getBoundingClientRect() { return { left: 0, top: 0, width: 900, height: 640, right: 900, bottom: 640 }; },
    addEventListener(t, f) { (el._h[t] = el._h[t] || []).push(f); },
    removeEventListener() {},
    appendChild(c) { el.children.push(c); c.parent = el; return c; },
    matches(sel) {
      if (sel.charAt(0) !== '.') return false;
      return (' ' + el.className + ' ').indexOf(' ' + sel.slice(1) + ' ') >= 0;
    },
    closest(sel) {
      let n = el;
      while (n) {
        if (n.matches && n.matches(sel)) return n;
        n = n.parent;
      }
      return null;
    },
    getContext() { return makeCtx(); }
  };
  el.classList = makeClassList(el);
  return el;
}

function makeCtx() {
  const store = {};
  return new Proxy(store, {
    get(t, k) {
      if (k in t) return t[k];
      const f = function () {};
      t[k] = f;
      return f;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}

function fire(el, type, evt) {
  const hs = (el._h && el._h[type]) || [];
  for (const h of hs) h(Object.assign({ type, preventDefault() {}, target: el, pointerType: 'mouse' }, evt || {}));
}

function bundle(file) {
  const html = fs.readFileSync(path.join(__dirname, file), 'utf8');
  const m = html.match(/<script>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('no inline script in ' + file);
  return m[1];
}

function boot(file) {
  const ids = {};
  const document = {
    getElementById(id) {
      if (!ids[id]) { ids[id] = makeEl('div'); ids[id].id = id; }
      return ids[id];
    },
    createElement(tag) { return makeEl(tag); },
    addEventListener() {},
    body: makeEl('body')
  };

  let T = 0;
  const timers = [];
  let timerId = 1;
  const rafQ = [];

  const sandbox = {
    console,
    document,
    performance: { now: () => T },
    localStorage: {
      _d: {},
      getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
      setItem(k, v) { this._d[k] = String(v); },
      removeItem(k) { delete this._d[k]; }
    },
    setTimeout(fn, ms) { const id = timerId++; timers.push({ id, at: T + (ms || 0), fn }); return id; },
    clearTimeout(id) { const i = timers.findIndex(t => t.id === id); if (i >= 0) timers.splice(i, 1); },
    requestAnimationFrame(fn) { rafQ.push(fn); return rafQ.length; },
    cancelAnimationFrame() {},
    devicePixelRatio: 1,
    innerWidth: 900,
    innerHeight: 640,
    Math, Date, JSON, Object, Array, String, Number, Boolean, Error, Proxy, isNaN, parseInt, parseFloat
  };
  sandbox._wh = {};
  sandbox.addEventListener = function (t, f) { (sandbox._wh[t] = sandbox._wh[t] || []).push(f); };
  sandbox.removeEventListener = function () {};
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  sandbox.navigator = { userAgent: 'node' };
  sandbox.document.defaultView = sandbox;

  vm.createContext(sandbox);
  vm.runInContext(bundle(file), sandbox, { filename: file });

  function advance(ms) {
    const target = T + ms;
    let guard = 0;
    while (guard++ < 200000) {
      timers.sort((a, b) => a.at - b.at);
      const next = timers[0];
      if (next && next.at <= target) {
        timers.shift();
        T = Math.max(T, next.at);
        next.fn();
        continue;
      }
      T = target;
      break;
    }
    T = target;
  }

  function frame(steps, dtms) {
    dtms = dtms || 16.7;
    for (let i = 0; i < steps; i++) {
      const q = rafQ.splice(0, rafQ.length);
      T += dtms;
      for (const fn of q) fn(T);
    }
  }

  function fireWindow(type, evt) {
    const hs = sandbox._wh[type] || [];
    for (const h of hs) h(Object.assign({ type, preventDefault() {} }, evt || {}));
  }

  return { sandbox, document, ids, advance, frame, fire, fireWindow, now: () => T };
}

function assert(cond, msg) {
  if (!cond) { console.error('FAIL: ' + msg); process.exitCode = 1; throw new Error('assert: ' + msg); }
  console.log('ok  - ' + msg);
}

module.exports = { boot, fire, makeEl, assert };

if (require.main === module) runAll();

function runAll() {
  testExploit();
  testImitator();
  testSpiegel();
  testVoorziener();
  console.log(process.exitCode ? '\nSOME TESTS FAILED' : '\nall tests passed');
}

function testExploit() {
  console.log('\n== exploit.html ==');
  const g = boot('exploit.html');
  const cv = g.ids['cv'];
  const Game = g.sandbox.window.ExploitGame;
  assert(!!Game, 'game object exposed');

  Game.start();
  g.frame(2);
  let S = Game.state;
  assert(S.on === true, 'game running after start');
  assert(S.hull === 3 && S.ammo === 3 && S.flar === 3, 'hull, missiles and flares stocked');

  for (let i = 0; i < 40; i++) { g.fire(cv, 'pointermove', { clientX: 200, clientY: 20 }); g.frame(1); }
  for (let i = 0; i < 260; i++) {
    g.fire(cv, 'pointermove', { clientX: 200 + Math.min(560, i * 2.4), clientY: 20 });
    g.frame(1);
  }
  console.log('   randhangen -> patches=[' + S.patches.join(', ') + '] romp=' + S.hull);
  assert(S.patches.indexOf('randveld') >= 0, 'edge patch fires (' + S.patches.join(', ') + ')');
  assert(S.rimPush === true, 'the edge stays a repulsor field for the rest of the run');

  Game.start();
  g.frame(2);
  S = Game.state;
  let ang = 1.2;
  for (let i = 0; i < 520; i++) {
    ang += 0.032;
    g.fire(cv, 'pointermove', { clientX: 450 + Math.cos(ang) * 105, clientY: 320 + Math.sin(ang) * 105 });
    g.frame(1);
  }
  console.log('   rondje -> patches=[' + S.patches.join(', ') + '] jagers=' + Game.fighters().length);
  assert(S.patches.indexOf('achtervolger') >= 0, 'circle patch fires (' + S.patches.join(', ') + ')');

  Game.start();
  g.frame(2);
  S = Game.state;
  for (let i = 0; i < 240; i++) { g.fire(cv, 'pointermove', { clientX: 450, clientY: 320 }); g.frame(1); }
  console.log('   stilhangen -> patches=[' + S.patches.join(', ') + ']');
  assert(S.patches.indexOf('jager') >= 0, 'still patch fires (' + S.patches.join(', ') + ')');

  Game.start();
  g.frame(2);
  S = Game.state;
  for (let i = 0; i < 200; i++) { g.fire(cv, 'pointermove', { clientX: 30, clientY: 30 }); g.frame(1); }
  let corner = 0;
  for (const d of Game.detectors) if (d.k === 'corner') corner = d.s;
  console.log('   hoek -> corner=' + corner.toFixed(2));
  assert(corner > 0.72 || S.patches.indexOf('geschutstoren') >= 0, 'corner detector flags camping');

  Game.start();
  g.frame(2);
  S = Game.state;
  const capBefore = S.cap;
  for (let i = 0; i < 60; i++) { g.fire(cv, 'pointermove', { clientX: 120, clientY: 320 }); g.frame(1); }
  for (let i = 0; i < 260; i++) { g.fire(cv, 'pointermove', { clientX: 120 + i * 4.2, clientY: 320 }); g.frame(1); }
  console.log('   sprint -> patches=[' + S.patches.join(', ') + '] muren=' + Game.walls().length + ' cap=' + S.cap);
  assert(S.patches.indexOf('muur') >= 0, 'sprint builds a wall (' + S.patches.join(', ') + ')');
  assert(S.cap === capBefore, 'speed cap untouched by the sprint patch');
  const wallsNow = Game.walls().length;
  assert(wallsNow > 0, 'wall exists (' + wallsNow + ')');
  for (let i = 0; i < 400; i++) { g.fire(cv, 'pointermove', { clientX: 460, clientY: 330 }); g.frame(1); }
  assert(Game.walls().length >= wallsNow, 'walls do not fade away on their own (' + Game.walls().length + ')');

  Game.start();
  g.frame(2);
  S = Game.state;
  const target = Game.fighters()[0];
  for (let i = 0; i < 40; i++) { g.fire(cv, 'pointermove', { clientX: target.x, clientY: target.y }); g.frame(1); }
  const before = Game.fighters().length;
  Game.fire();
  assert(Game.missiles().length === 1, 'firing spends a missile');
  assert(S.ammo === 2, 'ammo depleted (' + S.ammo + ')');
  for (let i = 0; i < 150; i++) g.frame(1);
  console.log('   raket -> jagers ' + before + ' -> ' + Game.fighters().length + ', score ' + Math.round(S.score));
  assert(Game.fighters().length < before, 'your missile destroys a fighter');

  Game.start();
  g.frame(2);
  S = Game.state;
  let guard = 0;
  while (Game.enemyMissiles().length === 0 && guard++ < 900) g.frame(1);
  assert(Game.enemyMissiles().length > 0, 'fighters shoot back (' + Game.enemyMissiles().length + ')');
  Game.flare();
  assert(Game.flares().length > 0, 'flares dropped (' + Game.flares().length + ')');
  let diverted = false;
  for (let i = 0; i < 400 && !diverted; i++) {
    if (i % 60 === 0) Game.flare();
    g.frame(1);
    if (Game.enemyMissiles().some(m => m.flare)) diverted = true;
  }
  console.log('   flares -> afgeleid=' + diverted + ', vijandelijke raketten=' + Game.enemyMissiles().length);
  assert(diverted, 'an incoming missile locks onto a flare');
}

function testImitator() {
  console.log('\n== imitator.html ==');
  const g = boot('imitator.html');
  const game = g.sandbox.window.ImitatorGame;
  assert(!!game, 'game object exposed');
  game.start();
  const S = game.state;
  assert(S.phase === 'free', 'starts in free phase');

  const taps = [0, 4, 8, 2, 6];
  for (const t of taps) { game.tap(t); g.advance(240); }
  assert(S.free.length === 5, 'collected five free taps');
  assert(game.model().pairs > 0, 'model learned transitions (' + game.model().pairs + ')');

  g.advance(1200);
  assert(S.seq.length === 5, 'sequence seeded from player taps (len ' + S.seq.length + ')');
  assert(S.phase === 'show' || S.phase === 'input', 'playback started (' + S.phase + ')');

  g.advance(12000);
  assert(S.phase === 'input', 'now waiting for input (' + S.phase + ')');

  const seq = S.seq.slice();
  for (const p of seq) { game.tap(p); g.advance(300); }
  assert(S.score > 0, 'scored a round (' + S.score + ')');
  g.advance(3000);
  assert(S.seq.length >= 6, 'sequence grew (' + S.seq.length + ')');

  g.advance(20000);
  if (S.phase === 'input') {
    game.tap((S.seq[S.idx] + 4) % 9);
    g.advance(100);
    assert(S.phase === 'over', 'wrong tap ends the run');
    assert(g.ids['recap'].innerHTML.length > 20, 'recap written to overlay');
  } else {
    assert(S.phase === 'show', 'still replaying, no crash');
  }
  console.log('   score=' + S.score + ' len=' + S.seq.length + ' phase=' + S.phase);
}

function testVoorziener() {
  console.log('\n== voorziener.html ==');
  const g = boot('voorziener.html');
  const V = g.sandbox.window.Voorziener;
  assert(!!V, 'game object exposed');
  V.start();
  g.frame(2);
  const S = V.state;
  assert(S.on === true, 'game running after start');
  assert(S.php === 5 && S.ehp === 18, 'health initialized (' + S.php + '/' + S.ehp + ')');

  for (let i = 0; i < 4; i++) { V.changeBand(0); g.frame(14); V.attack(); g.frame(60); }
  const model = V.model();
  const pr = V.predict();
  console.log('   aanvallen per band:', JSON.stringify(model.ATK), '-> voorspelling band ' + pr.band + ', zekerheid ' + pr.conf.toFixed(2));
  assert(model.ATK[0] === 4, 'attack bands recorded (' + JSON.stringify(model.ATK) + ')');
  assert(pr.band === 0, 'prediction follows your habit (band ' + pr.band + ')');
  assert(pr.conf > 0.5, 'confidence rises with consistent play (' + pr.conf.toFixed(2) + ')');

  V.start(); g.frame(2);
  const hpBefore = S.php;
  for (let i = 0; i < 400 && !S.over; i++) { V.changeBand(V.predict().band); g.frame(1); }
  console.log('   blijven staan op de voorspelling: hp ' + hpBefore + ' -> ' + S.php + ', pogingen ' + S.attempts + ', treffers ' + S.hits);
  assert(S.over || S.php < hpBefore, 'standing on the prediction costs health');
  assert(S.attempts > 0, 'the voorziener actually strikes (' + S.attempts + ')');

  V.start(); g.frame(2);
  const ehpBefore = S.ehp;
  let guard = 0;
  while (!S.over && guard++ < 1500) { V.attack(); g.frame(1); }
  assert(S.ehp < ehpBefore, 'your attacks damage it (' + ehpBefore + ' -> ' + S.ehp + ')');
  assert(S.over === true, 'a run ends');
  assert(g.ids['recap'].innerHTML.length > 20, 'recap written to the overlay');
  assert(g.ids['fAcc'].textContent.indexOf('/') > 0, 'hit ratio reported (' + g.ids['fAcc'].textContent + ')');
  console.log('   einde: "' + g.ids['overTitle'].textContent + '" ' + g.ids['fAcc'].textContent);
}

function testSpiegel() {
  console.log('\n== spiegel.html ==');
  const g = boot('spiegel.html');
  const cv = g.ids['cv'];
  const game = g.sandbox.window.SpiegelGame;
  assert(!!game, 'game object exposed');
  game.start();
  g.frame(2);
  const S = game.state;
  assert(S.on === true, 'game running after start');

  for (let i = 0; i < 300; i++) {
    g.fire(cv, 'pointermove', { clientX: 450 + Math.sin(i / 30) * 260, clientY: 320 + Math.cos(i / 30) * 180 });
    g.frame(1);
  }
  assert(game.hist().length > 100, 'movement history recorded (' + game.hist().length + ' samples)');
  assert(S.know >= 0 && S.know <= 1, 'confidence in range (' + S.know.toFixed(2) + ')');
  assert(S.t > 4, 'clock advanced');

  let seed = 12345;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  let tgt = { x: 450, y: 320 };
  for (let i = 0; i < 1500; i++) {
    if (i % 24 === 0) tgt = { x: 120 + rnd() * 660, y: 100 + rnd() * 440 };
    g.fire(cv, 'pointermove', { clientX: tgt.x, clientY: tgt.y });
    g.frame(1);
  }
  assert(S.t > 20, 'long run without exception (' + Math.round(S.t) + 's)');
  assert(game.hist().length < 1200, 'history pruned to the delay window (' + game.hist().length + ')');
  console.log('   lives=' + S.lives + ' know=' + Math.round(S.know * 100) + '% over=' + S.over);
  if (S.over) {
    assert(g.ids['recap'].innerHTML.length > 20, 'recap written on game over');
  }
}
