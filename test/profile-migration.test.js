const assert=require('assert');const {mergeStore}=require('../src/profile-migration');const {clientHintHeaders}=require('../src/user-agent');const m=mergeStore({bookmarks:[{url:'b'}],settings:{updateChannel:'beta'}},{bookmarks:[{url:'a'},{url:'b'}],settings:{theme:'x'}});assert.deepStrictEqual(m.bookmarks.map(x=>x.url),['a','b']);assert.strictEqual(m.settings.updateChannel,'beta');const h=clientHintHeaders('131.0.6778.204');assert(!JSON.stringify(h).includes('Electron'));assert(h['sec-ch-ua'].includes('Google Chrome'));console.log('profile-migration.test OK');
// 1.1.7: profil telepítési mappán kívül, legacy átmásolás, store újraegyesítés
const fs=require('fs'),os=require('os'),path=require('path');
const pm=require('../src/profile-migration');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'velt-mig-'));
const legacy=path.join(tmp,'legacy'),beta=path.join(tmp,'beta'),stable=path.join(tmp,'stable');
fs.mkdirSync(path.join(legacy,'Network'),{recursive:true});fs.mkdirSync(path.join(legacy,'Cache'),{recursive:true});
fs.writeFileSync(path.join(legacy,'domy-store.json'),JSON.stringify({bookmarks:[{url:'l'}]}));
fs.writeFileSync(path.join(legacy,'Network','Cookies'),'x');fs.writeFileSync(path.join(legacy,'Cache','big'),'y');
assert.equal(pm.ensureProfile(beta,legacy).moved,true);
assert(fs.existsSync(path.join(beta,'domy-store.json'))&&fs.existsSync(path.join(beta,'Network','Cookies')));
assert(!fs.existsSync(path.join(beta,'Cache')),'cache nem másolódik');
assert.equal(pm.ensureProfile(beta,legacy).moved,false,'meglévő profilt nem ír felül');
// kiürült beta store + pending marker -> stabilból visszaáll, marker törlődik
fs.mkdirSync(path.join(stable,'Network'),{recursive:true});
fs.writeFileSync(path.join(stable,'domy-store.json'),JSON.stringify({bookmarks:[{url:'a'},{url:'b'}],passwordsEnc:'enc',settings:{theme:'x'}}));
fs.writeFileSync(path.join(stable,'Network','Cookies'),'stable-cookie');
fs.writeFileSync(path.join(beta,'domy-store.json'),JSON.stringify({bookmarks:[],settings:{updateChannel:'beta'}}));
pm.schedule(beta,stable);
const r=pm.applyPending(beta);
assert.equal(r.merged,true);assert(r.copied.includes('Network'));
const disk=JSON.parse(fs.readFileSync(path.join(beta,'domy-store.json'),'utf8'));
assert.deepStrictEqual(disk.bookmarks.map(x=>x.url),['a','b']);assert.equal(disk.passwordsEnc,'enc');
assert.equal(fs.readFileSync(path.join(beta,'Network','Cookies'),'utf8'),'stable-cookie');
assert(!fs.existsSync(path.join(beta,'pending-profile-migration.json')),'marker siker után törlődik');
assert(fs.existsSync(path.join(beta,'migration.log')));
// hiányzó stabil store -> marker megmarad
pm.schedule(beta,path.join(tmp,'nincs'));
assert.equal(pm.applyPending(beta).error,'no-stable-store');
assert(fs.existsSync(path.join(beta,'pending-profile-migration.json')));
console.log('profile-migration 1.1.7 tesztek OK');
