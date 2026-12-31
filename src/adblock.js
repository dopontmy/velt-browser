// Velt Shields: hálózati + kozmetikai reklám/követő blokkolás (Brave-szerű).
// Host-szuffix lista: a felsorolt host és aldomainjei blokkolódnak, a főoldalak nem
// (pl. pixel.facebook.com igen, facebook.com nem; analytics.google.com igen, google.com nem).
const BLOCK_HOSTS = [
  // Amazon / Google Ads / DoubleClick
  'adtago.s3.amazonaws.com','analyticsengine.s3.amazonaws.com','analytics.s3.amazonaws.com','advice-ads.s3.amazonaws.com',
  'amazon-adsystem.com','assoc-amazon.com','amazonclix.com',
  'googlesyndication.com','googleadservices.com','adservice.google.com','adservice.google.hu','doubleclick.net',
  'ads.youtube.com','googleads.g.doubleclick.net','partner.googleadservices.com','tpc.googlesyndication.com',
  // Ad networks
  'adcolony.com','media.net','taboola.com','outbrain.com','criteo.com','criteo.net','xandr.com','adnxs.com',
  'pubmatic.com','rubiconproject.com','openx.net','smartadserver.com','adform.net','teads.tv','sharethrough.com',
  'indexww.com','casalemedia.com','33across.com','triplelift.com','yieldmo.com','gumgum.com','undertone.com',
  'advertising.com','adsrvr.org','bidswitch.net','contextweb.com','lijit.com','sovrn.com','spotxchange.com',
  'spotx.tv','springserve.com','innovid.com','serving-sys.com','adroll.com','quantserve.com','scorecardresearch.com',
  'ads.yahoo.com','gemini.yahoo.com','partnerads.ysm.yahoo.com','adtech.yahooinc.com','analytics.yahoo.com',
  'geo.yahoo.com','udcm.yahoo.com','analytics.query.yahoo.com','log.fc.yahoo.com',
  'unityads.unity3d.com','auction.unityads.unity3d.com','webview.unityads.unity3d.com','config.unityads.unity3d.com','adserver.unityads.unity3d.com',
  'ads.microsoft.com','bat.bing.com','clarity.ms',
  // Analytics / session recording
  'google-analytics.com','analytics.google.com','click.googleanalytics.com','googletagmanager.com','googleoptimize.com',
  'hotjar.com','mouseflow.com','freshmarketer.com','luckyorange.com','luckyorange.net','stats.wp.com',
  'mixpanel.com','segment.com','segment.io','amplitude.com','heap.io','heapanalytics.com','fullstory.com',
  'smartlook.com','logrocket.com','logrocket.io','inspectlet.com','crazyegg.com','optimizely.com','vwo.com',
  'visualwebsiteoptimizer.com','adobe.com', // csak aldomainjei lásd lentebb külön kezelve? nem: lásd ALLOW
  'omtrdc.net','demdex.net','everesttech.net','bluekai.com','krxd.net','exelator.com','agkn.com',
  'chartbeat.com','parsely.com','newrelic.com','nr-data.net','datadoghq.com','datadoghq-browser-agent.com',
  'sentry.io','sentry-cdn.com','getsentry.com','bugsnag.com','rollbar.com','airbrake.io','honeybadger.io',
  'cloudflareinsights.com','plausible.io','matomo.cloud','histats.com','statcounter.com','clicky.com','getclicky.com',
  'yandex.ru','yandex.net', // metrika/adfox/appmetrica aldomainok miatt, fő yandex kereső ritka HU-ban
  'metrika.yandex.ru','appmetrica.yandex.ru','adfstat.yandex.ru','adfox.yandex.ru','extmaps-api.yandex.net','offerwall.yandex.net',
  // Social trackers (nem a főoldalak)
  'pixel.facebook.com','an.facebook.com','connect.facebook.net','facebook.com/tr',
  'static.ads-twitter.com','ads-api.twitter.com','analytics.twitter.com','ads.twitter.com',  'ads.linkedin.com','analytics.pointdrive.linkedin.com','px.ads.linkedin.com','snap.licdn.com',
  'ads.pinterest.com','log.pinterest.com','trk.pinterest.com','ct.pinterest.com',
  'events.reddit.com','events.redditmedia.com','pixel.reddit.com',
  'ads-api.tiktok.com','analytics.tiktok.com','ads-sg.tiktok.com','analytics-sg.tiktok.com','business-api.tiktok.com','ads.tiktok.com','log.byteoversea.com','analytics.tiktokw.us',
  'tr.snapchat.com','sc-static.net','ads.snapchat.com',
  'ads.quora.com','q.quora.com',
  // OEM telemetria (adblock test)
  'iot-eu-logser.realme.com','iot-logser.realme.com','bdapi-ads.realmemobile.com','bdapi-in-ads.realmemobile.com',
  'api.ad.xiaomi.com','data.mistat.xiaomi.com','data.mistat.india.xiaomi.com','data.mistat.rus.xiaomi.com','sdkconfig.ad.xiaomi.com','sdkconfig.ad.intl.xiaomi.com','tracking.rus.miui.com',
  'adsfs.oppomobile.com','adx.ads.oppomobile.com','ck.ads.oppomobile.com','data.ads.oppomobile.com',
  'metrics.data.hicloud.com','metrics2.data.hicloud.com','grs.hicloud.com','logservice.hicloud.com','logservice1.hicloud.com','logbak.hicloud.com',
  'click.oneplus.cn','open.oneplus.net',
  'samsungads.com','smetrics.samsung.com','nmetrics.samsung.com','samsung-com.112.2o7.net','analytics-api.samsunghealthcn.com',
  'iadsdk.apple.com','metrics.icloud.com','metrics.mzstatic.com','api-adservices.apple.com','books-analytics-events.apple.com','weather-analytics-events.apple.com','notes-analytics-events.apple.com',
];
// Ezeket soha ne blokkoljuk host alapján (fő szolgáltatások), csak konkrét tracker aldomain/path.
const ALLOW_HOSTS = ['adobe.com','yandex.ru','yandex.net','t.co','facebook.com'];
const effectiveHosts = BLOCK_HOSTS.filter(h => !ALLOW_HOSTS.includes(h) && !h.includes('/'));
// Konkrét tracker aldomainok az ALLOW fődomainok alatt:
effectiveHosts.push('dpm.demdex.net','stats.adobe.com','assets.adobedtm.com','smetrics.adobe.com','metrika.yandex.ru','appmetrica.yandex.ru','adfox.yandex.ru');

const uniqueHosts=[...new Set(effectiveHosts)];
// Útvonal-minták: ad script / banner bait fájlok bármely oldalon (nem főkeret-navigáció).
const BLOCK_PATHS = [
  /(^|\/)ads\.js($|[?#])/i, /(^|\/)pagead\.js($|[?#])/i, /\/widget\/ads\./i,
  /(^|\/)prebid(\.|\/)/i, /(^|\/)ads\.bundle\.js/i, /\/ads\/banners\//i,
  /\/pagead\//i, /\/adsbygoogle/i, /\/gtag\/js/i, /\/gtm\.js($|[?#])/i,
  /\/fbevents\.js/i, /\/analytics\.js($|[?#])/i, /\/ga\.js($|[?#])/i,
  /(^|\/)adserver\//i, /(^|\/)adclick/i, /\/doubleclick\//i,
  /(^|\/)banner_ads\//i, /(^|\/)adframe/i, /\/popunder/i, /\/popup-ads/i,
  /\/api\/stats\/ads/i, /\/pagead\/adview/i, /\/pcs\/activeview/i, /\/youtubei\/v1\/player\/ad_break/i,
];

function hostMatches(host, list) {
  host = String(host || '').toLowerCase();
  return list.some(h => host === h || host.endsWith('.' + h));
}

// Google Maps API / csempe: soha ne blokkoljuk (Keresési központ térképe).
function isMapsApiUrl(u) {
  const h = String(u.hostname || '').toLowerCase();
  const p = u.pathname || '';
  if (h === 'maps.googleapis.com' && p.startsWith('/maps/api/')) return true;
  if (h === 'maps.gstatic.com') return true;
  if (/^khms\d+\.googleapis\.com$/.test(h)) return true;
  if (/^mt\d+\.google(apis)?\.com$/.test(h) && p.startsWith('/vt')) return true;
  if ((h === 'www.google.com' || h === 'maps.google.com') && p.startsWith('/maps/vt')) return true;
  if (/^geo\d+\.ggpht\.com$/.test(h)) return true;
  if (h === 'streetviewpixels-pa.googleapis.com') return true;
  return false;
}

function shouldBlock(rawUrl, resourceType) {
  let u;
  try { u = new URL(rawUrl); } catch { return false; }
  if (!/^https?:$/.test(u.protocol)) return false;
  const type = resourceType || '';
  // Főkeret-navigációt nem törünk el (kivéve egyértelmű ad-hostra mutató átirányítás kezelése máshol).
  if (type === 'mainFrame') return false;
  if (isMapsApiUrl(u)) return false;
  if (hostMatches(u.hostname, uniqueHosts)) return true;
  // facebook.com/tr pixel path
  if ((u.hostname === 'facebook.com' || u.hostname.endsWith('.facebook.com')) && u.pathname.startsWith('/tr')) return true;
  const path = u.pathname + u.search;
  if (BLOCK_PATHS.some(re => re.test(path))) return true;
  return false;
}

// Kozmetikai szűrő: üres reklám-dobozok elrejtése (EasyList-szerű generikus szelektorok).
const COSMETIC_SELECTORS = [
  '.adbox.banner_ads.adsbox', '.textads', '.ad-slot', '.ad-unit', '.ad-widget', '.sponsored-ad',
  '.ad300x250', '#ad728x90', '#ad-placement', '#ad_banner', '.ad-banner', '.adsbox', '.banner_ads',
  'ins.adsbygoogle', '[id^="google_ads_"]', '[id^="div-gpt-ad"]', '.google-auto-placed',
  'iframe[src*="doubleclick"]', 'iframe[src*="googlesyndication"]', 'iframe[src*="amazon-adsystem"]',
  '.ad-container', '#ad-container', '.ad-wrapper', '#ad-wrapper', // NE [id*="ad-container"]: a YouTube #masthead-container-t is elrejtené!
  '[aria-label="Advertisement"]', '[aria-label="Hirdetés"]',
];
const COSMETIC_CSS = COSMETIC_SELECTORS.join(',\n') + ' { display: none !important; visibility: hidden !important; }';

module.exports = { BLOCK_HOSTS: uniqueHosts, BLOCK_PATHS, COSMETIC_SELECTORS, COSMETIC_CSS, shouldBlock, hostMatches, isMapsApiUrl };
