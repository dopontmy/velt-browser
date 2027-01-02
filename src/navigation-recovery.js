function isBlankUrl(u){return !u||/^about:blank(?:[#?].*)?$/i.test(String(u))}
function isGoogleAuthUrl(u){try{const h=new URL(u).hostname.toLowerCase();return h==='accounts.google.com'||h==='mail.google.com'||h.endsWith('.accounts.google.com')}catch{return false}}
function historyOffset(entries,activeIndex,dir){
 if(!Array.isArray(entries)||activeIndex<0)return dir<0?-1:1;
 for(let i=activeIndex+dir;i>=0&&i<entries.length;i+=dir){
  if(!isBlankUrl(entries[i]&&entries[i].url))return i-activeIndex;
 }
 return 0;
}
function shouldRecoverBlank({url,textLength=0,childCount=0,loading=false,attempts=0}={}){
 return /^https?:/i.test(String(url||''))&&!loading&&attempts<2&&textLength<3&&childCount<2;
}
module.exports={isBlankUrl,isGoogleAuthUrl,historyOffset,shouldRecoverBlank};
