const { contextBridge, ipcRenderer } = require('electron');

const allowedChannels = ['openFile', 'saveFile', 'exportDocx', 'exportPdf'];

const invoke = (channel, payload) => {
  if (!allowedChannels.includes(channel)) {
    throw new Error(`Blocked IPC channel: ${channel}`);
  }
  return ipcRenderer.invoke(channel, payload);
};

contextBridge.exposeInMainWorld('manjaWordAPI', {
  openFile: () => invoke('openFile'),
  saveFile: (payload) => invoke('saveFile', payload),
  exportDocx: (payload) => invoke('exportDocx', payload),
  exportPdf: (payload) => invoke('exportPdf', payload)
});
