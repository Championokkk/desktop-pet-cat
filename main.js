const { app, BrowserWindow, ipcMain, dialog, Menu, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let petWindows = new Map();
let petCounter = 0;

function getConfigPath() {
  return path.join(app.getPath('userData'), 'pets.json');
}

function getSkinPath(petId) {
  return path.join(app.getPath('userData'), `pet-skin-${petId}.png`);
}

function hasSavedSkin(petId) {
  return fs.existsSync(getSkinPath(petId));
}

function loadPetConfig() {
  try {
    if (fs.existsSync(getConfigPath())) {
      const data = JSON.parse(fs.readFileSync(getConfigPath(), 'utf-8'));
      return data;
    }
  } catch (err) {
    console.error('Failed to load pet config:', err);
  }
  return { pets: [], nextId: 0 };
}

function savePetConfig(config) {
  try {
    fs.writeFileSync(getConfigPath(), JSON.stringify(config, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save pet config:', err);
  }
}

function createPetWindow(petId, offsetX, offsetY) {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize;

  const win = new BrowserWindow({
    width: 220,
    height: 260,
    x: (screenWidth - 280) - (offsetX || 0),
    y: (screenHeight - 320) - (offsetY || 0),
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

  win.loadFile('index.html', { query: { petId: String(petId) } });
  win.setIgnoreMouseEvents(false);
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  petWindows.set(petId, win);

  win.on('closed', () => {
    petWindows.delete(petId);
  });

  return win;
}

function addPet() {
  const config = loadPetConfig();
  const petId = config.nextId;
  config.nextId = petId + 1;
  config.pets.push(petId);
  savePetConfig(config);

  petCounter = config.nextId;
  const offset = petWindows.size * 30;
  createPetWindow(petId, offset, offset);
  return petId;
}

function removePet(petId) {
  const win = petWindows.get(petId);
  if (win) {
    win.close();
  }
  try {
    if (hasSavedSkin(petId)) {
      fs.unlinkSync(getSkinPath(petId));
    }
  } catch (err) {
    console.error('Failed to delete skin:', err);
  }

  const config = loadPetConfig();
  config.pets = config.pets.filter(id => id !== petId);
  savePetConfig(config);
}

app.whenReady().then(() => {
  const config = loadPetConfig();
  petCounter = config.nextId;

  if (config.pets.length > 0) {
    config.pets.forEach((id, index) => {
      createPetWindow(id, index * 30, index * 30);
    });
  } else {
    addPet();
  }
});

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (petWindows.size === 0) {
    addPet();
  }
});

ipcMain.on('resize-window', (event, { width, height }) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) win.setSize(width, height);
});

ipcMain.handle('check-saved-skin', (event, petId) => {
  if (hasSavedSkin(petId)) {
    const data = fs.readFileSync(getSkinPath(petId));
    return `data:image/png;base64,${data.toString('base64')}`;
  }
  return null;
});

ipcMain.handle('upload-image', async (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(win, {
    title: '选择宠物图片',
    filters: [
      { name: '图片', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'] }
    ],
    properties: ['openFile']
  });
  if (result.canceled) return null;
  const filePath = result.filePaths[0];
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  const mimeMap = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', gif: 'gif', webp: 'webp', svg: 'svg+xml' };
  const mime = `image/${mimeMap[ext] || 'png'}`;
  return `data:${mime};base64,${data.toString('base64')}`;
});

ipcMain.on('save-skin-data', (event, { petId, dataUrl }) => {
  try {
    const base64 = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64, 'base64');
    fs.writeFileSync(getSkinPath(petId), buffer);
  } catch (err) {
    console.error('Failed to save skin:', err);
  }
});

ipcMain.on('delete-skin', (event, petId) => {
  try {
    if (hasSavedSkin(petId)) {
      fs.unlinkSync(getSkinPath(petId));
    }
  } catch (err) {
    console.error('Failed to delete skin:', err);
  }
});

ipcMain.on('add-pet', () => {
  addPet();
});

ipcMain.on('remove-pet', (event, petId) => {
  removePet(petId);
});

ipcMain.handle('get-pet-count', () => {
  return petWindows.size;
});

ipcMain.on('show-context-menu', (event, menuItems) => {
  const template = menuItems.map(item => {
    if (item.label === '---') return { type: 'separator' };
    return {
      label: item.label,
      click: () => event.sender.send('context-menu-command', item.id)
    };
  });
  template.push({ type: 'separator' });
  template.push({ label: '退出所有', click: () => app.quit() });
  const menu = Menu.buildFromTemplate(template);
  const win = BrowserWindow.fromWebContents(event.sender);
  menu.popup({ window: win });
});
