const {BrowserWindow} = require("electron");
const {join} = require("node:path");

const createLoginWindow = () => {
    const win = new BrowserWindow({
        autoHideMenuBar: true,
        width: 450,
        height: 500,
        webPreferences: {
            preload: join(__dirname, '../preload.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });
    // win.webContents.openDevTools({mode: "detach"})

    win.setMenuBarVisibility(false);
    
    win.webContents.setWindowOpenHandler(() => {
        return { action: 'deny' };
    });

    win.loadFile("src/view/login.html");
    return win
};

module.exports = {createLoginWindow}