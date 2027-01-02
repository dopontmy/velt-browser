// Velt Browser Beta auto-update: GitHub Releases (dopontmy/velt-browser), setup.exe.
const REPO='dopontmy/velt-browser';
const API=`https://api.github.com/repos/${REPO}/releases/latest`;
const API_ALL=`https://api.github.com/repos/${REPO}/releases?per_page=20`;
function parseVersion(v){const s=String(v||'').trim().replace(/^v/i,'');const [base,pre]=s.split('-');return{nums:base.split('.').map(x=>parseInt(x,10)||0),pre:pre||''}}
function compareVersions(a,b){const A=parseVersion(a),B=parseVersion(b);for(let i=0;i<Math.max(A.nums.length,B.nums.length);i++){const d=(A.nums[i]||0)-(B.nums[i]||0);if(d)return d>0?1:-1}if(A.pre===B.pre)return 0;if(!A.pre)return 1;if(!B.pre)return -1;return A.pre>B.pre?1:-1}
function pickSetupAsset(release){
 const assets=(release&&release.assets)||[];
 return assets.find(a=>/VeltBrowser-Beta-Setup-.*\.exe$/i.test(a.name||''))||null;
}
function parseRelease(release,currentVersion,channel='stable'){
 if(!release||release.draft)return null;
 if(!release.prerelease)return null; // Beta app csak béta prerelease-t telepít, stabilt nem ír felül
 const version=String(release.tag_name||'').replace(/^v/i,'');
 if(!version||compareVersions(version,currentVersion)<=0)return null;
 const asset=pickSetupAsset(release);
 if(!asset||!asset.browser_download_url)return null;
 return {version,displayVersion:version.replace(/-beta\.\d+$/i,' Beta').replace(/-beta$/i,' Beta'),tag:release.tag_name,name:release.name||('Velt Browser Beta '+version),
  notes:String(release.body||'').slice(0,2000),url:release.html_url||'',
  asset:{name:asset.name,url:asset.browser_download_url,size:asset.size||0}};
}
function shouldSilentUpdate(settings,manual){return !manual&&settings&&settings.autoUpdate!==false&&settings.silentUpdate!==false}
function silentInstallCommand(setupPath,installDir,exePath){const q=v=>"'"+String(v).replace(/'/g,"''")+"'";return `Start-Sleep -Milliseconds 1200; Start-Process -FilePath ${q(setupPath)} -ArgumentList '/S',('/D='+${q(installDir)}) -Wait; Start-Process -FilePath ${q(exePath)} -ArgumentList '--velt-updated'`}
module.exports={REPO,API,API_ALL,parseVersion,compareVersions,pickSetupAsset,parseRelease,shouldSilentUpdate,silentInstallCommand};
function pickRelease(list,currentVersion,channel='stable'){const arr=Array.isArray(list)?list:[list];let best=null;for(const r of arr){const i=parseRelease(r,currentVersion,channel);if(i&&(!best||compareVersions(i.version,best.version)>0))best=i}return best}
module.exports.pickRelease=pickRelease;
