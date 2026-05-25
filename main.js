const { app, BrowserWindow, ipcMain, dialog, Menu, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;

function getSkinPath() {
  return path.join(app.getPath('userData'), 'pet-skin.png');
}

function hasSavedSkin() {
  return fs.existsSync(getSkinPath());
}

function createWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;

  mainWindow = new BrowserWindow({
    width: 220,
    height: 260,
    x: screenWidth - 280,
    y: screenHeight - 320,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');
  mainWindow.setIgnoreMouseEvents(false);
  mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) createWindow();
});

ipcMain.on('resize-window', (event, { width, height }) => {
  if (mainWindow) {
    mainWindow.setSize(width, height);
  }
});

ipcMain.handle('check-saved-skin', () => {
  if (hasSavedSkin()) {
    const data = fs.readFileSync(getSkinPath());
    return `data:image/png;base64,${data.toString('base64')}`;
  }
  return null;
});

ipcMain.handle('upload-image', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: '选择宠物图片',
    filters: [
      { name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'] }
    ],
    properties: ['openFile']
  });
  if (result.canceled) return null;
  return result.filePaths[0];
});

ipcMain.on('save-skin', (event, { filePath }) => {
  try {
    const data = fs.readFileSync(filePath);
    fs.writeFileSync(getSkinPath(), data);
  } catch (err) {
    console.error('Failed to save skin:', err);
  }
});

ipcMain.on('delete-skin', () => {
  try {
    if (hasSavedSkin()) {
      fs.unlinkSync(getSkinPath());
    }
  } catch (err) {
    console.error('Failed to delete skin:', err);
  }
});

ipcMain.on('show-context-menu', (event, menuItems) => {
  const template = menuItems.map(item => ({
    label: item.label,
    click: () => event.sender.send('context-menu-command', item.id)
  }));
  template.push({ type: 'separator' });
  template.push({ label: '退出', click: () => app.quit() });
  const menu = Menu.buildFromTemplate(template);
  menu.popup({ window: mainWindow });
});
