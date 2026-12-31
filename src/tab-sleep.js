// Lap-altatás: about:blank betöltése nem írhatja felül az eredeti lap adatait.
function canSleep(t,{activeId=null,now=Date.now(),sleepMinutes=5,audible=false}={}){
 if(!t||!sleepMinutes||t.id===activeId||t.slept||t.pinned||audible)return false;
 if(!/^(https?):\/\//i.test(t.url||''))return false;
 return now-(t.last||0)>sleepMinutes*60000;
}
function sleepTab(t){
 if(!t||t.slept)return false;
 t.sleepState={url:t.url,title:t.title,favicon:t.favicon};
 t.slept=true;t.loading=false;
 return true;
}
function wakeTab(t){
 if(!t||!t.slept)return null;
 const s=t.sleepState||{};
 if(s.url)t.url=s.url;
 if(s.title)t.title=s.title;
 if(s.favicon)t.favicon=s.favicon;
 t.slept=false;t.sleepState=null;t.last=Date.now();
 return t.url;
}
function isSleepBlank(t,url){return !!(t&&t.slept&&/^about:blank/i.test(String(url||'')))}
function preserved(t){
 const s=(t&&t.slept&&t.sleepState)||{};
 return {url:s.url||t?.url||'',title:s.title||t?.title||'',favicon:s.favicon||t?.favicon||''};
}
module.exports={canSleep,sleepTab,wakeTab,isSleepBlank,preserved};
