// Standard desktop Chrome UA: Electron/app token nélkül, hogy pl. YouTube
// teljes asztali fejlécet + oldalsávot adjon, ne hiányos felületet.
function chromeUserAgent(chromeVersion) {
  const v = String(chromeVersion || '131.0.0.0').replace(/[^0-9.]/g, '') || '131.0.0.0';
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v} Safari/537.36`;
}
const ACCEPT_LANGUAGES = 'hu-HU,hu;q=0.9,en-US;q=0.8,en;q=0.7';
function majorVersion(chromeVersion){return String(chromeVersion||'131').split('.')[0].replace(/[^0-9]/g,'')||'131'}
function clientHintHeaders(chromeVersion){
 const m=majorVersion(chromeVersion);
 return {
  'sec-ch-ua':`"Google Chrome";v="${m}", "Chromium";v="${m}", "Not_A Brand";v="24"`,
  'sec-ch-ua-mobile':'?0',
  'sec-ch-ua-platform':'"Windows"',
  'sec-ch-ua-platform-version':'"15.0.0"',
  'sec-ch-ua-arch':'"x86"',
  'sec-ch-ua-bitness':'"64"',
  'sec-ch-ua-model':'""',
  'sec-ch-ua-full-version-list':`"Google Chrome";v="${chromeVersion||m+'.0.0.0'}", "Chromium";v="${chromeVersion||m+'.0.0.0'}", "Not_A Brand";v="24.0.0.0"`
 };
}
module.exports = { chromeUserAgent, clientHintHeaders, majorVersion, ACCEPT_LANGUAGES };
