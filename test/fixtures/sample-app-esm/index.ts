/**
 * Sample Electron app main process using ESM default import
 */
import electron from 'electron';

export function createWindow(): Electron.BrowserWindow {
  return new electron.BrowserWindow({
    width: 800,
    height: 600,
  });
}

export function quitApp(): void {
  electron.app.quit();
}
