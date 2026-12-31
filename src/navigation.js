// Navigációs szabályok: DuckDuckGo sehol, Google alapkereső (mint Brave), Velt Search választható.
const HOME='velt://home';
const VELT_SEARCH='velt://search?q=%s';
const GOOGLE_SEARCH='https://www.google.com/search?q=%s';
function isDuckUrl(v){
  if(!v)return false;
  const s=String(v).trim();
  try{
    const u=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s)?s:'https://'+s);
    return /(^|\.)duckduckgo\.(com|net|org)$/i.test(u.hostname)||/(^|\.)duck\.com$/i.test(u.hostname);
  }catch{return /duckduckgo/i.test(s)}
}
function duckQuery(v){
  try{
    const s=String(v).trim();
    const u=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s)?s:'https://'+s);
    return u.searchParams.get('q')||u.searchParams.get('query')||'';
  }catch{return ''}
}
function rewriteDuck(v){
  if(!isDuckUrl(v))return v;
  const q=duckQuery(v);
  return q?GOOGLE_SEARCH.replace('%s',encodeURIComponent(q)):HOME;
}
function searchTemplate(engine){return engine==='velt'?VELT_SEARCH:GOOGLE_SEARCH}
function normalizeInput(v,settings={}){
  v=String(v||'').trim();
  if(!v)return HOME;
  if(isDuckUrl(v))return rewriteDuck(v);
  if(/^https?:\/\//i.test(v)||/^file:\/\//i.test(v)||v.startsWith('about:')||v.startsWith('velt://'))return v;
  if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v))return 'https://'+v;
  return searchTemplate(settings.searchEngine).replace('%s',encodeURIComponent(v));
}
function cleanList(list,{rewrite=false}={}){
  if(!Array.isArray(list))return[];
  const out=[];
  for(const item of list){
    if(item&&isDuckUrl(item.url)){
      if(rewrite)out.push({...item,url:rewriteDuck(item.url),title:/duck/i.test(item.title||'')?'Google keresés':item.title});
      continue;
    }
    out.push(item);
  }
  return out;
}
function migrateStore(store){
  store.settings={homepage:HOME,searchEngine:'google',adblock:true,sleepMinutes:5,...(store.settings||{})};
  if((store.settings.settingsVersion||0)<3){store.settings.searchEngine='google';store.settings.settingsVersion=3}
  if(isDuckUrl(store.settings.homepage)||!store.settings.homepage)store.settings.homepage=HOME;
  // Régi keresősablon soha nem maradhat: motor alapján mindig újraírjuk.
  if(store.settings.searchEngine!=='velt')store.settings.searchEngine='google';
  store.settings.search=searchTemplate(store.settings.searchEngine);
  store.bookmarks=cleanList(store.bookmarks,{rewrite:true});
  store.history=cleanList(store.history).filter(h=>!/duckduckgo/i.test(h.title||''));
  store.indexDocs=cleanList(store.indexDocs);
  return store;
}
module.exports={HOME,VELT_SEARCH,GOOGLE_SEARCH,isDuckUrl,rewriteDuck,searchTemplate,normalizeInput,migrateStore};
