// Velt Browser témák – CSS változók a felülethez és kezdőlaphoz.
const THEMES={
 velt:{name:'Velt (velt.hu)',bg:'#0d1017',bg2:'#171b24',bg3:'#10131b',hover:'#222836',text:'#f4f6f8',muted:'#9aa3b2',accent:'#35b558',accent2:'#aeb8c6',border:'#262c38',glow:'rgba(53,181,88,.4)'},
 gold:{name:'Velt Arany (régi)',bg:'#101014',bg2:'#23222a',bg3:'#141318',hover:'#2e2c36',text:'#f2ead8',muted:'#a99f88',accent:'#baa868',accent2:'#8b1e2d',border:'#33303d',glow:'rgba(186,168,104,.45)'},
 midnight:{name:'Éjfél Kék',bg:'#070d1a',bg2:'#0e1a30',bg3:'#0a1424',hover:'#16263f',text:'#e6f0ff',muted:'#8fa8c8',accent:'#4da3ff',accent2:'#7b2ff7',border:'#1e3352',glow:'rgba(77,163,255,.45)'},
 crimson:{name:'Kármin Éj',bg:'#140709',bg2:'#2a0e13',bg3:'#1a0a0d',hover:'#3a141b',text:'#ffe9ec',muted:'#c89aa2',accent:'#ff4d6d',accent2:'#8b1e2d',border:'#47202a',glow:'rgba(255,77,109,.45)'},
 forest:{name:'Erdő',bg:'#07120c',bg2:'#0f2418',bg3:'#0a1a11',hover:'#173322',text:'#e6f5ea',muted:'#93b8a0',accent:'#3ddc84',accent2:'#baa868',border:'#1e3d2a',glow:'rgba(61,220,132,.4)'},
 violet:{name:'Neon Lila',bg:'#0d0718',bg2:'#1d1033',bg3:'#140b26',hover:'#2a1847',text:'#f0e8ff',muted:'#b09ad6',accent:'#b388ff',accent2:'#ff4dd2',border:'#35205c',glow:'rgba(179,136,255,.5)'},
 parchment:{name:'Pergamen Világos',bg:'#e8dfc8',bg2:'#f5eedb',bg3:'#fffaf0',hover:'#e0d3b4',text:'#241c0d',muted:'#6f6248',accent:'#8a6d2f',accent2:'#8b1e2d',border:'#c9b98f',glow:'rgba(138,109,47,.4)'},
};
function themeById(id){return THEMES[id]||THEMES.velt}
function faviconFor(url){
 try{const u=new URL(url);if(/^https?:$/.test(u.protocol))return u.origin+'/favicon.ico'}catch{}
 return '';
}
module.exports={THEMES,themeById,faviconFor};
// Saját témák
const HEX=/^#[0-9a-f]{6}$/i;
const cleanHex=(v,fallback)=>HEX.test(String(v||''))?String(v).toLowerCase():fallback;
function hexRgb(h){return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function mix(a,b,t){const A=hexRgb(a),B=hexRgb(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
function rgba(h,a){const [r,g,b]=hexRgb(h);return `rgba(${r},${g},${b},${a})`}
const CSS_MAX=24000;
function sanitizeCss(css){
 let out=String(css||'').slice(0,CSS_MAX);
 out=out.replace(/<\/?style[^>]*>/gi,'').replace(/<!--|-->|<!doctype[^>]*>/gi,'');
 out=out.replace(/@import[^;]+;/gi,'').replace(/@charset[^;]+;/gi,'');
 out=out.replace(/url\(\s*(['"]?)(?!data:image\/(?:png|jpeg|gif|webp|svg\+xml);)[^)]*\)/gi,'none');
 out=out.replace(/expression\s*\([^)]*\)/gi,'').replace(/javascript\s*:/gi,'').replace(/vbscript\s*:/gi,'');
 out=out.replace(/behavior\s*:[^;}]*/gi,'').replace(/-moz-binding\s*:[^;}]*/gi,'');
 return out.trim();
}
const CSS_ALIASES={bg:['bg','background','background-color','base'],bg2:['bg2','panel','surface','toolbar'],bg3:['bg3','omnibox','addressbar','input'],hover:['hover'],text:['text','foreground','color'],muted:['muted','subtext','secondary-text'],accent:['accent','primary','highlight'],accent2:['accent2','secondary','accent-secondary'],border:['border','outline'],glow:['glow','shadow'],topbar:['topbar','tabbar','titlebar'],tabActive:['tab-active','tabactive','active-tab'],tabInactive:['tab-inactive','tabinactive','inactive-tab'],address:['address','address-bar','urlbar'],menu:['menu','sidebar','popup'],homeBg:['home-bg','homebg','homepage','newtab-bg'],homeText:['home-text','hometext','newtab-text'],tile:['tile','tile-bg','shortcut'],tileText:['tile-text','tiletext','shortcut-text']};
const THEME_COLOR_KEYS=['bg','bg2','bg3','hover','text','muted','accent','accent2','border','topbar','tabActive','tabInactive','address','menu','homeBg','homeText','tile','tileText','glowColor'];
const ICON_IDS=['velt','green','blue','gold','crimson','violet','mono'];
const SHAPES=['rounded','sharp','pill'];
const DENSITIES=['normal','compact','roomy'];
const DESIGN_PRESETS={velt:{name:'Velt alap',shape:'rounded',density:'normal'},sharp:{name:'Éles / szögletes',shape:'sharp',density:'compact'},pill:{name:'Pirula / kerek',shape:'pill',density:'roomy'},compact:{name:'Kompakt',shape:'rounded',density:'compact'}};
function cleanColor(v,fallback){
 const x=String(v||'').trim().toLowerCase();
 if(HEX.test(x))return x;
 if(/^#[0-9a-f]{3}$/.test(x))return '#'+[...x.slice(1)].map(c=>c+c).join('');
 if(/^(rgb|rgba|hsl|hsla)\([0-9.,%\s\/]+\)$/.test(x))return x;
 return fallback;
}
function parseCssVars(css){
 const vars={};const clean=sanitizeCss(css);
 for(const m of clean.matchAll(/--([a-z0-9-]+)\s*:\s*([^;}]+)/gi))vars[m[1].toLowerCase()]=m[2].trim();
 const out={};
 for(const[key,names]of Object.entries(CSS_ALIASES))for(const n of names)if(vars[n]){out[key]=vars[n];break}
 return out;
}
const CSS_TEMPLATE=`/* Saját Velt Browser téma – színek CSS változókkal, plusz bármilyen szabály a felületre */
:root{
  --bg:#0d1017;        /* háttér */
  --bg2:#171b24;       /* panel / sáv */
  --bg3:#10131b;       /* címsáv belső */
  --hover:#222836;     /* rámutatás */
  --text:#f4f6f8;      /* szöveg */
  --muted:#9aa3b2;     /* halvány szöveg */
  --accent:#35b558;    /* kiemelés */
  --accent2:#aeb8c6;   /* második kiemelés */
  --border:#262c38;    /* keret */
  --glow:rgba(53,181,88,.4);
}
/* Példák – írd át nyugodtan: */
.tab.on{box-shadow:inset 0 2px 0 var(--accent),0 0 18px var(--glow)}
#omni{border-radius:12px}
.tile .fav,.fav{border-radius:18px}
.card{border-radius:20px}
a.btn,button.btn{border-radius:12px}`;
function sanitizeCustomTheme(raw,index=0){
 const base=THEMES.velt,css=sanitizeCss(raw&&raw.css),vars=parseCssVars(css);
 const pick=(key,fallback)=>cleanColor(raw&&raw[key],cleanColor(vars[key],fallback)); // explicit studio fields win over stale CSS template vars
 const bg=pick('bg',base.bg),accent=pick('accent',base.accent);
 const text=pick('text',base.text),accent2=pick('accent2',base.accent2);
 const hexOr=(v,f)=>HEX.test(v)?v:f;
 const bg2=pick('bg2',mix(hexOr(bg,base.bg),hexOr(text,base.text),.07));
 const bg3=pick('bg3',mix(hexOr(bg,base.bg),'#000000',.18));
 const preset=DESIGN_PRESETS[raw&&raw.preset]?raw.preset:'velt';
 const shape=SHAPES.includes(raw&&raw.shape)?raw.shape:DESIGN_PRESETS[preset].shape;
 const density=DENSITIES.includes(raw&&raw.density)?raw.density:DESIGN_PRESETS[preset].density;
 const iconData=cleanIconData(raw&&raw.iconData);
 return {
  id:String((raw&&raw.id)||('custom-'+Date.now()+'-'+index)).replace(/[^a-z0-9-]/gi,'').slice(0,48)||('custom-'+index),
  name:String((raw&&raw.name)||'Saját téma').trim().slice(0,48)||'Saját téma',
  bg,bg2,bg3,
  hover:pick('hover',mix(hexOr(bg,base.bg),hexOr(text,base.text),.13)),text,muted:pick('muted',mix(hexOr(text,base.text),hexOr(bg,base.bg),.42)),
  accent,accent2,border:pick('border',mix(hexOr(bg,base.bg),hexOr(text,base.text),.18)),
  topbar:pick('topbar',bg3),tabActive:pick('tabActive',bg2),tabInactive:pick('tabInactive',bg),
  address:pick('address',bg3),menu:pick('menu',bg2),homeBg:pick('homeBg',bg),homeText:pick('homeText',text),
  tile:pick('tile',bg2),tileText:pick('tileText',mix(hexOr(text,base.text),hexOr(bg,base.bg),.42)),
  preset,shape,density,
  iconId:ICON_IDS.includes(raw&&raw.iconId)?raw.iconId:'velt',iconData,
  glowColor:HEX.test(String((raw&&raw.glowColor)||''))?String(raw.glowColor).toLowerCase():'',
  glow:(()=>{const gc=HEX.test(String((raw&&raw.glowColor)||''))?String(raw.glowColor).toLowerCase():'';if(gc)return rgba(gc,.42);const cssGlow=cleanColor(vars.glow,'');if(cssGlow&&!/^rgba\(53,181,88/.test(cssGlow))return cssGlow;return HEX.test(accent)?rgba(accent,.42):base.glow})(),css,custom:true
 };
}
function cleanIconData(v){
 const x=String(v||'');
 if(x.length>360000)return '';
 return /^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(x)?x:'';
}
function withDefaults(t){
 if(!t)return t;
 const out={...t};
 out.topbar=out.topbar||out.bg3;out.tabActive=out.tabActive||out.bg2;out.tabInactive=out.tabInactive||out.bg;
 out.address=out.address||out.bg3;out.menu=out.menu||out.bg2;out.homeBg=out.homeBg||out.bg;
 out.homeText=out.homeText||out.text;out.tile=out.tile||out.bg2;out.tileText=out.tileText||out.muted;
 out.preset=DESIGN_PRESETS[out.preset]?out.preset:'velt';
 out.shape=SHAPES.includes(out.shape)?out.shape:DESIGN_PRESETS[out.preset].shape;
 out.density=DENSITIES.includes(out.density)?out.density:DESIGN_PRESETS[out.preset].density;
 out.iconId=ICON_IDS.includes(out.iconId)?out.iconId:'velt';out.iconData=cleanIconData(out.iconData);
 out.glowColor=HEX.test(String(out.glowColor||''))?String(out.glowColor).toLowerCase():'';
 if(out.custom&&!out.glowColor&&HEX.test(out.accent||''))out.glow=rgba(out.accent,.42);
 return out;
}
function themeToJson(theme){
 const t=withDefaults(theme);const out={veltTheme:1,name:t.name,css:t.css||'',preset:t.preset,shape:t.shape,density:t.density,iconId:t.iconId,iconData:t.iconData||''};
 for(const k of THEME_COLOR_KEYS)out[k]=t[k];
 out.glow=t.glow;return JSON.stringify(out,null,2);
}
function parseThemeJson(text){
 let raw;try{raw=JSON.parse(String(text||''))}catch{return null}
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 if(raw.veltTheme!==undefined&&raw.veltTheme!==1)return null;
 return sanitizeCustomTheme({...raw,id:undefined});
}
function ensureCustomThemes(store){
 if(!Array.isArray(store.customThemes))store.customThemes=[];
 const seen=new Set();store.customThemes=store.customThemes.map(sanitizeCustomTheme).filter(t=>{if(seen.has(t.id)||THEMES[t.id])return false;seen.add(t.id);return true}).slice(0,32);
 if(!store.settings)store.settings={};
 if(store.settings.showOwnThemes===undefined)store.settings.showOwnThemes=true;
 return store.customThemes;
}
function allThemes(store){ensureCustomThemes(store);const out={};for(const[k,t]of Object.entries(THEMES))out[k]=withDefaults({...t,id:k});for(const t of store.customThemes)out[t.id]=withDefaults(t);return out}
function resolveTheme(store,id){return allThemes(store)[id||store.settings.theme]||withDefaults({...THEMES.velt,id:'velt'})}
function saveCustomTheme(store,raw){
 ensureCustomThemes(store);const t=sanitizeCustomTheme(raw,store.customThemes.length);
 const i=store.customThemes.findIndex(x=>x.id===t.id);
 if(i>=0)store.customThemes[i]=t;else{if(store.customThemes.length>=32)return null;store.customThemes.push(t)}
 return t;
}
function deleteCustomTheme(store,id){
 ensureCustomThemes(store);const i=store.customThemes.findIndex(x=>x.id===id);if(i<0)return false;
 store.customThemes.splice(i,1);if(store.settings.theme===id)store.settings.theme='velt';return true;
}
module.exports={THEMES,themeById,faviconFor,rgba,cleanHex,cleanColor,sanitizeCss,parseCssVars,CSS_TEMPLATE,CSS_MAX,sanitizeCustomTheme,ensureCustomThemes,allThemes,resolveTheme,saveCustomTheme,deleteCustomTheme,THEME_COLOR_KEYS,ICON_IDS,SHAPES,DENSITIES,DESIGN_PRESETS,cleanIconData,withDefaults,themeToJson,parseThemeJson};
