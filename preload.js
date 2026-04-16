const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
    submitLogin: (data) => ipcRenderer.invoke('login-submit', data)
})

window.addEventListener('auxclick', (e) => {
    if (e.button === 1) { // Middle button
        e.preventDefault();
    }
}, true);