function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function localSuggestions(query,bookmarks=[],history=[],limit=5){
 const q=norm(query).trim();if(!q)return[];
 const seen=new Set(),out=[];
 const add=(item,kind,score)=>{const url=String(item.url||'');if(!url||seen.has(url))return;seen.add(url);out.push({title:item.title||url,url,kind,score})};
 const rank=item=>{const t=norm(item.title),u=norm(item.url).replace(/^https?:\/\/(www\.)?/,'');
  if(u.startsWith(q))return 100;if(t.startsWith(q))return 90;if(u.includes(q))return 70;if(t.includes(q))return 60;return 0};
 [...bookmarks.map(x=>({...x,kind:'bookmark',bonus:8})),...history.map(x=>({...x,kind:'history',bonus:0}))]
  .map(x=>({...x,score:rank(x)+x.bonus})).filter(x=>x.score>x.bonus)
  .sort((a,b)=>b.score-a.score).forEach(x=>add(x,x.kind,x.score));
 return out.slice(0,limit);
}
function parseGoogleSuggest(data,query,limit=6){
 const list=Array.isArray(data)&&Array.isArray(data[1])?data[1]:[];
 const seen=new Set([norm(query).trim()]),out=[];
 for(const raw of list){const text=String(raw||'').trim(),k=norm(text);if(!text||seen.has(k))continue;seen.add(k);out.push({title:text,url:'',kind:'search',query:text});if(out.length>=limit)break}
 return out;
}
function mergeSuggestions(query,local,remote,limit=8){
 const out=[{title:String(query),url:'',kind:'search',query:String(query)}],seen=new Set([norm(query).trim()]);
 for(const x of [...local,...remote]){const k=norm(x.url||x.query||x.title);if(seen.has(k))continue;seen.add(k);out.push(x);if(out.length>=limit)break}
 return out;
}
module.exports={localSuggestions,parseGoogleSuggest,mergeSuggestions,norm};
