const assert=require('assert');const r=require('../src/navigation-recovery');
assert.equal(r.historyOffset([{url:'https://a.hu'},{url:'about:blank'},{url:'https://b.hu'}],2,-1),-2);
assert.equal(r.historyOffset([{url:'https://a.hu'},{url:'about:blank'},{url:'https://b.hu'}],0,1),2);
assert.ok(r.isGoogleAuthUrl('https://accounts.google.com/signin'));
assert.ok(r.shouldRecoverBlank({url:'https://example.hu',textLength:0,childCount:0}));
assert.ok(!r.shouldRecoverBlank({url:'https://example.hu',textLength:20,childCount:5}));
console.log('navigation-recovery tests OK');
