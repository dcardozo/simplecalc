import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyPressFor } from '../src/keyboard.js';

test('+ - * / map to the matching operators', () => {
  for (const key of ['+', '-', '*', '/']) {
    assert.equal(keyPressFor({ key }), key);
  }
});

test('Enter and = both evaluate', () => {
  assert.equal(keyPressFor({ key: 'Enter' }), '=');
  assert.equal(keyPressFor({ key: '=' }), '=');
});

test('Backspace deletes and Escape clears', () => {
  assert.equal(keyPressFor({ key: 'Backspace' }), 'Backspace');
  assert.equal(keyPressFor({ key: 'Escape' }), 'C');
});

test('keys held with Ctrl, Meta or Alt are left to the browser', () => {
  for (const modifier of ['ctrlKey', 'metaKey', 'altKey']) {
    assert.equal(keyPressFor({ key: 'r', [modifier]: true }), null);
    assert.equal(keyPressFor({ key: '5', [modifier]: true }), null);
    assert.equal(keyPressFor({ key: 'Enter', [modifier]: true }), null);
  }
});

test('Shift does not stop a key press (+ and * need it)', () => {
  assert.equal(keyPressFor({ key: '+', shiftKey: true }), '+');
  assert.equal(keyPressFor({ key: '*', shiftKey: true }), '*');
});

test('other keys are not key presses', () => {
  for (const key of ['a', 'Tab', 'Shift', ' ', 'F5', 'ArrowLeft']) {
    assert.equal(keyPressFor({ key }), null);
  }
});

test('digits and the decimal point map to themselves', () => {
  for (const key of ['0', '5', '9', '.']) {
    assert.equal(keyPressFor({ key }), key);
  }
});
