const assert=require('assert');const fs=require('fs');const path=require('path');
const pm=require('../src/private-mode');
const p1=pm.privatePartition(1000,0.1),p2=pm.privatePartition(1000,0.2);
assert.notStrictEqual(p1,p2);assert.ok(pm.isPrivatePartition(p1));assert.ok(!p1.startsWith('persist:'));
assert.strictEqual(pm.privateUrl('velt://history'),'velt://private');
assert.strictEqual(pm.privateUrl('velt://downloads?action=clear'),'velt://private');
assert.strictEqual(pm.privateUrl('https://example.com'),'https://example.com');
assert.ok(pm.canAdopt(true,true)&&pm.canAdopt(false,false)&&!pm.canAdopt(true,false)&&!pm.canAdopt(false,true));
const main=fs.readFileSync(path.join(__dirname,'../src/main.js'),'utf8');
const ui=fs.readFileSync(path.join(__dirname,'../src/ui.html'),'utf8');
// Ctrl+Shift+N mindenhol inkognitót nyit (oldal + böngészőfelület)
assert.ok(main.includes("k==='n'&&input.shift")&&main.includes('createWindow({private:true})'));
assert.ok(ui.includes("api.nav('privateWindow')"));assert.ok(!ui.includes("k==='n'&&e.shiftKey){e.preventDefault();api.nav('mainMenu')}"));
// Nincs előzmény/keresőindex/session/bezárt fül mentés inkognitóból
assert.ok(main.includes('if(!t.private&&/^https?:/.test(u)){store.history.unshift'));
assert.ok(main.includes("windows.filter(w=>!w.private&&!w.spare)"));
assert.ok(main.includes('if(!t.private&&/^https?:/.test(t.url)){closedTabs.push'));
// Külön session, bezáráskor törlés, autofill kikapcsolva inkognitóban
assert.ok(main.includes('session.fromPartition(privateMode.privatePartition())'));
assert.ok(main.includes('clearStorageData'));assert.ok(main.includes('if(t.private)return;try{const host'));
assert.ok(main.includes('s.protocol.handle'));assert.ok(main.includes('registerVeltProtocol(W.session)')||main.includes('registerVeltProtocol(s)'));
console.log('private ok');
