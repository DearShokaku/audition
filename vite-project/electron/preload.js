import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  saveAudio: (audioBuffer, filename) => ipcRenderer.invoke('save-audio', audioBuffer, filename),
  importJson: () => ipcRenderer.invoke('import-json'),
  exportJson: (data, filename) => ipcRenderer.invoke('export-json', data, filename)
});
