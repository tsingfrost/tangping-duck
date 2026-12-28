'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const RestTimer = require('../timer.js');

function fixture(seconds) {
  let now = 42_000;
  return {
    timer: new RestTimer(seconds, () => now),
    advance(ms) { now += ms; },
  };
}

test('a plain script exposes the same class in a browser and CommonJS', () => {
  const script = fs.readFileSync(require.resolve('../timer.js'), 'utf8');
  const env = { window: {}, module: { exports: {} } };
  vm.runInNewContext(script, env);
  assert.equal(env.window.RestTimer, env.module.exports);
  const browser = { window: {} };
  vm.runInNewContext(script, browser);
  assert.equal(new browser.window.RestTimer().read().duration, 10);
});

test('the default is ten seconds, with immutable independent snapshots', () => {
  const { timer, advance } = fixture();
  const initial = timer.read();
  assert.deepEqual(initial, {
    state: 'idle', duration: 10, remaining: 10, remainingMs: 10000, progress: 0,
  });
  assert.throws(() => { initial.state = 'done'; }, TypeError);
  assert.deepEqual(timer.pause(), initial);
  assert.equal(timer.start().state, 'running');
  advance(1201);
  assert.deepEqual(timer.read(), {
    state: 'running', duration: 10, remaining: 9, remainingMs: 8799, progress: 0.1201,
  });
  assert.equal(initial.remainingMs, 10000);
});

test('pause and resume preserve sub-second precision across several breaks', () => {
  const { timer, advance } = fixture(2);
  timer.start();
  advance(345);
  const paused = timer.pause();
  assert.equal(paused.state, 'paused');
  assert.equal(paused.remainingMs, 1655);
  advance(90000);
  assert.deepEqual(timer.pause(), paused);
  assert.deepEqual(timer.read(), paused);
  assert.equal(timer.start().remainingMs, 1655);
  advance(655);
  assert.equal(timer.pause().remaining, 1);
  advance(1234);
  timer.start();
  advance(999);
  assert.equal(timer.read().remaining, 1);
  advance(1);
  assert.deepEqual(timer.pause(), {
    state: 'done', duration: 2, remaining: 0, remainingMs: 0, progress: 1,
  });
});

test('repeated start does not move the deadline, and a completed round can restart', () => {
  const { timer, advance } = fixture(1);
  timer.start();
  advance(850);
  assert.equal(timer.start().remainingMs, 150);
  advance(150);
  assert.equal(timer.start().state, 'done');
  assert.equal(timer.read().progress, 1);
  assert.deepEqual(timer.start(), {
    state: 'running', duration: 1, remaining: 1, remainingMs: 1000, progress: 0,
  });
});

test('a tab suspended beyond the deadline finishes once and stays done', () => {
  const { timer, advance } = fixture(600);
  timer.start();
  advance(800000);
  const finished = timer.read();
  assert.equal(finished.state, 'done');
  assert.equal(finished.progress, 1);
  assert.equal(finished.remainingMs, 0);
  advance(-800000);
  assert.deepEqual(timer.read(), finished);
  assert.deepEqual(timer.pause(), finished);
});

test('clock rollback never increases remaining time or reverses progress', () => {
  const { timer, advance } = fixture();
  timer.start();
  advance(2550);
  const prior = timer.read();
  advance(-4000);
  assert.deepEqual(timer.read(), prior);
  assert.equal(timer.pause().remainingMs, 7450);
  timer.start();
  advance(7450);
  assert.equal(timer.read().state, 'done');
});

test('select and reset cancel the prior countdown and yield frozen idle snapshots', () => {
  const { timer, advance } = fixture(5999);
  const first = timer.read();
  assert.equal(first.remaining, 5999);
  assert.ok(Object.isFrozen(timer.start()));
  advance(2000);
  assert.deepEqual(timer.reset(), first);
  timer.start();
  const next = timer.select(60);
  advance(70000);
  assert.deepEqual(timer.read(), next);
  assert.equal(next.state, 'idle');
  assert.equal(next.remainingMs, 60000);
  timer.start();
  advance(20);
  for (const snapshot of [next, timer.pause(), timer.reset(), timer.read()]) {
    assert.ok(Object.isFrozen(snapshot));
  }
  assert.deepEqual(timer.read(), next);
});

test('invalid durations are rejected without interrupting a running timer', () => {
  const { timer, advance } = fixture(10);
  timer.start();
  for (const invalid of [0, -1, 6000, 2.5, '10', NaN, Infinity, null, undefined]) {
    assert.throws(() => timer.select(invalid), RangeError);
  }
  advance(1000);
  assert.equal(timer.read().remainingMs, 9000);
  assert.throws(() => new RestTimer(0), RangeError);
  assert.throws(() => new RestTimer(10, null), TypeError);
});
