const assert=require('assert');
const fd=require('../src/force-dark');
const store={};
assert.equal(fd.originOf('https://example.com/a?b=1'),'https://example.com');
assert.equal(fd.originOf('velt://home'),'');
assert.equal(fd.originOf('nem-url'),'');
assert.equal(fd.isDarkFor(store,'https://example.com/x'),false);
assert.equal(fd.toggleDark(store,'https://example.com/x'),true);
assert.equal(fd.isDarkFor(store,'https://example.com/masik'),true,'per-origin persist');
assert.equal(fd.isDarkFor(store,'https://sub.example.com/'),false,'subdomain separate');
assert.equal(fd.toggleDark(store,'https://example.com/'),false);
assert.equal(fd.isDarkFor(store,'https://example.com/'),false,'toggle off restores');
assert.equal(fd.toggleDark(store,'velt://home'),null,'internal page no-op');
// inkognitó: csak memóriában
const priv=new Set();
assert.equal(fd.toggleDark(store,'https://example.org/',priv),true);
assert.equal(fd.isDarkFor(store,'https://example.org/',priv),true);
assert(!store.forceDarkOrigins.includes('https://example.org'),'private not persisted');
// CSS: média visszafordítva
assert(fd.DARK_CSS.includes('invert(.92)'));
assert(/img,video,canvas/.test(fd.DARK_CSS));
// UI gomb a pajzs után
const ui=require('fs').readFileSync(__dirname+'/../src/ui.html','utf8');
assert(ui.indexOf('id="shield"')<ui.indexOf('id="darkBtn"'),'dark button right of shield');
assert(ui.includes("api.nav('forceDark')"));
console.log('force dark ok');
