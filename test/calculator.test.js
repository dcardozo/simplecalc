import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialState, press } from '../src/calculator.js';

const display = (...keys) => keys.reduce(press, initialState).display;

test('shows 0 before any key is pressed', () => {
  assert.equal(display(), '0');
});

test('digits build an entry on the display', () => {
  assert.equal(display('1', '2', '3'), '123');
});

test('a decimal point is added to the entry', () => {
  assert.equal(display('1', '.', '5'), '1.5');
});

test('a second decimal point in the same entry is ignored', () => {
  assert.equal(display('1', '.', '2', '.', '3'), '1.23');
});

test('a leading decimal point becomes 0.', () => {
  assert.equal(display('.', '5'), '0.5');
});

test('extra leading zeros collapse', () => {
  assert.equal(display('0', '0', '7'), '7');
});

test('zeros after the decimal point are kept', () => {
  assert.equal(display('0', '.', '0', '5'), '0.05');
});

test('a decimal point alone becomes 0.', () => {
  assert.equal(display('.'), '0.');
});

test('keys that are not digits or a decimal point leave the display unchanged', () => {
  assert.equal(display('7', 'foo'), '7');
  assert.equal(display('7', '+'), '7');
});
