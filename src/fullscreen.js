// Teljes képernyőn (HTML-videó, pl. YouTube, vagy F11) a böngészősáv eltűnik,
// de egérrel a képernyő tetejére menve előjön (chromeReveal), Esc/F11 kilép.
const CHROME_HEIGHT = 82;
function topInset(state = {}) {
  if (state.chromeReveal) return CHROME_HEIGHT + Math.max(0, Number(state.dropdownHeight) || 0);
  return state.fullscreen || state.htmlFullscreen ? 0 : CHROME_HEIGHT + Math.max(0, Number(state.dropdownHeight) || 0);
}
function viewBounds(state, width, height) {
  const y = topInset(state);
  return { x: 0, y, width, height: Math.max(0, height - y) };
}
// Explicit kilépés (Esc/F11/új lap/új ablak): HTML és ablak fullscreen is vége,
// akkor is, ha a flag beragadt egy másik lapon.
function exitPlan(state = {}) {
  return { exitHtml: !!state.htmlFullscreen, exitWindow: !!(state.fullscreen || state.htmlFullscreen) };
}
module.exports = { CHROME_HEIGHT, topInset, viewBounds, exitPlan };
