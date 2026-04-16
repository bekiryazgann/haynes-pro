const { app, ipcMain } = require("electron");
const { createLoginWindow } = require("./src/login-screen");
const { createHaynesPro } = require("./src/haynes-pro");
const axios = require('axios')
const { machineIdSync } = require('node-machine-id')
const crypto = require('crypto')

let loginWin;
let session = {};

function showLoginWindow() {
    loginWin = createLoginWindow();
}

app.whenReady().then(() => {
    showLoginWindow();

    ipcMain.handle('login-submit', async (event, data) => {
        try {
            const response = await axios.post('http://localhost:3333/api/auth/login/', {
                "username": data.username,
                "password": data.password,
                "device_fingerprint": getHwid()
            });

            if (response.status === 200) {
                session = response.data;
                const haynesProWin = await createHaynesPro({ session });

                haynesProWin.on('closed', () => {
                    showLoginWindow();
                });

                if (loginWin) {
                    loginWin.close();
                }

                console.log(session)
                return { success: true };
            }
        } catch (e) {
            if (e.response && e.response.status === 401) {
                return {
                    success: false,
                    message: e.response.data.message
                };
            }
            console.error(e);
        }
        return {
            success: false,
            message: "Bilinmeyen bir hata oluştu."
        };
    });
});

const getHwid = () => {
    const rawId = machineIdSync(true)
    return crypto
        .createHash('sha256')
        .update(rawId)
        .digest('hex');
}
