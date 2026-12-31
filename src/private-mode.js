'use strict';
// Inkognitó segédfüggvények: külön, nem perzisztens Electron session minden
// inkognitó ablaknak (nincs "persist:" előtag -> cookie/cache csak memóriában).
function privatePartition(now = Date.now(), rand = Math.random()) {
  return 'velt-private-' + now + '-' + Math.floor(rand * 1e9).toString(36);
}
function isPrivatePartition(name) {
  return typeof name === 'string' && name.startsWith('velt-private-') && !name.startsWith('persist:');
}
// Normál előzmény/letöltés oldal inkognitóban nem nyílhat meg.
function blockedInPrivate(url) {
  return /^velt:\/\/(history|downloads)(\b|\/|\?|#|$)/i.test(String(url || ''));
}
function privateUrl(url) {
  return blockedInPrivate(url) ? 'velt://private' : url;
}
// Lap csak azonos módú ablakba húzható át (inkognitó <-> normál keverés tilos).
function canAdopt(windowPrivate, tabPrivate) {
  return !!windowPrivate === !!tabPrivate;
}
module.exports = { privatePartition, isPrivatePartition, blockedInPrivate, privateUrl, canAdopt };
