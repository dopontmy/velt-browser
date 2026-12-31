// Brave Shields filterlisták (ABP/uBO szintaxis) motorja Velt Browserhez.
// A listákat futásidőben a felhasználó saját Brave profiljából olvassuk
// (Brave Ad Block Updater komponensek list.txt fájljai), tartalékként a
// Velt profil brave-filters mappájából. Így a Brave frissítéseivel együtt
// frissülnek, és nem kell 9 MB listát a forrásba másolni.
const fs = require('fs');
const path = require('path');

const TYPE_MAP = {
  script: 'script', image: 'image', stylesheet: 'stylesheet', font: 'font',
  media: 'media', xmlhttprequest: 'xhr', xhr: 'xhr', subdocument: 'subFrame',
  document: 'mainFrame', ping: 'ping', websocket: 'websocket', object: 'object',
  other: 'other', popup: 'popup',
};
const KNOWN_OPTS = new Set([...Object.keys(TYPE_MAP),
  'third-party', 'first-party', 'domain', 'important', 'match-case', 'all',
  'inline-script', 'inline-font', 'generichide', 'genericblock', 'elemhide',
  'specifichide', 'csp', 'redirect', 'redirect-rule', 'rewrite', 'removeparam',
  'queryprune', 'header', 'permissions', 'denyallow', 'to', 'from', 'method',
  'strict1p', 'strict3p', 'badfilter', 'sitekey', 'mp4', 'empty', '1p', '3p', 'ipaddress']);

function parseOptions(s) {
  if (!s) return null;
  const parts = s.split(',');
  const o = { types: new Set(), notTypes: new Set(), domains: [], notDomains: [], toDomains: [], notToDomains: [], methods: [], modifiers: new Set() };
  for (let p of parts) {
    p = p.trim().toLowerCase();
    if (!p) continue;
    const eq = p.indexOf('=');
    const key = (eq >= 0 ? p.slice(0, eq) : p).replace(/^~/, '');
    if (!KNOWN_OPTS.has(key)) return null; // nem opció, hanem a minta része ($ jel a URL-ben)
    if (eq >= 0) {
      const val = p.slice(eq + 1);
      if (key === 'domain' || key === 'from') {
        for (const d of val.split('|')) {
          if (!d) continue;
          if (d.startsWith('~')) o.notDomains.push(d.slice(1));
          else o.domains.push(d);
        }
      } else if (key === 'denyallow') {
        // denyallow: cél-host kivételek (nem forrás-domain!)
        for (const d of val.split('|')) if (d) o.notToDomains.push(d.replace(/^~/, ''));
      } else if (key === 'to') {
        // to=: csak ezekre a cél-hostokra (vagy ~ esetén nem ezekre) érvényes.
        // Enélkül pl. *$xhr,3p,method=head,to=~doubleclick.net mindent blokkolna.
        for (const d of val.split('|')) {
          if (!d) continue;
          if (d.startsWith('~')) o.notToDomains.push(d.slice(1));
          else o.toDomains.push(d);
        }
      } else if (key === 'method') {
        for (const m of val.split('|')) if (m) o.methods.push(m.replace(/^~/, '').toUpperCase());
      }
      o.modifiers.add(key);
      continue;
    }
    const neg = p.startsWith('~');
    const name = neg ? p.slice(1) : p;
    if (TYPE_MAP[name]) (neg ? o.notTypes : o.types).add(TYPE_MAP[name]);
    else if (name === 'third-party' || name === '3p' || name === 'strict3p') o.thirdParty = !neg;
    else if (name === 'first-party' || name === '1p' || name === 'strict1p') o.thirdParty = neg;
    else if (name === 'important') o.important = true;
    else if (name === 'match-case') o.matchCase = true;
    else if (name === 'all') o.all = true;
    else if (name === 'badfilter') o.badfilter = true;
  }
  return o;
}

function splitOptions(line) {
  // Az utolsó $ utáni rész csak akkor opció, ha ismert kulcsszavakból áll.
  let idx = line.lastIndexOf('$');
  while (idx > 0) {
    const o = parseOptions(line.slice(idx + 1));
    if (o) return { pattern: line.slice(0, idx), options: o };
    idx = line.lastIndexOf('$', idx - 1);
  }
  return { pattern: line, options: parseOptions('') || { types: new Set(), notTypes: new Set(), domains: [], notDomains: [], toDomains: [], notToDomains: [], methods: [], modifiers: new Set() } };
}

function escapeRe(s) { return s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'); }

// ABP minta -> RegExp. || host-horgony, | eleje/vége, ^ elválasztó, * joker.
function patternToRegex(pattern, matchCase) {
  let p = pattern;
  let prefix = '';
  if (p.startsWith('||')) { prefix = '^https?://(?:[^/?#]+\\.)?'; p = p.slice(2); }
  else if (p.startsWith('|')) { prefix = '^'; p = p.slice(1); }
  let suffix = '';
  if (p.endsWith('|') && p.length > 1) { suffix = '$'; p = p.slice(0, -1); }
  let body = '';
  for (const ch of p) {
    if (ch === '*') body += '.*';
    else if (ch === '^') body += '(?:[^a-zA-Z0-9_\\-.%]|$)';
    else body += escapeRe(ch);
  }
  try { return new RegExp(prefix + body + suffix, matchCase ? '' : 'i'); }
  catch { return null; }
}

function hostSuffixMatch(host, list) {
  // list: Set of hosts; a host és bármely szülő-domainje egyezhet
  let h = host;
  while (h) {
    if (list.has(h)) return true;
    const i = h.indexOf('.');
    if (i < 0) break;
    h = h.slice(i + 1);
  }
  return false;
}

function domainOptMatch(host, domains, notDomains) {
  if (!host) return domains.length === 0;
  for (const d of notDomains) if (host === d || host.endsWith('.' + d)) return false;
  if (!domains.length) return true;
  return domains.some(d => host === d || host.endsWith('.' + d));
}

// Google Maps API / térkép-csempe erőforrások: soha ne blokkolja adblock
// (Keresési központ, beágyazott térképek). Reklám-hostok nincsenek köztük.
function isMapsApiUrl(u) {
  const h = String(u.hostname || '').toLowerCase();
  const p = u.pathname || '';
  if (h === 'maps.googleapis.com' && p.startsWith('/maps/api/')) return true;
  if (h === 'maps.gstatic.com') return true;
  if (/^khms\d+\.googleapis\.com$/.test(h)) return true;
  if (/^mt\d+\.google(apis)?\.com$/.test(h) && p.startsWith('/vt')) return true;
  if ((h === 'www.google.com' || h === 'maps.google.com') && p.startsWith('/maps/vt')) return true;
  if (/^geo\d+\.ggpht\.com$/.test(h)) return true;
  if (h === 'streetviewpixels-pa.googleapis.com') return true;
  return false;
}

function registrable(host) {
  const parts = String(host || '').split('.').filter(Boolean);
  return parts.slice(-2).join('.');
}

class BraveAdblock {
  constructor() {
    this.hostBlock = new Set();       // ||domain^ egyszerű szabályok
    this.hostAllow = new Set();
    this.rules = [];                  // összetett hálózati szabályok
    this.exceptions = [];
    this.tokenIndex = new Map();      // token -> rule[]
    this.genericCosmetic = new Set();
    this.domainCosmetic = new Map();  // host -> Set(selector)
    this.cosmeticExceptions = new Set();
    this.stats = { lists: 0, lines: 0, network: 0, exceptions: 0, cosmetic: 0, scriptlets: 0, skipped: 0, hosts: 0, sources: [] };
    this.loaded = false;
  }

  addRule(rule, isException) {
    const arr = isException ? this.exceptions : this.rules;
    arr.push(rule);
    // Token-index: a minta leghosszabb alfanumerikus darabja
    const tokens = (rule.tokenSource || '').toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 3);
    if (!tokens.length) {
      if (!this.tokenIndex.has('')) this.tokenIndex.set('', []);
      this.tokenIndex.get('').push(rule);
      return;
    }
    tokens.sort((a, b) => b.length - a.length);
    const tok = tokens[0];
    if (!this.tokenIndex.has(tok)) this.tokenIndex.set(tok, []);
    this.tokenIndex.get(tok).push(rule);
  }

  parseList(text, sourceName) {
    this.stats.lists++;
    if (sourceName) this.stats.sources.push(sourceName);
    for (let raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith('!') || line.startsWith('[')) continue;
      this.stats.lines++;
      // Kozmetikai: domain##selector, ##selector, domain#@#selector, ##+js(...)
      const cos = line.match(/^([^#]*)#(@)?#(.+)$/);
      if (cos && !line.startsWith('||')) {
        const [, domainsPart, isEx, selectorRaw] = cos;
        const selector = selectorRaw.trim();
        if (selector.startsWith('+js(') || selector.startsWith('^')) { this.stats.scriptlets++; continue; }
        // Procedurális uBO szelektorok, amiket sima CSS nem tud:
        if (/:(has-text|contains|xpath|upward|style|remove|matches-css|matches-attr|nth-ancestor|min-text-length|watch-attr)\b/.test(selector)) { this.stats.skipped++; continue; }
        if (selector.length > 500) { this.stats.skipped++; continue; }
        const domains = domainsPart ? domainsPart.split(',').map(s => s.trim().toLowerCase()).filter(Boolean) : [];
        const pos = domains.filter(d => !d.startsWith('~'));
        const neg = domains.filter(d => d.startsWith('~')).map(d => d.slice(1));
        if (isEx) {
          if (!pos.length) this.cosmeticExceptions.add(selector);
          else for (const d of pos) {
            const key = d + '\n' + selector;
            this.cosmeticExceptions.add(key);
          }
          continue;
        }
        this.stats.cosmetic++;
        if (!pos.length) {
          if (!neg.length) this.genericCosmetic.add(selector);
          else {
            // ##selector ~domain kivétellel: generikus, de a kivétel-domainen nem
            this.genericCosmetic.add(selector);
            for (const d of neg) this.cosmeticExceptions.add(d + '\n' + selector);
          }
        } else {
          for (const d of pos) {
            if (!this.domainCosmetic.has(d)) this.domainCosmetic.set(d, new Set());
            this.domainCosmetic.get(d).add(selector);
          }
        }
        continue;
      }
      // Hálózati szabály
      let isException = false;
      let body = line;
      if (body.startsWith('@@')) { isException = true; body = body.slice(2); }
      const { pattern, options } = splitOptions(body);
      if (options.badfilter) continue;
      // Csak módosító opciók (CSP, permissions, removeparam...): nem blokkolnak,
      // különben pl. *$permissions=... mindent blokkolna.
      const MOD_ONLY=['csp','removeparam','queryprune','permissions','generichide','genericblock','elemhide','specifichide','inline-script','inline-font'];
      if ([...options.modifiers].some(m=>MOD_ONLY.includes(m)) && !options.modifiers.has('redirect')) { this.stats.skipped++; continue; }
      // header/ipaddress/sitekey feltételt nem tudunk kiértékelni: kihagyjuk,
      // különben feltétel nélkül túlblokkolna (pl. Maps API xhr).
      if (['header','ipaddress','sitekey'].some(m=>options.modifiers.has(m))) { this.stats.skipped++; continue; }
      if (!pattern) continue;
      if (isException) this.stats.exceptions++; else this.stats.network++;
      // Egyszerű ||domain^ / ||domain
      const simple = pattern.match(/^\|\|([a-z0-9][a-z0-9.-]*[a-z0-9])\^?$/i);
      const restrictive = options.types.size || options.notTypes.size ||
        options.domains.length || options.notDomains.length ||
        options.toDomains.length || options.notToDomains.length ||
        options.methods.length ||
        options.thirdParty !== undefined;
      if (simple && !restrictive && !options.important) {
        (isException ? this.hostAllow : this.hostBlock).add(simple[1].toLowerCase());
        continue;
      }
      let regex = null;
      if (pattern.length > 2 && pattern.startsWith('/') && pattern.endsWith('/')) {
        try { regex = new RegExp(pattern.slice(1, -1), options.matchCase ? '' : 'i'); } catch { this.stats.skipped++; continue; }
      } else {
        regex = patternToRegex(pattern, options.matchCase);
        if (!regex) { this.stats.skipped++; continue; }
      }
      this.addRule({
        regex, options, exception: isException,
        important: !!options.important,
        // Regex-mintánál nincs megbízható token: mindig jelölt legyen.
        tokenSource: (pattern.startsWith('/') && pattern.endsWith('/')) ? '' : pattern.replace(/^\|\|/, '').replace(/^@@/, ''),
      }, isException);
    }
    // Kozmetikai kivételek alkalmazása a generikusokra
    for (const sel of [...this.genericCosmetic]) {
      if (this.cosmeticExceptions.has(sel)) this.genericCosmetic.delete(sel);
    }
    this.stats.hosts = this.hostBlock.size;
    this.loaded = true;
  }

  ruleMatches(rule, url, host, resourceType, sourceHost, method) {
    const o = rule.options;
    if (o.types.size && !o.types.has(resourceType)) return false;
    if (o.notTypes.has(resourceType)) return false;
    if (!domainOptMatch(sourceHost, o.domains, o.notDomains)) return false;
    if (!domainOptMatch(host, o.toDomains || [], o.notToDomains || [])) return false;
    // method=head bait-szabály csak HEAD-re érvényes; ismeretlen módszernél nem blokkolunk vele.
    if (o.methods && o.methods.length) {
      if (!method || !o.methods.includes(String(method).toUpperCase())) return false;
    }
    if (o.thirdParty !== undefined && sourceHost) {
      const third = registrable(host) !== registrable(sourceHost);
      if (third !== o.thirdParty) return false;
    }
    return rule.regex.test(url);
  }

  candidates(url, host) {
    const seen = new Set();
    const out = [];
    const push = arr => { if (arr) for (const r of arr) if (!seen.has(r)) { seen.add(r); out.push(r); } };
    push(this.tokenIndex.get(''));
    const tokens = new Set((host + '/' + url).toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 3));
    // A token-index kulcsa a minta leghosszabb tokenje; az URL tokenjei közt
    // részleges egyezés is lehet (pl. minta-token "doubleclick", host "doubleclick.net" -> token megvan).
    for (const t of tokens) push(this.tokenIndex.get(t));
    return out;
  }

  shouldBlock(rawUrl, resourceType, sourceUrl, method) {
    if (!this.loaded) return false;
    let u;
    try { u = new URL(rawUrl); } catch { return false; }
    if (!/^https?:$/.test(u.protocol)) return false;
    const type = resourceType || 'other';
    if (type === 'mainFrame') return false;
    if (isMapsApiUrl(u)) return false;
    const host = u.hostname.toLowerCase();
    let sourceHost = '';
    try { sourceHost = sourceUrl ? new URL(sourceUrl).hostname.toLowerCase() : ''; } catch {}
    let blocked = hostSuffixMatch(host, this.hostBlock);
    let important = false;
    const cands = this.candidates(rawUrl, host);
    for (const r of cands) {
      if (r.exception) continue;
      if (this.ruleMatches(r, rawUrl, host, type, sourceHost, method)) {
        blocked = true;
        if (r.important) { important = true; break; }
      }
    }
    if (!blocked) return false;
    if (important) return true;
    if (hostSuffixMatch(host, this.hostAllow)) return false;
    for (const r of cands) {
      if (!r.exception) continue;
      if (this.ruleMatches(r, rawUrl, host, type, sourceHost, method)) return false;
    }
    return true;
  }

  cosmeticCssFor(rawUrl) {
    if (!this.loaded) return '';
    let host = '';
    try { host = new URL(rawUrl).hostname.toLowerCase(); } catch { return ''; }
    const selectors = new Set();
    for (const sel of this.genericCosmetic) {
      if (!this.cosmeticExceptions.has(host + '\n' + sel)) selectors.add(sel);
    }
    let h = host;
    while (h) {
      const set = this.domainCosmetic.get(h);
      if (set) for (const sel of set) {
        if (!this.cosmeticExceptions.has(sel) && !this.cosmeticExceptions.has(h + '\n' + sel)) selectors.add(sel);
      }
      const i = h.indexOf('.');
      if (i < 0) break;
      h = h.slice(i + 1);
    }
    if (!selectors.size) return '';
    // Darabolva, hogy egy hibás szelektor ne vigye az egészet
    const arr = [...selectors];
    let css = '';
    for (let i = 0; i < arr.length; i += 200) {
      css += arr.slice(i, i + 200).join(',\n') + ' { display: none !important; visibility: hidden !important; }\n';
    }
    return css;
  }
}

// Brave komponens-listák felderítése a felhasználó profiljában.
function discoverBraveLists(userDataDirs) {
  const found = [];
  for (const base of userDataDirs) {
    let entries = [];
    try { entries = fs.readdirSync(base, { withFileTypes: true }); } catch { continue; }
    for (const e of entries) {
      if (!e.isDirectory() || !/^[a-z]{32}$/.test(e.name)) continue;
      const compDir = path.join(base, e.name);
      let versions = [];
      try { versions = fs.readdirSync(compDir).sort(); } catch { continue; }
      for (let i = versions.length - 1; i >= 0; i--) {
        const dir = path.join(compDir, versions[i]);
        const listFile = path.join(dir, 'list.txt');
        const manifestFile = path.join(dir, 'manifest.json');
        if (!fs.existsSync(listFile)) continue;
        let name = e.name;
        try {
          const m = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
          name = m.name || name;
        } catch {}
        if (!/Ad Block/i.test(name)) break;
        found.push({ file: listFile, name: name + ' ' + versions[i], id: e.name });
        break; // csak a legfrissebb verzió
      }
    }
    if (found.length) break;
  }
  return found;
}

function defaultBraveDirs(env = process.env, platform = process.platform) {
  const dirs = [];
  if (platform === 'win32') {
    if (env.LOCALAPPDATA) dirs.push(path.join(env.LOCALAPPDATA, 'BraveSoftware', 'Brave-Browser', 'User Data'));
    if (env.USERPROFILE) dirs.push(path.join(env.USERPROFILE, 'AppData', 'Local', 'BraveSoftware', 'Brave-Browser', 'User Data'));
  } else if (platform === 'darwin') {
    if (env.HOME) dirs.push(path.join(env.HOME, 'Library', 'Application Support', 'BraveSoftware', 'Brave-Browser'));
  } else if (env.HOME) {
    dirs.push(path.join(env.HOME, '.config', 'BraveSoftware', 'Brave-Browser'));
  }
  return dirs;
}

function loadFromBrave(engine, opts = {}) {
  const dirs = opts.braveDirs || defaultBraveDirs();
  let lists = discoverBraveLists(dirs);
  let from = 'brave';
  if (!lists.length && opts.fallbackDir) {
    try {
      lists = fs.readdirSync(opts.fallbackDir)
        .filter(f => f.endsWith('.txt'))
        .map(f => ({ file: path.join(opts.fallbackDir, f), name: 'brave-filters/' + f }));
      from = 'fallback';
    } catch {}
  }
  for (const l of lists) {
    try { engine.parseList(fs.readFileSync(l.file, 'utf8'), l.name); } catch {}
  }
  engine.stats.from = lists.length ? from : 'none';
  return lists;
}

module.exports = { BraveAdblock, discoverBraveLists, defaultBraveDirs, loadFromBrave, patternToRegex, splitOptions, isMapsApiUrl };
