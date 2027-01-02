const {app,BrowserWindow,WebContentsView,ipcMain,dialog,safeStorage,session,shell,Menu,protocol,net,screen,nativeImage}=require('electron');
const {VeltSearch,seedDocs,crawlSeeds}=require('./search');const searchUI=require('./search-ui');
protocol.registerSchemesAsPrivileged([{scheme:'velt',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const fs=require('fs'),path=require('path'),os=require('os');
const {parseBookmarksJson,parseBookmarksHtml,parsePasswordsCsv}=require('./importers');
const {HOME,isDuckUrl,rewriteDuck,normalizeInput,migrateStore,searchTemplate}=require('./navigation');const {THEMES,themeById,faviconFor,ensureCustomThemes,allThemes,resolveTheme,saveCustomTheme,deleteCustomTheme,sanitizeCustomTheme,themeToJson,parseThemeJson,ICON_IDS}=require('./themes');const forceDark=require('./force-dark');const tabDrag=require('./tab-drag');const homeTiles=require('./home-tiles');const sessionLib=require('./session');const pages=require('./pages');const {menuModel}=require('./menu');const {chromeUserAgent,clientHintHeaders,ACCEPT_LANGUAGES}=require('./user-agent');const profileMigration=require('./profile-migration');const {viewBounds,exitPlan}=require('./fullscreen');const dlLib=require('./downloads');const defBrowser=require('./default-browser');const tabSleep=require('./tab-sleep');const navRecovery=require('./navigation-recovery');const suggestLib=require('./suggestions');const adblockLib=require('./adblock');const braveAdblock=require('./brave-adblock');const braveEngine=new braveAdblock.BraveAdblock();let braveStats=null;const ytAds=require('./youtube-ads');const privateMode=require('./private-mode');const updater=require('./updater');const branding=require('./branding');const shortcutIdentity=require('./shortcut-identity');const newsLib=require('./news');let currentNews=null;const {execFile}=require('child_process');
app.setName(branding.APP_NAME);if(process.platform==='win32'){try{app.setAppUserModelId(branding.APP_ID)}catch{}try{if(app.isPackaged)shortcutIdentity.ensureShortcutIdentity({shell,fs,env:process.env,execPath:process.execPath,appId:branding.APP_ID,appName:branding.APP_NAME})}catch{}try{profileMigration.ensureProfile(branding.PROFILE_DIR,branding.LEGACY_PROFILE_DIR);app.setPath('userData',branding.PROFILE_DIR)}catch{}}
// NE WebContentsForceDark: sötét oldalakon (YouTube) feketére fordítja a logó/sidebar SVG ikonokat.
app.userAgentFallback=chromeUserAgent(process.versions.chrome);
// Több ablak: minden ablak saját lap-listával, lap élőben kihúzható új/másik ablakba (mint Brave).
let windows=[],nextId=1,dlPopup=null,dlPopupOwner=null,themePreviewWin=null,themePreviewDraft=null;
const privateDarkOrigins=new Set();let activeDrag=null;
function themeIconImage(theme){
 try{
  if(theme&&theme.iconData){const img=nativeImage.createFromDataURL(theme.iconData);if(!img.isEmpty())return img}
  const id=ICON_IDS.includes(theme&&theme.iconId)?theme.iconId:'velt';
  const img=nativeImage.createFromPath(path.join(__dirname,'assets','icons',id+'.png'));
  if(!img.isEmpty())return img;
 }catch{}
 return path.join(__dirname,'assets','icon-beta.png');
}
function applyThemeIcon(){const img=themeIconImage(resolveTheme(store));for(const w of windows)if(!w.win.isDestroyed())try{w.win.setIcon(img)}catch{}if(dlPopup&&!dlPopup.isDestroyed())try{dlPopup.setIcon(img)}catch{}if(restoreWin&&!restoreWin.isDestroyed())try{restoreWin.setIcon(img)}catch{}if(themePreviewWin&&!themePreviewWin.isDestroyed())try{themePreviewWin.setIcon(img)}catch{}}
const gotLock=app.requestSingleInstanceLock();
if(!gotLock){app.quit();return}
function urlsFromArgv(argv){return (argv||[]).filter(a=>/^(https?|file):\/\//i.test(a)||/\.html?$/i.test(a)).map(a=>/^https?:|^file:/i.test(a)?a:'file:///'+a.replace(/\\/g,'/'))}
app.on('second-instance',(e,argv)=>{const urls=urlsFromArgv(argv);const W=windows.find(w=>!w.private&&!w.spare);if(!W){const nw=createWindow({url:urls[0]});urls.slice(1).forEach(u=>setTimeout(()=>createTab(nw,u),300))}else{if(W.win.isMinimized())W.win.restore();W.win.focus();urls.forEach(u=>createTab(W,u))}});
app.on('open-url',(e,u)=>{e.preventDefault();const W=windows.find(w=>!w.private&&!w.spare);if(W)createTab(W,u);else createWindow({url:u})});
const allTabs=()=>windows.flatMap(w=>w.tabs);
try{if(process.platform==='win32')profileMigration.applyPending(branding.PROFILE_DIR)}catch(e){console.error('Profil migráció hiba',e)}
const storeFile=()=>path.join(app.getPath('userData'),'domy-store.json');
let store={bookmarks:[],homeTiles:null,customThemes:[],forceDarkOrigins:[],history:[],downloads:[],settings:{homepage:HOME,searchEngine:'google',search:'https://www.google.com/search?q=%s',settingsVersion:3,adblock:true,sleepMinutes:5,theme:'velt',showOwnThemes:true,restoreMode:'ask',askDownloadLocation:true,autoUpdate:true,silentUpdate:true,updateChannel:'beta',passkeys:false},passwordsEnc:null,indexDocs:[],session:null,lastSession:null};
try{Object.assign(store,JSON.parse(fs.readFileSync(storeFile(),'utf8')))}catch{
 for(const legacy of ['D:\\DomyBrowser\\profile\\domy-store.json',path.join(os.homedir(),'AppData','Roaming','DomyBrowser','domy-store.json')]){
  try{Object.assign(store,JSON.parse(fs.readFileSync(legacy,'utf8')));break}catch{}
 }
}
delete store.account;delete store.oauth;migrateStore(store);store.settings.askDownloadLocation=true;if(!store.settings.restoreMode)store.settings.restoreMode='ask';if(store.settings.autoUpdate===undefined)store.settings.autoUpdate=true;if(store.settings.silentUpdate===undefined)store.settings.silentUpdate=true;if(store.settings.passkeys===undefined)store.settings.passkeys=false;if(!store.settings.betaBrandingMigrated){store.settings.updateChannel='beta';store.settings.betaBrandingMigrated=true}if(!['stable','beta'].includes(store.settings.updateChannel))store.settings.updateChannel='beta';if(!Array.isArray(store.dismissedNewsIds))store.dismissedNewsIds=[];homeTiles.ensureTiles(store);ensureCustomThemes(store);forceDark.ensureDarkOrigins(store);if(!allThemes(store)[store.settings.theme])store.settings.theme='velt';
const lastSession=sessionLib.normalizeSession(store.session);store.lastSession=lastSession.tabCount?lastSession:sessionLib.normalizeSession(store.lastSession);
const engine=new VeltSearch(store.indexDocs&&store.indexDocs.length?store.indexDocs:seedDocs());
let saveTimer=null;const saveSoon=()=>{clearTimeout(saveTimer);saveTimer=setTimeout(()=>{store.indexDocs=engine.toJSON();save()},800)};
const save=()=>{try{const f=storeFile();fs.mkdirSync(path.dirname(f),{recursive:true});const tmp=f+'.tmp';fs.writeFileSync(tmp,JSON.stringify(store));try{fs.renameSync(tmp,f)}catch{fs.writeFileSync(f,JSON.stringify(store));try{fs.unlinkSync(tmp)}catch{}}return true}catch(e){console.error(e);return false}};
function browserLog(msg){try{const f=path.join(app.getPath('userData'),'browser.log');try{if(fs.statSync(f).size>1048576)fs.renameSync(f,f+'.old')}catch{}fs.appendFileSync(f,new Date().toISOString()+' '+msg+'\n')}catch{}}
function writeThemeFile(){try{const f=path.join(app.getPath('userData'),'velt-themes.json');const tmp=f+'.tmp';fs.writeFileSync(tmp,JSON.stringify({activeTheme:store.settings.theme,customThemes:store.customThemes},null,2));try{fs.renameSync(tmp,f)}catch{fs.writeFileSync(f,JSON.stringify({activeTheme:store.settings.theme,customThemes:store.customThemes},null,2));try{fs.unlinkSync(tmp)}catch{}}}catch(e){console.error(e)}}
function verifyPersistedTheme(t){try{const disk=JSON.parse(fs.readFileSync(storeFile(),'utf8'));const found=(disk.customThemes||[]).find(x=>x.id===t.id);return !!found&&found.accent===t.accent&&disk.settings&&disk.settings.theme===t.id}catch{return false}}
function openThemePreview(draft){themePreviewDraft=draft;if(themePreviewWin&&!themePreviewWin.isDestroyed()){themePreviewWin.webContents.reload();themePreviewWin.focus();return themePreviewWin}themePreviewWin=new BrowserWindow({icon:themeIconImage(draft),width:780,height:580,minWidth:420,minHeight:360,alwaysOnTop:true,title:'Téma élő előnézet – Velt Browser Beta',backgroundColor:draft.homeBg||draft.bg||'#0d1017',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true}});themePreviewWin.setMenuBarVisibility(false);themePreviewWin.loadURL('velt://theme-preview');themePreviewWin.on('closed',()=>{themePreviewWin=null});return themePreviewWin}
save();
setImmediate(()=>{try{const lists=braveAdblock.loadFromBrave(braveEngine,{fallbackDir:path.join(app.getPath('userData'),'brave-filters')});braveStats={...braveEngine.stats,sources:braveEngine.stats.sources};console.log('Brave adblock listák:',lists.length,JSON.stringify(braveStats));allTabs().forEach(applyCosmetic);sendState()}catch(e){console.error('Brave adblock betöltés hiba',e)}});
let sessionTimer=null;function saveSession(){clearTimeout(sessionTimer);sessionTimer=setTimeout(()=>{const snap=sessionLib.snapshot(windows.filter(w=>!w.private&&!w.spare));if(snap.tabCount){store.session=snap;save()}},250)}
const wiredSessions=new WeakSet();let veltProtocolHandler=null;const protocolSessions=new WeakSet();function registerVeltProtocol(s){if(!veltProtocolHandler||!s||protocolSessions.has(s))return;protocolSessions.add(s);try{s.protocol.handle('velt',veltProtocolHandler)}catch{}}
function setupSession(s=session.defaultSession){try{s.setUserAgent(chromeUserAgent(process.versions.chrome),ACCEPT_LANGUAGES)}catch{}registerVeltProtocol(s);if(wiredSessions.has(s))return;wiredSessions.add(s);
 s.webRequest.onBeforeSendHeaders((d,cb)=>{const h={...d.requestHeaders};for(const k of Object.keys(h))if(/^sec-ch-ua/i.test(k)||/^user-agent$/i.test(k))delete h[k];h['User-Agent']=chromeUserAgent(process.versions.chrome);Object.assign(h,clientHintHeaders(process.versions.chrome));cb({requestHeaders:h})});
 s.webRequest.onBeforeRequest((d,cb)=>{if(isDuckUrl(d.url)){const t=allTabs().find(x=>x.view.webContents.id===d.webContentsId);if(t)setImmediate(()=>t.view.webContents.loadURL(rewriteDuck(d.url)));return cb({cancel:true})}if(store.settings.adblock&&!navRecovery.isGoogleAuthUrl(d.url)){const srcTab=allTabs().find(x=>x.view.webContents.id===d.webContentsId);if(adblockLib.shouldBlock(d.url,d.resourceType)||braveEngine.shouldBlock(d.url,d.resourceType,srcTab?srcTab.url:d.referrer,d.method))return cb({cancel:true})}cb({})});
 s.on('will-download',(e,item,wc)=>{
  const dir=app.getPath('downloads');try{fs.mkdirSync(dir,{recursive:true})}catch{}
  const filename=dlLib.safeFilename(item.getFilename(),item.getURL());
  let dest=dlLib.uniquePath(dir,filename,f=>fs.existsSync(f));
  item.setSaveDialogOptions(dlLib.saveDialogOptions(dest));
  const rec={id:Date.now()+'-'+Math.random().toString(36).slice(2,8),title:filename,url:item.getURL(),path:dest,at:Date.now(),state:'progressing',meta:'folyamatban',received:0,total:item.getTotalBytes()||0,paused:false};
  downloadItems.set(rec.id,item);
  rec.private=!!s.isPrivateDownloadSession;if(rec.private){privateDownloads.unshift(rec);privateDownloads=privateDownloads.slice(0,100)}else{store.downloads.unshift(rec);store.downloads=store.downloads.slice(0,100);save()}
  sendState();
  item.on('updated',(ev,state)=>{rec.received=item.getReceivedBytes();rec.total=item.getTotalBytes()||rec.total;rec.paused=item.isPaused();rec.state=state;rec.path=item.getSavePath()||rec.path;rec.title=path.basename(rec.path)||rec.title;const pct=dlLib.progress(rec);rec.meta=rec.paused?'szünetel':(pct===null?dlLib.fmtBytes(rec.received):pct+'% · '+dlLib.fmtBytes(rec.received)+(rec.total?' / '+dlLib.fmtBytes(rec.total):''));sendState()});
  item.once('done',(ev,state)=>{rec.received=item.getReceivedBytes();rec.total=item.getTotalBytes()||rec.total;rec.path=item.getSavePath()||rec.path;rec.title=path.basename(rec.path)||rec.title;rec.state=state;rec.paused=false;rec.meta=state==='completed'?'kész · '+dlLib.fmtBytes(rec.received):state==='cancelled'?'megszakítva':'hiba ('+state+')';downloadItems.delete(rec.id);if(!rec.private)save();sendState()});});}
const downloadItems=new Map();let privateDownloads=[];
function sendState(W){saveSession();const list=W?[W]:windows;for(const w of list){if(w.win.isDestroyed())continue;w.win.webContents.send('state',{tabs:w.tabs.map(t=>{const pr=tabSleep.preserved(t);return{id:t.id,title:pr.title||'Új lap',url:pr.url||'',loading:t.slept?false:t.loading,favicon:pr.favicon||faviconFor(pr.url),muted:t.view?.webContents.isAudioMuted(),pinned:!!t.pinned,slept:!!t.slept}}),private:!!w.private,theme:resolveTheme(store),active:w.active,darkOn:(()=>{const at=w.tabs.find(x=>x.id===w.active);return at?forceDark.isDarkFor(store,at.url,w.private?privateDarkOrigins:null):false})(),darkOrigin:(()=>{const at=w.tabs.find(x=>x.id===w.active);return at?forceDark.originOf(at.url):''})(),bookmarks:store.bookmarks,history:w.private?[]:store.history.slice(0,50),settings:store.settings,adblockStats:braveStats,pwCount:w.private?0:(store._pwCount||0),downloads:(w.private?privateDownloads:(store.downloads||[])).slice(0,20),maximized:w.win.isMaximized(),news:w.private?null:currentNews})}if(dlPopup&&!dlPopup.isDestroyed()&&dlPopupOwner)dlPopup.webContents.send('state',{downloads:(dlPopupOwner.private?privateDownloads:(store.downloads||[])).slice(0,20),theme:resolveTheme(store),private:!!dlPopupOwner.private})}
function bounds(W){const [w,h]=W.win.getContentSize();const b=viewBounds({fullscreen:W.fullscreen||W.win.isFullScreen(),htmlFullscreen:W.htmlFullscreen,dropdownHeight:W.dropdownHeight||0,chromeReveal:!!W.chromeReveal},w,h);if(currentNews&&!W.private&&!W.fullscreen&&!W.win.isFullScreen()&&!W.htmlFullscreen)b.height=Math.max(0,b.height-38);return b}
function fitActive(W){const t=W.tabs.find(x=>x.id===W.active);if(t&&!W.win.isDestroyed())t.view.setBounds(bounds(W))}
function hideChromeReveal(W){if(W.chromeRevealTimer){clearTimeout(W.chromeRevealTimer);W.chromeRevealTimer=null}if(W.chromeReveal){W.chromeReveal=false;fitActive(W)}}
function revealChrome(W){if(!W||W.win.isDestroyed()||(!W.htmlFullscreen&&!W.win.isFullScreen()))return;W.chromeReveal=true;fitActive(W);clearTimeout(W.chromeRevealTimer);W.chromeRevealTimer=setTimeout(()=>hideChromeReveal(W),3000)}
function exitFullscreen(W){
 if(!W||W.win.isDestroyed())return false;
 const plan=exitPlan({fullscreen:W.win.isFullScreen(),htmlFullscreen:W.htmlFullscreen});
 if(!plan.exitHtml&&!plan.exitWindow)return false;
 const src=W.tabs.find(x=>x.id===W.htmlFullscreenTabId)||W.tabs.find(x=>x.id===W.active);
 W.htmlFullscreen=false;W.htmlFullscreenTabId=null;W.wasFullScreenBeforeHtml=false;hideChromeReveal(W);
 if(plan.exitHtml&&src&&!src.view.webContents.isDestroyed())src.view.webContents.executeJavaScript('document.exitFullscreen&&document.exitFullscreen().catch(()=>{})').catch(()=>{});
 if(plan.exitWindow&&W.win.isFullScreen())W.win.setFullScreen(false);
 W.fullscreen=false;fitActive(W);setTimeout(()=>fitActive(W),60);setTimeout(()=>fitActive(W),250);
 return true;
}
function toggleFullscreen(W){if(!exitFullscreen(W)&&W&&!W.win.isDestroyed())W.win.setFullScreen(true)}
function focusOmni(W){if(W&&!W.win.isDestroyed()){W.win.webContents.focus();W.win.webContents.send('focus-omni')}}
function normalize(v){return normalizeInput(v,store.settings)}
async function applyCosmetic(t){try{const wc=t.view.webContents;if(!/^https?:/.test(t.url||''))return;const css=adblockLib.COSMETIC_CSS+'\n'+braveEngine.cosmeticCssFor(t.url)+(ytAds.isYouTubeUrl(t.url)?'\n'+ytAds.YOUTUBE_CSS:'');if(store.settings.adblock&&!t.noCosmeticOnce&&!navRecovery.isGoogleAuthUrl(t.url)){if(!t.cosmeticKey)t.cosmeticKey=await wc.insertCSS(css);if(ytAds.isYouTubeUrl(t.url))wc.executeJavaScript(ytAds.YOUTUBE_SCRIPT).catch(()=>{})}else if(t.cosmeticKey){await wc.removeInsertedCSS(t.cosmeticKey);t.cosmeticKey=null}if(ytAds.isYouTubeUrl(t.url))wc.executeJavaScript('window.__veltAdblockEnabled='+!!store.settings.adblock).catch(()=>{})}catch{}}
async function applyDark(t){
 try{
  const wc=t.view.webContents;if(wc.isDestroyed())return;
  const on=forceDark.isDarkFor(store,t.url,t.private?privateDarkOrigins:null);
  if(on&&!t.darkKey)t.darkKey=await wc.insertCSS(forceDark.DARK_CSS);
  else if(!on&&t.darkKey){await wc.removeInsertedCSS(t.darkKey);t.darkKey=null}
 }catch{}
}
function toggleForceDark(W){
 const t=W&&W.tabs.find(x=>x.id===W.active);if(!t)return;
 const res=forceDark.toggleDark(store,t.url,W.private?privateDarkOrigins:null);
 if(res===null)return;
 if(!W.private)save();
 const origin=forceDark.originOf(t.url);
 allTabs().filter(x=>forceDark.originOf(x.url)===origin&&!!x.private===!!W.private).forEach(applyDark);
 sendState();
}

function navigateHistory(t,dir){
 const wc=t.view.webContents;
 try{
  if(t.slept){const u=tabSleep.wakeTab(t);if(u){wc.loadURL(rewriteDuck(u));return}}
  const nh=wc.navigationHistory;const entries=nh.getAllEntries?nh.getAllEntries():[];const idx=nh.getActiveIndex?nh.getActiveIndex():-1;
  const off=navRecovery.historyOffset(entries,idx,dir);
  browserLog('history dir='+dir+' idx='+idx+' off='+off+' url='+(t.url||''));
  if(off&&nh.goToOffset)nh.goToOffset(off);
  else if(dir<0&&nh.canGoBack())nh.goBack();
  else if(dir>0&&nh.canGoForward())nh.goForward();
  else if(t.url&&!navRecovery.isBlankUrl(t.url))wc.loadURL(rewriteDuck(t.url));
 }catch(e){browserLog('history error '+e);try{wc.reload()}catch{}}
}
async function checkBlank(t){
 try{
  const wc=t.view.webContents;if(wc.isDestroyed()||t.slept||wc.isLoading())return;
  const info=await wc.executeJavaScript(`({text:(document.body?document.body.innerText:'').trim().length,children:document.body?document.body.children.length:0,url:location.href})`);
  if(navRecovery.shouldRecoverBlank({url:info.url,textLength:info.text,childCount:info.children,attempts:t.blankAttempts||0})){
   t.blankAttempts=(t.blankAttempts||0)+1;browserLog('blank recover attempt='+t.blankAttempts+' url='+info.url);
   if(t.cosmeticKey){try{await wc.removeInsertedCSS(t.cosmeticKey)}catch{}t.cosmeticKey=null}
   t.noCosmeticOnce=true;wc.reload();
  }else if(info.text>10)t.blankAttempts=0;
 }catch(e){browserLog('blank check error '+e)}
}
function wireTab(W,t){
 const wc=t.view.webContents;
 wc.setWindowOpenHandler(({url})=>{exitFullscreen(t.owner);createTab(t.owner,url);return{action:'deny'}});
 // HTML teljes képernyő (pl. YouTube videó): ablak is teljes képernyő, felső böngészősáv eltűnik.
 wc.on('enter-html-full-screen',()=>{const W=t.owner;W.wasFullScreenBeforeHtml=W.win.isFullScreen();W.htmlFullscreen=true;W.htmlFullscreenTabId=t.id;W.chromeReveal=false;if(!W.wasFullScreenBeforeHtml)W.win.setFullScreen(true);fitActive(W);setTimeout(()=>fitActive(W),60);setTimeout(()=>fitActive(W),250)});
 wc.on('leave-html-full-screen',()=>{const W=t.owner;if(W.htmlFullscreenTabId&&W.htmlFullscreenTabId!==t.id)return;W.htmlFullscreen=false;W.htmlFullscreenTabId=null;hideChromeReveal(W);if(!W.wasFullScreenBeforeHtml&&W.win.isFullScreen())W.win.setFullScreen(false);W.wasFullScreenBeforeHtml=false;fitActive(W);setTimeout(()=>fitActive(W),60);setTimeout(()=>fitActive(W),250)});
 wc.on('will-navigate',(e,u)=>{if(t.private&&privateMode.blockedInPrivate(u)){e.preventDefault();wc.loadURL('velt://private');return}if(isDuckUrl(u)){e.preventDefault();wc.loadURL(rewriteDuck(u))}});
 wc.on('will-redirect',(e,u)=>{if(isDuckUrl(u)){e.preventDefault();wc.loadURL(rewriteDuck(u))}});
 wc.on('page-favicon-updated',(e,favs)=>{if(t.slept)return;if(favs&&favs[0]){t.favicon=favs[0];sendState(t.owner)}});
 wc.on('before-input-event',(e,input)=>{if(input.type!=='keyDown')return;const k=(input.key||'').toLowerCase();
  if(k==='f11'){e.preventDefault();toggleFullscreen(t.owner);return}
  if(k==='escape'&&(t.owner.htmlFullscreen||t.owner.win.isFullScreen())){e.preventDefault();exitFullscreen(t.owner);return}
  if(k==='f12'){e.preventDefault();wc.toggleDevTools();return}
  if(!input.control)return;
  if(k==='t'&&input.shift){e.preventDefault();reopenClosed(t.owner)}
  else if(k==='t'){e.preventDefault();createTab(t.owner)}
  else if(k==='n'&&input.shift){e.preventDefault();exitFullscreen(t.owner);createWindow({private:true})}
  else if(k==='n'){e.preventDefault();exitFullscreen(t.owner);createWindow()}
  else if(k==='l'){e.preventDefault();focusOmni(t.owner)}
  else if(k==='w'){e.preventDefault();closeTab(t.owner,t.id)}
  else if(k==='f'){e.preventDefault();findInPage(t.owner)}
  else if(k==='d'&&input.alt){e.preventDefault();toggleForceDark(t.owner)}
  else if(k==='d'){e.preventDefault();addBookmark(t)}
  else if(k==='h'){e.preventDefault();createTab(t.owner,t.private?'velt://private':'velt://history')}
  else if(k==='j'){e.preventDefault();createTab(t.owner,t.private?'velt://private':'velt://downloads')}
  else if(k==='p'){e.preventDefault();wc.print()}
  else if(k==='r'){e.preventDefault();wc.reload()}
  else if(k==='='||k==='+'){e.preventDefault();wc.setZoomLevel(wc.getZoomLevel()+0.5)}
  else if(k==='-'){e.preventDefault();wc.setZoomLevel(wc.getZoomLevel()-0.5)}
  else if(k==='0'){e.preventDefault();wc.setZoomLevel(0)}});
 wc.on('dom-ready',()=>{t.cosmeticKey=null;t.darkKey=null;applyCosmetic(t);applyDark(t)});
 wc.on('did-fail-load',(e,code,desc,u,isMain)=>{if(!isMain||code===-3)return;browserLog('did-fail-load '+code+' '+desc+' '+u);if((t.failAttempts||0)<1&&u&&!navRecovery.isBlankUrl(u)){t.failAttempts=(t.failAttempts||0)+1;setTimeout(()=>{try{wc.loadURL(u)}catch{}},700)}});
 wc.on('render-process-gone',(e,d)=>{browserLog('render-process-gone '+JSON.stringify(d)+' url='+(t.url||''));t.loading=false;setTimeout(()=>{try{if(t.url&&!navRecovery.isBlankUrl(t.url))wc.loadURL(rewriteDuck(t.url));else wc.reload()}catch{}},500);sendState(t.owner)});
 wc.on('unresponsive',()=>{browserLog('unresponsive url='+(t.url||''));setTimeout(()=>{try{wc.reload()}catch{}},1500)});
 wc.on('did-finish-load',()=>{t.failAttempts=0;setTimeout(()=>checkBlank(t),1200);setTimeout(()=>checkBlank(t),3500)});
 wc.on('page-title-updated',(e,title)=>{if(t.slept||/^about:blank$/i.test(title||''))return;t.title=title;sendState(t.owner)});
 wc.on('did-navigate',(e,u)=>{if(tabSleep.isSleepBlank(t,u)){sendState(t.owner);return}if(isDuckUrl(u)){wc.loadURL(rewriteDuck(u));return}if(t.slept){t.slept=false;t.sleepState=null}t.url=u;t.favicon=faviconFor(u);if(!t.private&&/^https?:/.test(u)){store.history.unshift({url:u,title:t.title,at:Date.now()});store.history=store.history.slice(0,500);save()}sendState(t.owner)});
 wc.on('did-navigate-in-page',(e,u)=>{if(tabSleep.isSleepBlank(t,u))return;t.url=u;sendState(t.owner)});
 wc.on('did-start-loading',()=>{if(!t.slept)t.loading=true;sendState(t.owner)});wc.on('did-stop-loading',async()=>{t.loading=false;if(t.slept){sendState(t.owner);return}autofill(t);sendState(t.owner);
  if(!t.private&&/^https?:\/\//.test(t.url)){try{const d=await wc.executeJavaScript(`({title:document.title,text:(document.body?document.body.innerText:'').slice(0,20000)})`);if(engine.add({url:t.url,title:d.title||t.title,text:d.text,source:'visit'}))saveSoon()}catch{}}});
 wc.on('context-menu',(e,p)=>{Menu.buildFromTemplate([
  {label:'Vissza',click:()=>navigateHistory(t,-1)},
  {label:'Előre',click:()=>navigateHistory(t,1)},
  {label:'Újratöltés',click:()=>wc.reload()},
  {type:'separator'},
  {label:'Link új lapban',visible:!!p.linkURL,click:()=>createTab(t.owner,p.linkURL)},
  {label:'Link új ablakban',visible:!!p.linkURL,click:()=>{exitFullscreen(t.owner);createWindow({url:p.linkURL})}},
  {label:'Link privát ablakban',visible:!!p.linkURL,click:()=>{exitFullscreen(t.owner);createWindow({url:p.linkURL,private:true})}},
  {label:'Link mentése másként',visible:!!p.linkURL,click:()=>wc.downloadURL(p.linkURL)},
  {label:'Kép mentése',visible:!!p.srcURL&&p.mediaType==='image',click:()=>wc.downloadURL(p.srcURL)},
  {label:'Másolás',visible:!!p.selectionText,role:'copy'},
  {type:'separator'},
  {label:'Oldal könyvjelzőzése',click:()=>addBookmark(t)},
  {label:'Sötét téma ezen az oldalon',type:'checkbox',checked:forceDark.isDarkFor(store,t.url,t.private?privateDarkOrigins:null),click:()=>toggleForceDark(t.owner)},
  {label:'Nyomtatás / PDF',click:()=>wc.print()},
  {label:'Vizsgálat',click:()=>wc.inspectElement(p.x,p.y)},
 ]).popup()});
}
function createTab(W,url){
 if(W.htmlFullscreen)exitFullscreen(W);
 url=rewriteDuck(url||store.settings.homepage);if(W.private)url=privateMode.privateUrl(url);
 const view=new WebContentsView({webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false,preload:path.join(__dirname,'youtube-ads-preload.js'),additionalArguments:['--velt-passkeys='+(store.settings.passkeys?'1':'0')],session:W.session||undefined}});
 const t={id:nextId++,view,owner:W,title:'Új lap',url:url||store.settings.homepage,loading:false,favicon:faviconFor(url||''),last:Date.now(),slept:false,sleepState:null,private:!!W.private,pinned:false};
 try{view.webContents.setUserAgent(chromeUserAgent(process.versions.chrome))}catch{}
 W.tabs.push(t);W.win.contentView.addChildView(view);wireTab(W,t);
 activate(W,t.id);view.webContents.loadURL(normalize(url||store.settings.homepage));if(!url||/^velt:\/\/(home)?/.test(url)){focusOmni(W);[80,220,500].forEach(ms=>setTimeout(()=>{if(W.active===t.id)focusOmni(W)},ms))}return t;
}
function adoptTab(W,t,index){
 if(!privateMode.canAdopt(W.private,t.private))return null;
 t.owner=W;W.tabs.splice(tabDrag.clampIndex(index,W.tabs.length),0,t);W.win.contentView.addChildView(t.view);activate(W,t.id);focusOmni(W);return t;
}
function activate(W,id){if(W.htmlFullscreen&&W.htmlFullscreenTabId&&W.htmlFullscreenTabId!==id)exitFullscreen(W);const prev=W.tabs.find(t=>t.id===W.active);if(prev&&prev.id!==id)prev.last=Date.now();W.active=id;W.tabs.forEach(t=>{const on=t.id===id;t.view.setVisible(on);if(on){t.view.setBounds(bounds(W));t.last=Date.now();if(t.slept){const u=tabSleep.wakeTab(t);if(u)t.view.webContents.loadURL(rewriteDuck(u))}}});sendState(W)}
let closedTabs=[];
function addBookmark(t){if(!t||!/^https?:/.test(t.url))return;if(!store.bookmarks.some(b=>b.url===t.url))store.bookmarks.push({title:t.title,url:rewriteDuck(t.url)});save();sendState()}
function reopenClosed(W){if(W.private)return;const c=closedTabs.pop();if(c)createTab(W,c.url)}
function findInPage(W){if(W&&!W.win.isDestroyed()){W.win.webContents.focus();W.win.webContents.send('find-mode')}}
function closeTab(W,id){
 const i=W.tabs.findIndex(t=>t.id===id);if(i<0)return;
 const [t]=W.tabs.splice(i,1);if(W.htmlFullscreenTabId===t.id)exitFullscreen(W);if(!t.private&&/^https?:/.test(t.url)){closedTabs.push({url:t.url,title:t.title});closedTabs=closedTabs.slice(-25)}try{W.win.contentView.removeChildView(t.view)}catch{};t.view.webContents.close();
 if(!W.tabs.length){W.win.close();return}
 if(W.active===id)activate(W,W.tabs[Math.max(0,i-1)].id);else sendState(W);
}
// Lap kihúzása élőben: húzás kezdetekor azonnal új ablak jön létre a lappal,
// az ablak követi az egeret. Elengedés forrás/másik ablak fölött = összeolvadás,
// máshol az új ablak marad. Esc/pointercancel = vissza a forrásba.
function detachTab(W,t){
 const i=W.tabs.indexOf(t);if(i<0)return -1;
 if(W.htmlFullscreenTabId===t.id)exitFullscreen(W);W.tabs.splice(i,1);try{W.win.contentView.removeChildView(t.view)}catch{}
 if(W.active===t.id&&W.tabs.length)activate(W,W.tabs[Math.max(0,i-1)].id);else sendState(W);
 return i;
}
function mergeDragInto(target,index){
 const d=activeDrag;if(!d)return;scheduleSpare();
 const from=d.previewW,t=d.tab;
 activeDrag=null;
 if(from!==target){
  detachTab(from,t);
  adoptTab(target,t,index);
  if(!from.tabs.length&&!from.win.isDestroyed())from.win.close();
 }
 target.win.focus();sendState();
}
let spareW=null,spareTimer=null;
function ensureSpare(){if(spareW&&!spareW.win.isDestroyed())return spareW;spareW=createWindow({spare:true,x:-10000,y:-10000});return spareW}
function scheduleSpare(){clearTimeout(spareTimer);spareTimer=setTimeout(()=>{if(windows.some(w=>!w.spare&&!w.win.isDestroyed()))ensureSpare()},400)}
function startDrag(W,id,point){
 if(activeDrag)return;
 const t=W.tabs.find(x=>x.id===id);if(!t)return;
 if(W.tabs.length===1){ // egyetlen lap: maga az ablak mozog, mint Brave-ben
  const b=W.win.getBounds();
  activeDrag={tab:t,sourceW:W,previewW:W,origIndex:0,origBounds:b,offsetX:point?point.x-b.x:120,offsetY:point?point.y-b.y:20};
  return;
 }
 const origIndex=detachTab(W,t);
 let previewW=null;
 if(!t.private&&spareW&&!spareW.win.isDestroyed()&&spareW.spareReady){previewW=spareW;spareW=null;previewW.spare=false;previewW.win.setPosition(point?Math.round(point.x-120):100,point?Math.max(0,Math.round(point.y-20)):100);adoptTab(previewW,t);previewW.win.showInactive()}
 else previewW=createWindow({adopt:t,private:!!t.private,session:t.private?W.session:undefined,x:point?Math.round(point.x-120):undefined,y:point?Math.max(0,Math.round(point.y-20)):undefined});
 activeDrag={tab:t,sourceW:W,previewW,origIndex,offsetX:120,offsetY:20,lastX:point?point.x:0,lastY:point?point.y:0};
 sendState(W);sendState(previewW);
}
function moveDrag(point){
 const d=activeDrag;if(!d||!point||d.previewW.win.isDestroyed())return;
 if(Math.abs(point.x-d.lastX)<1&&Math.abs(point.y-d.lastY)<1)return;d.lastX=point.x;d.lastY=point.y;
 d.previewW.win.setPosition(Math.round(point.x-d.offsetX),Math.max(0,Math.round(point.y-d.offsetY)));
}
function endDrag(point,cancel){
 const d=activeDrag;if(!d)return;
 if(cancel){
  if(d.previewW===d.sourceW){activeDrag=null;d.previewW.win.setPosition(d.origBounds.x,d.origBounds.y);return}
  mergeDragInto(d.sourceW,d.origIndex);return;
 }
 const others=windows.filter(w=>w!==d.previewW&&!w.spare&&!w.win.isDestroyed())
  .map(w=>({id:windows.indexOf(w),bounds:w.win.getBounds(),private:!!w.private,W:w}));
 const res=tabDrag.dropAction(point,others,{private:!!d.tab.private});
 if(res.action==='merge'){
  const target=others.find(o=>o.id===res.targetId).W;
  mergeDragInto(target,target===d.sourceW?d.origIndex:undefined);
 }else{
  activeDrag=null;scheduleSpare();
  if(!d.previewW.win.isDestroyed())d.previewW.win.focus();
  sendState();
 }
}
// Régi egy-lépéses út tartaléknak (ha a renderer nem küld dragStart-ot).
function tearOff(W,id,point){
 startDrag(W,id,point);endDrag(point,false);
}
function createWindow(opts={}){
 const priv=!!opts.private;
 const win=new BrowserWindow({icon:themeIconImage(resolveTheme(store)),width:1400,height:900,x:opts.x,y:opts.y,show:!opts.spare,backgroundColor:priv?'#17102a':'#0d1017',title:'',frame:false,autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true}});
 const W={win,tabs:[],active:null,fullscreen:false,htmlFullscreen:false,htmlFullscreenTabId:null,chromeReveal:false,chromeRevealTimer:null,wasFullScreenBeforeHtml:false,private:priv,spare:!!opts.spare,session:priv?(opts.session||session.fromPartition(privateMode.privatePartition())):null};windows.push(W);
 if(priv){W.session.isPrivateDownloadSession=true;setupSession(W.session)}
 win.setMenuBarVisibility(false);win.loadFile(path.join(__dirname,'ui.html'));
 const fit=()=>fitActive(W);
 win.on('maximize',()=>{fit();sendState(W)});win.on('unmaximize',()=>{fit();sendState(W)});
 win.on('resize',fit);win.on('enter-full-screen',()=>{W.fullscreen=true;fit();setTimeout(fit,60)});win.on('leave-full-screen',()=>{W.fullscreen=false;hideChromeReveal(W);fit();setTimeout(fit,60)});
 win.on('closed',()=>{windows=windows.filter(w=>w!==W);if(spareW===W)spareW=null;if(!W.spare&&!windows.some(w=>!w.spare)&&spareW&&!spareW.win.isDestroyed())spareW.win.close();if(activeDrag&&activeDrag.previewW===W&&activeDrag.sourceW!==W&&!activeDrag.sourceW.win.isDestroyed()){const d=activeDrag;activeDrag=null;adoptTab(d.sourceW,d.tab,d.origIndex)}if(priv&&W.session&&!windows.some(w=>w.private&&w.session===W.session)){try{W.session.clearStorageData();W.session.clearCache()}catch{}}});
 if(opts.adopt)adoptTab(W,opts.adopt);
 win.webContents.once('did-finish-load',()=>{
  if(opts.spare){W.spareReady=true;sendState(W)}else if(opts.adopt)sendState(W);else if(opts.tabs&&opts.tabs.length){opts.tabs.forEach((t,i)=>{const tab=createTab(W,t.url);if(t.title)tab.title=t.title;if(t.favicon)tab.favicon=t.favicon});const ai=Math.min(opts.activeIndex||0,W.tabs.length-1);activate(W,W.tabs[ai].id)}else createTab(W,opts.url);
  sendState(W);
 });
 return W;
}
setInterval(()=>{const mins=store.settings.sleepMinutes;if(!mins)return;for(const W of windows)W.tabs.forEach(t=>{let audible=false;try{audible=t.view.webContents.isCurrentlyAudible()}catch{}if(tabSleep.canSleep(t,{activeId:W.active,sleepMinutes:mins,audible})&&tabSleep.sleepTab(t)){t.view.webContents.loadURL('about:blank');sendState(W)}})},30000);
function getPasswords(){if(!store.passwordsEnc)return[];try{return JSON.parse(safeStorage.decryptString(Buffer.from(store.passwordsEnc,'base64')))}catch{return[]}}
function setPasswords(list){store._pwCount=list.length;store.passwordsEnc=safeStorage.isEncryptionAvailable()?safeStorage.encryptString(JSON.stringify(list)).toString('base64'):null;save()}
async function autofill(t){if(t.private)return;try{const host=new URL(t.url).hostname;const p=getPasswords().find(x=>{try{return new URL(x.url).hostname===host}catch{return false}});if(!p)return;await t.view.webContents.executeJavaScript(`(()=>{const u=document.querySelector('input[type=email],input[name*=user i],input[autocomplete=username]');const pw=document.querySelector('input[type=password]');if(u&&pw&&!pw.value){u.value=${JSON.stringify(p.username)};pw.value=${JSON.stringify(p.password)};u.dispatchEvent(new Event('input',{bubbles:true}));pw.dispatchEvent(new Event('input',{bubbles:true}))}})()`)}catch{}}
function braveProfile(){const base=path.join(os.homedir(),'AppData','Local','BraveSoftware','Brave-Browser','User Data');for(const p of['Default','Profile 1','Profile 2']){const f=path.join(base,p,'Bookmarks');if(fs.existsSync(f))return path.join(base,p)}return null}
async function migrateStableProfile(W){
 const stableDir=profileMigration.STABLE_PROFILE,stableFile=path.join(stableDir,'domy-store.json');
 if(!fs.existsSync(stableFile)){await dialog.showMessageBox(W.win,{type:'warning',title:'Stabil profil import',message:'Nem találtam stabil profilt itt: '+stableDir});return}
 const r=await dialog.showMessageBox(W.win,{type:'question',buttons:['Importálás','Mégse'],defaultId:0,cancelId:1,title:'Stabil → Beta adatátvitel',message:'Átveszed a stabil Velt Browser adatait Betába?',detail:'Könyvjelző, előzmény, téma, csempék, munkamenet azonnal egyesül. Cookie/bejelentkezés a Beta következő indításakor másolódik át; előtte zárd be a stabil böngészőt. Beta profilról biztonsági mentés készül.'});
 if(r.response!==0)return;
 try{const stable=JSON.parse(fs.readFileSync(stableFile,'utf8'));const betaPw=getPasswords();let stablePw=[];try{if(stable.passwordsEnc)stablePw=JSON.parse(safeStorage.decryptString(Buffer.from(stable.passwordsEnc,'base64')))}catch{}store=profileMigration.mergeStore(store,stable);const pwSeen=new Set();setPasswords([...stablePw,...betaPw].filter(x=>{const k=(x.url||'')+'|'+(x.username||'');if(pwSeen.has(k))return false;pwSeen.add(k);return true}));save();writeThemeFile();profileMigration.schedule(branding.PROFILE_DIR,stableDir);sendState();let diskBm=-1;try{diskBm=(JSON.parse(fs.readFileSync(storeFile(),'utf8')).bookmarks||[]).length}catch{}if(diskBm<(stable.bookmarks||[]).length)throw new Error('Import mentése nem igazolódott visszaolvasással (könyvjelző lemezen: '+diskBm+')');await dialog.showMessageBox(W.win,{type:'info',title:'Import kész',message:'Adatok egyesítve és lemezre mentve: '+diskBm+' könyvjelző.',detail:'Cookie/bejelentkezés átviteléhez zárd be a stabil böngészőt, majd indítsd újra a Betát. Profil helye: '+branding.PROFILE_DIR})}catch(e){await dialog.showMessageBox(W.win,{type:'error',title:'Import hiba',message:String(e&&e.message||e)})}
}
async function importBrave(W){const prof=braveProfile();let bm=0;if(prof){try{const list=parseBookmarksJson(fs.readFileSync(path.join(prof,'Bookmarks'),'utf8'));const seen=new Set(store.bookmarks.map(b=>b.url));list.forEach(b=>{b.url=rewriteDuck(b.url);if(!seen.has(b.url)){store.bookmarks.push(b);bm++}})}catch(e){}}
 const r=await dialog.showMessageBox(W.win,{type:'info',title:'Brave import',message:`Könyvjelző importálva: ${bm}\n\nJelszavakhoz Brave-ben: Beállítások → Jelszavak → Exportálás (CSV), majd itt válaszd ki a fájlt. A jelszavak csak helyben, Windows DPAPI-val titkosítva tárolódnak, sehova nem küldjük.`,buttons:['CSV kiválasztása','Kihagyom']});
 if(r.response===0){const f=await dialog.showOpenDialog(W.win,{filters:[{name:'CSV/HTML/JSON',extensions:['csv','html','json']}]});if(!f.canceled){const text=fs.readFileSync(f.filePaths[0],'utf8');if(/\.csv$/i.test(f.filePaths[0])){const pw=parsePasswordsCsv(text);setPasswords([...getPasswords(),...pw]);dialog.showMessageBox(W.win,{message:`${pw.length} jelszó importálva helyben titkosítva. Töröld a CSV fájlt!`})}else{const list=f.filePaths[0].endsWith('.json')?parseBookmarksJson(text):parseBookmarksHtml(text);store.bookmarks.push(...list.map(b=>({...b,url:rewriteDuck(b.url)})))}}}
 save();sendState()}
let restoreWin=null;
function showRestorePicker(parentW){
 const sess=sessionLib.normalizeSession(store.lastSession);if(!sess.tabCount)return false;
 if(restoreWin&&!restoreWin.isDestroyed()){restoreWin.focus();return true}
 restoreWin=new BrowserWindow({icon:themeIconImage(resolveTheme(store)),width:640,height:Math.min(760,240+sess.tabCount*64),parent:parentW?parentW.win:undefined,modal:!!parentW,backgroundColor:'#0d1017',title:'Lapok visszaállítása – Velt Browser Beta',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true}});
 restoreWin.setMenuBarVisibility(false);restoreWin.loadFile(path.join(__dirname,'restore.html'));
 restoreWin.webContents.once('did-finish-load',()=>restoreWin.webContents.send('restore-data',{session:sess,mode:store.settings.restoreMode,savedAt:sess.savedAt}));
 restoreWin.on('closed',()=>{restoreWin=null});return true;
}
function doRestore(groups,firstW){
 groups.forEach((g,i)=>{
  if(i===0&&firstW&&!firstW.win.isDestroyed()){
   const homeTab=firstW.tabs.length===1&&/^velt:\/\//.test(firstW.tabs[0].url)?firstW.tabs[0]:null;
   g.tabs.forEach(t=>{const tab=createTab(firstW,t.url);if(t.title)tab.title=t.title;if(t.favicon)tab.favicon=t.favicon});
   if(homeTab)closeTab(firstW,homeTab.id);
   const ai=firstW.tabs[Math.min(g.activeIndex||0,firstW.tabs.length-1)];if(ai)activate(firstW,ai.id);
  }else createWindow({tabs:g.tabs,activeIndex:g.activeIndex});
 });
}


function regAdd(key,name,value){return new Promise(res=>execFile('reg.exe',['add',key,...(name?['/v',name]:['/ve']),'/t','REG_SZ','/d',value,'/f'],{windowsHide:true},err=>res(!err)))}
function regQueryProgId(proto){return new Promise(res=>execFile('reg.exe',['query',`HKCU\\Software\\Microsoft\\Windows\\Shell\\Associations\\UrlAssociations\\${proto}\\UserChoice`,'/v','ProgId'],{windowsHide:true},(err,out)=>{const m=String(out||'').match(/ProgId\s+REG_SZ\s+(\S+)/);res(m?m[1]:'')}))}
async function defaultBrowserStatus(){if(process.platform!=='win32')return false;const [h,hs]=await Promise.all([regQueryProgId('http'),regQueryProgId('https')]);return defBrowser.isDefaultFromProgIds(h,hs)}
async function makeDefaultBrowser(W){
 if(process.platform!=='win32')return;
 const exe=process.execPath;const icon=exe;
 try{app.setAsDefaultProtocolClient('http',exe,['%1']);app.setAsDefaultProtocolClient('https',exe,['%1'])}catch{}
 let ok=true;for(const [k,n,v] of defBrowser.registryEntries(exe,icon))ok=(await regAdd(k,n,v))&&ok;
 const already=await defaultBrowserStatus();
 if(already){dialog.showMessageBox(W.win,{type:'info',title:'Alapértelmezett böngésző',message:'A Velt Browser Beta már az alapértelmezett böngésződ.'});return}
 await shell.openExternal(defBrowser.settingsUrl()).catch(()=>shell.openExternal('ms-settings:defaultapps'));
 dialog.showMessageBox(W.win,{type:ok?'info':'warning',title:'Alapértelmezett böngésző',message:(ok?'A Velt Browser Beta regisztrálva van Windowsban.\n\n':'A regisztráció nem sikerült teljesen.\n\n')+'A megnyílt Windows beállításokban válaszd a Velt Browser Beta-t, majd állítsd be alapértelmezettnek (http és https). Ezt Windows biztonsági okból csak te tudod jóváhagyni.'});
}
function toggleDownloadsPopup(W){
 if(dlPopup&&!dlPopup.isDestroyed()){dlPopup.close();return}
 const b=W.win.getBounds();
 dlPopupOwner=W;
 dlPopup=new BrowserWindow({parent:W.win,width:430,height:460,x:Math.round(b.x+b.width-442),y:Math.round(b.y+86),frame:false,resizable:false,skipTaskbar:true,alwaysOnTop:true,backgroundColor:'#171b24',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true}});
 dlPopup.setMenuBarVisibility(false);dlPopup.loadFile(path.join(__dirname,'downloads-popup.html'));
 dlPopup.webContents.once('did-finish-load',()=>sendState(W));
 dlPopup.on('blur',()=>{if(dlPopup&&!dlPopup.isDestroyed())dlPopup.close()});
 dlPopup.on('closed',()=>{dlPopup=null;dlPopupOwner=null});
}
function themeMenuTemplate(W){
 const apply=id=>()=>{store.settings.theme=id;save();applyThemeIcon();sendState();for(const x of allTabs())if(/^velt:\/\//.test(x.url))x.view.webContents.reload()};
 const built=Object.entries(THEMES).map(([id,th])=>({label:th.name,type:'radio',checked:store.settings.theme===id,click:apply(id)}));
 const own=ensureCustomThemes(store);
 const ownItems=store.settings.showOwnThemes!==false?own.map(t=>({label:'★ '+t.name,type:'radio',checked:store.settings.theme===t.id,click:apply(t.id)})):[];
 return [...built,{type:'separator'},
  {label:'Saját témák',type:'checkbox',checked:store.settings.showOwnThemes!==false,click:()=>{store.settings.showOwnThemes=store.settings.showOwnThemes===false;save();sendState()}},
  ...ownItems,
  {label:'+ Saját téma készítése',click:()=>createTab(W,'velt://themes?action=new')},
  {label:'+ Saját CSS téma',click:()=>createTab(W,'velt://themes?action=css')},
  {label:'Saját témák kezelése',click:()=>createTab(W,'velt://themes')}];
}
// --- Háromcsíkos főmenü ---
function showMainMenu(W){
 const t=W.tabs.find(x=>x.id===W.active),wc=t?t.view.webContents:null;
 const zoomPct=wc?Math.round(Math.pow(1.2,wc.getZoomLevel())*100):100;
 const actions={
  newTab:()=>createTab(W),newWindow:()=>{exitFullscreen(W);createWindow()},privateWindow:()=>{exitFullscreen(W);createWindow({private:true})},
  history:()=>createTab(W,W.private?'velt://private':'velt://history'),downloads:()=>createTab(W,W.private?'velt://private':'velt://downloads'),
  bookmarks:()=>createTab(W,'velt://bookmarks'),restorePicker:()=>{if(!showRestorePicker(W))dialog.showMessageBox(W.win,{message:'Nincs visszaállítható előző munkamenet.'})},
  reopenClosed:()=>reopenClosed(W),
  zoomOut:()=>wc&&wc.setZoomLevel(wc.getZoomLevel()-0.5),zoomIn:()=>wc&&wc.setZoomLevel(wc.getZoomLevel()+0.5),
  zoomReset:()=>wc&&wc.setZoomLevel(0),fullscreen:()=>toggleFullscreen(W),
  adblock:()=>{store.settings.adblock=!store.settings.adblock;save();allTabs().forEach(applyCosmetic);sendState()},
  find:()=>findInPage(W),print:()=>wc&&wc.print(),
  muteTab:()=>{if(wc){wc.setAudioMuted(!wc.isAudioMuted());sendState(W)}},
  forceDark:()=>toggleForceDark(W),
  import:()=>importBrave(W),defaultBrowser:()=>makeDefaultBrowser(W),settings:()=>createTab(W,'velt://settings'),
  support:()=>createTab(W,'velt://support'),checkUpdate:()=>checkForUpdates(true),devtools:()=>wc&&wc.toggleDevTools(),
  about:()=>createTab(W,'velt://about'),
 };
 const model=menuModel({adblock:store.settings.adblock,zoomPct,themeName:resolveTheme(store).name,darkOn:t?forceDark.isDarkFor(store,t.url,W.private?privateDarkOrigins:null):false});
 const template=model.map(m=>{
  if(m.type==='separator')return{type:'separator'};
  if(m.id==='theme')return{label:m.label,submenu:themeMenuTemplate(W)};
  if(m.submenu)return{label:m.label,submenu:m.submenu.map(x=>({label:x.label,accelerator:x.accelerator,click:actions[x.id]}))};
  return{label:m.label,accelerator:m.accelerator,type:m.checked!==undefined?'checkbox':undefined,checked:m.checked,click:actions[m.id]};
 });
 Menu.buildFromTemplate(template).popup({window:W.win});
}

let updateChecking=false;
async function checkForUpdates(manual=false){
 if(updateChecking)return;updateChecking=true;const silent=updater.shouldSilentUpdate(store.settings,manual);
 const W=windows.find(w=>!w.private&&!w.spare);
 try{
  const channel=store.settings.updateChannel==='beta'?'beta':'stable';const r=await net.fetch(channel==='beta'?updater.API_ALL:updater.API,{headers:{accept:'application/vnd.github+json','user-agent':'VeltBrowser/'+app.getVersion()},signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw new Error('GitHub HTTP '+r.status);
  const info=updater.pickRelease(await r.json(),app.getVersion(),channel);
  if(!info){if(manual&&W)dialog.showMessageBox(W.win,{type:'info',title:'Velt Browser Beta frissítés',message:'Naprakész vagy.',detail:'Jelenlegi verzió: '+branding.DISPLAY_VERSION});return}
  if(!silent&&!W)return;
  if(!silent){const res=await dialog.showMessageBox(W.win,{type:'info',title:'Új Velt Browser Beta verzió',message:'Elérhető: '+info.displayVersion+' (most: '+branding.DISPLAY_VERSION+')',detail:(info.notes?info.notes+'\n\n':'')+'Letöltsem a telepítőt (setup.exe)? Telepítés előtt rákérdezek, nem indul újra magától.',buttons:['Letöltés','Később'],defaultId:0,cancelId:1});
  if(res.response!==0)return;}
  const dir=silent?path.join(app.getPath('temp'),'VeltBrowserBetaUpdate'):app.getPath('downloads');fs.mkdirSync(dir,{recursive:true});
  const dest=path.join(dir,info.asset.name.replace(/[^\w.\-]+/g,'-'));
  const dl=await net.fetch(info.asset.url,{headers:{'user-agent':'VeltBrowser/'+app.getVersion()}});
  if(!dl.ok||!dl.body)throw new Error('letöltés HTTP '+dl.status);
  const buf=Buffer.from(await dl.arrayBuffer());
  if(info.asset.size&&buf.length!==info.asset.size)throw new Error('méret eltérés: '+buf.length+' / '+info.asset.size);
  fs.writeFileSync(dest,buf);
  if(!silent){const res2=await dialog.showMessageBox(W.win,{type:'info',title:'Frissítés letöltve',message:'Velt Browser Beta '+info.displayVersion+' telepítő letöltve.',detail:dest+'\n\nTelepítsem most? A böngésző bezárul, a telepítő elindul. Profil és könyvjelzők megmaradnak.',buttons:['Telepítés most','Később'],defaultId:0,cancelId:1});
  if(res2.response!==0)return;}
  const {spawn}=require('child_process');save();
  if(silent){const installDir=path.dirname(process.execPath);spawn('powershell.exe',['-NoProfile','-WindowStyle','Hidden','-Command',updater.silentInstallCommand(dest,installDir,process.execPath)],{detached:true,stdio:'ignore',windowsHide:true}).unref()}
  else spawn(dest,[],{detached:true,stdio:'ignore'}).unref();
  setTimeout(()=>app.quit(),400);
 }catch(e){
  console.error('update check',e);
  if(manual&&W)dialog.showMessageBox(W.win,{type:'warning',title:'Velt Browser Beta frissítés',message:'Nem sikerült ellenőrizni a frissítést.',detail:String(e&&e.message||e)+'\n\nHa a GitHub repó még privát, publikusra állítás után fog működni.'});
 }finally{updateChecking=false}
}

async function fetchNews(){
 try{
  const r=await net.fetch(newsLib.newsUrl(store.settings.updateChannel),{headers:{'user-agent':'VeltBrowser/'+app.getVersion()},signal:AbortSignal.timeout(10000)});
  if(!r.ok)return;
  const n=newsLib.parseNews(await r.text(),store.dismissedNewsIds||[]);
  if(JSON.stringify(n)!==JSON.stringify(currentNews)){currentNews=n;windows.forEach(w=>fitActive(w));sendState()}
 }catch{}
}

app.whenReady().then(()=>{setupSession();if(process.platform==='win32'){for(const [k,n,v] of defBrowser.registryEntries(process.execPath,process.execPath))regAdd(k,n,v)}
 veltProtocolHandler=async req=>{const u=new URL(req.url); if(u.hostname==='favicon.ico'||u.pathname==='/favicon.ico')return new Response(fs.readFileSync(path.join(__dirname,'assets','favicon-beta.ico')),{headers:{'content-type':'image/x-icon'}}); if(u.hostname==='logo.png')return new Response(fs.readFileSync(path.join(__dirname,'assets','logo.png')),{headers:{'content-type':'image/png'}});
  if(u.hostname==='icon'){const id=path.basename(u.pathname,'.png');if(ICON_IDS.includes(id))return new Response(fs.readFileSync(path.join(__dirname,'assets','icons',id+'.png')),{headers:{'content-type':'image/png'}});return new Response('not found',{status:404})}
  const theme=resolveTheme(store);
  const html=h=>new Response(h,{headers:{'content-type':'text/html; charset=utf-8'}});
  if(u.hostname==='settings'){
   const q=u.searchParams;
   if(q.get('theme')&&allThemes(store)[q.get('theme')]){store.settings.theme=q.get('theme');save();applyThemeIcon();sendState()} if(q.get('ownThemes')!==null){store.settings.showOwnThemes=q.get('ownThemes')==='1';save();sendState()}
   if(q.get('engine')){store.settings.searchEngine=q.get('engine')==='velt'?'velt':'google';store.settings.search=searchTemplate(store.settings.searchEngine);save();sendState()}
   if(q.get('adblock')!==null){store.settings.adblock=q.get('adblock')==='1';save();allTabs().forEach(applyCosmetic);sendState()}
   if(q.get('restore')){store.settings.restoreMode=['ask','always','never'].includes(q.get('restore'))?q.get('restore'):'ask';save()}
   if(q.get('sleep')!==null){store.settings.sleepMinutes=Math.max(0,parseInt(q.get('sleep'))||0);save()}
   if(q.get('action')==='clear'){store.history=[];store.indexDocs=[];engine.docs?.clear?.();save()}
   if(q.get('autoUpdate')!==null){store.settings.autoUpdate=q.get('autoUpdate')==='1';save()} if(q.get('silentUpdate')!==null){store.settings.silentUpdate=q.get('silentUpdate')==='1';save()} if(q.get('channel')){store.settings.updateChannel=q.get('channel')==='beta'?'beta':'stable';save();setImmediate(fetchNews)}
   if(q.get('action')==='check-update')setImmediate(()=>checkForUpdates(true));
   if(q.get('action')==='import'&&windows[0])setImmediate(()=>importBrave(windows[0]));
   if(q.get('action')==='migrate-stable'&&windows[0])setImmediate(()=>migrateStableProfile(windows[0]));
   if(q.get('action')==='default-browser'&&windows[0])setImmediate(()=>makeDefaultBrowser(windows[0]));
   if(q.get('passkeys')!==null){store.settings.passkeys=q.get('passkeys')==='1';save();sendState()} if(q.get('askDownload')!==null){store.settings.askDownloadLocation=q.get('askDownload')==='1';save();sendState()}
   return html(pages.settingsPage({settings:store.settings,theme,themes:allThemes(store),customThemes:ensureCustomThemes(store),pwCount:getPasswords().length,bookmarkCount:store.bookmarks.length,version:branding.DISPLAY_VERSION}));}
  if(u.hostname==='home-tile'){
   const q=u.searchParams,act=q.get('action');let ok=false;
   if(act==='add')ok=homeTiles.addTile(store,{title:q.get('title'),url:rewriteDuck(q.get('url')||'')});
   if(act==='edit')ok=homeTiles.editTile(store,q.get('index'),{title:q.get('title'),url:rewriteDuck(q.get('url')||'')});
   if(act==='remove')ok=homeTiles.removeTile(store,q.get('index'));
   if(act==='move')ok=homeTiles.moveTile(store,q.get('from'),q.get('to'));
   if(ok)save();
   if(q.get('ajax')==='1')return new Response(JSON.stringify({ok}),{headers:{'content-type':'application/json'}});
   return new Response(null,{status:302,headers:{location:'velt://home'}});}
  if(u.hostname==='theme-preview'){return html(pages.themePreviewPage(themePreviewDraft||theme))}
  if(u.hostname==='themes'){
   const q=u.searchParams,act=q.get('action');let edit=null;
   if(act==='preview-render'||act==='preview-open'||act==='preview-update'){
    try{const raw=await req.json();const draft=sanitizeCustomTheme({...raw,id:raw.id||'preview'});themePreviewDraft=draft;
     if(act==='preview-render')return html(pages.themePreviewPage(draft));
     if(act==='preview-open')openThemePreview(draft);
     else if(themePreviewWin&&!themePreviewWin.isDestroyed())themePreviewWin.webContents.send('theme-preview',draft);
     return new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json'}});
    }catch(e){return new Response(JSON.stringify({ok:false,error:String(e&&e.message||e)}),{status:400,headers:{'content-type':'application/json'}})}
   }
   if(act==='save-studio'||act==='import-json'){
    try{const raw=act==='import-json'?parseThemeJson(await req.text()):await req.json();
     if(!raw)return new Response(JSON.stringify({ok:false,error:'érvénytelen téma JSON'}),{status:400,headers:{'content-type':'application/json'}});
     if(act==='import-json')raw.id='custom-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
     if(!raw.id)raw.id='custom-'+Date.now();
     const t=saveCustomTheme(store,raw);
     if(!t)return new Response(JSON.stringify({ok:false,error:'túl sok saját téma (max 32)'}),{headers:{'content-type':'application/json'}});
     store.settings.theme=t.id;store.settings.showOwnThemes=true;if(!save()||!verifyPersistedTheme(t))return new Response(JSON.stringify({ok:false,error:'a téma nem íródott ki a profilba'}),{status:500,headers:{'content-type':'application/json'}});writeThemeFile();applyThemeIcon();sendState();
     for(const x of allTabs())if(/^velt:\/\//.test(x.url)&&!x.url.includes('themes'))x.view.webContents.reload();
     return new Response(JSON.stringify({ok:true,id:t.id,theme:t,persisted:true}),{headers:{'content-type':'application/json'}});
    }catch(e){return new Response(JSON.stringify({ok:false,error:String(e&&e.message||e)}),{status:400,headers:{'content-type':'application/json'}})}
   }
   if(act==='export-json'){const t=allThemes(store)[q.get('id')];if(t)return new Response(themeToJson(t),{headers:{'content-type':'application/json; charset=utf-8','content-disposition':'attachment; filename="'+t.id+'.velt-theme.json"'}})}
   if(act==='save-css'){
    try{const raw=await req.json();if(!String(raw.css||'').trim())return new Response(JSON.stringify({ok:false,error:'üres CSS'}),{headers:{'content-type':'application/json'}});
     const t=saveCustomTheme(store,{...raw,id:raw.id||('custom-'+Date.now())});
     if(!t)return new Response(JSON.stringify({ok:false,error:'túl sok saját téma (max 32)'}),{headers:{'content-type':'application/json'}});
     store.settings.theme=t.id;store.settings.showOwnThemes=true;if(!save()||!verifyPersistedTheme(t))return new Response(JSON.stringify({ok:false,error:'a téma nem íródott ki a profilba'}),{status:500,headers:{'content-type':'application/json'}});writeThemeFile();applyThemeIcon();sendState();
     for(const x of allTabs())if(/^velt:\/\//.test(x.url)&&!x.url.includes('themes'))x.view.webContents.reload();
     return new Response(JSON.stringify({ok:true,id:t.id,theme:t,persisted:true}),{headers:{'content-type':'application/json'}});
    }catch(e){return new Response(JSON.stringify({ok:false,error:String(e&&e.message||e)}),{status:400,headers:{'content-type':'application/json'}})}
   }
   if(act==='export'){const t=allThemes(store)[q.get('id')];if(t&&t.css)return new Response(t.css,{headers:{'content-type':'text/css; charset=utf-8','content-disposition':'attachment; filename="'+t.id+'.css"'}})}
   if(act==='toggle'){store.settings.showOwnThemes=store.settings.showOwnThemes===false;save();sendState()}
   if(act==='apply'&&allThemes(store)[q.get('id')]){store.settings.theme=q.get('id');save();applyThemeIcon();sendState()}
   if(act==='delete'){deleteCustomTheme(store,q.get('id'));save();sendState()}
   if(act==='duplicate'){const src=allThemes(store)[q.get('id')];if(src){const t=saveCustomTheme(store,{...src,id:'custom-'+Date.now(),name:src.name+' másolat'});if(t){store.settings.showOwnThemes=true;save()}}}
   if(act==='save'){const raw={id:q.get('id')||('custom-'+Date.now()),name:q.get('name'),css:(allThemes(store)[q.get('id')]||{}).css||''};for(const k of ['bg','bg2','bg3','hover','text','muted','accent','accent2','border','topbar','tabActive','tabInactive','address','menu','homeBg','homeText','tile','tileText','preset','shape','density','iconId'])raw[k]=q.get(k);const t=saveCustomTheme(store,raw);if(t){store.settings.theme=t.id;store.settings.showOwnThemes=true;save();sendState()}}
   if(act==='edit')edit=allThemes(store)[q.get('id')]||null;
   if(!edit&&act!=='new'){const active=allThemes(store)[store.settings.theme];if(active&&active.custom)edit=active}
   return html(pages.themesPage({theme:resolveTheme(store),themes:allThemes(store),customThemes:ensureCustomThemes(store),settings:store.settings,edit,mode:act==='css'?'css':''}));}
  if(u.hostname==='private')return html(pages.privatePage({theme}));
  if(u.hostname==='history')return html(pages.listPage('Előzmények','Legutóbb látogatott oldalak.',store.history,theme));
  if(u.hostname==='bookmarks')return html(pages.listPage('Könyvjelzők',store.bookmarks.length+' mentett oldal.',store.bookmarks,theme));
  if(u.hostname==='downloads'){const q=u.searchParams,act=q.get('action'),rec=(store.downloads||[]).find(x=>x.id===q.get('id'));
   if(rec&&act==='open'&&rec.path)shell.openPath(rec.path);
   if(rec&&act==='show'&&rec.path)shell.showItemInFolder(rec.path);
   if(act==='clear'){store.downloads=(store.downloads||[]).filter(x=>x.state==='progressing');save();sendState()}
   return html(pages.downloadsPage({items:store.downloads||[],theme}))}
  if(u.hostname==='support'||u.hostname==='about')return html(pages.supportPage({theme,version:branding.DISPLAY_VERSION,bookmarkCount:store.bookmarks.length,pwCount:getPasswords().length}));
  if(u.hostname==='crawl'){crawlSeeds(engine,(url)=>net.fetch(url,{signal:AbortSignal.timeout(8000)})).then(()=>saveSoon()).catch(()=>{});
   return new Response(searchUI.page({q:'',stats:engine.stats(),bookmarks:store.bookmarks,homeTiles:homeTiles.ensureTiles(store),theme:resolveTheme(store)}).replace('Saját kereső','Crawler fut a háttérben · saját kereső'),{headers:{'content-type':'text/html; charset=utf-8'}})}
  const q=u.searchParams.get('q')||'';
  const results=u.hostname==='search'?engine.search(q):null;
  return new Response(searchUI.page({q:u.hostname==='search'?q:'',results,stats:engine.stats(),bookmarks:store.bookmarks,homeTiles:homeTiles.ensureTiles(store),theme:resolveTheme(store)}),{headers:{'content-type':'text/html; charset=utf-8'}})};registerVeltProtocol(session.defaultSession);windows.forEach(w=>registerVeltProtocol(w.session));
 store.bookmarks.forEach(b=>engine.add({url:b.url,title:b.title,text:b.title,source:'bookmark'}));saveSoon();
 if(store.settings.autoUpdate!==false)setTimeout(()=>checkForUpdates(false),1500);setTimeout(fetchNews,3000);setInterval(fetchNews,6*60*60*1000);
 const startUrls=urlsFromArgv(process.argv.slice(1));const firstW=createWindow({url:startUrls[0]});setTimeout(ensureSpare,2500);startUrls.slice(1).forEach(u=>setTimeout(()=>createTab(firstW,u),800));
 if(store.lastSession&&store.lastSession.tabCount){
  if(process.argv.includes('--velt-updated')||store.settings.restoreMode==='always')setTimeout(()=>doRestore(sessionLib.pick(store.lastSession,sessionLib.allKeys(store.lastSession)),firstW),600);
  else if(store.settings.restoreMode!=='never')setTimeout(()=>showRestorePicker(firstW),700);
 }
 const suggestCache=new Map();
 ipcMain.handle('suggest',async(e,q)=>{
  const W=windows.find(w=>w.win.webContents.id===e.sender.id);q=String(q||'').trim().slice(0,200);if(!W||!q)return[];
  const local=suggestLib.localSuggestions(q,store.bookmarks,W.private?[]:store.history,5);
  let remote=[];
  if(store.settings.searchEngine==='google'&&!W.private){
   const key=q.toLowerCase();
   if(suggestCache.has(key))remote=suggestCache.get(key);
   else{try{const r=await net.fetch('https://suggestqueries.google.com/complete/search?client=firefox&hl=hu&q='+encodeURIComponent(q),{signal:AbortSignal.timeout(1200)});if(r.ok)remote=suggestLib.parseGoogleSuggest(await r.json(),q,6)}catch{}suggestCache.set(key,remote);if(suggestCache.size>100)suggestCache.delete(suggestCache.keys().next().value)}
  }
  return suggestLib.mergeSuggestions(q,local,remote,8);
 });
 ipcMain.on('fullscreen-top',(e,show)=>{for(const W of windows){const t=W.tabs.find(x=>x.view.webContents.id===e.sender.id);if(t){if(show)revealChrome(W);else hideChromeReveal(W);break}}});
 ipcMain.handle('nav',(e,a,v)=>{
  if(a==='dismissNews'&&currentNews){store.dismissedNewsIds=[...(store.dismissedNewsIds||[]),currentNews.id].slice(-50);currentNews=null;save();windows.forEach(w=>fitActive(w));sendState();return}
  if(a==='newsLink'&&currentNews&&currentNews.link){const W=windows.find(w=>w.win.webContents.id===e.sender.id);if(W)createTab(W,currentNews.link);return}
  if(a==='restoreGo'||a==='restoreSkip'){
   if(v&&v.mode)store.settings.restoreMode=v.mode;
   if(a==='restoreGo'){const groups=sessionLib.pick(store.lastSession,v&&v.keys);doRestore(groups,windows[0])}
   save();if(restoreWin&&!restoreWin.isDestroyed())restoreWin.close();return;
  }
  if(a==='downloadAction'&&v){const item=downloadItems.get(v.id);const rec=(store.downloads||[]).find(x=>x.id===v.id)||privateDownloads.find(x=>x.id===v.id);
   if(v.act==='pause'&&item&&!item.isPaused())item.pause();
   if(v.act==='resume'&&item&&item.canResume())item.resume();
   if(v.act==='cancel'&&item)item.cancel();
   if(v.act==='open'&&rec&&rec.path)shell.openPath(rec.path);
   if(v.act==='show'&&rec&&rec.path)shell.showItemInFolder(rec.path);
   if(v.act==='clear'){const W=windows.find(w=>w.win.webContents.id===e.sender.id);if(W&&W.private)privateDownloads=privateDownloads.filter(x=>x.state==='progressing');else{store.downloads=(store.downloads||[]).filter(x=>x.state==='progressing');save()}}
   sendState();return}
  if(a==='downloadsPage'){const W=dlPopupOwner||windows.find(w=>!w.private)||windows[0];if(dlPopup&&!dlPopup.isDestroyed())dlPopup.close();if(W)createTab(W,W.private?'velt://private':'velt://downloads');return}
  const W=windows.find(w=>w.win.webContents.id===e.sender.id);if(!W)return;
  const t=W.tabs.find(x=>x.id===W.active);const wc=t?t.view.webContents:null;
  if(a==='dropdown'){W.dropdownHeight=Math.max(0,Math.min(360,Number(v)||0));fitActive(W);return}
  if(a==='go'&&wc){t.slept=false;t.sleepState=null;wc.loadURL(normalize(v))}
  if(a==='back'&&wc)navigateHistory(t,-1);
  if(a==='fwd'&&wc)navigateHistory(t,1);
  if(a==='reload'&&wc){if(t.slept){const u=tabSleep.wakeTab(t);wc.loadURL(rewriteDuck(u))}else wc.reload()}
  if(a==='home'&&wc){wc.loadURL(rewriteDuck(store.settings.homepage));focusOmni(W)}
  if(a==='engine'){store.settings.searchEngine=store.settings.searchEngine==='google'?'velt':'google';store.settings.search=searchTemplate(store.settings.searchEngine);save();sendState()}
  if(a==='new')createTab(W,v);
  if(a==='newWindow'){exitFullscreen(W);createWindow({url:v})}
  if(a==='privateWindow'){exitFullscreen(W);createWindow({private:true})}
  if(a==='reopenClosed')reopenClosed(W);
  if(a==='tearoff'&&v&&typeof v==='object')tearOff(W,v.id,{x:v.x,y:v.y});
  if(a==='dragWarm')ensureSpare();
  if(a==='dragStart'&&v&&typeof v==='object')startDrag(W,v.id,{x:v.x,y:v.y});
  if(a==='dragMove'&&v&&typeof v==='object')moveDrag({x:v.x,y:v.y});
  if(a==='dragEnd'&&v&&typeof v==='object')endDrag({x:v.x,y:v.y},false);
  if(a==='dragCancel')endDrag(null,true);
  if(a==='forceDark')toggleForceDark(W);
  if(a==='activate')activate(W,v);
  if(a==='close')closeTab(W,v);
  if(a==='bookmark'&&t){store.bookmarks.push({title:t.title,url:rewriteDuck(t.url)});save();sendState()}
  if(a==='restorePicker'){if(W.private)createTab(W,'velt://private');else if(!showRestorePicker(W))dialog.showMessageBox(W.win,{message:'Nincs visszaállítható előző munkamenet.'})}
  if(a==='adblock'){store.settings.adblock=!store.settings.adblock;save();allTabs().forEach(applyCosmetic);sendState()}
  if(a==='zoomIn'&&wc)wc.setZoomLevel(wc.getZoomLevel()+0.5);
  if(a==='zoomOut'&&wc)wc.setZoomLevel(wc.getZoomLevel()-0.5);
  if(a==='mainMenu')showMainMenu(W);
  if(a==='downloadMenu')toggleDownloadsPopup(W);
  if(a==='findText'&&wc&&v)wc.findInPage(String(v));
  if(a==='findStop'&&wc)wc.stopFindInPage('clearSelection');
  if(a==='tabMenu'&&v){const tt=W.tabs.find(x=>x.id===v);if(tt)Menu.buildFromTemplate([
    {label:tt.pinned?'Lap rögzítése feloldása':'Lap rögzítése',click:()=>{tt.pinned=!tt.pinned;W.tabs.sort((x,y)=>(y.pinned?1:0)-(x.pinned?1:0));sendState(W)}},
    {label:'Lap duplikálása',click:()=>createTab(W,tt.url)},
    {label:tt.view.webContents.isAudioMuted()?'Hang vissza':'Lap némítása',click:()=>{tt.view.webContents.setAudioMuted(!tt.view.webContents.isAudioMuted());sendState(W)}},
    {label:'Újratöltés',click:()=>{if(tt.slept)activate(W,tt.id);else tt.view.webContents.reload()}},
    {type:'separator'},
    {label:'Lap bezárása',click:()=>closeTab(W,tt.id)},
    {label:'Többi lap bezárása',click:()=>{[...W.tabs].filter(x=>x.id!==tt.id&&!x.pinned).forEach(x=>closeTab(W,x.id))}},
  ]).popup({window:W.win})}
  if(a==='winMin')W.win.minimize();
  if(a==='fullscreenToggle')toggleFullscreen(W);
   if(a==='exitFullscreen')exitFullscreen(W);
   if(a==='winMax'){if(W.htmlFullscreen||W.win.isFullScreen())exitFullscreen(W);else W.win.isMaximized()?W.win.unmaximize():W.win.maximize()}
  if(a==='winClose')W.win.close();
 });
});
app.on('before-quit',()=>{const snap=sessionLib.snapshot(windows.filter(w=>!w.private&&!w.spare));if(snap.tabCount){store.session=snap;save()}});
app.on('window-all-closed',()=>app.quit());
app.on('activate',()=>{if(!windows.length)createWindow()});
