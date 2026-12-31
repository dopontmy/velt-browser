// YouTube reklámok: a lejátszó válaszából kivágjuk a hirdetés-mezőket (Brave/uBlock
// scriptlet-módszer), mert a videóreklám ugyanarról a googlevideo domainről jön,
// hálózati host-blokkolással nem választható le a valódi videóról.
const AD_KEYS = new Set([
  'adPlacements','playerAds','adSlots','adBreakHeartbeatParams','adBreakParams',
  'adBreakServiceRenderer','adBreakRenderer','adPlacementRenderer','instreamAdPlayerOverlayRenderer',
  'adPreviewRenderer','adHoverTextButtonRenderer','adInfoRenderer','adDurationRemaining',
  'companionAds','promotedSparklesWebRenderer','promotedVideoRenderer','searchPyvRenderer',
]);
function pruneAds(value, seen = new WeakSet()) {
  if (!value || typeof value !== 'object') return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) { for (const v of value) pruneAds(v, seen); return value; }
  for (const k of Object.keys(value)) {
    if (AD_KEYS.has(k)) delete value[k];
    else pruneAds(value[k], seen);
  }
  return value;
}
function isYouTubeUrl(raw) {
  try { const h = new URL(raw).hostname.toLowerCase(); return h === 'youtube.com' || h.endsWith('.youtube.com') || h === 'youtube-nocookie.com' || h.endsWith('.youtube-nocookie.com') || h === 'youtu.be'; } catch { return false; }
}
// Ez fut a lap fő világában (preloadból, oldal szkriptek előtt).
const YOUTUBE_SCRIPT = `(() => {
  if (window.__veltYtAds) return; window.__veltYtAds = true;
  window.__veltAdblockEnabled = true;
  const AD_KEYS = new Set(${JSON.stringify([...AD_KEYS])});
  const prune = (v, seen) => {
    if (!v || typeof v !== 'object') return v;
    seen = seen || new WeakSet(); if (seen.has(v)) return v; seen.add(v);
    if (Array.isArray(v)) { for (const x of v) prune(x, seen); return v; }
    for (const k of Object.keys(v)) { if (AD_KEYS.has(k)) delete v[k]; else if (k!=='streamingData'&&k!=='captions'&&k!=='storyboards'&&k!=='microformat') prune(v[k], seen); }
    return v;
  };
  const on = () => window.__veltAdblockEnabled !== false;
  // 1) JSON.parse: a beágyazott ytInitialPlayerResponse és API-válaszok tisztítása
  const origParse = JSON.parse;
  JSON.parse = function (text, reviver) {
    const out = origParse.call(this, text, reviver);
    try { if (on() && typeof text === 'string' && (text.includes('adPlacements') || text.includes('playerAds') || text.includes('adSlots'))) prune(out); } catch (e) {}
    return out;
  };
  // 2) ytInitialPlayerResponse közvetlen hozzárendelés
  try {
    let val;
    Object.defineProperty(window, 'ytInitialPlayerResponse', {
      configurable: true, enumerable: true,
      get() { return val; },
      set(v) { try { if (on()) prune(v); } catch (e) {} val = v; },
    });
  } catch (e) {}
  // 3) Response.json: youtubei válaszok tisztítása klónozás/újrastringify nélkül
  // (a korábbi fetch+clone+text módszer minden player/next választ késleltetett,
  //  inkognitóban cache híján ez hosszú spinnerként látszott).
  try {
    const origJson = Response.prototype.json;
    Response.prototype.json = async function () {
      const data = await origJson.call(this);
      try { if (on() && data && typeof data === 'object' && ('adPlacements' in data || 'playerAds' in data || 'adSlots' in data || 'contents' in data)) prune(data); } catch (e) {}
      return data;
    };
  } catch (e) {}
  // 4) Ha mégis reklám indul: azonnali skip / átugrás, overlay bezárás, hirdetés-dobozok elrejtése
  const tick = () => {
    if (!on()) return;
    try {
      document.querySelectorAll('.ytp-ad-overlay-close-button,.ytp-ad-skip-button,.ytp-skip-ad-button,.ytp-ad-skip-button-modern').forEach(b => { try { b.click(); } catch (e) {} });
      const player = document.querySelector('.html5-video-player');
      const video = document.querySelector('video.html5-main-video, video');
      if (player && video && player.classList.contains('ad-showing')) {
        video.muted = true;
        if (isFinite(video.duration) && video.duration > 0) video.currentTime = Math.max(0, video.duration - 0.05);
        video.playbackRate = 16;
      }
    } catch (e) {}
  };
  setInterval(tick, 1000);
  document.addEventListener('DOMContentLoaded', tick);
})();`;
const YOUTUBE_CSS = [
  'ytd-ad-slot-renderer','ytd-in-feed-ad-layout-renderer','ytd-banner-promo-renderer',
  'ytd-statement-banner-renderer','ytd-ad-slot-renderer','ytd-promoted-sparkles-web-renderer',
  'ytd-promoted-video-renderer','ytd-compact-promoted-video-renderer','ytd-display-ad-renderer',
  'ytd-video-masthead-ad-v3-renderer','ytd-primetime-promo-renderer','#masthead-ad',
  '.ytp-ad-overlay-container','.ytp-ad-text-overlay','.ytp-ad-image-overlay',
  'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"]',
  '#player-ads','#panels ytd-ads-engagement-panel-content-renderer','tp-yt-paper-dialog:has(ytd-enforcement-message-view-model)',
].join(',\n') + ' { display: none !important; visibility: hidden !important; }';
module.exports = { AD_KEYS, pruneAds, isYouTubeUrl, YOUTUBE_SCRIPT, YOUTUBE_CSS };
