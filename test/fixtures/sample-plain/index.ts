/**
 * Plain TypeScript app with no Electron
 */

export interface Config {
  host: string;
  port: number;
}

/**
 * Connect to a service
 * @param config Connection configuration
 * @returns Connection status
 */
export function connect(config: Config): boolean {
  return true;
}

/**
 * Disconnect from a service
 */
export function disconnect(): void {
  // no-op
}
