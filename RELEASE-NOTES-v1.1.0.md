# Velt Browser Beta 1.1.0 Beta

Az 1.0.0 Beta utáni béta kiadás. A Velt Browser Beta külön alkalmazásként fut a stabil Velt Browser mellett, saját névvel, ikonnal, telepítési mappával és profillal.

## Telepítés és frissítés

- **Csak setup.exe:** a build kizárólag NSIS telepítőt készít, portable exe nem készül.
- Telepítő: `VeltBrowser-Beta-Setup-1.1.0.exe`.
- A telepítési hely a setupban választható; asztali és Start menü parancsikon készül, eltávolító is jár hozzá.
- A Beta profil frissítéskor megmarad, a stabil Velt Browser profilja érintetlen marad.
- **Auto-update:** a böngésző indításkor és a menü „Frissítés keresése” pontjából ellenőrzi a GitHub Release-eket. Letöltés és telepítés előtt rákérdez, nem indul újra magától.
- Választható **Stabil** és **Béta** frissítési csatorna; a Beta alkalmazás alapból a béta csatornát használja, és csak Beta prerelease setupot telepít.

## Beta arculat

- Minden fő felületen egyértelmű **BÉTA** jelölés és **1.1.0 Beta** verziófelirat.
- Külön **Velt Browser Beta** név, lila gyűrűs, narancs BETA szalagos ikon, külön parancsikon és alkalmazásazonosító.

## Témák és megjelenés

- A lapok zöld ragyogásának (glow) színe külön állítható a Téma stúdióban; alapból a kiemelő színt követi, így például lila témában nem marad zöld ragyogás.
- A téma módosításai **automatikusan mentődnek** a saját gépen, külön JSON- vagy CSS-letöltés nélkül. A szerkesztő újranyitásakor a mentett értékek töltődnek vissza.
- A Téma stúdióban minden szín és beállítás élő előnézetet ad; az előnézet külön, mozgatható ablakba is kitehető.
- A böngésző felső sávjában külön kapcsolóval sötétíthetők a fehér weboldalak; a beállítás oldalanként megmarad, kikapcsolva az eredeti megjelenés áll vissza.

## Lapok és kezdőlap

- Lap kihúzásakor az új ablak már húzás közben létrejön és követi az egeret; visszaengedve a lap visszaolvadhat az eredeti vagy egy másik ablakba.
- A kezdőlapi csempék jobb lent, szerkesztő módban rendezhetők, hozzáadhatók, módosíthatók és törölhetők. Átrendezés után a szerkesztő mód aktív marad, nem kell minden mozgatás után újra megnyitni.

## Hírek

- A böngésző alján bezárható **hírsáv** jelenhet meg a repó `news.json` fájlja alapján.
- A bezárt hír azonosítója csak helyben mentődik, ugyanaz a hír nem jelenik meg újra.

## Adatvédelem

- Nincs adatgyűjtés, telemetria, felhő vagy kötelező fiók.
- Könyvjelzők, előzmények, bejelentkezések és mentett témák csak a saját gépen, a Beta profilban maradnak.
- Hálózati ellenőrzés csak az auto-update GitHub Release-ellenőrzése és a hírsáv `news.json` letöltése; az auto-update beállításokban kikapcsolható.

## Ismert korlátok

- Ez béta tesztverzió, nem végleges kiadás.
- A setup.exe aláíratlan, ezért a Windows SmartScreen figyelmeztethet.
- Az auto-update publikus GitHub repóval működik; privát repónál a kiadás nem érhető el a böngésző számára.
