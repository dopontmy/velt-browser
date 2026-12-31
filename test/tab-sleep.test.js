const assert=require('assert');
const {canSleep,sleepTab,wakeTab,isSleepBlank,preserved}=require('../src/tab-sleep');
const session=require('../src/session');
const t={id:2,url:'https://example.com/video',title:'Példa videó',favicon:'https://example.com/f.ico',last:0,slept:false,pinned:false};
assert(canSleep(t,{activeId:1,now:6*60000,sleepMinutes:5}));
assert(!canSleep(t,{activeId:2,now:6*60000,sleepMinutes:5}),'active never sleeps');
assert(!canSleep({...t,pinned:true},{activeId:1,now:6*60000,sleepMinutes:5}),'pinned never sleeps');
assert(!canSleep(t,{activeId:1,now:6*60000,sleepMinutes:5,audible:true}),'audible never sleeps');
assert(!canSleep({...t,url:'velt://home'},{activeId:1,now:6*60000,sleepMinutes:5}),'internal never sleeps');
assert(sleepTab(t));assert(t.slept);
assert(isSleepBlank(t,'about:blank'));
assert.deepEqual(preserved(t),{url:'https://example.com/video',title:'Példa videó',favicon:'https://example.com/f.ico'});
// Simulate Electron events trying to overwrite with about:blank (main guards use isSleepBlank/slept)
const snap=session.snapshot([{active:1,tabs:[{id:1,url:'https://a.hu',title:'A'},{...t}]}]);
assert.equal(snap.tabCount,2);
assert.deepEqual(snap.windows[0].tabs[1],{url:'https://example.com/video',title:'Példa videó',favicon:'https://example.com/f.ico'});
assert.equal(wakeTab(t),'https://example.com/video');
assert(!t.slept&&t.title==='Példa videó'&&t.favicon.endsWith('/f.ico'));
console.log('tab-sleep OK');
