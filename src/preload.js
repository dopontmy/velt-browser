const {contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('api',{nav:(a,v)=>ipcRenderer.invoke('nav',a,v),onState:f=>ipcRenderer.on('state',(e,s)=>f(s))});
