// Lapok visszaállítása: nyitott ablakok/lapok pillanatképe, kiválasztható visszaállítás.
const RESTORABLE=/^(https?|velt):\/\//i;
const preserved=t=>{const s=(t&&t.slept&&t.sleepState)||{};return{url:s.url||t?.url||'',title:s.title||t?.title||'',favicon:s.favicon||t?.favicon||''}};
function snapshot(windows,now=Date.now()){
  const wins=(windows||[]).map(w=>({
    tabs:(w.tabs||[]).map(preserved).filter(t=>RESTORABLE.test(t.url||'')).map(t=>({url:t.url,title:t.title||t.url,favicon:t.favicon||''})),
    activeIndex:Math.max(0,(w.tabs||[]).findIndex(t=>t&&t.id===w.active))
  })).filter(w=>w.tabs.length);
  return {windows:wins,savedAt:now,tabCount:wins.reduce((n,w)=>n+w.tabs.length,0)};
}
function normalizeSession(s){
  if(!s||!Array.isArray(s.windows))return {windows:[],savedAt:0,tabCount:0};
  const wins=s.windows.map(w=>({tabs:(w.tabs||[]).filter(t=>t&&RESTORABLE.test(t.url||'')).map(t=>({url:String(t.url),title:String(t.title||t.url),favicon:String(t.favicon||'')})),activeIndex:Math.min(Math.max(0,w.activeIndex|0),Math.max(0,(w.tabs||[]).length-1))})).filter(w=>w.tabs.length);
  return {windows:wins,savedAt:s.savedAt||0,tabCount:wins.reduce((n,w)=>n+w.tabs.length,0)};
}
// selected: Set/array of "windowIndex:tabIndex"; returns grouped urls to reopen.
function pick(session,selected){
  const s=normalizeSession(session),sel=new Set(selected||[]);
  return s.windows.map((w,wi)=>({tabs:w.tabs.filter((t,ti)=>sel.has(wi+':'+ti)),activeIndex:w.activeIndex})).filter(w=>w.tabs.length);
}
function allKeys(session){const s=normalizeSession(session);const k=[];s.windows.forEach((w,wi)=>w.tabs.forEach((t,ti)=>k.push(wi+':'+ti)));return k}
module.exports={snapshot,normalizeSession,pick,allKeys,RESTORABLE};
