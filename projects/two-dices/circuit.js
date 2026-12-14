// The prototype is shown in its orientation on slide 33. A is the upper-left
// reading, B the right reading. The third indicator is lit for 2 < 6.
export const weights = [4, 2, 1];
export const bits = n => n.toString(2).padStart(3, '0');
export const isFace = n => Number.isInteger(n) && n >= 1 && n <= 6;
export const segments = ['', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg'];
export const relation = (a, b) => !isFace(a) || !isFace(b) ? null : a > b ? '>' : a < b ? '<' : '=';
export const halfPeriod = [7, 4, 2];
export function timerCode(tick) {
  return weights.reduce((code, w, bit) => code + w * (Math.floor(tick / halfPeriod[bit]) % 2), 0);
}
export const initial = () => ({a: 2, b: 6, q: 6, tick: 4, manual: true, dip: 2});

export function setSource(state, manual) {
  if (state.manual === manual) return;
  state.manual = manual;
  state.a = manual ? state.dip : timerCode(state.tick);
}
export function setDIP(state, value) {
  if (!Number.isInteger(value) || value < 0 || value > 7) return;
  state.manual = true;
  state.a = state.dip = value;
}
export function toggleInput(state, weight) {
  if (weights.includes(weight)) setDIP(state, state.dip ^ weight);
}
// The slide deck does not show Q8/Q9 connections. Hold the previous face
// throughout all invalid counter states for the single-pulse demonstration.
export function pulse(state) {
  state.q = (state.q + 1) % 10;
  if (isFace(state.q)) state.b = state.q;
}
function tickTimers(state) {
  const raw = timerCode(++state.tick);
  if (isFace(raw)) state.a = raw;
}
export function stepFace(state, side) {
  if (side === 'b') {
    do pulse(state); while (!isFace(state.q));
  } else if (!state.manual) {
    const before = state.a;
    do tickTimers(state); while (!isFace(timerCode(state.tick)) || state.a === before);
  }
}
// In the preview use equiprobable faces, then advance to matching samples
// so the corresponding signals can be inspected after the roll.
export function finishRoll(state, rng = Math.random) {
  if (!state.manual) {
    const targetA = 1 + Math.floor(rng() * 6);
    do tickTimers(state); while (timerCode(state.tick) !== targetA);
  }
  const targetB = 1 + Math.floor(rng() * 6);
  do pulse(state); while (state.q !== targetB);
}
