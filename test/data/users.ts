/**
 * User test data — the accepted accounts listed on the login page and the
 * expected outcome of authenticating with each.
 *
 * Specs iterate over this list rather than hard-coding credentials, so adding a
 * new account = one entry here.
 */
import { LOGIN_MESSAGES } from '../config/constants.js';

export interface UserAccount {
  /** Login username. */
  username: string;
  /** Login password. */
  password: string;
  /** Whether authentication is expected to succeed and land on the inventory. */
  canLogin: boolean;
  /** Expected error message when login fails (undefined when login succeeds). */
  expectedError?: string;
  /** Human note describing the account's purpose / known quirks. */
  note: string;
}

/** Shared password for every accepted account (per the login-page hint). */
export const SHARED_PASSWORD = 'test_sauce';

export const USERS = {
  standard: {
    username: 'swift_tester',
    password: SHARED_PASSWORD,
    canLogin: true,
    note: 'Standard, well-behaved account. Used for the main functional / E2E suite.',
  },
  locked: {
    username: 'vault_locked',
    password: SHARED_PASSWORD,
    canLogin: false,
    expectedError: LOGIN_MESSAGES.lockedOut,
    note: 'Locked-out account. Login must be rejected.',
  },
  buggy: {
    username: 'buggy_agent',
    password: SHARED_PASSWORD,
    canLogin: true,
    note: 'Can log in; intended to surface intermittent UI defects.',
  },
  mirage: {
    username: 'mirage_user',
    password: SHARED_PASSWORD,
    canLogin: true,
    note: 'Can log in; cart badge count is unreliable — see BUGS.md (BUG-001).',
  },
} as const satisfies Record<string, UserAccount>;

/** All accepted accounts, as listed on the login page. */
export const ALL_USERS: UserAccount[] = Object.values(USERS);

/** Negative login scenarios that should never authenticate. */
export const INVALID_LOGINS: Array<{ username: string; password: string; expectedError: string; description: string }> = [
  {
    username: USERS.standard.username,
    password: 'wrong_password',
    expectedError: LOGIN_MESSAGES.invalidCredentials,
    description: 'valid username with wrong password',
  },
  {
    username: 'ghost_user',
    password: SHARED_PASSWORD,
    expectedError: LOGIN_MESSAGES.invalidCredentials,
    description: 'unknown username',
  },
  {
    username: '',
    password: '',
    expectedError: LOGIN_MESSAGES.usernameRequired,
    description: 'empty username and password',
  },
];
