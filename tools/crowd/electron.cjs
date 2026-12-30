// Crowd test 7: the same page inside Electron, with the two settings steamworks.js uses for Steam's overlay.
// The window sits off screen and never takes the keyboard or mouse.
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('in-process-gpu');
app.commandLine.appendSwitch('disable-direct-composition');
app.setPath('userData', process.env.CROWD_DATA);
app.whenReady().then(() => {
  const win = new BrowserWindow({ x: -6000, y: 0, width: 1920, height: 1080, frame: false, show: false, focusable: false, skipTaskbar: true, useContentSize: true, webPreferences: { backgroundThrottling: false } });
  win.webContents.setAudioMuted(true);
  win.showInactive();
  win.loadURL(process.env.CROWD_URL);
});
app.on('window-all-closed', () => app.quit());
