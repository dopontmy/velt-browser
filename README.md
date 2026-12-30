# VeltBrowser

Velt Browser: Domy saját, Brave-szerű de könnyebb böngészője Windowsra. Sötét + arany felület, fülek, reklám-/trackerblokkoló, fül-altatás RAM-spóroláshoz, könyvjelző, előzmény, letöltés.

## Telepítés D lemezre
Portable exe: másold `D:\VeltBrowser\` mappába és indítsd. Profil automatikusan `D:\VeltBrowser\profile` alá kerül.

## Brave import – MINDEN, ami biztonságosan átvihető
- **Könyvjelzők:** automatikusan a Brave profilból (Bookmarks fájl), vagy HTML/JSON fájlból.
- **Jelszavak:** Brave → Beállítások → Jelszavak → Exportálás CSV-be, majd VeltBrowser → „Brave import”. Csak helyben tárolódnak, Windows DPAPI-val titkosítva, sehova nem küldjük. Import után töröld a CSV-t! Autofill a mentett oldalakon.
- **Őszinte korlát:** cookie-k / bejelentkezések és a Brave belső jelszó-adatbázisa app-bound titkosítás miatt másik programból nem fejthető vissza – ezért kell a CSV export. Bővítmények: kicsomagolt (unpacked) bővítmény-mappa betölthető Electron session-nel (következő verzió), Chrome Web Store közvetlen telepítés Electronban nincs.

## Őszinte technikai korlát
Ez Electron (Chromium motor) MVP, nem teljes Chromium fork mint a Brave. Előnye: gyorsan elkészül, könnyű, saját funkciók. Hátránya: nincs Brave Rewards/Wallet/Sync, és a motor frissítése Electron-frissítéssel jár. Teljes fork évek munkája és folyamatos biztonsági patchelés lenne.

## Fejlesztés
`npm install` → `npm start` · teszt: `npm test` · Windows build: `build.bat`
