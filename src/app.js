import { initialState, press } from './calculator.js';

const displayEl = document.getElementById('display');
let state = initialState;

document.querySelector('.keys').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-key]');
  if (!button) return;
  state = press(state, button.dataset.key);
  displayEl.textContent = state.display;
});
