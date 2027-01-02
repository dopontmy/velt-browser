# Velt Browser Beta 1.1.10 Beta

- Tálcára rögzítés javítva: frissítés után nem tűnik el a pin. A telepítő a régi verzió eltávolítása előtt lementi a rögzített parancsikont, és csak akkor állítja vissza, ha hiányzik; meglévő pint nem ír felül.
- Az app induláskor nem írja felül a parancsikonokat, csak eltérő cél/AppUserModelID esetén frissíti őket helyben.
- Ha a pin már eltűnt, egyszer újra rögzíteni kell a tálcára, utána frissítéskor megmarad.
- Profil, bejelentkezések és csendes automatikus frissítés változatlan.
- Csak NSIS setup.exe, portable nincs. Setup aláíratlan, SmartScreen figyelmeztethet.
