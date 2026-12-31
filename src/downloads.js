// Brave-szerű letöltéskezelés segédfüggvényei (tesztelhető, Electron nélkül).
const path=require('path');
function safeFilename(name,url=''){
 let n=String(name||'').trim();
 if(!n){try{n=decodeURIComponent(new URL(url).pathname.split('/').filter(Boolean).pop()||'')}catch{}}
 n=n.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[. ]+$/,'').slice(0,180);
 if(!n||n==='.'||n==='..')n='letoltes';
 if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(n))n='_'+n;
 return n;
}
function uniquePath(dir,name,exists){
 const safe=safeFilename(name);const ext=path.extname(safe);const base=ext?safe.slice(0,-ext.length):safe;
 let dest=path.join(dir,safe);
 for(let i=1;exists(dest);i++)dest=path.join(dir,`${base} (${i})${ext}`);
 return dest;
}
function progress(rec){
 const total=Number(rec.total)||0,got=Number(rec.received)||0;
 return total>0?Math.min(100,Math.round(got/total*100)):null;
}
function fmtBytes(n){
 n=Number(n)||0;if(n<1024)return n+' B';
 const u=['KB','MB','GB','TB'];let i=-1;do{n/=1024;i++}while(n>=1024&&i<u.length-1);
 return n.toFixed(n>=100?0:n>=10?1:2).replace(/\.?0+$/,'').replace('.',',')+' '+u[i];
}
function saveDialogOptions(dest){
 const ext=path.extname(dest).slice(1).toLowerCase();
 const filters=ext?[{name:ext.toUpperCase()+' fájl',extensions:[ext]},{name:'Minden fájl',extensions:['*']}]:[{name:'Minden fájl',extensions:['*']}];
 return {title:'Letöltés mentése',buttonLabel:'Mentés',defaultPath:dest,filters,properties:['showOverwriteConfirmation','createDirectory']};
}
module.exports={safeFilename,uniquePath,progress,fmtBytes,saveDialogOptions};
