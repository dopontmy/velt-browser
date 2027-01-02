const fs=require('fs'),assert=require('assert');
const main=fs.readFileSync('src/main.js','utf8'),pre=fs.readFileSync('src/youtube-ads-preload.js','utf8'),pages=fs.readFileSync('src/pages.js','utf8');
assert(main.includes('passkeys:false'));assert(main.includes('--velt-passkeys='));assert(pre.includes('o.publicKey'));assert(pre.includes('isConditionalMediationAvailable'));assert(pages.includes('Passkey / biztonsági kulcs'));
console.log('passkey OK');
