const assert=require('assert');
const {menuModel}=require('../src/menu');
const pages=require('../src/pages');
const {THEMES,themeById}=require('../src/themes');
const m=menuModel({adblock:true,zoomPct:100,themeName:'Velt'});
const ids=m.map(x=>x.id).filter(Boolean);
for(const id of ['newTab','privateWindow','history','downloads','bookmarks','restorePicker','zoom','theme','settings','support'])
 assert(ids.includes(id),'missing menu '+id);
assert(m.find(x=>x.id==='adblock').checked===true);
assert(!ids.includes('account'),'login menu removed');
const set=pages.settingsPage({settings:{theme:'velt',adblock:true,searchEngine:'google',restoreMode:'ask',sleepMinutes:5},theme:themeById('velt'),themes:THEMES,pwCount:2,bookmarkCount:333});
assert(set.includes('Beállítások')&&set.includes('Téma')&&!set.includes('Bejelentkezés')&&!set.includes('velt://account'));
assert(!pages.accountPage,'account page removed');
const hist=pages.listPage('Előzmények','x',[{url:'https://example.com',title:'<b>x</b>',at:Date.now()}],themeById('velt'));
assert(!hist.includes('<b>x</b>'),'xss escape');
console.log('menu/pages OK');
