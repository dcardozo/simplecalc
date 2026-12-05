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

test('2 + 3 = shows 5', () => {
  assert.equal(display('2', '+', '3', '='), '5');
});

test('subtraction, multiplication and division work like addition', () => {
  assert.equal(display('9', '-', '4', '='), '5');
  assert.equal(display('6', '*', '7', '='), '42');
  assert.equal(display('8', '/', '4', '='), '2');
});

test('chained operators are applied left to right with no precedence', () => {
  assert.equal(display('2', '+', '3', '*', '4', '='), '20');
});

test('the display shows the running result as soon as the next operator is pressed', () => {
  assert.equal(display('2', '+', '3', '*'), '5');
});

test('an operator pressed right after an operator replaces the pending operator', () => {
  assert.equal(display('2', '+', '*', '3', '='), '6');
  assert.equal(display('2', '+', '3', '*', '-'), '5');
  assert.equal(display('2', '+', '3', '*', '-', '1', '='), '4');
});

test('pressing = again repeats the last operation', () => {
  assert.equal(display('2', '+', '3', '=', '='), '8');
  assert.equal(display('2', '+', '3', '=', '=', '='), '11');
  assert.equal(display('9', '-', '2', '=', '='), '5');
});

test('typing a digit after = starts a fresh entry', () => {
  assert.equal(display('2', '+', '3', '=', '7'), '7');
  assert.equal(display('2', '+', '3', '=', '.', '5'), '0.5');
  assert.equal(display('2', '+', '3', '=', '7', '+', '1', '='), '8');
});

test('a fresh entry after = is not combined with the previous operation', () => {
  assert.equal(display('2', '+', '3', '=', '7', '='), '7');
});

test('an operator after = continues from the result', () => {
  assert.equal(display('2', '+', '3', '=', '*', '4', '='), '20');
  assert.equal(display('2', '+', '3', '=', '*'), '5');
});

test('keys that are not digits or a decimal point leave the display unchanged', () => {
  assert.equal(display('7', 'foo'), '7');
  assert.equal(display('7', '+'), '7');
});

test('0.1 + 0.2 = shows 0.3', () => {
  assert.equal(display('0', '.', '1', '+', '0', '.', '2', '='), '0.3');
});

test('results are rounded to 12 significant digits', () => {
  assert.equal(display('1', '/', '3', '='), '0.333333333333');
  assert.equal(display('2', '/', '3', '='), '0.666666666667');
  assert.equal(display('1', '0', '/', '3', '='), '3.33333333333');
});

test('results too large for the display use exponential notation', () => {
  assert.equal(display('1', '0', '0', '0', '0', '0', '0', '*', '1', '0', '0', '0', '0', '0', '0', '='), '1e+12');
  assert.equal(display('0', '-', '1', '5', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '0', '='), '-1.5e+13');
});

test('large results that still fit stay in plain notation', () => {
  assert.equal(display('9', '9', '9', '9', '9', '9', '*', '1', '0', '0', '0', '0', '0', '0', '='), '999999000000');
});

test('results too small for the display use exponential notation', () => {
  assert.equal(display('1', '/', '1', '0', '0', '0', '0', '0', '0', '0', '='), '1e-7');
  assert.equal(display('1', '/', '3', '0', '0', '0', '0', '0', '0', '0', '='), '3.33333333333e-8');
  assert.equal(display('1', '/', '1', '0', '0', '0', '0', '0', '0', '='), '0.000001');
});

test('exponential results keep working in further calculations', () => {
  assert.equal(display('1', '0', '0', '0', '0', '0', '0', '*', '1', '0', '0', '0', '0', '0', '0', '*', '2', '/', '4', '='), '500000000000');
  assert.equal(display('1', '0', '0', '0', '0', '0', '0', '*', '1', '0', '0', '0', '0', '0', '0', '*', '1', '0', '/', '4', '='), '2.5e+12');
});

test('5 / 0 = shows Error', () => {
  assert.equal(display('5', '/', '0', '='), 'Error');
});

test('dividing by zero via a chained operator shows Error', () => {
  assert.equal(display('5', '/', '0', '+'), 'Error');
});

test('0 / 0 = shows Error', () => {
  assert.equal(display('0', '/', '0', '='), 'Error');
});

test('a digit after Error starts a fresh entry', () => {
  assert.equal(display('5', '/', '0', '=', '7'), '7');
  assert.equal(display('5', '/', '0', '=', '7', '+', '1', '='), '8');
});

test('a decimal point after Error starts a fresh entry', () => {
  assert.equal(display('5', '/', '0', '=', '.', '5'), '0.5');
});

test('an operator after Error discards the accumulator and pending operator', () => {
  assert.equal(display('5', '/', '0', '=', '+'), '0');
  assert.equal(display('5', '/', '0', '=', '+', '3', '='), '3');
});

test('equals after Error leaves a clean display and repeats nothing', () => {
  assert.equal(display('5', '/', '0', '=', '='), '0');
  assert.equal(display('2', '+', '3', '=', '/', '0', '=', '='), '0');
});
