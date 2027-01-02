// Velt Search felület – saját Velt dizájn (sötét tinta, arany #35b558, mély kármin)
const {sanitizeCss}=require('./themes');
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function page({q='',results=null,stats={docs:0,terms:0},bookmarks=[],homeTiles=null,theme={}}={}){const A=theme.accent||'#35b558',A2=theme.accent2||'#35b558',BG=theme.homeBg||theme.bg||'#0d1017',TX=theme.homeText||theme.text||'#f4f6f8',TILE=theme.tile||theme.bg2||'#171b24',TILETX=theme.tileText||theme.muted||'#9aa3b2',ICON=theme.iconData||('velt://icon/'+(theme.iconId||'velt')+'.png');
 const home=!q;
 const cards=results===null?'':results.length?results.map((r,i)=>`
  <a class="res" href="${esc(r.url)}"><span class="rank">${String(i+1).padStart(2,'0')}</span>
   <span class="rb"><span class="rt">${esc(r.title)}</span><span class="ru">${esc(r.url)}</span>
   <span class="rs">${esc(r.snippet)}</span></span><span class="score">${r.score}</span></a>`).join('')
  :`<div class="empty"><h2>Nincs találat a saját indexben</h2><p>A Velt Search a saját, helyben épülő indexéből keres. Járj be oldalakat, indítsd a saját crawlert, vagy keress Google-ben.</p><a class="btn" href="velt://crawl">Saját crawler indítása</a> <a class="btn" href="https://www.google.com/search?q=${esc(encodeURIComponent(q))}">Google keresés</a></div>`;
 const bm=bookmarks.slice(0,8).map(b=>`<a class="chip" href="${esc(b.url)}">${esc(b.title||b.url)}</a>`).join('');
 if(home){
  const tileList=Array.isArray(homeTiles)?homeTiles:bookmarks.slice(0,8);
  const tiles=tileList.map((b,i)=>{let host='';try{host=new URL(b.url).hostname.replace(/^www\./,'')}catch{host=b.url}const name=b.title||host;const letter=(name||host||'?').charAt(0).toUpperCase();let fav='';try{fav=new URL(b.url).origin+'/favicon.ico'}catch{}return `<div class="tilewrap" data-i="${i}"><a class="tile" href="${esc(b.url)}" title="${esc(name)} · ${esc(b.url)}"><span class="fav">${fav?`<img src="${esc(fav)}" style="width:28px;height:28px;border-radius:6px" onerror="this.outerHTML='${esc(letter)}'">`:esc(letter)}</span><span class="tname">${esc(name)}</span></a><button class="tilebtn tile-edit" data-i="${i}" data-title="${esc(encodeURIComponent(name))}" data-url="${esc(encodeURIComponent(b.url))}" title="Csempék szerkesztése">✎</button><button class="tilebtn tile-remove" data-i="${i}" title="Csempék szerkesztése: eltávolítás kezdőlapról">×</button></div>`}).join('')+`<div class="tilewrap addwrap"><button class="tile addtile" id="addTile" title="Saját csempe hozzáadása"><span class="fav">+</span><span class="tname">Hozzáadás</span></button></div>`;
  const bmOptions=bookmarks.map(b=>`<option value="${esc(b.url)}">${esc(b.title||b.url)}</option>`).join('');
  return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><link rel="icon" href="velt://favicon.ico"><title>Új lap – Velt Browser Beta</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;color:${TX};font-family:"Segoe UI",system-ui,sans-serif;background:${BG};background-image:radial-gradient(1000px 520px at 82% -12%,${A2}66,transparent 62%),radial-gradient(900px 560px at -12% 112%,${A}33,transparent 60%),linear-gradient(160deg,${BG},${BG} 55%,${A2}22)}
.top{position:fixed;top:18px;right:22px;display:flex;gap:8px}.top a{color:#c6cdd8;text-decoration:none;font-size:13px;padding:7px 11px;border-radius:999px;background:rgba(16,19,27,.55)}.top a:hover{color:#35b558}
main{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 24px 84px}
.clock{font-size:76px;font-weight:200;letter-spacing:.02em;line-height:1;text-shadow:0 4px 30px rgba(0,0,0,.45)}
.date{margin:10px 0 34px;color:#aeb8c6;font-size:15px}
form{width:min(640px,92vw);display:flex;align-items:center;gap:10px;background:rgba(20,24,34,.88);border:1px solid rgba(53,181,88,.28);border-radius:999px;padding:6px 8px 6px 20px;box-shadow:0 18px 50px rgba(0,0,0,.45);backdrop-filter:blur(10px)}
form:focus-within{border-color:${A}}
input{flex:1;background:transparent;border:0;outline:0;color:#fff;font-size:17px;padding:11px 0}input::placeholder{color:#7c8595}
button{background:${A};color:#07130b;border:0;border-radius:999px;width:42px;height:42px;font-size:18px;cursor:pointer}button:hover{background:#4cc96e}
.tiles{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:36px;max-width:860px}.tilewrap{position:relative}.tilewrap.drag{opacity:.45}.addtile{background:transparent;border:0;cursor:pointer;font:inherit}.addtile .fav{border-style:dashed;font-size:30px}.tilebtn{display:none;position:absolute;top:-7px;width:22px;height:22px;padding:0;border-radius:50%;background:rgba(20,24,34,.95);color:#c6cdd8;border:1px solid rgba(255,255,255,.18);font-size:12px;line-height:1;opacity:0;transition:.15s;z-index:2}.tile-edit{right:18px}.tile-remove{right:-4px}body.editing .tilebtn{display:block;opacity:1}body.editing .tilewrap{cursor:grab}body.editing .tile{pointer-events:none}body.editing .addtile{pointer-events:auto}.addwrap{display:none}body.editing .addwrap{display:block}#editTilesBtn{position:fixed;right:22px;bottom:52px;width:auto;height:auto;padding:10px 18px;font-weight:700;z-index:15;box-shadow:0 12px 34px rgba(0,0,0,.45)}body.editing #editTilesBtn{background:#fff}#editHint{display:none;margin-top:16px;color:#aeb8c6;font-size:13px}body.editing #editHint{display:block}.tilebtn:hover{color:#fff;border-color:${A}}
.tile{width:86px;display:flex;flex-direction:column;align-items:center;gap:8px;color:#e6eaef;text-decoration:none;font-size:12px}
.fav{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:${TILE};border:1px solid rgba(53,181,88,.22);color:${A};font-size:22px;font-weight:700;transition:.15s}
.tile:hover .fav{border-color:${A};transform:translateY(-2px)}
.tname{max-width:86px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:${TILETX}}
.stats{position:fixed;left:22px;bottom:18px;color:#8b94a5;font-size:13px}.stats b{color:#35b558}
.ver{position:fixed;right:22px;bottom:18px;color:#626b7a;font-size:12px}
main{animation:rise .45s ease-out}@keyframes rise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.tile{animation:rise .4s ease-out both}.tile:nth-child(2){animation-delay:.04s}.tile:nth-child(3){animation-delay:.08s}.tile:nth-child(4){animation-delay:.12s}.tile:nth-child(n+5){animation-delay:.16s}
form{transition:border-color .18s,box-shadow .18s,transform .18s}form:focus-within{transform:translateY(-2px);box-shadow:0 22px 56px rgba(0,0,0,.5)}
button{transition:background .15s,transform .12s}button:active{transform:scale(.92)}
#tileModal{position:fixed;inset:0;background:rgba(0,0,0,.55);display:none;place-items:center;z-index:20;padding:20px}#tileModal.open{display:grid}.modalcard{width:min(460px,94vw);background:rgba(20,24,34,.97);border:1px solid ${A};border-radius:18px;padding:22px;box-shadow:0 24px 70px rgba(0,0,0,.6)}.modalcard h2{margin:0 0 16px;font-size:20px}.modalcard label{display:block;font-size:13px;color:#aeb8c6;margin:12px 0 6px}.modalcard input,.modalcard select{width:100%;background:#0d1017;color:#fff;border:1px solid #333c4d;border-radius:10px;padding:11px 12px;outline:0}.modalcard input:focus,.modalcard select:focus{border-color:${A}}.modalrow{display:flex;justify-content:flex-end;gap:10px;margin-top:20px}.modalrow button{width:auto;height:auto;padding:10px 18px;font-weight:700}.modalrow .ghost{background:transparent;color:#e6eaef;border:1px solid #333c4d}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style><style id="velt-custom-css">${sanitizeCss(theme.css)}</style></head><body>
<nav class="top"><a href="velt://search">Velt Search</a><a href="velt://crawl">Crawler</a></nav>
<main><div style="display:inline-block;padding:6px 14px;border:1px solid #f59e0b;border-radius:999px;color:#fbbf24;background:rgba(245,158,11,.12);font-weight:900;letter-spacing:.12em;margin-bottom:14px">VELT BROWSER BÉTA · 1.1.10 Beta</div><div class="clock" id="clock">--:--</div><div class="date" id="date"></div>
<form action="https://www.google.com/search" method="get"><input name="q" placeholder="Keresés Google-ben"><button title="Keresés">⌕</button></form>
<div class="tiles" id="tiles">${tiles}</div><div id="editHint">Szerkesztés: húzd a csempéket a sorrendhez (előrébb/hátrébb), ✎ szerkesztés, × eltávolítás, + hozzáadás.</div></main><button id="editTilesBtn" title="Kezdőlap csempék szerkesztése">✎ Szerkesztés</button>
<div id="tileModal" role="dialog" aria-modal="true"><div class="modalcard"><h2 id="tileModalTitle">Saját csempe hozzáadása</h2>
<label>Név</label><input id="tileTitle" placeholder="Pl. Kick">
<label>Webcím</label><input id="tileUrl" placeholder="kick.com/domydev" list="bookmarkUrls"><datalist id="bookmarkUrls">${bmOptions}</datalist>
<div class="modalrow"><button class="ghost" id="tileCancel">Mégse</button><button id="tileSave">Mentés</button></div></div></div>
<div class="stats">🛡 <b>${stats.docs}</b> oldal a saját indexben</div><div class="ver">Velt Browser Beta · 1.1.10 Beta</div>
<script>let editIndex=-1;const modal=document.getElementById('tileModal'),tt=document.getElementById('tileTitle'),tu=document.getElementById('tileUrl');
const openTile=(i=-1,title='',url='')=>{editIndex=i;document.getElementById('tileModalTitle').textContent=i<0?'Saját csempe hozzáadása':'Csempe szerkesztése';tt.value=title;tu.value=url;modal.classList.add('open');setTimeout(()=>tt.focus(),30)};
document.getElementById('addTile').onclick=()=>openTile();
document.querySelectorAll('.tile-edit').forEach(b=>b.onclick=e=>{e.preventDefault();openTile(+b.dataset.i,decodeURIComponent(b.dataset.title),decodeURIComponent(b.dataset.url))});
document.querySelectorAll('.tile-remove').forEach(b=>b.onclick=e=>{e.preventDefault();if(confirm('Eltávolítod ezt a csempét a kezdőlapról? A könyvjelző megmarad.'))location.href='velt://home-tile?action=remove&index='+b.dataset.i});
document.getElementById('tileCancel').onclick=()=>modal.classList.remove('open');
modal.onclick=e=>{if(e.target===modal)modal.classList.remove('open')};
document.getElementById('tileSave').onclick=()=>{const title=tt.value.trim(),url=tu.value.trim();if(!url){tu.focus();return}location.href='velt://home-tile?action='+(editIndex<0?'add':'edit')+'&index='+editIndex+'&title='+encodeURIComponent(title)+'&url='+encodeURIComponent(url)};
[tt,tu].forEach(x=>x.onkeydown=e=>{if(e.key==='Enter')document.getElementById('tileSave').click();if(e.key==='Escape')modal.classList.remove('open')});
const editBtn=document.getElementById('editTilesBtn');
const setEditing=on=>{document.body.classList.toggle('editing',on);editBtn.textContent=on?'✓ Kész':'✎ Szerkesztés';document.querySelectorAll('.tilewrap[data-i]').forEach(el=>el.draggable=on);try{on?sessionStorage.setItem('veltTileEditing','1'):sessionStorage.removeItem('veltTileEditing')}catch{}};editBtn.onclick=()=>setEditing(!document.body.classList.contains('editing'));try{if(sessionStorage.getItem('veltTileEditing')==='1')setEditing(true)}catch{}
let dragI=null;document.querySelectorAll('.tilewrap[data-i]').forEach(el=>{el.ondragstart=e=>{if(!document.body.classList.contains('editing')){e.preventDefault();return}dragI=+el.dataset.i;el.classList.add('drag')};el.ondragend=()=>el.classList.remove('drag');el.ondragover=e=>e.preventDefault();el.ondrop=async e=>{e.preventDefault();if(!document.body.classList.contains('editing'))return;const to=+el.dataset.i,from=dragI;if(from===null||from===to)return;const wraps=[...document.querySelectorAll('.tilewrap[data-i]')];const moved=wraps[from],tilesBox=document.getElementById('tiles'),addWrap=tilesBox.querySelector('.addwrap');tilesBox.insertBefore(moved,from<to?wraps[to].nextSibling:wraps[to]);[...document.querySelectorAll('.tilewrap[data-i]')].forEach((w,i)=>{w.dataset.i=i;w.querySelectorAll('[data-i]').forEach(b=>b.dataset.i=i)});try{await fetch('velt://home-tile?action=move&ajax=1&from='+from+'&to='+to)}catch{}}});
const upd=()=>{const d=new Date();clock.textContent=d.toLocaleTimeString('hu-HU',{hour:'2-digit',minute:'2-digit'});date.textContent=d.toLocaleDateString('hu-HU',{weekday:'long',month:'long',day:'numeric'})};upd();setInterval(upd,10000)</script>
</body></html>`}

 return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><link rel="icon" href="velt://favicon.ico"><title>${q?esc(q)+' – Velt Search':'Velt Search'}</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;background:#0d1017;color:#f4f6f8;font-family:"Segoe UI",system-ui,sans-serif;background-image:radial-gradient(900px 420px at 85% -10%,rgba(53,181,88,.35),transparent 60%),radial-gradient(800px 500px at -10% 110%,rgba(53,181,88,.18),transparent 60%)}
.wrap{max-width:920px;margin:0 auto;padding:${home?'12vh':'34px'} 22px 60px}
.logo{display:flex;align-items:center;gap:14px;${home?'justify-content:center':''}}
.mark{width:52px;height:52px;background:linear-gradient(145deg,#35b558,#aeb8c6);clip-path:polygon(0 0,100% 0,78% 100%,22% 100%);display:grid;place-items:center;color:#07130b;font-weight:900;font-size:28px}
.logo h1{margin:0;font-size:${home?'54px':'30px'};letter-spacing:.14em}.logo h1 span{color:#35b558}
.tag{text-align:${home?'center':'left'};color:#9aa3b2;margin:10px 0 26px;letter-spacing:.22em;text-transform:uppercase;font-size:12px}
form{display:flex;background:#141822;border:1px solid #262c38;border-radius:4px;overflow:hidden;box-shadow:10px 10px 0 rgba(53,181,88,.55)}
input{flex:1;background:transparent;border:0;outline:0;color:#fff;font-size:19px;padding:17px 20px}
button{background:${A};color:#07130b;border:0;font-weight:800;padding:0 28px;cursor:pointer;letter-spacing:.08em}button:hover{background:#4cc96e}
.meta{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0;color:#8b94a5;font-size:13px}.meta b{color:#35b558}
.chip{color:#e6eaef;text-decoration:none;border:1px solid #262c38;padding:7px 12px;border-radius:999px;background:#141822}.chip:hover{border-color:#35b558;color:#35b558}
.res{display:flex;gap:16px;text-decoration:none;color:inherit;background:#141822;border:1px solid #222836;border-left:4px solid #35b558;padding:16px 18px;margin:12px 0;transition:.15s}
.res:hover{transform:translateX(4px);border-left-color:#35b558;background:#1a1f2a}
.rank{color:#35b558;font-weight:900}.rb{display:flex;flex-direction:column;gap:3px;min-width:0}.rt{font-size:19px;color:#f4f6f8}.ru{color:#35b558;font-size:13px;word-break:break-all}.rs{color:#a7b0bf;line-height:1.45}.score{margin-left:auto;color:#626b7a;font-size:12px}
.empty{border:1px dashed #2c333f;padding:28px;margin-top:24px;background:#11151f}.btn{display:inline-block;background:#35b558;color:#fff;text-decoration:none;padding:11px 18px;font-weight:700;margin-top:8px}
.res{animation:resIn .32s ease-out both}.res:nth-of-type(2){animation-delay:.04s}.res:nth-of-type(3){animation-delay:.08s}.res:nth-of-type(n+4){animation-delay:.12s}@keyframes resIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.logo img{transition:transform .25s}.logo:hover img{transform:rotate(-4deg) scale(1.05)}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.foot{margin-top:42px;color:#626b7a;font-size:12px;letter-spacing:.18em;text-transform:uppercase}
</style><style id="velt-custom-css">${sanitizeCss(theme.css)}</style></head><body><main class="wrap">
<div class="logo"><img src="${esc(ICON)}" alt="Velt" style="width:52px;height:52px;border-radius:12px"><h1>VELT <span>SEARCH</span></h1></div>
<p class="tag">Google alapkereső · saját Velt index is elérhető</p>
<form action="https://www.google.com/search" method="get"><input name="q" value="${esc(q)}" placeholder="Keresés Google-ben vagy cím…" autofocus><button>KERESÉS</button><button type="submit" formaction="velt://search" style="background:#35b558;color:#fff">VELT</button></form>
<div class="meta"><span>Index: <b>${stats.docs}</b> oldal</span><span><b>${stats.terms}</b> kifejezés</span><a class="chip" href="velt://crawl">Crawler indítása</a>${bm}</div>
${cards}
<p class="foot">Velt Browser Beta · optimalizált helyi index · Google alapkeresés · Velt index helyben</p>
</main></body></html>`}
module.exports={page,esc};
