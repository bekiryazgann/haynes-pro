const { BrowserWindow, net } = require("electron");
const fs = require("fs");
const path = require("path");

async function createHaynesPro({ session }) {
    const title = "Haynes Pro";
    const win = new BrowserWindow({
        autoHideMenuBar: true,
        title,
        width: 1366,
        height: 768,
        webPreferences: {
            preload: path.join(__dirname, "preload-haynes.js"),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    win.setMenuBarVisibility(false);

    win.webContents.session.webRequest.onBeforeRequest(
        {
            urls: [
                "https://usdbscar.com/touch/branding/Launchwest/logo.gif*",
                "https://usdbscar.com/touch/branding/Launchwest/style.css*",
            ],
        },
        (details, callback) => {
            callback({ cancel: true });
        },
    );

    const cssPath = path.join(__dirname, "css", "haynes.css");
    const customCSS = fs.readFileSync(cssPath, "utf8");

    win.webContents.on("did-navigate", () => {
        win.webContents.insertCSS(customCSS);
        win.webContents.insertCSS(`
            .lineout.haynesproBar{display: none!important;}
            // #search .licenseplateContainer{ display: none!important; }
            body{ top: 0px!important; }
            .skiptranslate{ display: none!important; opacity: 0!important; }
        `);
    });

    win.on("page-title-updated", (e) => {
        e.preventDefault();
        win.setTitle(title);
    });

    win.webContents.setWindowOpenHandler(() => {
        return { action: "deny" };
    });

    win.loadURL("https://usdbscar.com/touch/site/layout/loginWithVrid");

    win.setTitle(title);

    return win;
}

module.exports = { createHaynesPro };
