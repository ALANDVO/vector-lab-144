/**
 * Sample Electron renderer process app
 */

import { ipcRenderer } from 'electron';
import { webContents } from 'electron';

/**
 * Sends a message to the main process
 * @param channel The communication channel
 * @param data The data to send
 */
export function sendToMain(channel: string, data: string): void {
  ipcRenderer.send(channel, data);
}

/**
 * Receives a message from the main process
 * @param channel The communication channel
 * @param listener The message listener
 */
export function receiveFromMain(channel: string, listener: (event: Event, ...args: any[]) => void): void {
  ipcRenderer.on(channel, listener);
}

/**
 * Focus the current window
 */
export function focusWindow(): void {
  webContents.focus();
}

/**
 * Reload the current page
 */
export function reloadPage(): void {
  webContents.reload();
}

/**
 * Send a message and get a response
 */
export async function sendSync(channel: string, data: string): string {
  return ipcRenderer.sendSync(channel, data);
}

export class RendererBridge {
  private webContents: Electron.WebContents;

  constructor() {
    this.webContents = webContents.getFocusedWebContents();
  }

  send(channel: string, ...args: any[]): void {
    this.webContents.send(channel, ...args);
  }
}
