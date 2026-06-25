/**
 * Lightweight, dependency-free logger used across the framework.
 *
 * Keeping logging behind a single module means the output format (timestamps,
 * level tags, colours) can be changed in one place, and tests/page objects do
 * not litter the code with raw `console.log` calls.
 */

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

const COLORS: Record<LogLevel, string> = {
  INFO: '\x1b[36m', // cyan
  WARN: '\x1b[33m', // yellow
  ERROR: '\x1b[31m', // red
  DEBUG: '\x1b[90m', // grey
};
const RESET = '\x1b[0m';

const DEBUG_ENABLED = process.env.DEBUG === 'true';

function timestamp(): string {
  return new Date().toISOString().split('T')[1].replace('Z', '');
}

function write(level: LogLevel, message: string): void {
  const line = `${COLORS[level]}[${timestamp()}] [${level}]${RESET} ${message}`;
  // eslint-disable-next-line no-console
  console.log(line);
}

export const logger = {
  info: (message: string): void => write('INFO', message),
  warn: (message: string): void => write('WARN', message),
  error: (message: string): void => write('ERROR', message),
  debug: (message: string): void => {
    if (DEBUG_ENABLED) write('DEBUG', message);
  },
  /** Visually separate logical sections in the console output. */
  step: (message: string): void => write('INFO', `── ${message}`),
};
