// Maps a KeyboardEvent to a calculator key press, or null if the key is not ours.
export function keyPressFor(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return null;
  if (/^[0-9.+\-*/=]$/.test(event.key)) return event.key;
  if (event.key === 'Enter') return '=';
  if (event.key === 'Backspace') return 'Backspace';
  if (event.key === 'Escape') return 'C';
  return null;
}
