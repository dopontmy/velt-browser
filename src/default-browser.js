// Windows alapértelmezett böngésző: HKCU regisztráció + Windows beállítás megnyitása.
// A UserChoice kulcsot Windows hash védi, azt alkalmazás nem írhatja csendben át.
function registryEntries(exePath,iconPath){
 const exe=String(exePath),icon=String(iconPath||exePath);
 const cmd=`"${exe}" "%1"`;
 return [
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta','', 'Velt Browser Beta'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\DefaultIcon','',icon+',0'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\shell\\open\\command','',cmd],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities','ApplicationName','Velt Browser Beta'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities','ApplicationDescription','Velt Browser Beta – gyors, Brave-szerű böngésző'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities','ApplicationIcon',icon+',0'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities\\URLAssociations','http','VeltBrowserBetaHTML'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities\\URLAssociations','https','VeltBrowserBetaHTML'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities\\FileAssociations','.htm','VeltBrowserBetaHTML'],
  ['HKCU\\Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities\\FileAssociations','.html','VeltBrowserBetaHTML'],
  ['HKCU\\Software\\RegisteredApplications','Velt Browser Beta','Software\\Clients\\StartMenuInternet\\VeltBrowserBeta\\Capabilities'],
  ['HKCU\\Software\\Classes\\VeltBrowserBetaHTML','', 'Velt Browser Beta HTML dokumentum'],
  ['HKCU\\Software\\Classes\\VeltBrowserBetaHTML\\DefaultIcon','',icon+',0'],
  ['HKCU\\Software\\Classes\\VeltBrowserBetaHTML\\shell\\open','FriendlyAppName','Velt Browser Beta'],
  ['HKCU\\Software\\Classes\\VeltBrowserBetaHTML\\shell\\open\\command','',cmd],
  ['HKCU\\Software\\Classes\\Applications\\Velt Browser Beta.exe','FriendlyAppName','Velt Browser Beta'],
  ['HKCU\\Software\\Classes\\Applications\\Velt Browser Beta.exe\\DefaultIcon','',icon+',0'],
  ['HKCU\\Software\\Classes\\Applications\\Velt Browser Beta.exe\\shell\\open','FriendlyAppName','Velt Browser Beta'],
  ['HKCU\\Software\\Classes\\Applications\\Velt Browser Beta.exe\\shell\\open\\command','',cmd],
  ['HKCU\\Software\\Classes\\Applications\\Velt Browser Beta.exe\\SupportedTypes','.html',''],
  ['HKCU\\Software\\Classes\\Applications\\Velt Browser Beta.exe\\SupportedTypes','.htm',''],
  ['HKCU\\Software\\Classes\\.html\\OpenWithProgids','VeltBrowserBetaHTML',''],
  ['HKCU\\Software\\Classes\\.htm\\OpenWithProgids','VeltBrowserBetaHTML',''],
  ['HKCU\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache',exe+'.FriendlyAppName','Velt Browser Beta'],
  ['HKCU\\Software\\Classes\\Local Settings\\Software\\Microsoft\\Windows\\Shell\\MuiCache',exe+'.ApplicationCompany','DomyDev'],
 ];
}
function settingsUrl(){return 'ms-settings:defaultapps?registeredAppUser=Velt%20Browser%20Beta'}
function isDefaultFromProgIds(http,https){return http==='VeltBrowserBetaHTML'&&https==='VeltBrowserBetaHTML'}
module.exports={registryEntries,settingsUrl,isDefaultFromProgIds};
