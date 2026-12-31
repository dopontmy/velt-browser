// Teljes képernyőn (HTML-videó, pl. YouTube, vagy F11) a böngészősáv eltűnik:
// a lap nézet a teljes ablakot kitölti, felül nincs 82 px-es sáv.
const CHROME_HEIGHT = 82;
function topInset(state = {}) {
  return state.fullscreen || state.htmlFullscreen ? 0 : CHROME_HEIGHT + Math.max(0, Number(state.dropdownHeight) || 0);
}
function viewBounds(state, width, height) {
  const y = topInset(state);
  return { x: 0, y, width, height: Math.max(0, height - y) };
}
module.exports = { CHROME_HEIGHT, topInset, viewBounds };
