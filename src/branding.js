// Velt Browser Beta külön identitás (stabil mellett fut).
// A profil SZÁNDÉKOSAN a telepítési mappán kívül van: az NSIS frissítés
// eltávolítja a régi $INSTDIR tartalmát, a benne lévő profil elveszne.
module.exports={
 APP_NAME:'Velt Browser Beta',
 DISPLAY_VERSION:'1.1.10 Beta',
 VERSION_LABEL:'Velt Browser Beta 1.1.10 Beta',
 APP_ID:'hu.domydev.velt-browser.beta',
 PROFILE_DIR:'D:\\VeltBrowserBetaProfile\\profile',
 LEGACY_PROFILE_DIR:'D:\\VeltBrowserBeta\\profile',
 INSTALL_DIR:'D:\\VeltBrowserBeta',
 DEFAULT_CHANNEL:'beta',
 SETUP_NAME:'VeltBrowser-Beta-Setup-1.1.10.exe'
};
