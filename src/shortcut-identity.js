// Tálca-pin megőrzése frissítéskor.
//
// Gyökérok (1.1.9): az app minden induláskor 'replace' művelettel írta felül
// a meglévő .lnk fájlokat (Start menü, Asztal, tálcára rögzített). A replace
// új parancsikont hoz létre, az AppUserModelID tulajdonság nem került bele,
// így a Windows a rögzített ikont és a futó ablakot külön appnak látta és
// frissítés után a pin eltűnt a tálcáról (a .lnk fájl megmaradt, AUMID nélkül).
//
// Javítás: csak akkor írunk, ha a meglévő parancsikon célja vagy AUMID-ja
// eltér, és akkor is 'update' művelettel (helyben frissít, nem hoz létre
// új fájlt). Hiányzó parancsikont nem hozunk létre: pint/asztali ikont nem
// kényszerítünk a felhasználóra, ha törölte. A pin visszaállítását
// frissítéskor a telepítő végzi (build/installer.nsh).
const path = require('path');

function shortcutPaths(env, appName) {
  const name = appName + '.lnk';
  const paths = [];
  if (env.APPDATA) {
    paths.push(path.win32.join(env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', name));
    paths.push(path.win32.join(env.APPDATA, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar', name));
  }
  if (env.USERPROFILE) paths.push(path.win32.join(env.USERPROFILE, 'Desktop', name));
  return paths;
}

function ensureShortcutIdentity({ shell, fs, env, execPath, appId, appName }) {
  const updated = [];
  for (const lnk of shortcutPaths(env || {}, appName)) {
    try {
      if (!fs.existsSync(lnk)) continue;
      let current = null;
      try { current = shell.readShortcutLink(lnk); } catch {}
      const targetOk = current && current.target &&
        current.target.toLowerCase() === execPath.toLowerCase();
      const aumidOk = current && current.appUserModelId === appId;
      if (targetOk && aumidOk) continue;
      const ok = shell.writeShortcutLink(lnk, 'update', {
        target: execPath,
        cwd: path.win32.dirname(execPath),
        icon: execPath,
        iconIndex: 0,
        appUserModelId: appId,
        description: appName
      });
      if (ok) updated.push(lnk);
    } catch {}
  }
  return updated;
}

module.exports = { shortcutPaths, ensureShortcutIdentity };
