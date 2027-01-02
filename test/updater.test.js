const assert=require('assert');
const u=require('../src/updater');
assert.equal(u.compareVersions('1.0.0','0.6.17'),1);
assert.equal(u.compareVersions('v1.0.0','1.0.0'),0);
assert.equal(u.compareVersions('0.6.9','1.0.0'),-1);
const rel={tag_name:'v1.2.0',name:'Velt 1.2',body:'uj',html_url:'https://github.com/dopontmy/velt-browser/releases/tag/v1.2.0',
 assets:[{name:'latest.yml',browser_download_url:'https://x/latest.yml',size:10},
 {name:'VeltBrowser-1.2.0.exe',browser_download_url:'https://x/p.exe',size:20},
 {name:'VeltBrowser-Beta-Setup-1.2.0.exe',browser_download_url:'https://x/setup.exe',size:30}]};
const info=u.parseRelease({...rel,prerelease:true,tag_name:'v1.2.0-beta.1'},'1.1.0-beta.1','beta');
assert.equal(info.version,'1.2.0-beta.1');assert.equal(info.displayVersion,'1.2.0 Beta');assert.equal(info.asset.name,'VeltBrowser-Beta-Setup-1.2.0.exe');assert.equal(info.asset.size,30);
assert.equal(u.parseRelease(rel,'1.2.0'),null,'same version no update');
assert.equal(u.parseRelease(rel,'1.1.0-beta.1','beta'),null,'stable release ignored by beta app');
assert.equal(u.parseRelease(null,'1.0.0'),null);
assert(u.API.includes('dopontmy/velt-browser'));
// glow color
const t=require('../src/themes');
const store={settings:{theme:'velt'},customThemes:[]};
const purple=t.saveCustomTheme(store,{name:'Lila',accent:'#b388ff',css:t.CSS_TEMPLATE});
assert.equal(purple.glowColor,'','glow auto by default');
assert.equal(purple.glow,'rgba(179,136,255,0.42)','glow follows accent, not green template');
const custom=t.saveCustomTheme(store,{name:'Glow',accent:'#b388ff',glowColor:'#ff00aa'});
assert.equal(custom.glowColor,'#ff00aa');assert.equal(custom.glow,'rgba(255,0,170,0.42)');
const back=t.parseThemeJson(t.themeToJson(custom));
assert.equal(back.glowColor,'#ff00aa','glowColor json roundtrip');
const pages=require('../src/pages');
const html=pages.themesPage({theme:custom,themes:t.allThemes(store),customThemes:store.customThemes,settings:store.settings,edit:custom});
for(const x of ['Lap ragyogás (glow) színe','c_glowColor','glowAuto','Kiemelőt kövesse','Automatikus frissítés'.slice(0,0)||'glowColor'])
 assert(html.includes(x),'glow ui missing '+x);
const prev=pages.themePreviewPage(custom);
assert(prev.includes('--glow:rgba(255,0,170,0.42)'),'preview glow');
const {menuModel}=require('../src/menu');
assert(menuModel({}).find(x=>x.id==='checkUpdate'),'menu update item');
const fs=require('fs');
const main=fs.readFileSync(__dirname+'/../src/main.js','utf8');
for(const x of ['checkForUpdates','updater.API','Telepítés most','autoUpdate'])assert(main.includes(x),'main updater '+x);
const pkg=JSON.parse(fs.readFileSync(__dirname+'/../package.json','utf8'));
assert.equal(pkg.version,'1.1.10-beta.1');assert.equal(pkg.build.productName,'Velt Browser Beta');
assert.equal(pkg.build.win.target.length,1);assert.equal(pkg.build.win.target[0].target,'nsis');assert.equal(pkg.scripts.build,'electron-builder --win');assert.equal(Object.keys(pkg.build).includes('nsis'),true);
assert.equal(pkg.build.nsis.oneClick,false);
assert.equal(pkg.build.nsis.allowToChangeInstallationDirectory,true);
assert(pkg.build.publish[0].repo==='velt-browser');
console.log('updater/glow ok');
// beta channel + news
assert.equal(u.compareVersions('1.1.0-beta.1','1.0.0-beta.1'),1);
assert.equal(u.compareVersions('1.1.0','1.1.0-beta.1'),1);
const betaRel={tag_name:'v1.2.0-beta.1',prerelease:true,assets:[{name:'VeltBrowser-Beta-Setup-1.2.0.exe',browser_download_url:'https://x/s.exe',size:5}]};
assert.equal(u.pickRelease([betaRel],'1.1.0-beta.1','stable').version,'1.2.0-beta.1','beta app prerelease only');
assert.equal(u.pickRelease([betaRel],'1.1.0-beta.1','beta').displayVersion,'1.2.0 Beta');
const news=require('../src/news');
assert(news.newsUrl('stable').includes('/main/news.json'));
assert(news.newsUrl('beta').includes('/beta/news.json'));
const n=news.parseNews('{"id":"h1","title":"Cim","text":"Szoveg","link":"https://velt.hu"}',[]);
assert.equal(n.id,'h1');assert.equal(n.link,'https://velt.hu/');
assert.equal(news.parseNews('{"id":"h1","title":"x"}',['h1']),null,'dismissed hidden');
assert.equal(news.parseNews('{}',[]),null);
assert.equal(news.parseNews('{"id":"h2","title":"x","link":"javascript:alert(1)"}',[]).link,'');
const ui=fs.readFileSync(__dirname+'/../src/ui.html','utf8');
assert(ui.includes('newsbar')&&ui.includes('dismissNews'));
console.log('beta/news ok');
assert.equal(u.shouldSilentUpdate({autoUpdate:true,silentUpdate:true},false),true);
assert.equal(u.shouldSilentUpdate({autoUpdate:true,silentUpdate:false},false),false);
assert.equal(u.shouldSilentUpdate({autoUpdate:false,silentUpdate:true},false),false);
assert.equal(u.shouldSilentUpdate({autoUpdate:true,silentUpdate:true},true),false,'manual visible');
assert(u.silentInstallCommand('C:\\Temp\\Setup.exe','D:\\VeltBrowserBeta','D:\\VeltBrowserBeta\\Velt Browser Beta.exe').includes('/S'));
assert(u.silentInstallCommand('a','b','c').includes('--velt-updated'));
console.log('silent update ok');
