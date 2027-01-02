// Velt Browser Beta belső oldalak: beállítások, előzmények, könyvjelzők, letöltések, támogatás.
const {sanitizeCss,CSS_TEMPLATE,ICON_IDS,DESIGN_PRESETS}=require('./themes');
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function shell(title,theme,body){
 const A=theme.accent||'#35b558',BG=theme.bg||'#0d1017',BG2=theme.bg2||'#171b24',TX=theme.text||'#f4f6f8',MU=theme.muted||'#9aa3b2',BD=theme.border||'#262c38';
 return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><link rel="icon" href="velt://favicon.ico"><title>${esc(title)} – Velt Browser Beta</title><style>
*{box-sizing:border-box}body{margin:0;background:${BG};color:${TX};font-family:"Segoe UI",system-ui,sans-serif}
.wrap{max-width:860px;margin:0 auto;padding:42px 24px 70px}h1{font-size:34px;margin:0 0 6px}.sub{color:${MU};margin:0 0 30px}
.card{background:${BG2};border:1px solid ${BD};border-radius:16px;padding:20px 22px;margin:14px 0}
.row{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:11px 0;border-bottom:1px solid ${BD}}.row:last-child{border-bottom:0}
.row b{font-size:15px}.row p{margin:3px 0 0;color:${MU};font-size:13px;line-height:1.45}
a.btn,button.btn{display:inline-block;background:${A};color:#07130b;text-decoration:none;font-weight:700;padding:9px 16px;border-radius:999px;border:0;cursor:pointer;font-size:14px;white-space:nowrap}
a.ghost{background:transparent;color:${TX};border:1px solid ${BD}}a.ghost:hover{border-color:${A};color:${A}}
.pill{display:inline-block;padding:3px 10px;border-radius:999px;border:1px solid ${BD};font-size:12px;color:${MU}}.pill.on{color:${A};border-color:${A}}
.item{display:flex;gap:14px;align-items:center;padding:11px 4px;border-bottom:1px solid ${BD};color:inherit;text-decoration:none}.item:last-child{border-bottom:0}
.item img{width:18px;height:18px;border-radius:4px}.item .t{flex:1;min-width:0}.item .t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14.5px}
.item .t span{color:${MU};font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}.item time{color:${MU};font-size:12px;white-space:nowrap}
.swatches{display:flex;gap:10px;flex-wrap:wrap}.sw{width:118px;padding:12px;border-radius:14px;border:2px solid ${BD};text-decoration:none;color:${TX};font-size:13px}
.sw.on{border-color:${A}}.sw i{display:block;height:34px;border-radius:9px;margin-bottom:8px}
kbd{background:${BG};border:1px solid ${BD};border-bottom-width:2px;border-radius:6px;padding:1px 7px;font-size:12.5px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 28px}.empty{color:${MU};padding:22px 4px}
@media(max-width:640px){.grid{grid-template-columns:1fr}.row{flex-direction:column;align-items:flex-start}}
</style><style id="velt-custom-css">${sanitizeCss(theme.css)}</style></head><body><main class="wrap">${body}</main></body></html>`;
}
const fav=u=>{try{return new URL(u).origin+'/favicon.ico'}catch{return ''}};
const when=ts=>ts?new Date(ts).toLocaleString('hu-HU',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
function listPage(title,sub,items,theme){
 const rows=items.length?items.map(x=>`<a class="item" href="${esc(x.url)}">${fav(x.url)?`<img src="${esc(fav(x.url))}" onerror="this.remove()">`:''}<span class="t"><b>${esc(x.title||x.url)}</b><span>${esc(x.url)}</span></span><time>${esc(x.meta||when(x.at))}</time></a>`).join(''):'<div class="empty">Még üres.</div>';
 return shell(title,theme,`<h1>${esc(title)}</h1><p class="sub">${esc(sub)}</p><div class="card">${rows}</div>`);
}
function settingsPage({settings,theme,themes,customThemes=[],pwCount,bookmarkCount,version=''}){
 const s=settings;
 const visibleThemes=Object.entries(themes).filter(([id,t])=>settings.showOwnThemes!==false||!t.custom);const sw=visibleThemes.map(([id,t])=>`<a class="sw ${s.theme===id?'on':''}" href="velt://settings?theme=${id}"><i style="background:linear-gradient(135deg,${t.bg2},${t.accent})"></i>${esc(t.name)}</a>`).join('');
 const tog=(label,desc,on,href)=>`<div class="row"><div><b>${label}</b><p>${desc}</p></div><a class="btn ${on?'':'ghost'}" href="${href}">${on?'BE':'KI'}</a></div>`;
 return shell('Beállítások',theme,`<h1>Beállítások <span class="pill on">BÉTA</span></h1><p class="sub">Velt Browser Beta · minden helyben mentődik a D:\\VeltBrowserBetaProfile\\profile mappába.</p>
 <div class="card"><b style="display:block;margin-bottom:14px">Téma</b><div class="swatches">${sw}</div>
 <div class="row"><div><b>Saját témák</b><p>${customThemes.length} saját téma. Kapcsolóval mutatható/elrejthető a listában.</p></div><span><a class="btn ${settings.showOwnThemes!==false?'':'ghost'}" href="velt://settings?ownThemes=${settings.showOwnThemes!==false?'0':'1'}">${settings.showOwnThemes!==false?'BE':'KI'}</a> <a class="btn ghost" href="velt://themes">Saját témák</a> <a class="btn" href="velt://themes?action=new">+ Új téma</a> <a class="btn ghost" href="velt://themes?action=css">+ CSS téma</a></span></div></div>
 <div class="card">
 ${tog('Reklám- és követőblokkoló','Brave Shields filterlisták a saját Brave profilodból (alap, privacy, magyar, cookie, first-party) + Velt szabályok.',s.adblock,'velt://settings?adblock='+(s.adblock?'0':'1'))}
${tog('Passkey / biztonsági kulcs','Alapból KI: bejelentkezéskor nem ugrik fel Windows biztonsági kulcs ablak, jelszavas belépés jön. BE esetén oldalak kérhetnek passkeyt (új lap/újraindítás után).',s.passkeys===true,'velt://settings?passkeys='+(s.passkeys===true?'0':'1'))}
 <div class="row"><div><b>Alapkereső</b><p>Címsávból és kezdőlapról ide keres.</p></div><span><a class="btn ${s.searchEngine==='google'?'':'ghost'}" href="velt://settings?engine=google">Google</a> <a class="btn ${s.searchEngine==='velt'?'':'ghost'}" href="velt://settings?engine=velt">Velt Search</a></span></div>
 <div class="row"><div><b>Lapok visszaállítása indításkor</b><p>Előző munkamenet lapjai pipálva választhatók.</p></div><span>${[['ask','Kérdezzen'],['always','Mindig'],['never','Soha']].map(([v,l])=>`<a class="btn ${s.restoreMode===v?'':'ghost'}" href="velt://settings?restore=${v}">${l}</a>`).join(' ')}</span></div>
 <div class="row"><div><b>Lap-altatás</b><p>Inaktív lapok memóriát spórolnak.</p></div><span>${[0,5,15,30].map(m=>`<a class="btn ${s.sleepMinutes===m?'':'ghost'}" href="velt://settings?sleep=${m}">${m?m+' perc':'Ki'}</a>`).join(' ')}</span></div>
 </div>
 <div class="card">
 <div class="row"><div><b>Brave import</b><p>Könyvjelzők automatikusan, jelszavak CSV-ből helyben titkosítva. Most ${bookmarkCount} könyvjelző, ${pwCount} jelszó.</p></div><a class="btn ghost" href="velt://settings?action=import">Import</a></div>
 <div class="row"><div><b>Stabil → Beta adatátvitel</b><p>Könyvjelző, előzmény, téma, csempék azonnal; cookie/bejelentkezés Beta újraindításakor, stabil bezárása után.</p></div><a class="btn" href="velt://settings?action=migrate-stable">Import stabilból</a></div>
 <div class="row"><div><b>Böngészési adatok törlése</b><p>Előzmények és Velt Search index törlése. Könyvjelzők megmaradnak.</p></div><a class="btn ghost" href="velt://settings?action=clear">Törlés</a></div>
 <div class="row"><div><b>Alapértelmezett böngésző</b><p>Regisztrálja a Velt Browser Betat Windowsban, és megnyitja a Windows alapértelmezett alkalmazások beállítását.</p></div><a class="btn" href="velt://settings?action=default-browser">Beállítás</a></div>
 <div class="row"><div><b>Letöltés helyének kérdezése</b><p>Minden letöltésnél megkérdezi, hova mentse, Brave-szerű Mentés másként párbeszéddel. Alapból a Letöltések mappát ajánlja fel, azonos névnél sorszámozott névvel.</p></div><span class="pill on">Mindig kérdez</span></div>
 <div class="row"><div><b>Automatikus frissítés</b><p>Indításkor gyorsan ellenőrzi GitHub Release-t. Csendes módban letölti, telepíti és újraindítja böngészőt lapok visszaállításával, kérdés nélkül. Profil, bejelentkezések és tálca-pin megmaradnak. Verzió: ${esc(version)}.</p></div><span><a class="btn ${settings.autoUpdate!==false?'':'ghost'}" href="velt://settings?autoUpdate=${settings.autoUpdate!==false?'0':'1'}">${settings.autoUpdate!==false?'BE':'KI'}</a> <a class="btn ghost" href="velt://settings?action=check-update">Frissítés keresése</a></span></div>
 <div class="row"><div><b>Frissítés láthatósága</b><p>Csendes: nem kérdez és nem mutat telepítőt. Mutassa: letöltés és telepítés előtt rákérdez.</p></div><span><a class="btn ${settings.silentUpdate!==false?'':'ghost'}" href="velt://settings?silentUpdate=1">Csendes</a> <a class="btn ${settings.silentUpdate===false?'':'ghost'}" href="velt://settings?silentUpdate=0">Mutassa</a></span></div>
 <div class="row"><div><b>Frissítési csatorna</b><p>Stabil: main ág, kiadott verziók. Béta: beta ág, még nem kiadott, publikus tesztverziók (prerelease). Ebben a Beta kiadásban alapból Béta.</p></div><span><a class="btn ${settings.updateChannel!=='beta'?'':'ghost'}" href="velt://settings?channel=stable">Stabil</a> <a class="btn ${settings.updateChannel==='beta'?'':'ghost'}" href="velt://settings?channel=beta">Béta</a></span></div>
 <div class="row"><div><b>Letöltések</b><p>Letöltött fájlok listája, megnyitás és mappa mutatása.</p></div><a class="btn ghost" href="velt://downloads">Megnyitás</a></div>
 </div>`);
}

function themePreviewPage(t={}){
 const v=(k,f)=>esc(t[k]||f);
 const vars=`--bg:${v('bg','#0d1017')};--bg2:${v('bg2','#171b24')};--bg3:${v('bg3','#10131b')};--hover:${v('hover','#222836')};--text:${v('text','#f4f6f8')};--muted:${v('muted','#9aa3b2')};--accent:${v('accent','#35b558')};--accent2:${v('accent2','#aeb8c6')};--border:${v('border','#262c38')};--topbar:${v('topbar','#10131b')};--tabActive:${v('tabActive','#171b24')};--tabInactive:${v('tabInactive','#0d1017')};--address:${v('address','#10131b')};--menu:${v('menu','#171b24')};--homeBg:${v('homeBg','#0d1017')};--homeText:${v('homeText','#f4f6f8')};--tile:${v('tile','#171b24')};--tileText:${v('tileText','#9aa3b2')};--glow:${v('glow','rgba(53,181,88,.4)')}`;
 const radius=t.shape==='sharp'?'2px':t.shape==='pill'?'999px':'8px';
 return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><title>Téma élő előnézet</title><style>
 :root{${vars}}*{box-sizing:border-box}body{margin:0;font-family:'Segoe UI',system-ui,sans-serif;background:var(--homeBg);color:var(--homeText)}
 #tabs{display:flex;gap:2px;padding:6px 8px 0;background:var(--topbar)}
 .tab{padding:8px 14px;border-radius:${radius} ${radius} 0 0;color:var(--muted);font-size:12.5px;background:var(--tabInactive)}.tab.on{background:var(--tabActive);color:var(--text);box-shadow:inset 0 2px 0 var(--accent),0 0 14px var(--glow)}
 #bar{display:flex;gap:6px;align-items:center;background:var(--bg2);padding:6px 8px}
 button.ic{width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:var(--text);font-size:16px}button.ic:hover{background:var(--hover)}
 #omni{flex:1;background:var(--address);border:1px solid var(--border);border-radius:999px;padding:8px 16px;color:var(--muted);font-size:13px}
 main{text-align:center;padding:24px 16px}.clock{font-size:52px;font-weight:200}
 form{width:min(520px,92%);margin:16px auto 0;display:flex;background:var(--tile);border:1px solid var(--border);border-radius:999px;padding:5px 6px 5px 18px}
 form span{flex:1;text-align:left;color:var(--tileText);align-self:center}form button{background:var(--accent);color:#07130b;border:0;border-radius:999px;width:40px;height:40px;font-size:17px}
 .tiles{display:flex;gap:16px;justify-content:center;margin-top:24px}.tile{width:80px;color:var(--tileText);font-size:12px;text-align:center}
 .tile .fav,.fav{width:52px;height:52px;margin:0 auto 7px;border-radius:14px;display:grid;place-items:center;background:var(--tile);border:1px solid var(--border);color:var(--accent);font-size:22px;font-weight:700}
 .card{background:var(--menu);border:1px solid var(--border);border-radius:16px;padding:14px 18px;margin:20px auto 0;max-width:560px;text-align:left;color:var(--text)}
 .btn{display:inline-block;background:var(--accent);color:#07130b;font-weight:700;padding:8px 16px;border-radius:999px}.btn2{background:var(--accent2)}
 </style><style>${sanitizeCss(t.css)}</style><style>:root{${vars}}</style></head><body>
 <div id="tabs"><div class="tab on">● Kezdőlap ×</div><div class="tab">YouTube ×</div><div class="tab">Kick ×</div></div>
 <div id="bar"><button class="ic">←</button><button class="ic">⟳</button><div id="omni">Keresés Google-ben vagy cím beírása</div><button class="ic">🛡</button><button class="ic">🌙</button><button class="ic">☰</button></div>
 <main><div class="clock">12:34</div><form><span>Keresés Google-ben</span><button>⌕</button></form>
 <div class="tiles"><div class="tile"><span class="fav">Y</span>YouTube</div><div class="tile"><span class="fav">K</span>Kick</div><div class="tile"><span class="fav">+</span>Hozzáadás</div></div>
 <div class="card"><b>${esc(t.name||'Saját téma')}</b> <span style="color:var(--muted)">halvány szöveg · ${esc(t.accent||'')}</span> <span class="btn">Gomb</span> <span class="btn btn2">Második</span></div></main>
 <script>if(window.api&&api.onThemePreview)api.onThemePreview(()=>location.reload())</script>
 </body></html>`;
}

function themesPage({theme,themes,customThemes=[],settings,edit=null,mode=''}){
 const e=edit||{id:'',name:'Saját témám',bg:'#0d1017',bg2:'#171b24',bg3:'#10131b',hover:'#222836',text:'#f4f6f8',muted:'#9aa3b2',accent:'#35b558',accent2:'#aeb8c6',border:'#262c38',topbar:'#10131b',tabActive:'#171b24',tabInactive:'#0d1017',address:'#10131b',menu:'#171b24',homeBg:'#0d1017',homeText:'#f4f6f8',tile:'#171b24',tileText:'#9aa3b2',glowColor:'#35b558',preset:'velt',shape:'rounded',density:'normal',iconId:'velt',iconData:'',css:''};
 const cssStart=e.css||CSS_TEMPLATE;
 const color=(key,label)=>`<div class="row"><div><b>${label}</b><p>${esc(e[key]||'')}</p></div><input type="color" id="c_${key}" value="${esc(e[key]||'#000000')}" style="width:64px;height:40px;border:0;background:transparent;cursor:pointer"></div>`;
 const own=customThemes.length?customThemes.map(t=>`<div class="row"><div style="display:flex;gap:12px;align-items:center"><i style="display:block;width:54px;height:34px;border-radius:9px;background:linear-gradient(135deg,${esc(t.bg2)},${esc(t.accent)})"></i><div><b>${esc(t.name)}</b><p>${settings.theme===t.id?'Aktív téma':'Saját téma'}${t.css?' · CSS':''}</p></div></div><span><a class="btn ${settings.theme===t.id?'':'ghost'}" href="velt://themes?action=apply&id=${encodeURIComponent(t.id)}">Használat</a> <a class="btn ghost" href="velt://themes?action=edit&id=${encodeURIComponent(t.id)}">Szerkesztés</a> <a class="btn ghost" href="velt://themes?action=duplicate&id=${encodeURIComponent(t.id)}">Másolás</a> ${t.css?`<a class="btn ghost" href="velt://themes?action=export&id=${encodeURIComponent(t.id)}">.css letöltés</a>`:''} <a class="btn ghost" href="velt://themes?action=export-json&id=${encodeURIComponent(t.id)}">JSON export</a> <a class="btn ghost" href="velt://themes?action=delete&id=${encodeURIComponent(t.id)}" onclick="return confirm('Törlöd ezt a saját témát?')">Törlés</a></span></div>`).join(''):'<div class="empty">Még nincs saját témád. Készíts egyet lent.</div>';
 return shell('Saját témák',theme,`<h1>Saját témák</h1><p class="sub">Készíts saját színeket, kapcsold be/ki a listában, válaszd ki a ☰ menü Témák pontjában is.</p>
 <div class="card"><div class="row"><div><b>Saját témák megjelenítése</b><p>BE esetén látszanak a ☰ menü Témák pontjában és beállításokban.</p></div><a class="btn ${settings.showOwnThemes!==false?'':'ghost'}" href="velt://themes?action=toggle">${settings.showOwnThemes!==false?'BE':'KI'}</a></div>${own}</div>
 <div class="card"><b style="display:block;margin-bottom:8px">Téma stúdió – ${edit&&edit.id?'téma szerkesztése':'új saját téma'}</b>
 <p style="color:${esc(theme.muted)};margin:0 0 8px;line-height:1.5">Az egész böngésző színezhető: felső sáv, lapok, címsáv, menü/popup, kezdőlap és csempék. Ikon is választható (ablak/tálca ikon); a .exe fájl ikonja futás közben nem cserélhető, az a build része.</p>
 <div class="row"><div><b>Név</b><p>Így jelenik meg a témalistában.</p></div><input id="themeName" value="${esc(e.name)}" maxlength="48" style="background:${esc(theme.bg)};color:${esc(theme.text)};border:1px solid ${esc(theme.border)};border-radius:999px;padding:10px 14px;min-width:240px"></div>
 ${color('bg','Háttér')}${color('topbar','Felső sáv / lapsáv')}${color('tabActive','Aktív lap')}${color('tabInactive','Inaktív lap')}${color('bg2','Panel / eszköztár')}${color('address','Címsáv')}${color('bg3','Címsáv belső (régi)')}${color('menu','Menü / popup / oldalsáv')}${color('hover','Rámutatás')}${color('text','Szöveg')}${color('muted','Halvány szöveg')}${color('accent','Kiemelő szín')}${color('glowColor','Lap ragyogás (glow) színe')}<div class="row"><div><b>Ragyogás követi a kiemelőt</b><p>Alapból a lap zöld/lila ragyogása a kiemelő színből jön. Saját glow szín választásakor külön mentődik.</p></div><button class="btn ghost" id="glowAuto" type="button">Kiemelőt kövesse</button></div>${color('accent2','Második kiemelés')}${color('border','Keret')}${color('homeBg','Kezdőlap háttér')}${color('homeText','Kezdőlap szöveg')}${color('tile','Kezdőlap csempe')}${color('tileText','Csempe szöveg')}
 <div class="row"><div><b>Dizájn előbeállítás</b><p>Forma és sűrűség egyben.</p></div><select id="presetSel" style="background:${esc(theme.bg)};color:${esc(theme.text)};border:1px solid ${esc(theme.border)};border-radius:999px;padding:10px 14px">${Object.entries(DESIGN_PRESETS).map(([id,p])=>`<option value="${id}"${(e.preset||'velt')===id?' selected':''}>${esc(p.name)}</option>`).join('')}</select></div>
 <div class="row"><div><b>Forma</b><p>Lekerekítés a felületen.</p></div><select id="shapeSel" style="background:${esc(theme.bg)};color:${esc(theme.text)};border:1px solid ${esc(theme.border)};border-radius:999px;padding:10px 14px">${[['rounded','Lekerekített'],['sharp','Szögletes'],['pill','Pirula']].map(([v,l])=>`<option value="${v}"${(e.shape||'rounded')===v?' selected':''}>${l}</option>`).join('')}</select></div>
 <div class="row"><div><b>Sűrűség</b><p>Lapok és gombok mérete.</p></div><select id="densitySel" style="background:${esc(theme.bg)};color:${esc(theme.text)};border:1px solid ${esc(theme.border)};border-radius:999px;padding:10px 14px">${[['normal','Normál'],['compact','Kompakt'],['roomy','Tágas']].map(([v,l])=>`<option value="${v}"${(e.density||'normal')===v?' selected':''}>${l}</option>`).join('')}</select></div>
 <div class="row"><div><b>Alkalmazás ikon</b><p>Beépített ikon vagy saját kép (PNG/JPEG/WebP, max ~256 KB). Ablak- és tálcaikon változik.</p></div><span style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${ICON_IDS.map(id=>`<label style="cursor:pointer;text-align:center;font-size:11px;color:${esc(theme.muted)}"><img src="velt://icon/${id}.png" alt="${id}" style="width:40px;height:40px;border-radius:10px;display:block"><input type="radio" name="iconId" value="${id}"${(e.iconId||'velt')===id?' checked':''}> ${id}</label>`).join('')}<label class="btn ghost" style="cursor:pointer">Saját ikon kép<input type="file" id="iconFile" accept="image/png,image/jpeg,image/webp" hidden></label><img id="iconPreview" alt="" style="width:40px;height:40px;border-radius:10px;${e.iconData?'':'display:none'}" src="${esc(e.iconData||'')}"></span></div>
 <div class="row"><div><b>Téma export / import (JSON)</b><p>Teljes téma fájlba menthető és másik gépen betölthető.</p></div><span><button class="btn ghost" id="exportJson" type="button">JSON export</button> <label class="btn ghost" style="cursor:pointer">JSON import<input type="file" id="importJson" accept=".json,application/json" hidden></label></span></div>
 <div style="display:flex;align-items:center;gap:10px;margin-top:16px;flex-wrap:wrap"><b>Élő előnézet</b><span class="pill" id="dirtyState">Mentve</span><button class="btn ghost" id="popoutPreview" type="button">⧉ Külön ablakba</button><span style="color:${esc(theme.muted)};font-size:12.5px">Minden szín és beállítás azonnal látszik; külön ablak bárhova húzható.</span></div>
 <iframe id="studioPreview" sandbox="" title="Téma élő előnézet" style="width:100%;height:360px;margin-top:10px;border:1px solid ${esc(theme.border)};border-radius:14px;background:#0d1017"></iframe>
 <div class="row"><div><b>Mentés és használat</b><p id="saveState">Minden módosítás automatikusan mentődik a profilba (nem kell JSON/CSS letöltés), és azonnal aktív lesz.</p></div><span style="display:flex;gap:8px"><button class="btn ghost" id="cancelTheme" type="button">Mégse / visszaállítás</button><button class="btn" id="saveTheme">Mentés</button></span></div></div>
 <div class="card" id="cssCard"><b style="display:block;margin-bottom:8px">Saját CSS téma</b>
 <p style="color:${esc(theme.muted)};margin:0 0 12px;line-height:1.5">Illessz be saját CSS-t vagy tölts be egy <b>.css</b> fájlt. A CSS a böngésző felületére (lapok, címsáv, menük) és a kezdőlapra / belső oldalakra hat, weboldalakra nem. Színekhez használd a változókat: <code>--bg --bg2 --bg3 --hover --text --muted --accent --accent2 --border --glow</code>. Szabályokhoz pl. <code>.tab.on</code>, <code>#omni</code>, <code>.tile .fav</code>, <code>.card</code>, <code>.btn</code>.</p>
 <div class="row"><div><b>CSS téma neve</b><p>Így jelenik meg a ☰ menü témalistájában ★ jelöléssel.</p></div><input id="cssName" value="${esc(e.css?e.name:'Saját CSS témám')}" maxlength="48" style="background:${esc(theme.bg)};color:${esc(theme.text)};border:1px solid ${esc(theme.border)};border-radius:999px;padding:10px 14px;min-width:240px"></div>
 <textarea id="cssText" spellcheck="false" style="width:100%;min-height:260px;margin-top:14px;background:${esc(theme.bg)};color:${esc(theme.text)};border:1px solid ${esc(theme.border)};border-radius:14px;padding:14px;font-family:Consolas,'Cascadia Mono',monospace;font-size:13px;line-height:1.5;resize:vertical">${esc(cssStart)}</textarea>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0">
  <label class="btn ghost" style="cursor:pointer">.css fájl betöltése<input type="file" id="cssFile" accept=".css,text/css" hidden></label>
  <button class="btn ghost" id="cssTemplate" type="button">Sablon visszaállítása</button>
  <button class="btn ghost" id="cssDownload" type="button">.css letöltése</button>
  <span class="pill" id="cssInfo"></span>
 </div>
 <div style="display:flex;align-items:center;gap:10px;margin:14px 0 8px"><b>Élő előnézet</b><button class="btn ghost" id="popoutPreviewCss" type="button">⧉ Külön ablakba</button></div>
 <iframe id="cssPreview" sandbox="" title="CSS téma előnézet" style="width:100%;height:340px;border:1px solid ${esc(theme.border)};border-radius:14px;background:#0d1017"></iframe>
 <div class="row"><div><b>Mentés és használat</b><p>A CSS téma azonnal aktív lesz, mentődik a profilba.</p></div><button class="btn" id="saveCssTheme">CSS téma mentése</button></div></div>
 <script>const keys=['bg','bg2','bg3','hover','text','muted','accent','accent2','border','topbar','tabActive','tabInactive','address','menu','homeBg','homeText','tile','tileText','glowColor'];let glowAuto=${JSON.stringify(!(edit&&edit.glowColor))};let iconData=${JSON.stringify(e.iconData||'')};let currentId=${JSON.stringify(e.id||'')};let popoutOpen=false;
 const studioPayload=()=>{const o={id:currentId,name:document.getElementById('themeName').value,preset:document.getElementById('presetSel').value,shape:document.getElementById('shapeSel').value,density:document.getElementById('densitySel').value,iconId:(document.querySelector('input[name=iconId]:checked')||{}).value||'velt',iconData,css:document.getElementById('cssText').value};keys.forEach(k=>o[k]=document.getElementById('c_'+k).value);if(glowAuto)o.glowColor='';return o};
 let savedSnapshot=JSON.stringify(studioPayload());const initialSnapshot=savedSnapshot;let previewTimer=null,previewSeq=0;
 const dirtyCheck=()=>{const dirty=JSON.stringify(studioPayload())!==savedSnapshot;const d=document.getElementById('dirtyState');d.textContent=dirty?'● Nem mentett módosítás':'Mentve';d.classList.toggle('on',dirty);return dirty};
 const renderPreview=async()=>{const seq=++previewSeq;const payload=studioPayload();try{const r=await fetch('velt://themes?action=preview-render',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const html=await r.text();if(seq!==previewSeq)return;document.getElementById('studioPreview').srcdoc=html;const cp=document.getElementById('cssPreview');if(cp)cp.srcdoc=html;if(popoutOpen)fetch('velt://themes?action=preview-update',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)}).catch(()=>{})}catch{}};
 let autosaveTimer=null,autosaving=false,autosaveQueued=false;
 const scheduleAutosave=()=>{if(!dirtyCheck())return;document.getElementById('saveState').textContent='Automatikus mentés…';clearTimeout(autosaveTimer);autosaveTimer=setTimeout(()=>autosave(false),650)};
 const autosave=async(keepalive)=>{if(autosaving){autosaveQueued=true;return}if(!dirtyCheck())return;autosaving=true;const payload=studioPayload();try{const r=await fetch('velt://themes?action=save-studio',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload),keepalive:!!keepalive});const j=await r.json();if(!j.ok)throw new Error(j.error||'mentési hiba');currentId=j.id;savedSnapshot=JSON.stringify({...payload,id:j.id});const stillDirty=dirtyCheck();document.getElementById('saveState').textContent='Automatikusan mentve ✓ '+new Date().toLocaleTimeString('hu-HU')+' · kiemelő: '+payload.accent+' · profilba írva és aktív.';if(stillDirty||autosaveQueued){autosaveQueued=false;scheduleAutosave()}}catch(err){document.getElementById('saveState').textContent='Automatikus mentés sikertelen: '+err.message+' — próbáld a Mentés gombot.'}finally{autosaving=false}};
 const upd=()=>{dirtyCheck();clearTimeout(previewTimer);previewTimer=setTimeout(renderPreview,90);scheduleAutosave()};
 window.addEventListener('pagehide',()=>{clearTimeout(autosaveTimer);autosave(true)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(autosaveTimer);autosave(true)}});
 keys.forEach(k=>{const el=document.getElementById('c_'+k);el.oninput=()=>{el.closest('.row').querySelector('p').textContent=el.value;if(k==='glowColor')glowAuto=false;if(k==='accent'&&glowAuto){const g=document.getElementById('c_glowColor');g.value=el.value;g.closest('.row').querySelector('p').textContent=el.value+' (kiemelőt követi)'}upd()}});
document.getElementById('glowAuto').onclick=()=>{glowAuto=true;const a=document.getElementById('c_accent').value,g=document.getElementById('c_glowColor');g.value=a;g.closest('.row').querySelector('p').textContent=a+' (kiemelőt követi)';upd()};
 ['themeName','presetSel','shapeSel','densitySel'].forEach(id=>{document.getElementById(id).oninput=upd;document.getElementById(id).onchange=upd});
 document.querySelectorAll('input[name=iconId]').forEach(el=>el.onchange=upd);
 const openPopout=async()=>{try{const r=await fetch('velt://themes?action=preview-open',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(studioPayload())});const j=await r.json();if(!j.ok)throw new Error(j.error||'előnézet hiba');popoutOpen=true}catch(err){alert('Nem nyílt meg a külön előnézet: '+err.message)}};
 document.getElementById('popoutPreview').onclick=openPopout;
 const popCss=document.getElementById('popoutPreviewCss');if(popCss)popCss.onclick=openPopout;
 document.getElementById('cancelTheme').onclick=()=>{const o=JSON.parse(initialSnapshot);currentId=o.id||currentId;document.getElementById('themeName').value=o.name;document.getElementById('presetSel').value=o.preset;document.getElementById('shapeSel').value=o.shape;document.getElementById('densitySel').value=o.density;iconData=o.iconData||'';document.getElementById('cssText').value=o.css||'';keys.forEach(k=>{const el=document.getElementById('c_'+k);el.value=o[k];el.closest('.row').querySelector('p').textContent=o[k]});document.querySelectorAll('input[name=iconId]').forEach(el=>el.checked=el.value===o.iconId);glowAuto=!o.glowColor;if(glowAuto)document.getElementById('c_glowColor').value=o.accent;document.getElementById('saveState').textContent='Visszaállítva az utolsó mentett állapot.';upd()};
 document.getElementById('presetSel').addEventListener('change',ev=>{const p=${JSON.stringify(DESIGN_PRESETS)}[ev.target.value];if(p){document.getElementById('shapeSel').value=p.shape;document.getElementById('densitySel').value=p.density;upd()}});
 document.getElementById('iconFile').onchange=ev=>{const f=ev.target.files[0];if(!f)return;if(f.size>262144){alert('Túl nagy ikon kép (max 256 KB).');return}const r=new FileReader();r.onload=()=>{iconData=String(r.result||'');const img=document.getElementById('iconPreview');img.src=iconData;img.style.display='block';upd()};r.readAsDataURL(f)};
 document.getElementById('exportJson').onclick=()=>{const o={veltTheme:1,...studioPayload()};delete o.id;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));a.download=(o.name||'velt-tema').replace(/[^\wáéíóöőúüű-]+/gi,'-')+'.velt-theme.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 document.getElementById('importJson').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const r=await fetch('velt://themes?action=import-json',{method:'POST',headers:{'content-type':'application/json'},body:await f.text()});const j=await r.json();if(!j.ok)throw new Error(j.error||'import hiba');location.href='velt://themes?action=edit&id='+encodeURIComponent(j.id)}catch(err){alert('Nem sikerült importálni: '+err.message)}};
 const markSaved=(j,payload)=>{currentId=j.id;const saved={...payload,id:j.id,...(j.theme||{})};savedSnapshot=JSON.stringify({...payload,id:j.id});dirtyCheck();document.getElementById('saveState').textContent='Mentve ✓ '+new Date().toLocaleTimeString('hu-HU')+' · kiemelő: '+(saved.accent||payload.accent)+' · profilba írva és aktív.';renderPreview()};
 document.getElementById('saveTheme').onclick=async ev=>{const btn=ev.currentTarget;const payload=studioPayload();btn.disabled=true;btn.textContent='Mentés…';try{const r=await fetch('velt://themes?action=save-studio',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const j=await r.json();if(!j.ok)throw new Error(j.error||'mentési hiba');markSaved(j,payload);btn.textContent='Mentve ✓';setTimeout(()=>btn.textContent='Mentés',1800)}catch(err){btn.textContent='Mentés';alert('Nem sikerült menteni: '+err.message)}finally{btn.disabled=false}};
 const cssText=document.getElementById('cssText'),cssName=document.getElementById('cssName'),cssInfo=document.getElementById('cssInfo');
 const previewDoc=css=>\`<!doctype html><html><head><meta charset="utf-8"><style>
 :root{--bg:#0d1017;--bg2:#171b24;--bg3:#10131b;--hover:#222836;--text:#f4f6f8;--muted:#9aa3b2;--accent:#35b558;--accent2:#aeb8c6;--border:#262c38;--glow:rgba(53,181,88,.4)}
 *{box-sizing:border-box}body{margin:0;font-family:'Segoe UI',system-ui,sans-serif;background:var(--bg);color:var(--text)}
 #tabs{display:flex;gap:2px;padding:6px 8px 0;background:linear-gradient(180deg,var(--bg3),var(--bg))}
 .tab{padding:8px 14px;border-radius:8px 8px 0 0;color:var(--muted);font-size:12.5px}.tab.on{background:var(--bg2);color:var(--text);box-shadow:inset 0 2px 0 var(--accent),0 0 14px var(--glow)}
 #bar{display:flex;gap:6px;align-items:center;background:var(--bg2);padding:6px 8px}
 button.ic{width:32px;height:32px;border-radius:50%;border:0;background:transparent;color:var(--text);font-size:16px}
 #omni{flex:1;display:flex;align-items:center;background:var(--bg3);border:1px solid var(--border);border-radius:999px;padding:8px 16px;color:var(--muted);font-size:13px}
 main{text-align:center;padding:26px 16px}.clock{font-size:52px;font-weight:200}
 form{width:min(520px,92%);margin:18px auto 0;display:flex;background:var(--bg2);border:1px solid var(--border);border-radius:999px;padding:5px 6px 5px 18px}
 form span{flex:1;text-align:left;color:var(--muted);align-self:center}form button{background:var(--accent);color:#07130b;border:0;border-radius:999px;width:40px;height:40px;font-size:17px}
 .tiles{display:flex;gap:16px;justify-content:center;margin-top:26px}.tile{width:80px;color:var(--muted);font-size:12px;text-align:center}
 .tile .fav,.fav{width:52px;height:52px;margin:0 auto 7px;border-radius:14px;display:grid;place-items:center;background:var(--bg2);border:1px solid var(--border);color:var(--accent);font-size:22px;font-weight:700}
 .card{background:var(--bg2);border:1px solid var(--border);border-radius:16px;padding:14px 18px;margin:22px auto 0;max-width:560px;text-align:left}
 .btn{display:inline-block;background:var(--accent);color:#07130b;font-weight:700;padding:8px 16px;border-radius:999px}
 </style><style>\${css.replace(/<\\/style/gi,'<\\/style')}</style></head><body>
 <div id="tabs"><div class="tab on">● Kezdőlap ×</div><div class="tab">YouTube ×</div><div class="tab">Kick ×</div></div>
 <div id="bar"><button class="ic">←</button><button class="ic">⟳</button><div id="omni">Keresés Google-ben vagy cím beírása</div><button class="ic">🎨</button><button class="ic">☰</button></div>
 <main><div class="clock">12:34</div><form><span>Keresés Google-ben</span><button>⌕</button></form>
 <div class="tiles"><div class="tile"><span class="fav">Y</span>YouTube</div><div class="tile"><span class="fav">K</span>Kick</div><div class="tile"><span class="fav">+</span>Hozzáadás</div></div>
 <div class="card"><b>Beállítások kártya</b> <span style="color:var(--muted)">halvány szöveg</span> <span class="btn">Gomb</span></div></main>
 </body></html>\`;
 const syncColors=css=>{for(const k of keys){const m=css.match(new RegExp('--'+k+'\\\\s*:\\\\s*(#[0-9a-f]{6})','i'));if(m)document.getElementById('c_'+k).value=m[1]}};
 let cssTimer=null;
 const updCss=(fromUser)=>{const css=cssText.value;cssInfo.textContent=css.length+' / 24000 karakter';if(fromUser)syncColors(css);upd()};
 cssName.oninput=upd;cssText.oninput=()=>{clearTimeout(cssTimer);cssTimer=setTimeout(()=>updCss(true),180)};
 document.getElementById('cssFile').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;cssText.value=await f.text();if(!cssName.value.trim()||cssName.value==='Saját CSS témám')cssName.value=f.name.replace(/\\.css$/i,'').slice(0,48);updCss(true)};
 document.getElementById('cssTemplate').onclick=()=>{cssText.value=${JSON.stringify(CSS_TEMPLATE)};updCss(true)};
 document.getElementById('cssDownload').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([cssText.value],{type:'text/css'}));a.download=(cssName.value.trim()||'velt-tema').replace(/[^\\wáéíóöőúüű-]+/gi,'-')+'.css';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 document.getElementById('saveCssTheme').onclick=async ev=>{const btn=ev.currentTarget;btn.disabled=true;btn.textContent='Mentés…';
  const colors={};keys.forEach(k=>colors[k]=document.getElementById('c_'+k).value);
  try{const r=await fetch('velt://themes?action=save-css',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...studioPayload(),id:currentId,name:document.getElementById('themeName').value=cssName.value,css:cssText.value,...colors})});
   const j=await r.json();if(!j.ok)throw new Error(j.error||'mentési hiba');markSaved(j,studioPayload());btn.textContent='Mentve ✓';setTimeout(()=>btn.textContent='CSS téma mentése',1800)}
  catch(err){btn.disabled=false;btn.textContent='CSS téma mentése';alert('Nem sikerült menteni: '+err.message)}};
 if(glowAuto){const g=document.getElementById('c_glowColor');g.value=document.getElementById('c_accent').value;g.closest('.row').querySelector('p').textContent=g.value+' (kiemelőt követi)'}updCss(false);savedSnapshot=JSON.stringify(studioPayload());dirtyCheck();
 if(${JSON.stringify(mode==='css')})setTimeout(()=>document.getElementById('cssCard').scrollIntoView({behavior:'smooth'}),80);
 </script>`);
}

function supportPage({theme,version,bookmarkCount,pwCount}){
 return shell('Támogatás',theme,`<h1>Támogatás <span class="pill on">BÉTA</span></h1><p class="sub">Velt Browser Beta ${esc(version)} · ${bookmarkCount} könyvjelző · ${pwCount} mentett jelszó</p>
 <div class="card">
 <div class="row"><div><b>velt.hu</b><p>Velt hivatalos oldal és frissítések.</p></div><a class="btn" href="https://velt.hu">Megnyitás</a></div>
 <div class="row"><div><b>GitHub</b><p>Forráskód, hibajelentés, release-ek.</p></div><a class="btn ghost" href="https://github.com/dopontmy/velt-browser">Megnyitás</a></div>
 <div class="row"><div><b>Beállítások</b><p>Téma, kereső, blokkoló, visszaállítás.</p></div><a class="btn ghost" href="velt://settings">Megnyitás</a></div>
 </div>
 <div class="card"><b style="display:block;margin-bottom:12px">Gyorsbillentyűk</b><div class="grid">
 <p><kbd>Ctrl</kbd>+<kbd>T</kbd> új lap</p><p><kbd>Ctrl</kbd>+<kbd>N</kbd> új ablak</p>
 <p><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd> inkognitó ablak</p><p><kbd>Ctrl</kbd>+<kbd>W</kbd> lap bezárása</p>
 <p><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> bezárt lap vissza</p><p><kbd>Ctrl</kbd>+<kbd>L</kbd> címsáv</p>
 <p><kbd>Ctrl</kbd>+<kbd>F</kbd> keresés oldalon</p><p><kbd>Ctrl</kbd>+<kbd>D</kbd> könyvjelző</p>
 <p><kbd>Ctrl</kbd>+<kbd>H</kbd> előzmények</p><p><kbd>Ctrl</kbd>+<kbd>J</kbd> letöltések</p>
 <p><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>D</kbd> sötét téma ezen az oldalon</p><p><kbd>F11</kbd> teljes képernyő</p><p><kbd>F12</kbd> fejlesztői eszközök</p>
 </div></div>`);
}
function downloadsPage({items=[],theme}){
 const rows=items.length?items.map(x=>{const pct=x.total?Math.min(100,Math.round((x.received||0)/x.total*100)):null;return `<div class="row"><div style="min-width:0"><b>${esc(x.title||x.url)}</b><p>${esc(x.meta||'')} ${pct!==null&&x.state==='progressing'?'· '+pct+'%':''}<br>${esc(x.path||x.url||'')}</p>${x.state==='progressing'?`<div style="height:6px;background:${esc(theme.bg)};border-radius:99px;margin-top:8px;overflow:hidden"><i style="display:block;height:100%;width:${pct||0}%;background:${esc(theme.accent||'#35b558')}"></i></div>`:''}</div><span>${x.state==='completed'?`<a class="btn" href="velt://downloads?action=open&id=${encodeURIComponent(x.id||'')}">Megnyitás</a> <a class="btn ghost" href="velt://downloads?action=show&id=${encodeURIComponent(x.id||'')}">Mappa</a>`:''}</span></div>`}).join(''):'<div class="empty">Még nincs letöltés.</div>';
 return shell('Letöltések',theme,`<h1>Letöltések</h1><p class="sub">Automatikusan a Windows Letöltések mappájába ment, azonos névnél sorszámoz, mint Brave.</p><div class="card">${rows}</div><p><a class="btn ghost" href="velt://downloads?action=clear">Befejezettek törlése a listából</a></p>`);
}
function privatePage({theme}){
 return shell('Inkognitó',theme,`<h1>Inkognitó mód</h1><p class="sub">Ebben az ablakban külön session fut: az előzmények, cookie-k, cache és keresések nem mentődnek, ablak bezárásakor törlődnek.</p><div class="card"><div class="row"><div><b>Nincs előzmény</b><p>A látogatott oldalak nem kerülnek az előzményekbe, munkamenetbe vagy keresőindexbe.</p></div></div><div class="row"><div><b>Külön bejelentkezés</b><p>A normál ablak bejelentkezései ide nem jönnek át, és innen sem kerülnek át oda.</p></div></div><div class="row"><div><b>Letöltés és könyvjelző</b><p>A letöltött fájl és a kézzel mentett könyvjelző megmarad, mint Brave-ben.</p></div></div></div>`);
}
module.exports={settingsPage,themesPage,themePreviewPage,supportPage,listPage,downloadsPage,privatePage,esc};
