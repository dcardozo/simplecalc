export const initialState = {
  display: '0',
  entry: '0',
  typing: false,
  accumulator: null,
  pending: null,
  repeat: null,
  error: false,
};

const operations = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => a / b,
};

function apply(operator, a, b) {
  return Number(operations[operator](a, b).toPrecision(12));
}

// Numbers outside this range no longer fit the Display in plain notation.
function format(value) {
  const magnitude = Math.abs(value);
  const fits = magnitude === 0 || (magnitude >= 1e-6 && magnitude < 1e12);
  return fits ? String(value) : value.toExponential();
}

const errorState = { ...initialState, display: 'Error', error: true };

export function press(state, key) {
  const known = /^[0-9.]$/.test(key) || key in operations || key === '=';
  if (!known) return state;
  // The next key after the Error state starts over from a fresh Entry.
  if (state.error) state = initialState;
  if (/^[0-9.]$/.test(key)) return typeDigit(state, key);
  if (key in operations) return pressOperator(state, key);
  return pressEquals(state);
}

function pressOperator(state, operator) {
  if (state.pending && !state.typing) return { ...state, pending: operator };
  const accumulator = state.pending
    ? apply(state.pending, state.accumulator, Number(state.entry))
    : currentValue(state);
  if (!Number.isFinite(accumulator)) return errorState;
  return {
    ...state,
    display: format(accumulator),
    entry: '0',
    typing: false,
    accumulator,
    pending: operator,
  };
}

function pressEquals(state) {
  if (state.pending) {
    const operand = Number(state.entry);
    const result = apply(state.pending, state.accumulator, operand);
    if (!Number.isFinite(result)) return errorState;
    return {
      ...state,
      display: format(result),
      entry: '0',
      typing: false,
      accumulator: result,
      pending: null,
      repeat: { operator: state.pending, operand },
    };
  }
  if (state.repeat) {
    const result = apply(state.repeat.operator, state.accumulator, state.repeat.operand);
    if (!Number.isFinite(result)) return errorState;
    return { ...state, display: format(result), accumulator: result };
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
