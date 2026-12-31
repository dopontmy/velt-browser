const assert=require('assert');const s=require('../src/suggestions');
const bm=[{title:'YouTube',url:'https://youtube.com'},{title:'GitHub',url:'https://github.com'}];
const hi=[{title:'YouTube videó',url:'https://youtube.com/watch?v=1'},{title:'Yt keresés',url:'https://example.com/yt'}];
let r=s.localSuggestions('you',bm,hi);assert.equal(r[0].url,'https://youtube.com');assert(r.length>=2);
assert.deepEqual(s.parseGoogleSuggest(['yt',['youtube','yt','youtube music']],'yt').map(x=>x.query),['youtube','youtube music']);
r=s.mergeSuggestions('yt',s.localSuggestions('yt',bm,hi),s.parseGoogleSuggest(['yt',['youtube']],'yt'));
assert.equal(r[0].query,'yt');assert(r.some(x=>x.kind==='bookmark'||x.kind==='history'));assert(r.some(x=>x.query==='youtube'));
console.log('suggestions ok');
