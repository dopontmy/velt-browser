// Háromcsíkos főmenü szerkezete (Brave-szerű), tesztelhető modell.
function menuModel({adblock=true,zoomPct=100,themeName='',darkOn=false}={}){
 return [
  {id:'newTab',label:'Új lap',accelerator:'Ctrl+T'},
  {id:'newWindow',label:'Új ablak',accelerator:'Ctrl+N'},
  {id:'privateWindow',label:'Új inkognitó ablak',accelerator:'Ctrl+Shift+N'},
  {type:'separator'},
  {id:'history',label:'Előzmények',accelerator:'Ctrl+H'},
  {id:'downloads',label:'Letöltések',accelerator:'Ctrl+J'},
  {id:'bookmarks',label:'Könyvjelzők'},
  {id:'restorePicker',label:'Lapok visszaállítása'},
  {id:'reopenClosed',label:'Bezárt lap újranyitása',accelerator:'Ctrl+Shift+T'},
  {type:'separator'},
  {id:'zoom',label:`Nagyítás: ${zoomPct}%`,submenu:[
    {id:'zoomOut',label:'Kicsinyítés −'},
    {id:'zoomReset',label:'Alapméret (100%)'},
    {id:'zoomIn',label:'Nagyítás +'},
    {id:'fullscreen',label:'Teljes képernyő',accelerator:'F11'},
  ]},
  {id:'theme',label:`Témák: ${themeName}`,submenu:[]},
  {id:'adblock',label:'Reklám- és követőblokkoló',checked:!!adblock},
  {id:'find',label:'Keresés az oldalon',accelerator:'Ctrl+F'},
  {id:'print',label:'Nyomtatás / PDF',accelerator:'Ctrl+P'},
  {id:'muteTab',label:'Lap némítása / hang vissza'},
  {id:'forceDark',label:'Sötét téma ezen az oldalon',accelerator:'Ctrl+Alt+D',checked:!!darkOn},
  {type:'separator'},
  {id:'import',label:'Brave import (könyvjelzők, jelszavak)'},
  {id:'defaultBrowser',label:'Alapértelmezett böngészővé tétel'},
  {id:'settings',label:'Beállítások'},
  {id:'support',label:'Támogatás'},
  {id:'devtools',label:'Fejlesztői eszközök',accelerator:'F12'},
  {id:'checkUpdate',label:'Frissítés keresése'},
  {id:'about',label:'Névjegy / verzió'},
 ];
}
module.exports={menuModel};
