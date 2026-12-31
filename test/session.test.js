const assert=require('assert');const {snapshot,normalizeSession,pick,allKeys}=require('../src/session');
const s=snapshot([{active:2,tabs:[{id:1,url:'https://kick.com/forry',title:'Forry'},{id:2,url:'https://www.facebook.com/',title:'Facebook'},{id:3,url:'about:blank',title:'x'}]},{active:4,tabs:[{id:4,url:'velt://home',title:'Kezdőlap'}]}]);
assert.strictEqual(s.tabCount,3);assert.strictEqual(s.windows.length,2);assert.strictEqual(s.windows[0].activeIndex,1);
assert.deepStrictEqual(allKeys(s),['0:0','0:1','1:0']);
const p=pick(s,['0:1']);assert.strictEqual(p.length,1);assert.strictEqual(p[0].tabs[0].url,'https://www.facebook.com/');
assert.strictEqual(pick(s,[]).length,0);
assert.strictEqual(normalizeSession(null).tabCount,0);
assert.strictEqual(normalizeSession({windows:[{tabs:[{url:'javascript:alert(1)'}]}]}).tabCount,0);
console.log('session ok');
