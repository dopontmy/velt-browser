// Oldalankénti (origin) kényszerített sötét téma fehér oldalakra.
// Okos invertálás: a teljes oldal színeit fordítja, a képeket/videót/vászont
// visszafordítja, így a média nagyjából eredeti marad. Nem Dark Reader-szintű
// elemenkénti átszínezés – őszinte korlát: háttérképek és egyes beágyazások
// színe eltérhet.
const DARK_CSS = `
html{filter:invert(.92) hue-rotate(180deg)!important;background:#111!important}
img,video,canvas,picture,iframe,embed,object,[style*="background-image"]{filter:invert(1) hue-rotate(180deg)!important}
video::-webkit-media-controls{filter:none!important}
`;
function originOf(url){
  try{const u=new URL(url);return /^https?:$/.test(u.protocol)?u.origin:''}catch{return ''}
}
function ensureDarkOrigins(store){
  if(!Array.isArray(store.forceDarkOrigins))store.forceDarkOrigins=[];
  store.forceDarkOrigins=[...new Set(store.forceDarkOrigins.map(o=>originOf(o)).filter(Boolean))].slice(0,500);
  return store.forceDarkOrigins;
}
function isDarkFor(store,url,privateSet){
  const o=originOf(url);if(!o)return false;
  if(privateSet)return privateSet.has(o);
  return ensureDarkOrigins(store).includes(o);
}
// Visszaadja az új állapotot (true=sötét be), vagy null-t, ha nem alkalmazható.
function toggleDark(store,url,privateSet){
  const o=originOf(url);if(!o)return null;
  if(privateSet){ // inkognitóban csak memóriában, lemezre nem kerül
    if(privateSet.has(o)){privateSet.delete(o);return false}
    privateSet.add(o);return true;
  }
  const list=ensureDarkOrigins(store),i=list.indexOf(o);
  if(i>=0){list.splice(i,1);return false}
  list.push(o);return true;
}
module.exports={DARK_CSS,originOf,ensureDarkOrigins,isDarkFor,toggleDark};
