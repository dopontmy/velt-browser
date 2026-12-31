// Kezdőlap csempék: külön lista, könyvjelzőktől függetlenül szerkeszthető.
const MAX_TILES=16;
function cleanUrl(raw){
 let v=String(raw||'').trim(); if(!v) return '';
 if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) v='https://'+v;
 try{const u=new URL(v); if(!/^https?:$/.test(u.protocol)) return ''; return u.href}catch{return ''}
}
function cleanTile(tile){
 const url=cleanUrl(tile&&tile.url); if(!url) return null;
 let host=''; try{host=new URL(url).hostname.replace(/^www\./,'')}catch{}
 const title=String((tile&&tile.title)||host||url).trim().slice(0,60)||host;
 return {title,url};
}
function ensureTiles(store){
 if(!Array.isArray(store.homeTiles)){
  store.homeTiles=(store.bookmarks||[]).slice(0,8).map(cleanTile).filter(Boolean);
 }else{
  store.homeTiles=store.homeTiles.map(cleanTile).filter(Boolean).slice(0,MAX_TILES);
 }
 return store.homeTiles;
}
function addTile(store,tile){
 ensureTiles(store); const t=cleanTile(tile); if(!t) return false;
 if(store.homeTiles.some(x=>x.url===t.url)) return false;
 if(store.homeTiles.length>=MAX_TILES) return false;
 store.homeTiles.push(t); return true;
}
function editTile(store,index,tile){
 ensureTiles(store); const i=Number(index),t=cleanTile(tile);
 if(!t||!Number.isInteger(i)||i<0||i>=store.homeTiles.length) return false;
 if(store.homeTiles.some((x,j)=>j!==i&&x.url===t.url)) return false;
 store.homeTiles[i]=t; return true;
}
function removeTile(store,index){
 ensureTiles(store); const i=Number(index);
 if(!Number.isInteger(i)||i<0||i>=store.homeTiles.length) return false;
 store.homeTiles.splice(i,1); return true;
}
function moveTile(store,from,to){
 ensureTiles(store); const a=Number(from),b=Number(to);
 if(![a,b].every(Number.isInteger)||a<0||b<0||a>=store.homeTiles.length||b>=store.homeTiles.length||a===b) return false;
 const [t]=store.homeTiles.splice(a,1); store.homeTiles.splice(b,0,t); return true;
}
module.exports={MAX_TILES,cleanUrl,cleanTile,ensureTiles,addTile,editTile,removeTile,moveTile};
