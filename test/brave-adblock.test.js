const assert=require('assert');
const {BraveAdblock}=require('../src/brave-adblock');
const e=new BraveAdblock();
e.parseList([
'! teszt lista',
'||doubleclick.net^',
'||ads.example.com/banner/*$image',
'/track(ing)?\\.js/$script',
'@@||doubleclick.net/allowed.js',
'||tracker.hu^$third-party',
'||onlyscript.hu^$script',
'example.hu##.ad-banner',
'##.generic-ad',
'##.generic-excepted',
'#@#.generic-excepted',
'youtube.com##ytd-ad-slot-renderer',
'##+js(noeval)',
'example.hu##div:has-text(Reklám)',
].join('\n'),'teszt');
assert(e.shouldBlock('https://stats.g.doubleclick.net/x','xhr','https://index.hu/'));
assert(!e.shouldBlock('https://doubleclick.net/allowed.js','script','https://index.hu/'),'kivétel');
assert(e.shouldBlock('https://ads.example.com/banner/a.png','image','https://index.hu/'));
assert(!e.shouldBlock('https://ads.example.com/banner/a.png','script','https://index.hu/'),'típus');
assert(e.shouldBlock('https://x.hu/tracking.js','script','https://index.hu/'));
assert(e.shouldBlock('https://tracker.hu/p.gif','image','https://index.hu/'),'third-party');
assert(!e.shouldBlock('https://tracker.hu/p.gif','image','https://tracker.hu/'),'first-party enged');
assert(e.shouldBlock('https://onlyscript.hu/a.js','script','https://index.hu/'));
assert(!e.shouldBlock('https://onlyscript.hu/a.png','image','https://index.hu/'));
assert(!e.shouldBlock('https://www.google.com/search','xhr','https://www.google.com/'));
assert(!e.shouldBlock('https://doubleclick.net/','mainFrame',''));
const css=e.cosmeticCssFor('https://www.example.hu/cikk');
assert(css.includes('.ad-banner')&&css.includes('.generic-ad'),'kozmetikai domain+generikus');
assert(!css.includes('.generic-excepted'),'kozmetikai kivétel');
assert(!css.includes('ytd-ad-slot'),'más domain nem');
assert(e.cosmeticCssFor('https://www.youtube.com/watch').includes('ytd-ad-slot-renderer'));
assert(e.stats.scriptlets===1&&e.stats.skipped>=1,'scriptlet/procedurális számolva');
// Regresszió: HEAD-bait szabály method/to nélkül minden 3p xhr-t blokkolt (Maps API is)
const e2=new BraveAdblock();
e2.parseList([
'*$xhr,3p,method=head,redirect-rule=nooptext:-1,to=~adblockanalytics.com|~doubleclick.net|~pagead2.googlesyndication.com',
'||imasdk.googleapis.com^',
'*$script,3p,denyallow=googleapis.com|gstatic.com,domain=pelda.hu',
].join('\n'),'maps-regresszio');
const findSrc='https://www.google.com/android/find/people';
assert(!e2.shouldBlock('https://maps.googleapis.com/maps/api/js?key=X&libraries=places','xhr',findSrc,'GET'),'Maps API GET engedve');
assert(!e2.shouldBlock('https://maps.googleapis.com/maps/api/js?key=X','script',findSrc,'GET'),'Maps API script engedve');
assert(!e2.shouldBlock('https://maps.gstatic.com/maps-api-v3/api/js/59/9/main.js','xhr',findSrc,'GET'),'maps.gstatic engedve');
assert(!e2.shouldBlock('https://fonts.googleapis.com/css?family=Roboto','xhr',findSrc,'GET'),'fonts xhr GET engedve');
assert(!e2.shouldBlock('https://www.google.com/maps/vt?pb=!1m5','image',findSrc,'GET'),'maps vt csempe engedve');
assert(e2.shouldBlock('https://bait.example.com/probe','xhr','https://index.hu/','HEAD'),'HEAD bait blokkolva');
assert(!e2.shouldBlock('https://bait.example.com/probe','xhr','https://index.hu/','GET'),'GET nem bait');
assert(!e2.shouldBlock('https://pagead2.googlesyndication.com/probe','xhr','https://index.hu/','HEAD'),'to=~ kivétel cél engedve');
assert(e2.shouldBlock('https://imasdk.googleapis.com/js/sdkloader/ima3.js','script',findSrc,'GET'),'IMA reklám továbbra is blokkolva');
assert(!e2.shouldBlock('https://ajax.googleapis.com/ajax/libs/jquery.min.js','script','https://pelda.hu/','GET'),'denyallow cél engedve');
assert(e2.shouldBlock('https://cdn.example.com/ads.js','script','https://pelda.hu/','GET'),'denyallow-on kívüli 3p script blokkolva');
console.log('brave-adblock OK',JSON.stringify(e.stats));
