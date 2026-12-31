const assert=require('assert');const {shouldBlock,COSMETIC_CSS,BLOCK_HOSTS}=require('../src/adblock');
// turtlecute hostok mintája minden kategóriából
const blocked=['adtago.s3.amazonaws.com','analyticsengine.s3.amazonaws.com','analytics.s3.amazonaws.com','advice-ads.s3.amazonaws.com','pagead2.googlesyndication.com','adservice.google.com','stats.g.doubleclick.net','ads30.adcolony.com','static.media.net','analytics.google.com','google-analytics.com','script.hotjar.com','cdn.mouseflow.com','freshmarketer.com','cdn.luckyorange.com','stats.wp.com','notify.bugsnag.com','browser.sentry-cdn.com','pixel.facebook.com','an.facebook.com','static.ads-twitter.com','ads.linkedin.com','ads.pinterest.com','events.reddit.com','ads.youtube.com','ads-api.tiktok.com','analytics.tiktok.com','ads.yahoo.com','metrika.yandex.ru','auction.unityads.unity3d.com','iot-logser.realme.com','api.ad.xiaomi.com','adsfs.oppomobile.com','logservice.hicloud.com','click.oneplus.cn','samsungads.com','iadsdk.apple.com','www.google-analytics.com','connect.facebook.net','taboola.com','criteo.com','clarity.ms','www.googletagmanager.com'];
for(const h of blocked) assert(shouldBlock('https://'+h+'/','xhr'), 'blokkolandó: '+h);
// script bait
for(const u of ['https://adblock.turtlecute.org/ads.js','https://adblock.turtlecute.org/pagead.js','https://x.hu/widget/ads.foo.js','https://x.hu/prebid.js','https://x.hu/ads/banners/a.png']) assert(shouldBlock(u,'script'),u);
// nem blokkoljuk a főoldalakat / normál tartalmat
for(const u of ['https://www.google.com/search?q=x','https://www.facebook.com/','https://www.youtube.com/watch?v=1','https://github.com/','https://velt.hu/','https://adblock.turtlecute.org/']) assert(!shouldBlock(u,'xhr'), 'engedendő: '+u);
assert(!shouldBlock('https://pagead2.googlesyndication.com/','mainFrame'),'mainFrame nem törik');
// kozmetikai
for(const sel of ['.adbox.banner_ads.adsbox','.textads','.ad-slot','ins.adsbygoogle']) assert(COSMETIC_CSS.includes(sel),sel);
assert(BLOCK_HOSTS.length>120,'hostlista méret '+BLOCK_HOSTS.length);
console.log('adblock OK',BLOCK_HOSTS.length,'host');

assert.ok(!COSMETIC_CSS.includes('[id*="ad-container"]'));
// Google Maps API / csempe soha nem blokkolódik (Keresési központ)
for(const u of ['https://maps.googleapis.com/maps/api/js?key=X','https://maps.gstatic.com/maps-api-v3/api/js/59/9/main.js','https://www.google.com/maps/vt?pb=!1m5','https://khms0.googleapis.com/kh?v=1&x=1&y=2&z=3','https://mt0.google.com/vt/lyrs=m&x=1&y=2&z=3']) assert(!shouldBlock(u,'xhr'),'Maps engedendő: '+u);
