export const initialState = {
  display: '0',
  entry: '0',
  typing: false,
  accumulator: null,
  pending: null,
  repeat: null,
};

const operations = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
};

export function press(state, key) {
  if (/^[0-9.]$/.test(key)) return typeDigit(state, key);
  if (key in operations) return pressOperator(state, key);
  if (key === '=') return pressEquals(state);
  if (key === 'C') return { ...state, display: '0', entry: '0', typing: false };
  if (key === 'AC') return initialState;
  if (key === 'Backspace') return pressBackspace(state);
  if (key === '±') return pressSignToggle(state);
  return state;
}

function pressSignToggle(state) {
  const showingResult = !state.typing && !state.pending && state.accumulator !== null;
  if (showingResult) {
    if (state.accumulator === 0) return state;
    const accumulator = -state.accumulator;
    return { ...state, display: String(accumulator), accumulator };
  }
  if (Number(state.entry) === 0 && !state.entry.includes('.')) return state;
  const entry = state.entry.startsWith('-') ? state.entry.slice(1) : '-' + state.entry;
  return { ...state, display: entry, entry };
}

// Only a typed Entry can be edited; a result on the Display is left alone.
function pressBackspace(state) {
  if (!state.typing) return state;
  const trimmed = state.entry.slice(0, -1);
  const entry = trimmed === '' || trimmed === '-' ? '0' : trimmed;
  return { ...state, display: entry, entry };
}

function pressOperator(state, operator) {
  if (state.pending && !state.typing) return { ...state, pending: operator };
  const accumulator = state.pending
    ? operations[state.pending](state.accumulator, Number(state.entry))
    : currentValue(state);
  return {
    ...state,
    display: String(accumulator),
    entry: '0',
    typing: false,
    accumulator,
    pending: operator,
  };
}

function pressEquals(state) {
  if (state.pending) {
    const operand = Number(state.entry);
    const result = operations[state.pending](state.accumulator, operand);
    return {
      ...state,
      display: String(result),
      entry: '0',
      typing: false,
      accumulator: result,
      pending: null,
      repeat: { operator: state.pending, operand },
    };
  }
  if (state.repeat) {
    const result = operations[state.repeat.operator](state.accumulator, state.repeat.operand);
    return { ...state, display: String(result), accumulator: result };
  }
  return state;
}

// The value an operator acts on when there is no Pending operator: the Entry
// being typed, or otherwise the Accumulator left over from the last equals.
function currentValue(state) {
  return state.typing || state.accumulator === null ? Number(state.entry) : state.accumulator;
}

function typeDigit(state, key) {
  if (key === '.' && state.entry.includes('.')) return state;
  const fresh = !state.typing && !state.pending ? { accumulator: null, repeat: null } : {};
  const entry = state.entry === '0' && key !== '.' ? key : state.entry + key;
  return { ...state, ...fresh, display: entry, entry, typing: true };
}
