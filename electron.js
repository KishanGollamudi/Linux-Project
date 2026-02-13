const { app, BrowserWindow, dialog, ipcMain, Menu } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');
const sanitizeHtml = require('sanitize-html');
const { Document, Packer, Paragraph, TextRun } = require('docx');

const isDev = !app.isPackaged;

if (!isDev) {
  app.commandLine.appendSwitch('js-flags', '--disallow-code-generation-from-strings');
}

let mainWindow;

const logDev = (...args) => {
  if (isDev) {
    console.log('[ManjaWord]', ...args);
  }
};

const sanitizeText = (value = '') =>
  sanitizeHtml(value, {
    allowedTags: [],
    allowedAttributes: {}
  });

const createMenu = () => {
  const template = [
    { role: 'fileMenu', label: 'File' },
    { role: 'editMenu', label: 'Edit' },
    { role: 'viewMenu', label: 'View' },
    {
      role: 'help',
      label: 'Help',
      submenu: [
        {
          label: 'About ManjaWord',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: 'About ManjaWord',
              message: 'ManjaWord',
              detail: 'Offline-first secure desktop editor for Manjaro Linux.'
            });
          }
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
};

const createWindow = async () => {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 960,
    minHeight: 700,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      enableRemoteModule: false,
      sandbox: true,
      webSecurity: true
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());

  if (isDev) {
    await mainWindow.loadURL('http://127.0.0.1:5173');
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    await mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }
};

const buildDocxBuffer = async (plainText) => {
  const paragraphs = plainText
    .split('\n')
    .map((line) => new Paragraph({ children: [new TextRun({ text: line })] }));

  const doc = new Document({
    sections: [{
      properties: {},
      children: paragraphs.length > 0 ? paragraphs : [new Paragraph('')]
    }]
  });

  return Packer.toBuffer(doc);
};

ipcMain.handle('openFile', async () => {
  try {
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile'],
      filters: [
        { name: 'ManjaWord Files', extensions: ['manjaword.json'] },
        { name: 'Text Files', extensions: ['txt'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });

    if (canceled || !filePaths.length) return { canceled: true };

    const selectedPath = filePaths[0];
    const data = await fs.readFile(selectedPath, 'utf8');
    return { canceled: false, filePath: selectedPath, content: data };
  } catch (error) {
    logDev('openFile error', error);
    return { canceled: true, error: 'Failed to open file.' };
  }
});

ipcMain.handle('saveFile', async (_event, payload) => {
  try {
    const requestedPath = payload?.filePath;
    const safeContent = typeof payload?.content === 'string' ? payload.content : '';

    let targetPath = requestedPath;
    if (!targetPath) {
      const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
        defaultPath: 'untitled.manjaword.json',
        filters: [
          { name: 'ManjaWord Files', extensions: ['manjaword.json'] },
          { name: 'Text Files', extensions: ['txt'] }
        ]
      });
      if (canceled || !filePath) return { canceled: true };
      targetPath = filePath;
    }

    await fs.writeFile(targetPath, safeContent, 'utf8');
    return { canceled: false, filePath: targetPath };
  } catch (error) {
    logDev('saveFile error', error);
    return { canceled: true, error: 'Failed to save file.' };
  }
});

ipcMain.handle('exportDocx', async (_event, payload) => {
  try {
    const cleanText = sanitizeText(payload?.text || '');
    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      defaultPath: 'document.docx',
      filters: [{ name: 'Word Document', extensions: ['docx'] }]
    });

    if (canceled || !filePath) return { canceled: true };

    const buffer = await buildDocxBuffer(cleanText);
    await fs.writeFile(filePath, buffer);
    return { canceled: false, filePath };
  } catch (error) {
    logDev('exportDocx error', error);
    return { canceled: true, error: 'DOCX export failed.' };
  }
});

ipcMain.handle('exportPdf', async (_event, payload) => {
  try {
    const html = sanitizeHtml(payload?.html || '', {
      allowedTags: sanitizeHtml.defaults.allowedTags.concat(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'span']),
      allowedAttributes: {
        '*': ['style']
      }
    });

    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      defaultPath: 'document.pdf',
      filters: [{ name: 'PDF Document', extensions: ['pdf'] }]
    });

    if (canceled || !filePath) return { canceled: true };

    const pdfWindow = new BrowserWindow({
      show: false,
      webPreferences: { sandbox: true }
    });

    await pdfWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`<html><body>${html}</body></html>`)}`);
    const data = await pdfWindow.webContents.printToPDF({
      printBackground: true,
      margins: { marginType: 'default' }
    });
    await fs.writeFile(filePath, data);
    pdfWindow.destroy();

    return { canceled: false, filePath };
  } catch (error) {
    logDev('exportPdf error', error);
    return { canceled: true, error: 'PDF export failed.' };
  }
});

app.whenReady().then(async () => {
  createMenu();
  await createWindow();

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
