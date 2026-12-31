const assert=require('assert');
const td=require('../src/tab-drag');
assert.equal(td.shouldStartDrag(0,17),true);
assert.equal(td.shouldStartDrag(0,-17),true);
assert.equal(td.shouldStartDrag(300,10),false,'horizontal alone no tear-off');
assert.equal(td.shouldStartDrag(0,16),false);
const wins=[
 {id:0,bounds:{x:0,y:0,width:1000,height:800},private:false},
 {id:1,bounds:{x:1100,y:0,width:1000,height:800},private:false},
 {id:2,bounds:{x:0,y:900,width:1000,height:800},private:true},
];
assert.deepEqual(td.dropAction({x:500,y:400},wins),{action:'merge',targetId:0},'drop back merges');
assert.deepEqual(td.dropAction({x:1500,y:400},wins),{action:'merge',targetId:1},'drop on other window merges there');
assert.deepEqual(td.dropAction({x:500,y:2000},wins),{action:'keep',targetId:null},'drop outside keeps new window');
assert.deepEqual(td.dropAction({x:500,y:1000},wins),{action:'keep',targetId:null},'private window not target for normal');
assert.deepEqual(td.dropAction({x:500,y:1000},wins,{private:true}),{action:'merge',targetId:2});
assert.equal(td.clampIndex(2,5),2);
assert.equal(td.clampIndex(99,5),5);
assert.equal(td.clampIndex(-1,5),0);
assert.equal(td.clampIndex(undefined,5),5);
// UI élő protokoll
const ui=require('fs').readFileSync(__dirname+'/../src/ui.html','utf8');
for(const a of ['dragStart','dragMove','dragEnd','dragCancel'])assert(ui.includes(a),'ui '+a);
assert(ui.includes('setPointerCapture'));
console.log('tab drag ok');
const main=require('fs').readFileSync(__dirname+'/../src/main.js','utf8');assert(main.includes('ensureSpare')&&main.includes('showInactive'),'prewarmed drag window');assert(ui.includes('dragWarm')&&!ui.includes('requestAnimationFrame(()=>{dragRaf'),'immediate drag move');assert(ui.includes('align-items:center')&&ui.includes('zoomBtn'),'centered icons');
const home=require('../src/search-ui').page({bookmarks:[],homeTiles:[{title:'YouTube',url:'https://youtube.com'}],theme:{}});assert(home.includes('ajax=1')&&home.includes('veltTileEditing')&&!home.includes("action=move&from='+dragI"),'tile edit stays');
