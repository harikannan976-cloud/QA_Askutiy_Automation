/**
 * Environment configuration — the SINGLE source of truth for anything that may
 * change between environments (URL, timeouts, browser mode).
 *
 * Every value is overridable via an environment variable so the same code runs
 * locally, in CI, and against different deployments without edits. Defaults live
 * here and ONLY here — they are intentionally not duplicated anywhere else in the
 * project (see the "no hard-coded values" principle in the README).
 */

function num(envVar: string | undefined, fallback: number): number {
  const parsed = Number(envVar);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function bool(envVar: string | undefined, fallback = false): boolean {
  if (envVar === undefined) return fallback;
  return envVar.toLowerCase() === 'true';
}

export const env = {
  /** Application under test. Override with BASE_URL. */
  baseUrl: process.env.BASE_URL ?? 'https://qa-task--oyettijon.replit.app',

  /** Run Chrome headless (CI default). Override with HEADLESS=true|false. */
  headless: bool(process.env.HEADLESS, false),

  /** Verbose framework logging. Override with DEBUG=true. */
  debug: bool(process.env.DEBUG, false),

  /** Parallel spec workers. Override with MAX_INSTANCES. */
  maxInstances: num(process.env.MAX_INSTANCES, 5),

  timeouts: {
    /** Default explicit wait used by waitForDisplayed/clickable helpers. */
    element: num(process.env.ELEMENT_TIMEOUT, 15000),
    /** Per-test (Mocha) timeout. */
    test: num(process.env.TEST_TIMEOUT, 120000),
    /** Short settle pause for SPA re-renders after a state change. */
    animation: num(process.env.ANIMATION_TIMEOUT, 500),
  },
} as const;
