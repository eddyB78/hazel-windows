const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('api',{get:()=>ipcRenderer.invoke('get'),save:c=>ipcRenderer.invoke('save',c),run:d=>ipcRenderer.invoke('run',d),pick:()=>ipcRenderer.invoke('pick'),onLog:cb=>ipcRenderer.on('log',(_,l)=>cb(l))});
