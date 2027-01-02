const fs=require('fs'),path=require('path');
const STABLE_PROFILE='D:\\VeltBrowser\\profile';
const CHROMIUM_ITEMS=['Local State','Network','Local Storage','Session Storage','IndexedDB','WebStorage'];
const SKIP_COPY=new Set(['Cache','Code Cache','GPUCache','DawnGraphiteCache','DawnWebGPUCache','blob_storage','Shared Dictionary']);
function uniqBy(list,key){const seen=new Set(),out=[];for(const x of list||[]){const k=key(x);if(k&&!seen.has(k)){seen.add(k);out.push(x)}}return out}
function mergeStore(beta,stable){
 const out={...beta};
 out.bookmarks=uniqBy([...(stable.bookmarks||[]),...(beta.bookmarks||[])],x=>x&&x.url);
 out.history=uniqBy([...(stable.history||[]),...(beta.history||[])],x=>x&&x.url).slice(0,5000);
 out.downloads=uniqBy([...(stable.downloads||[]),...(beta.downloads||[])],x=>x&&(x.path||x.url)).slice(0,200);
 out.customThemes=uniqBy([...(stable.customThemes||[]),...(beta.customThemes||[])],x=>x&&x.id);
 out.homeTiles=(stable.homeTiles&&stable.homeTiles.length)?stable.homeTiles:beta.homeTiles;
 out.forceDarkOrigins=[...new Set([...(stable.forceDarkOrigins||[]),...(beta.forceDarkOrigins||[])])];
 out.session=stable.session||beta.session;
 out.passwordsEnc=beta.passwordsEnc||stable.passwordsEnc||null;
 out.settings={...(stable.settings||{}),...(beta.settings||{}),updateChannel:'beta'};
 if(stable.settings&&stable.settings.theme)out.settings.theme=stable.settings.theme;
 return out;
}
function copyRecursive(src,dst,skipTop){
 const st=fs.statSync(src);
 if(st.isDirectory()){fs.mkdirSync(dst,{recursive:true});for(const n of fs.readdirSync(src)){if(skipTop&&SKIP_COPY.has(n))continue;try{copyRecursive(path.join(src,n),path.join(dst,n),false)}catch{}}}
 else{fs.mkdirSync(path.dirname(dst),{recursive:true});fs.copyFileSync(src,dst)}
}
function logLine(betaProfile,msg){try{fs.mkdirSync(betaProfile,{recursive:true});fs.appendFileSync(path.join(betaProfile,'migration.log'),new Date().toISOString()+' '+msg+'\n')}catch{}}
// Profil átköltöztetés a telepítési mappából (régi hely) az új, frissítéskor
// megmaradó helyre. Csak akkor másol, ha az új helyen még nincs store.
function ensureProfile(betaProfile,legacyProfile){
 try{
  fs.mkdirSync(betaProfile,{recursive:true});
  const newStore=path.join(betaProfile,'domy-store.json');
  if(!fs.existsSync(newStore)&&legacyProfile&&fs.existsSync(path.join(legacyProfile,'domy-store.json'))){
   copyRecursive(legacyProfile,betaProfile,true);
   logLine(betaProfile,'legacy profil átmásolva: '+legacyProfile+' -> '+betaProfile);
   return {moved:true};
  }
 }catch(e){logLine(betaProfile,'ensureProfile hiba: '+(e&&e.message||e))}
 return {moved:false};
}
function schedule(betaProfile,stableProfile=STABLE_PROFILE){fs.mkdirSync(betaProfile,{recursive:true});fs.writeFileSync(path.join(betaProfile,'pending-profile-migration.json'),JSON.stringify({stableProfile,at:Date.now()}));logLine(betaProfile,'migráció ütemezve, forrás: '+stableProfile)}
function applyPending(betaProfile){
 const marker=path.join(betaProfile,'pending-profile-migration.json');if(!fs.existsSync(marker))return null;
 let stableProfile=STABLE_PROFILE;try{stableProfile=JSON.parse(fs.readFileSync(marker,'utf8')).stableProfile||stableProfile}catch{}
 if(!fs.existsSync(path.join(stableProfile,'domy-store.json'))){logLine(betaProfile,'migráció kihagyva: nincs stabil store itt: '+stableProfile);return {copied:[],error:'no-stable-store'}}
 const backup=path.join(betaProfile,'migration-backup-'+new Date().toISOString().replace(/[:.]/g,'-'));let copied=[],failed=[];
 for(const item of CHROMIUM_ITEMS){const src=path.join(stableProfile,item),dst=path.join(betaProfile,item);if(!fs.existsSync(src))continue;try{if(fs.existsSync(dst))copyRecursive(dst,path.join(backup,item),false);copyRecursive(src,dst,false);copied.push(item)}catch(e){failed.push(item+': '+(e&&e.message||e))}}
 // Store is egyesül újraindításkor: ha közben a beta store elveszett/kiürült
 // (pl. frissítés törölte), az importált adatok így is megmaradnak.
 let merged=false;
 try{
  const stable=JSON.parse(fs.readFileSync(path.join(stableProfile,'domy-store.json'),'utf8'));
  let beta={};try{beta=JSON.parse(fs.readFileSync(path.join(betaProfile,'domy-store.json'),'utf8'))}catch{}
  try{fs.mkdirSync(backup,{recursive:true});fs.copyFileSync(path.join(betaProfile,'domy-store.json'),path.join(backup,'domy-store.json'))}catch{}
  const out=mergeStore(beta,stable);
  if(!beta.passwordsEnc&&stable.passwordsEnc)out.passwordsEnc=stable.passwordsEnc;
  const tmp=path.join(betaProfile,'domy-store.json.tmp');fs.writeFileSync(tmp,JSON.stringify(out));try{fs.renameSync(tmp,path.join(betaProfile,'domy-store.json'))}catch{fs.writeFileSync(path.join(betaProfile,'domy-store.json'),JSON.stringify(out))}
  const check=JSON.parse(fs.readFileSync(path.join(betaProfile,'domy-store.json'),'utf8'));
  merged=(check.bookmarks||[]).length>=(stable.bookmarks||[]).length;
  logLine(betaProfile,'store egyesítve, könyvjelző: '+(check.bookmarks||[]).length+' (stabil: '+(stable.bookmarks||[]).length+')');
 }catch(e){failed.push('store: '+(e&&e.message||e))}
 logLine(betaProfile,'migráció kész, másolva: '+copied.join(',')+(failed.length?' HIBA: '+failed.join(' | '):''));
 if(!failed.length&&merged){try{fs.unlinkSync(marker)}catch{}}
 else logLine(betaProfile,'marker megmarad, következő indításkor újrapróbálja');
 return {copied,backup,merged,failed};
}
module.exports={STABLE_PROFILE,CHROMIUM_ITEMS,mergeStore,schedule,applyPending,ensureProfile,logLine};
