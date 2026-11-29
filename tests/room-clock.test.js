import test from 'node:test';
import assert from 'node:assert/strict';
import { getClockDisplay, getAsciiClockRows } from '../src/room-clock.js';

test('the room clock formats the device local time in 24-hour notation', () => {
  const clock = getClockDisplay(new Date(2026, 10, 28, 9, 7));
  assert.equal(clock.label, '09:07');
  assert.deepEqual(clock.digits, ['1111110', '1111011', '1111110', '1110000']);
});

test('the clock handles midnight and a change of minute', () => {
  assert.equal(getClockDisplay(new Date(2026, 10, 28, 23, 59)).label, '23:59');
  assert.equal(getClockDisplay(new Date(2026, 10, 29, 0, 0)).label, '00:00');
  assert.equal(getClockDisplay(new Date(2026, 10, 29, 0, 1)).label, '00:01');
});

test('clock numbers are built out of ASCII marks rather than ordinary numeral text', () => {
  assert.deepEqual(getAsciiClockRows('00:00'), [
    '### ###   ### ###',
    '# # # # # # # # #',
    '# # # #   # # # #',
    '# # # # # # # # #',
    '### ###   ### ###',
  ]);
  const rows = getAsciiClockRows('23:59');
  assert.equal(rows.length, 5);
  for (const row of rows) assert.match(row, /^[# ]{17}$/);
});
