import type { AcademyProgressSnapshot } from '../utils/academyLogic';
import type { UserPreferences } from './preferencesService';

export interface LocalAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  createdAt: number;
  updatedAt: number;
  preferences: UserPreferences;
  academy: AcademyProgressSnapshot;
}

export interface AuthSession {
  accountId: string;
}

const ACCOUNTS_KEY = 'apexbioma.accounts.v1';
const SESSION_KEY = 'apexbioma.auth.session.v1';

function readAccounts(): LocalAccount[] {
  if (typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(ACCOUNTS_KEY);
  if (!raw) return [];
  const parsed = JSON.parse(raw) as LocalAccount[];
  if (!Array.isArray(parsed)) throw new Error('Saved account data is invalid.');
  return parsed;
}

function writeAccounts(accounts: LocalAccount[]): void {
  window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function bytesToHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  return bytesToHex(await crypto.subtle.digest('SHA-256', data));
}

function createSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return bytesToHex(bytes.buffer);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function signUpLocalAccount(input: {
  name: string;
  email: string;
  password: string;
  preferences: UserPreferences;
  academy: AcademyProgressSnapshot;
}): Promise<LocalAccount> {
  const name = input.name.trim();
  const email = normalizeEmail(input.email);

  if (name.length < 2) throw new Error('Enter a name with at least 2 characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  if (input.password.length < 8) throw new Error('Use at least 8 password characters.');

  const accounts = readAccounts();
  if (accounts.some((account) => account.email === email)) {
    throw new Error('An account with this email already exists.');
  }

  const passwordSalt = createSalt();
  const now = Date.now();
  const account: LocalAccount = {
    id: crypto.randomUUID ? crypto.randomUUID() : `account-${now}`,
    name,
    email,
    passwordHash: await hashPassword(input.password, passwordSalt),
    passwordSalt,
    createdAt: now,
    updatedAt: now,
    preferences: input.preferences,
    academy: input.academy,
  };

  writeAccounts([...accounts, account]);
  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ accountId: account.id }));
  return account;
}

export async function signInLocalAccount(input: {
  email: string;
  password: string;
}): Promise<LocalAccount> {
  const email = normalizeEmail(input.email);
  const accounts = readAccounts();
  const account = accounts.find((item) => item.email === email);
  if (!account) throw new Error('No account was found for this email.');

  const passwordHash = await hashPassword(input.password, account.passwordSalt);
  if (passwordHash !== account.passwordHash) throw new Error('The password is incorrect.');

  window.localStorage.setItem(SESSION_KEY, JSON.stringify({ accountId: account.id }));
  return account;
}

export function loadActiveLocalAccount(): LocalAccount | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    return readAccounts().find((account) => account.id === session.accountId) ?? null;
  } catch {
    return null;
  }
}

export function saveActiveAccountSnapshot(
  accountId: string,
  preferences: UserPreferences,
  academy: AcademyProgressSnapshot
): void {
  const accounts = readAccounts();
  const index = accounts.findIndex((account) => account.id === accountId);
  if (index === -1) return;
  accounts[index] = {
    ...accounts[index],
    preferences,
    academy,
    updatedAt: Date.now(),
  };
  writeAccounts(accounts);
}

export function signOutLocalAccount(): void {
  window.localStorage.removeItem(SESSION_KEY);
}
