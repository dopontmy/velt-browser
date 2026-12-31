const assert = require('assert');
const { topInset, viewBounds } = require('../src/fullscreen');
// Normál ablak: 82 px böngészősáv felül
assert.strictEqual(topInset({}), 82);
assert.deepStrictEqual(viewBounds({}, 1920, 1080), { x: 0, y: 82, width: 1920, height: 998 });
// HTML teljes képernyő (YouTube): nincs felső sáv, videó kitölti az ablakot
assert.strictEqual(topInset({ htmlFullscreen: true }), 0);
assert.deepStrictEqual(viewBounds({ htmlFullscreen: true }, 1920, 1080), { x: 0, y: 0, width: 1920, height: 1080 });
// F11 böngésző teljes képernyő: szintén nincs felső sáv
assert.strictEqual(topInset({ fullscreen: true }), 0);
assert.deepStrictEqual(viewBounds({ fullscreen: true, htmlFullscreen: true }, 3840, 1080), { x: 0, y: 0, width: 3840, height: 1080 });
console.log('fullscreen.test.js OK');
