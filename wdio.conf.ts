import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { env } from './test/config/env.js';
import { logger } from './test/utils/logger.js';

const SCREENSHOT_DIR = './errorShots';

const chromeArgs = [
  '--disable-gpu',
  '--no-sandbox',
  '--disable-dev-shm-usage',
  '--window-size=1440,900',
  '--disable-infobars',
  '--disable-notifications',
];

if (env.headless) {
  chromeArgs.push('--headless=new');
}

export const config: WebdriverIO.Config = {
  runner: 'local',
  tsConfigPath: './tsconfig.json',

  // Single source of truth for the app URL (test/config/env.ts).
  baseUrl: env.baseUrl,

  specs: ['./test/specs/**/*.spec.ts'],

  // bugs.spec.ts asserts correct behaviour for known-open defects, so it is
  // expected to FAIL. It is excluded from the default green suite and run
  // explicitly via `npm run test:bugs` (RUN_BUGS=true).
  exclude: process.env.RUN_BUGS === 'true' ? [] : ['./test/specs/bugs.spec.ts'],

  // Resiliency: specs are isolated and side-effect free, so they can run in
  // parallel across workers. Tune with MAX_INSTANCES.
  maxInstances: env.maxInstances,

  capabilities: [
    {
      browserName: 'chrome',
      'goog:chromeOptions': { args: chromeArgs },
      acceptInsecureCerts: true,
    },
  ],

  logLevel: 'warn',
  bail: 0,
  waitforTimeout: env.timeouts.element,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,

  framework: 'mocha',
  reporters: ['spec'],

  mochaOpts: {
    ui: 'bdd',
    timeout: env.timeouts.test,
  },

  // ----------------------------- Hooks -------------------------------------
  before: function () {
    // Disable implicit waits — the framework uses explicit, intent-revealing waits.
    browser.setTimeout({ implicit: 0 });
  },

  beforeTest: function (test) {
    logger.info(`▶  ${test.parent} › ${test.title}`);
  },

  afterTest: async function (test, _context, { passed, error }) {
    if (passed) {
      logger.info(`✔  ${test.title}`);
      return;
    }
    logger.error(`✖  ${test.title}${error ? ` — ${error.message}` : ''}`);
    // Robustness: persist a screenshot to disk on failure for triage.
    try {
      mkdirSync(SCREENSHOT_DIR, { recursive: true });
      const safeName = test.title.replace(/[^a-z0-9]+/gi, '_').slice(0, 80);
      const file = join(SCREENSHOT_DIR, `${safeName}-${Date.now()}.png`);
      await browser.saveScreenshot(file);
      logger.warn(`   screenshot saved → ${file}`);
    } catch {
      /* screenshot is best-effort */
    }
  },
} as WebdriverIO.Config;
