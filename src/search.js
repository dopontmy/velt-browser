// Velt Search – teljesen saját keresőmotor. Nincs DuckDuckGo/Google/Bing API.
// Saját fordított index (inverted index), magyar ékezet-normalizálás, TF-IDF jellegű rangsor.
// Az index helyben épül: meglátogatott oldalakból, könyvjelzőkből és saját crawler seedekből.
const STOP=new Set('a az es és hogy nem van volt el meg le fel ki be át at is mint de vagy ha egy the and for with from this that are was were will would can could has have had not but you your'.split(' '));
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function tokenize(s){const out=[];for(const w of fold(s).split(/[^a-z0-9]+/)){if(w.length>1&&!STOP.has(w))out.push(w)}return out}
class VeltSearch{
 constructor(docs=[]){this.docs=new Map();this.index=new Map();this.maxDocs=5000;for(const d of docs)this.add(d,false)}
 add(doc,rebuild=true){
  if(!doc||!/^https?:\/\//i.test(doc.url||''))return false;
  const clean={url:doc.url,title:String(doc.title||doc.url).slice(0,200),text:String(doc.text||'').slice(0,20000),at:doc.at||Date.now(),source:doc.source||'visit'};
  const old=this.docs.get(clean.url);if(old)this._unindex(old);
  if(this.docs.size>=this.maxDocs&&!old){const first=this.docs.keys().next().value;this.remove(first)}
  this.docs.set(clean.url,clean);this._index(clean);return true}
 _terms(d){const m=new Map();const add=(txt,w)=>{for(const t of tokenize(txt))m.set(t,(m.get(t)||0)+w)};add(d.title,5);add(d.url,2);add(d.text,1);return m}
 _index(d){for(const [t,c] of this._terms(d)){let p=this.index.get(t);if(!p){p=new Map();this.index.set(t,p)}p.set(d.url,c)}}
 _unindex(d){for(const t of this._terms(d).keys()){const p=this.index.get(t);if(p){p.delete(d.url);if(!p.size)this.index.delete(t)}}}
 remove(url){const d=this.docs.get(url);if(d){this._unindex(d);this.docs.delete(url)}}
 search(query,limit=30){
  const terms=[...new Set(tokenize(query))];if(!terms.length)return[];
  const scores=new Map(),N=Math.max(1,this.docs.size);
  for(const t of terms){
   // pontos + prefix találat (gyors: csak indexkulcsokat néz, nem minden dokumentumot)
   for(const [term,post] of this.index){
    if(term!==t&&!term.startsWith(t))continue;
    const idf=Math.log(1+N/post.size),w=term===t?1:0.55;
    for(const [url,c] of post)scores.set(url,(scores.get(url)||0)+w*idf*Math.log(1+c));
   }
  }
  const phrase=fold(query).trim();
  return [...scores.entries()].map(([url,score])=>{const d=this.docs.get(url);let s=score;
    if(phrase&&fold(d.title).includes(phrase))s+=8; if(phrase&&fold(d.text).includes(phrase))s+=3;
    if(d.source==='bookmark')s+=1.5;
    return{url,title:d.title,snippet:this.snippet(d,terms),score:Math.round(s*100)/100,source:d.source}})
   .sort((a,b)=>b.score-a.score).slice(0,limit)}
 snippet(d,terms){const text=(d.text||'').replace(/\s+/g,' ').trim();if(!text)return d.url;
  const f=fold(text);let pos=-1;for(const t of terms){pos=f.indexOf(t);if(pos>=0)break}
  if(pos<0)return text.slice(0,220);
  const a=Math.max(0,pos-80);return (a?'…':'')+text.slice(a,a+240)+'…'}
 stats(){return{docs:this.docs.size,terms:this.index.size}}
 toJSON(){return[...this.docs.values()]}
}
// Saját crawler seedek – ezeket a Velt Search maga járja be és indexeli helyben.
const SEEDS=[
 ['https://hu.wikipedia.org/wiki/Kezd%C5%91lap','Wikipédia magyar főoldal'],
 ['https://kick.com/domydev','DomyDev Kick'],
 ['https://github.com/dopontmy','dopontmy GitHub'],
 ['https://velt.hu','Velt'],
 ['https://www.youtube.com','YouTube'],
 ['https://index.hu','Index'],
 ['https://telex.hu','Telex'],
 ['https://www.blikk.hu','Blikk'],
 ['https://444.hu','444'],
 ['https://hvg.hu','HVG'],
 ['https://www.portfolio.hu','Portfolio'],
 ['https://idokep.hu','Időkép'],
 ['https://www.menetrendek.hu','Menetrendek'],
 ['https://www.google.com/maps','Térkép'],
 ['https://openstreetmap.org','OpenStreetMap'],
 ['https://stackoverflow.com','Stack Overflow'],
 ['https://developer.mozilla.org','MDN Web Docs'],
 ['https://www.twitch.tv','Twitch'],
 ['https://store.steampowered.com','Steam'],
 ['https://www.netflix.com/hu','Netflix'],
];
function seedDocs(){return SEEDS.map(([url,title])=>({url,title,text:title+' '+url,source:'seed',at:Date.now()}))}
function htmlToDoc(url,html){
 const pick=(re)=>{const m=String(html).match(re);return m?m[1].replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim():''};
 const title=pick(/<title[^>]*>([\s\S]*?)<\/title>/i)||url;
 const desc=pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)/i);
 const body=String(html).replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim().slice(0,20000);
 return{url,title,text:(desc+' '+body).slice(0,20000),source:'crawl',at:Date.now()}}
async function crawlSeeds(engine,fetchFn,concurrency=3){
 let i=0,done=0;const workers=Array.from({length:concurrency},async()=>{while(i<SEEDS.length){const [url]=SEEDS[i++];
  try{const r=await fetchFn(url);if(r&&r.ok!==false){const html=await r.text();engine.add(htmlToDoc(url,html));done++}}catch{}}});
 await Promise.all(workers);return done}
module.exports={VeltSearch,tokenize,fold,seedDocs,htmlToDoc,crawlSeeds,SEEDS};
