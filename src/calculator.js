export const initialState = { display: '0' };

export function press(state, key) {
  if (key === '.' && state.display.includes('.')) return state;
  const entry = state.display === '0' && key !== '.' ? key : state.display + key;
  return { display: entry };
}
