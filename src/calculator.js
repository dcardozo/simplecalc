export const initialState = {
  display: '0',
  entry: '0',
  // True once the Entry has been typed or explicitly cleared/negated, so it is
  // an operand; false while the Display shows the Accumulator instead.
  hasEntry: false,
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

// Moves to the new Accumulator value, or to the Error state if it is not finite.
function settle(state, value, changes) {
  if (!Number.isFinite(value)) return errorState;
  return { ...state, display: format(value), accumulator: value, ...changes };
}

const handlers = {
  '=': pressEquals,
  C: pressClear,
  AC: () => initialState,
  Backspace: pressBackspace,
  '±': pressSignToggle,
};

function handlerFor(key) {
  if (/^[0-9.]$/.test(key)) return typeDigit;
  if (Object.hasOwn(operations, key)) return pressOperator;
  return Object.hasOwn(handlers, key) ? handlers[key] : null;
}

export function press(state, key) {
  const handler = handlerFor(key);
  if (!handler) return state;
  // The next key after the Error state starts over from a fresh Entry.
  if (state.error) state = initialState;
  return handler(state, key);
}

// With no Entry and no Pending operator the Display shows a result; clearing
// it clears everything, so the Display (0) and the next operation agree.
function pressClear(state) {
  if (!state.hasEntry && !state.pending && state.accumulator !== null) return initialState;
  return { ...state, display: '0', entry: '0', hasEntry: true };
}

function pressSignToggle(state) {
  const showingResult = !state.hasEntry && !state.pending && state.accumulator !== null;
  if (showingResult) {
    if (state.accumulator === 0) return state;
    const accumulator = -state.accumulator;
    return { ...state, display: format(accumulator), accumulator };
  }
  // The sign is kept on a zero Entry too (± then 5 gives -5); showEntry hides it.
  const entry = state.entry.startsWith('-') ? state.entry.slice(1) : '-' + state.entry;
  return { ...state, display: showEntry(entry), entry, hasEntry: true };
}

// The Display never shows a negative zero.
function showEntry(entry) {
  return Number(entry) === 0 ? entry.replace('-', '') : entry;
}

// Only a typed Entry can be edited; a result on the Display is left alone.
function pressBackspace(state) {
  if (!state.hasEntry) return state;
  const trimmed = state.entry.slice(0, -1);
  const entry = trimmed === '' || trimmed === '-' ? '0' : trimmed;
  return { ...state, display: showEntry(entry), entry };
}

function pressOperator(state, operator) {
  if (state.pending && !state.hasEntry) return { ...state, pending: operator };
  const value = state.pending
    ? apply(state.pending, state.accumulator, Number(state.entry))
    : currentValue(state);
  return settle(state, value, { entry: '0', hasEntry: false, pending: operator });
}

function pressEquals(state) {
  if (state.pending) {
    // With no Entry, the Accumulator is the right-hand side (2 + = shows 4).
    const operand = state.hasEntry ? Number(state.entry) : state.accumulator;
    const result = apply(state.pending, state.accumulator, operand);
    return settle(state, result, {
      entry: '0',
      hasEntry: false,
      pending: null,
      repeat: { operator: state.pending, operand },
    });
  }
  if (state.repeat) {
    return settle(state, apply(state.repeat.operator, state.accumulator, state.repeat.operand));
  }
  return state;
}

// The value an operator acts on when there is no Pending operator: the Entry
// being typed, or otherwise the Accumulator left over from the last equals.
function currentValue(state) {
  return state.hasEntry || state.accumulator === null ? Number(state.entry) : state.accumulator;
}

function typeDigit(state, key) {
  if (key === '.' && state.entry.includes('.')) return state;
  const fresh = !state.hasEntry && !state.pending ? { accumulator: null, repeat: null } : {};
  const zero = state.entry === '0' || state.entry === '-0';
  const entry = zero && key !== '.' ? state.entry.replace('0', key) : state.entry + key;
  return { ...state, ...fresh, display: showEntry(entry), entry, hasEntry: true };
}
