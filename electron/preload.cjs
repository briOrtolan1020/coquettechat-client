const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  notify: (payload) => ipcRenderer.invoke('notify', payload)
});
