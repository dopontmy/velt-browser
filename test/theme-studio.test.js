const assert=require('assert');
const fs=require('fs');
const t=require('../src/themes');
const store={settings:{theme:'velt'},customThemes:[]};
// kiterjesztett színek + preset + ikon
const mine=t.saveCustomTheme(store,{name:'Stúdió',bg:'#101820',accent:'#00ff88',text:'#ffffff',
 topbar:'#112233',tabActive:'#223344',tabInactive:'#0a0f14',address:'#334455',menu:'#445566',
 homeBg:'#0b1220',homeText:'#eef4ff',tile:'#1b2a3a',tileText:'#a9bfd4',
 preset:'pill',iconId:'gold',iconData:'data:image/png;base64,iVBORw0KGgo='});
assert.equal(mine.topbar,'#112233');assert.equal(mine.tabActive,'#223344');
assert.equal(mine.homeBg,'#0b1220');assert.equal(mine.tile,'#1b2a3a');
assert.equal(mine.shape,'pill');assert.equal(mine.density,'roomy');
assert.equal(mine.iconId,'gold');assert(mine.iconData.startsWith('data:image/png'));
// rossz ikon eldobva
assert.equal(t.cleanIconData('data:text/html;base64,PHNjcmlwdD4='),'');
assert.equal(t.cleanIconData('https://evil.example/x.png'),'');
assert.equal(t.saveCustomTheme(store,{name:'Rossz ikon',iconId:'nincs',iconData:'javascript:alert(1)'}).iconId,'velt');
// beépített téma alapértékek
const velt=t.resolveTheme({settings:{theme:'velt'},customThemes:[]});
assert.equal(velt.topbar,velt.bg3);assert.equal(velt.homeBg,velt.bg);assert.equal(velt.iconId,'velt');
// JSON export/import kör
const json=t.themeToJson(mine);
const back=t.parseThemeJson(json);
assert.equal(back.name,'Stúdió');assert.equal(back.topbar,'#112233');assert.equal(back.iconId,'gold');
assert.equal(t.parseThemeJson('nem json'),null);
assert.equal(t.parseThemeJson('{"veltTheme":99}'),null);
assert.equal(t.parseThemeJson('[1,2]'),null);
// beépített ikonfájlok léteznek
for(const id of t.ICON_IDS)assert(fs.existsSync(__dirname+'/../src/assets/icons/'+id+'.png'),'icon '+id);
// stúdió oldal
const pages=require('../src/pages');
const html=pages.themesPage({theme:mine,themes:t.allThemes(store),customThemes:store.customThemes,settings:store.settings,edit:mine});
for(const x of ['Téma stúdió','Felső sáv / lapsáv','Aktív lap','Címsáv','Menü / popup','Kezdőlap háttér','Dizájn előbeállítás','Alkalmazás ikon','JSON export','JSON import','exe fájl ikonja'])
 assert(html.includes(x),'studio missing: '+x);
assert(!html.includes('fül'),'lap terminology');
// kezdőlap szerkesztő mód
const home=require('../src/search-ui').page({bookmarks:[],homeTiles:[{title:'Kick',url:'https://kick.com'}],theme:mine});
assert(home.includes('id="editTilesBtn"')&&home.includes('Szerkesztés'));
assert(home.includes('body.editing'));
assert(home.includes('Új lap')&&!home.includes('Új fül'));
// menü lap + sötét
const {menuModel}=require('../src/menu');
const m=menuModel({darkOn:true});
assert(m.find(x=>x.id==='newTab').label==='Új lap');
assert(m.find(x=>x.id==='forceDark').checked===true);
console.log('theme studio ok');
// 0.6.16: explicit accent wins over stale CSS template + persistence roundtrip
const fs2=require('fs'),os=require('os'),path=require('path');
const store2={settings:{theme:'velt',showOwnThemes:true},customThemes:[]};
const saved=t.saveCustomTheme(store2,{id:'custom-accent',name:'Accent',accent:'#ff00aa',bg:'#101820',topbar:'#112233',css:t.CSS_TEMPLATE});
assert.equal(saved.accent,'#ff00aa','accent not overwritten by CSS template');
store2.settings.theme=saved.id;
const tmpFile=path.join(os.tmpdir(),'velt-theme-roundtrip-'+Date.now()+'.json');
fs2.writeFileSync(tmpFile,JSON.stringify(store2));
const reloaded=JSON.parse(fs2.readFileSync(tmpFile,'utf8'));fs2.unlinkSync(tmpFile);
assert.equal(t.resolveTheme(reloaded).accent,'#ff00aa','accent survives reload');
assert.equal(t.resolveTheme(reloaded).topbar,'#112233');
// live preview + popout + dirty/cancel/saved UI
const html2=pages.themesPage({theme:saved,themes:t.allThemes(store2),customThemes:store2.customThemes,settings:store2.settings,edit:saved});
for(const x of ['studioPreview','popoutPreview','Külön ablakba','dirtyState','Nem mentett módosítás','cancelTheme','Mégse / visszaállítás','preview-render','preview-open','preview-update','Mentve ✓'])
 assert(html2.includes(x),'preview ui missing: '+x);
const prev=pages.themePreviewPage(saved);
assert(prev.includes('--accent:#ff00aa')&&prev.includes('Kezdőlap'));
const mainSrc=fs.readFileSync(__dirname+'/../src/main.js','utf8');
assert(mainSrc.includes('openThemePreview')&&mainSrc.includes('verifyPersistedTheme')&&mainSrc.includes("velt://theme-preview"));
console.log('theme save/preview ok');
// 0.6.17 autosave + reopen loads saved, no CSS-template reset on load
const html3=pages.themesPage({theme:saved,themes:t.allThemes(store2),customThemes:store2.customThemes,settings:store2.settings,edit:saved});
for(const x of ['scheduleAutosave','Automatikusan mentve','autosave(true)','updCss(false)','650','profilba'])
 assert(html3.includes(x),'autosave missing: '+x);
assert(html3.includes('value="#ff00aa"'),'editor loads saved accent');
assert(!html3.includes('updCss();dirtyCheck'),'load must not sync CSS template over colors');
const main17=fs.readFileSync(__dirname+'/../src/main.js','utf8');
assert(main17.includes('velt-themes.json')&&main17.includes('writeThemeFile'));
assert(main17.includes("act!=='new'")&&main17.includes('active.custom'),'editor defaults to active custom theme');
// autosave roundtrip: change accent, persist store JSON, reload, editor value
const store3=JSON.parse(JSON.stringify(store2));
const upd=t.saveCustomTheme(store3,{...saved,accent:'#00ccff'});store3.settings.theme=upd.id;
const re3=JSON.parse(JSON.stringify(store3));
assert.equal(t.resolveTheme(re3).accent,'#00ccff');
const html4=pages.themesPage({theme:t.resolveTheme(re3),themes:t.allThemes(re3),customThemes:re3.customThemes,settings:re3.settings,edit:t.resolveTheme(re3)});
assert(html4.includes('value="#00ccff"'),'reopened editor shows autosaved accent');
console.log('theme autosave ok');
