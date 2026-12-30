const assert=require('assert');const {parseBookmarksJson,parsePasswordsCsv}=require('../src/importers');
assert.equal(parseBookmarksJson(JSON.stringify({roots:{bookmark_bar:{children:[{type:'url',name:'Kick',url:'https://kick.com/domydev'}]}}})).length,1);
const pw=parsePasswordsCsv('name,url,username,password\nKick,https://kick.com,domy,"a,b""c"\n');assert.equal(pw[0].password,'a,b"c');
console.log('import tests OK');
