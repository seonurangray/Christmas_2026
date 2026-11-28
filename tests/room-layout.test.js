import test from 'node:test';
import assert from 'node:assert/strict';
import { getRoomFrame } from '../src/room-layout.js';

for (const [width, height] of [[390, 844], [1440, 1000], [844, 390], [0, 0]]) {
  test(`the complete room fits a ${width}×${height} viewport`, () => {
    const frame = getRoomFrame(width, height);
    assert.ok(Object.values(frame).every(Number.isFinite));
    assert.ok(frame.width > 0 && frame.height > 0);
    assert.ok(frame.x >= 0 && frame.y >= 0);
    assert.ok(frame.x + frame.width <= Math.max(1, width));
    assert.ok(frame.y + frame.height <= Math.max(1, height));
    assert.ok(frame.columns > 0 && frame.rows > 0);
  });
}
