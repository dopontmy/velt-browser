; Talca-pin megorzese frissiteskor.
; Ok: a regi uninstaller (keep-shortcuts nelkul) WinShell::UninstAppUserModelId
; hivassal torli az AUMID-hoz tartozo pinned parancsikont. Ezert a pint a
; regi uninstall elott (customInit) lementjuk, telepites utan (customInstall)
; csak akkor allitjuk vissza, ha hianyzik. Meglevo pint SOSEM irunk felul
; CreateShortCut-tal: az uj .lnk-bol elveszik az AppUserModelID es a pin
; eltunik a talcarol. CopyFiles celja mindig KONYVTAR (fajlnev-celnal a
; CopyFiles konyvtarat hoz letre a fajl nevevel, a mentes hasznalhatatlan).
!define VELT_PIN_DIR "$APPDATA\Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar"
!define VELT_PIN_LNK "${VELT_PIN_DIR}\Velt Browser Beta.lnk"
!define VELT_PIN_BACKUP_DIR "$TEMP\VeltBrowserBeta-pin-backup"
!define VELT_PIN_BACKUP_LNK "${VELT_PIN_BACKUP_DIR}\Velt Browser Beta.lnk"

!macro veltBackupPin
  ${if} ${FileExists} "${VELT_PIN_LNK}"
    CreateDirectory "${VELT_PIN_BACKUP_DIR}"
    CopyFiles /SILENT "${VELT_PIN_LNK}" "${VELT_PIN_BACKUP_DIR}"
  ${endIf}
!macroend

!macro customInit
  SetShellVarContext current
  ; Regi, elavult mentes torlese: csak az szamit, hogy MOST van-e pin.
  ; Ha a felhasznalo idokozben levette a pint, ne allitsuk vissza.
  RMDir /r "${VELT_PIN_BACKUP_DIR}"
  !insertmacro veltBackupPin
!macroend

!macro customUnInstall
  ; Jovobeli frissiteskor a regi uninstaller is mentse a pint, mielott az
  ; AUMID-torles elvinne. Csak ment, sosem torol mentest.
  SetShellVarContext current
  !insertmacro veltBackupPin
!macroend

!macro customInstall
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta" "" "Velt Browser Beta"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\DefaultIcon" "" "$INSTDIR\Velt Browser Beta.exe,0"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\shell\open\command" "" '"$INSTDIR\Velt Browser Beta.exe" "%1"'
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities" "ApplicationName" "Velt Browser Beta"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities" "ApplicationDescription" "Velt Browser Beta - gyors, Brave-szeru bongeszo"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities" "ApplicationIcon" "$INSTDIR\Velt Browser Beta.exe,0"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities\URLAssociations" "http" "VeltBrowserBetaHTML"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities\URLAssociations" "https" "VeltBrowserBetaHTML"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities\FileAssociations" ".htm" "VeltBrowserBetaHTML"
  WriteRegStr HKCU "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities\FileAssociations" ".html" "VeltBrowserBetaHTML"
  WriteRegStr HKCU "Software\RegisteredApplications" "Velt Browser Beta" "Software\Clients\StartMenuInternet\VeltBrowserBeta\Capabilities"
  WriteRegStr HKCU "Software\Classes\VeltBrowserBetaHTML" "" "Velt Browser Beta HTML dokumentum"
  WriteRegStr HKCU "Software\Classes\VeltBrowserBetaHTML\DefaultIcon" "" "$INSTDIR\Velt Browser Beta.exe,0"
  WriteRegStr HKCU "Software\Classes\VeltBrowserBetaHTML\shell\open" "FriendlyAppName" "Velt Browser Beta"
  WriteRegStr HKCU "Software\Classes\VeltBrowserBetaHTML\shell\open\command" "" '"$INSTDIR\Velt Browser Beta.exe" "%1"'
  WriteRegStr HKCU "Software\Classes\Applications\Velt Browser Beta.exe" "FriendlyAppName" "Velt Browser Beta"
  WriteRegStr HKCU "Software\Classes\Applications\Velt Browser Beta.exe\DefaultIcon" "" "$INSTDIR\Velt Browser Beta.exe,0"
  WriteRegStr HKCU "Software\Classes\Applications\Velt Browser Beta.exe\shell\open" "FriendlyAppName" "Velt Browser Beta"
  WriteRegStr HKCU "Software\Classes\Applications\Velt Browser Beta.exe\shell\open\command" "" '"$INSTDIR\Velt Browser Beta.exe" "%1"'
  WriteRegStr HKCU "Software\Classes\Applications\Velt Browser Beta.exe\SupportedTypes" ".html" ""
  WriteRegStr HKCU "Software\Classes\Applications\Velt Browser Beta.exe\SupportedTypes" ".htm" ""
  WriteRegStr HKCU "Software\Classes\.html\OpenWithProgids" "VeltBrowserBetaHTML" ""
  WriteRegStr HKCU "Software\Classes\.htm\OpenWithProgids" "VeltBrowserBetaHTML" ""
  WriteRegStr HKCU "Software\Classes\Local Settings\Software\Microsoft\Windows\Shell\MuiCache" "$INSTDIR\Velt Browser Beta.exe.FriendlyAppName" "Velt Browser Beta"
  WriteRegStr HKCU "Software\Classes\Local Settings\Software\Microsoft\Windows\Shell\MuiCache" "$INSTDIR\Velt Browser Beta.exe.ApplicationCompany" "DomyDev"
  ; Talca-pin: AUMID minden parancsikonra, pin visszaallitasa csak ha
  ; hianyzik es volt mentes (azaz frissites elott rogzítve volt).
  SetShellVarContext current
  ${if} ${FileExists} "$SMPROGRAMS\Velt Browser Beta.lnk"
    WinShell::SetLnkAUMI "$SMPROGRAMS\Velt Browser Beta.lnk" "hu.domydev.velt-browser.beta"
  ${endIf}
  ${if} ${FileExists} "$DESKTOP\Velt Browser Beta.lnk"
    WinShell::SetLnkAUMI "$DESKTOP\Velt Browser Beta.lnk" "hu.domydev.velt-browser.beta"
  ${endIf}
  ${ifNot} ${FileExists} "${VELT_PIN_LNK}"
  ${andIf} ${FileExists} "${VELT_PIN_BACKUP_LNK}"
    CreateDirectory "${VELT_PIN_DIR}"
    CopyFiles /SILENT "${VELT_PIN_BACKUP_LNK}" "${VELT_PIN_DIR}"
  ${endIf}
  ${if} ${FileExists} "${VELT_PIN_LNK}"
    WinShell::SetLnkAUMI "${VELT_PIN_LNK}" "hu.domydev.velt-browser.beta"
  ${endIf}
  RMDir /r "${VELT_PIN_BACKUP_DIR}"
  System::Call 'Shell32::SHChangeNotify(i 0x8000000, i 0, i 0, i 0)'
!macroend
