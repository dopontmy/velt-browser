// Standard desktop Chrome UA: Electron/app token nélkül, hogy pl. YouTube
// teljes asztali fejlécet + oldalsávot adjon, ne hiányos felületet.
function chromeUserAgent(chromeVersion) {
  const v = String(chromeVersion || '131.0.0.0').replace(/[^0-9.]/g, '') || '131.0.0.0';
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v} Safari/537.36`;
}
const ACCEPT_LANGUAGES = 'hu-HU,hu;q=0.9,en-US;q=0.8,en;q=0.7';
module.exports = { chromeUserAgent, ACCEPT_LANGUAGES };
