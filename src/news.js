// Hírsáv: Domy írja a GitHub repó news.json fájljába, böngésző alul mutatja.
// Nincs adatgyűjtés: csak a news.json letöltése, bezárt id helyben mentődik.
function newsUrl(channel){return `https://raw.githubusercontent.com/dopontmy/velt-browser/${channel==='beta'?'beta':'main'}/news.json`}
function parseNews(raw,dismissedIds=[]){
 let j=raw;if(typeof raw==='string'){try{j=JSON.parse(raw)}catch{return null}}
 const n=Array.isArray(j)?j[0]:(j&&j.news?j.news:j);
 if(!n||typeof n!=='object')return null;
 const id=String(n.id||'').trim().slice(0,64);
 const title=String(n.title||'').trim().slice(0,120);
 const text=String(n.text||'').trim().slice(0,300);
 if(!id||(!title&&!text))return null;
 if(dismissedIds.includes(id))return null;
 let link='';try{const u=new URL(String(n.link||''));if(/^https?:$/.test(u.protocol))link=u.href}catch{}
 return {id,title,text,link};
}
module.exports={newsUrl,parseNews};
