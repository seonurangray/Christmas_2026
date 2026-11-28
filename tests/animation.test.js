import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnimationState, advanceAnimation } from '../src/animation.js';

test('pause freezes rotation, snowfall and twinkling time', () => {
  const state = createAnimationState();
  advanceAnimation(state, 0.05);
  assert.ok(state.time > 0);
  state.playing = false;
  const before = { ...state };
  advanceAnimation(state, 0.05);
  assert.deepEqual(state, before);
});

test('reduced motion starts with a still tree until explicit play', () => {
  const state = createAnimationState({ reducedMotion: true });
  assert.equal(state.playing, false);
  advanceAnimation(state, 0.05);
  assert.equal(state.time, 0);
  state.playing = true;
  advanceAnimation(state, 0.05);
  assert.ok(state.time > 0);
});

test('disabling rotation leaves snowfall and lights moving', () => {
  const state = createAnimationState();
  state.rotating = false;
  const angle = state.angle;
  advanceAnimation(state, 0.05);
  assert.equal(state.angle, angle);
  assert.ok(state.time > 0);
});

test('rotation speed scales motion without speeding up the lights', () => {
  const normal = createAnimationState();
  const fast = createAnimationState();
  fast.speed = 2;
  const startingAngle = normal.angle;
  advanceAnimation(normal, 0.05);
  advanceAnimation(fast, 0.05);
  assert.ok(normal.angle > startingAngle);
  assert.ok(Math.abs((fast.angle - startingAngle) - 2 * (normal.angle - startingAngle)) < 1e-10);
  assert.equal(normal.time, fast.time);
});

test('returning from a long inactive tab cannot jump the scene forward', () => {
  const state = createAnimationState();
  advanceAnimation(state, 600);
  assert.ok(state.time > 0 && state.time <= 0.1);
  const before = { ...state };
  advanceAnimation(state, NaN);
  advanceAnimation(state, -1);
  assert.deepEqual(state, before);
});
