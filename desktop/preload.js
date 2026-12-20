// (F9) What the desktop app adds to the game's page: window.desktop. The game checks for it to show the desktop's
// extras (Host a game). Nothing else of the app or of Node is reachable from the page.
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

const stopped = new Set();
ipcRenderer.on('host:stopped', () => { for (const fn of stopped) fn(); });

contextBridge.exposeInMainWorld('desktop', {
  // { hosting, port, local (the address to join yourself), share (addresses for others on your network) }
  host: (opts) => ipcRenderer.invoke('host:start', opts ?? {}),
  stopHost: () => ipcRenderer.invoke('host:stop'),
  hosting: () => ipcRenderer.invoke('host:status'),
  onHostStopped: (fn) => { if (typeof fn === 'function') stopped.add(fn); },
  fullscreen: () => ipcRenderer.invoke('win:fullscreen'),
  info: () => ipcRenderer.invoke('app:info'),
});
