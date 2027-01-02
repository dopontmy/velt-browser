# Velt Browser Beta — 1.1.10 Beta

> **BÉTA tesztverzió.** Külön alkalmazás a stabil Velt Browser mellett: saját neve, BETA ikonja, telepítési mappája (`D:\VeltBrowserBeta`) és profilja (`D:\VeltBrowserBetaProfile\profile`) van, a stabil `D:\VeltBrowser` érintetlen marad. Frissítési csatorna alapból **Béta**, csak GitHub prerelease Beta setupot telepít. Felületen/setupban a verzió **1.1.10 Beta**.

# VeltBrowser

Aktuális kiadás: [1.1.10 Beta release notes](RELEASE-NOTES-v1.1.10.md)

Velt Browser: Domy saját, Brave-szerű de könnyebb böngészője Windowsra. Sötét + arany felület, lapok, reklám-/trackerblokkoló, lap-altatás RAM-spóroláshoz, könyvjelző, előzmény, letöltés.

## Telepítés
Csak NSIS setup.exe készül. Futtasd a `VeltBrowser-Beta-Setup-1.1.10.exe` telepítőt, a telepítési hely választható. Beta profil: `D:\VeltBrowserBetaProfile\profile` (ha van D meghajtó), frissítéskor megmarad.

## Brave import – MINDEN, ami biztonságosan átvihető
- **Könyvjelzők:** automatikusan a Brave profilból (Bookmarks fájl), vagy HTML/JSON fájlból.
- **Jelszavak:** Brave → Beállítások → Jelszavak → Exportálás CSV-be, majd VeltBrowser → „Brave import”. Csak helyben tárolódnak, Windows DPAPI-val titkosítva, sehova nem küldjük. Import után töröld a CSV-t! Autofill a mentett oldalakon.
- **Őszinte korlát:** cookie-k / bejelentkezések és a Brave belső jelszó-adatbázisa app-bound titkosítás miatt másik programból nem fejthető vissza – ezért kell a CSV export. Bővítmények: kicsomagolt (unpacked) bővítmény-mappa betölthető Electron session-nel (következő verzió), Chrome Web Store közvetlen telepítés Electronban nincs.

## Őszinte technikai korlát
Ez Electron (Chromium motor) MVP, nem teljes Chromium fork mint a Brave. Előnye: gyorsan elkészül, könnyű, saját funkciók. Hátránya: nincs Brave Rewards/Wallet/Sync, és a motor frissítése Electron-frissítéssel jár. Teljes fork évek munkája és folyamatos biztonsági patchelés lenne.

## Fejlesztés
`npm install` → `npm start` · teszt: `npm test` · Windows build: `build.bat`

## Velt Search – teljesen saját kereső (v0.2.0)
Nincs DuckDuckGo/Google/Bing. Saját keresőmotor (`src/search.js`): fordított index, magyar ékezet-normalizálás, TF-IDF rangsor, prefix keresés. Az index helyben épül meglátogatott oldalakból, könyvjelzőkből és a beépített saját crawler seedjeiből (velt://crawl). A keresés nem hagyja el a gépet. Kezdőlap: `velt://home`, keresés: `velt://search?q=...`. Őszinte korlát: az index a saját gépeden nő, nem web-méretű adatközpont – cserébe privát, gyors és a tiéd.
Optimalizálás: indexelt keresés (nem minden dokumentum végigolvasása), dokumentum-/szövegkorlát, késleltetett mentés, lap-altatás, reklámblokkoló.


## Brave export

### Könyvjelzők
Brave: `Ctrl+Shift+O` → jobb fent `⋮` → **Könyvjelzők exportálása** → HTML mentése. Velt Browserben ⇩ import gombbal is automatikusan átveszi a Brave profil könyvjelzőit, HTML is választható.

### Jelszavak
Brave: `brave://password-manager/settings` vagy Beállítások → Automatikus kitöltés → Jelszókezelő → Beállítások → **Jelszavak exportálása** → CSV mentése. Velt Browser: ⇩ Brave import → CSV kiválasztása. Jelszavak csak helyben, Windows DPAPI-val titkosítva tárolódnak. Import után CSV törlendő, ne küldd el senkinek.

## Release / auto-update (1.0.0+)
1. A ZIP tartalmát töltsd fel a GitHub `dopontmy/velt-browser` repóba (main ág), majd állítsd publikusra.
2. Új verziónál emeld a verziót `package.json`-ben, commit + push, majd tag: `git tag v1.1.2-beta.1 && git push origin v1.1.2-beta.1`
3. A `.github/workflows/release.yml` Windowson tesztel, Velt dizájnos `VeltBrowser-Beta-Setup-<verzió>.exe`-t + `latest.yml`-t épít, és GitHub Release-be tölti.
4. A böngésző indításkor és a ☰ menü „Frissítés keresése” pontból ellenőrzi a Release-t, letölti a setup.exe-t, telepítés előtt rákérdez. Profil: `D:\VeltBrowserBetaProfile\profile` (frissítéskor megmarad).
5. Helyi build egy paranccsal: `build.bat` → `dist\VeltBrowser-Beta-Setup-1.1.10.exe`

Korlát: setup.exe aláíratlan, SmartScreen figyelmeztethet. Auto-update csak publikus repóval működik (privát repónál a GitHub API 404-et ad, a böngésző csendben kihagyja).

## Adatvédelem – nincs adatgyűjtés, nincs felhő
- Semmi adatgyűjtés, nincs telemetria, nincs felhő, nincs fiók/bejelentkezés.
- Mindenki saját magának használja: könyvjelzők, előzmények, jelszavak, mentett témák csak a saját gépen, a profil mappában maradnak, másnak nem mennek el sehova.
- Mentett téma csak saját gépen él; megosztani csak akkor tudod, ha te magad exportálod JSON/CSS fájlba és elküldöd.
- Egyetlen hálózati ellenőrzés az auto-update: GitHub Release verzió lekérdezése (dopontmy/velt-browser), beállításokban kikapcsolható. Keresés alapból Google, ahogy beállítod.

## Állapot: béta, saját használatra
A Velt Browser egyelőre **béta állapotban** van: publikus, de még nem végleges kiadás. Saját használatra készült. Telepítési hely a setupban választható (alapból felhasználói mappa, profil `D:\VeltBrowserBetaProfile\profile` ha van D meghajtó).
- `main` ág = stabil csatorna, `beta` ág = béta csatorna (még nem kiadott, publikus teszt). Böngészőben Beállítások → Frissítési csatorna: Stabil (alap) / Béta.
- Béta release: beta ágról tag `v1.1.2-beta.1` (következő például `v1.2.0-beta.1`) → workflow prerelease setup.exe-t készít. Stabil release: main ágról tag `v1.0.0`.

## Hír írása felhasználóknak (news.json)
Írd át a repó gyökerében lévő `news.json` fájlt és pushold (main = stabil, beta = béta felhasználóknak):
```json
{ "id": "2027-01-01-uj-hir", "title": "Cím", "text": "Szöveg", "link": "https://..." }
```
Az `id` legyen minden hírnél új: aki bezárja, annak az az id nem jelenik meg újra (helyben mentődik, nincs adatgyűjtés). Üres hírhez: `{}`.
