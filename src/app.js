import { initialState, press } from './calculator.js';
import { keyPressFor } from './keyboard.js';

const displayEl = document.getElementById('display');
let state = initialState;

function pressKey(key) {
  state = press(state, key);
  displayEl.textContent = state.display;
}

document.querySelector('.keys').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-key]');
  if (!button) return;
  pressKey(button.dataset.key);
});

document.addEventListener('keydown', (event) => {
  const key = keyPressFor(event);
  if (key === null) return;
  // Stops a focused button from also firing a click on Enter.
  event.preventDefault();
  pressKey(key);
});
