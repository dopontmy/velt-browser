const assert = require('assert');
const { shortcutPaths, ensureShortcutIdentity } = require('../src/shortcut-identity');

const env = { APPDATA: 'C:\\Users\\x\\AppData\\Roaming', USERPROFILE: 'C:\\Users\\x' };
const paths = shortcutPaths(env, 'Velt Browser Beta');
assert.equal(paths.length, 3);
assert(paths.some(p => p.includes('User Pinned\\TaskBar\\Velt Browser Beta.lnk')), 'pinned taskbar path');
assert(paths.some(p => p.includes('Start Menu\\Programs\\Velt Browser Beta.lnk')), 'start menu path');
assert(paths.some(p => p.endsWith('Desktop\\Velt Browser Beta.lnk')), 'desktop path');

const execPath = 'D:\\VeltBrowserBeta\\Velt Browser Beta.exe';
const appId = 'hu.domydev.velt-browser.beta';

// Helyes parancsikonhoz nem nyúlunk (a 'replace' minden induláskor
// felülírta a pint és elveszett az AUMID -> pin eltűnt a tálcáról).
{
  const calls = [];
  const updated = ensureShortcutIdentity({
    shell: {
      readShortcutLink: () => ({ target: execPath, appUserModelId: appId }),
      writeShortcutLink: (...a) => { calls.push(a); return true; }
    },
    fs: { existsSync: () => true },
    env, execPath, appId, appName: 'Velt Browser Beta'
  });
  assert.equal(updated.length, 0);
  assert.equal(calls.length, 0, 'correct shortcuts untouched');
}

// Hiányzó AUMID esetén helyben 'update', sosem 'replace'.
// Hiányzó parancsikont (törölt pin/asztali ikon) nem hozunk létre.
{
  const existing = new Set([paths[0], paths[1]]);
  const calls = [];
  const updated = ensureShortcutIdentity({
    shell: {
      readShortcutLink: () => ({ target: execPath, appUserModelId: '' }),
      writeShortcutLink: (lnk, op, opts) => { calls.push([lnk, op, opts]); return true; }
    },
    fs: { existsSync: p => existing.has(p) },
    env, execPath, appId, appName: 'Velt Browser Beta'
  });
  assert.equal(updated.length, 2);
  assert.equal(calls.length, 2);
  for (const [, op, opts] of calls) {
    assert.equal(op, 'update', 'never replace existing shortcut');
    assert.equal(opts.appUserModelId, appId);
    assert.equal(opts.target, execPath);
  }
}
console.log('shortcut-identity tesztek OK');
