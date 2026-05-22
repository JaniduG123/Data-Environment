const { app, BrowserWindow } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let backendProcess;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 900,
        height: 750,
        title: "Data Environment Workspace",
        backgroundColor: "#0b0f19",
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false
        }
    });

    // ⚡ HTML file path eka nethuwa direct Local App Port ekata load කරනවා
    mainWindow.loadURL('http://localhost:5000');

    mainWindow.setMenuBarVisibility(false);

    // Dynamic error handling: Server eka thama up netnam custom html ekak pennanna
    mainWindow.webContents.on('did-fail-load', () => {
        setTimeout(() => {
            mainWindow.loadURL('http://localhost:5000');
        }, 1000);
    });

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    console.log("Launching Local Application Server Environment...");
    
    // Auto execute backend node engine
    backendProcess = spawn('node', [path.join(__dirname, 'backend/server.js')]);

    backendProcess.stdout.on('data', (data) => {
        console.log(`[Backend Log]: ${data}`);
    });

    // Backend eka up wenna podi timeout ekak dila window eka open කරනවා
    setTimeout(createWindow, 1000);
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') {
        if (backendProcess) backendProcess.kill();
        app.quit();
    }
});