import React, { lazy } from 'react';

const RELOAD_STORAGE_PREFIX = 'jeevalink_module_reload_';
const RELOAD_COOLDOWN_MS = 15_000;

export function isDynamicImportError(error: unknown): boolean {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
      ? error
      : String(error ?? '');
  return (
    /Failed to fetch dynamically imported module/i.test(message) ||
    /Importing a module script failed/i.test(message) ||
    /Loading chunk [\w-]+ failed/i.test(message) ||
    /Loading CSS chunk [\w-]+ failed/i.test(message) ||
    /error loading dynamically imported module/i.test(message)
  );
}

export function shouldAttemptSingleReload(
  routeKey: string,
  nowMs: number,
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
): boolean {
  if (!storage) return false;
  try {
    const key = `${RELOAD_STORAGE_PREFIX}${routeKey}`;
    const raw = storage.getItem(key);
    if (raw) {
      const lastAttempt = Number(raw);
      if (Number.isFinite(lastAttempt) && nowMs - lastAttempt < RELOAD_COOLDOWN_MS) {
        return false;
      }
    }
    storage.setItem(key, String(nowMs));
    return true;
  } catch {
    return false;
  }
}

export async function loadWithRetry<T>(
  factory: () => Promise<T>,
  options?: {
    retries?: number;
    delayMs?: number;
    onTransientReload?: () => void;
    routeKey?: string;
    storage?: Pick<Storage, 'getItem' | 'setItem'> | null;
    nowMs?: () => number;
  }
): Promise<T> {
  const retries = options?.retries ?? 1;
  const delayMs = options?.delayMs ?? 350;
  let lastError: unknown;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await factory();
    } catch (err) {
      lastError = err;
      if (!isDynamicImportError(err) || attempt === retries) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  if (isDynamicImportError(lastError) && typeof window !== 'undefined') {
    const storage = options?.storage !== undefined ? options.storage : window.sessionStorage;
    const routeKey = options?.routeKey ?? window.location.pathname;
    const nowMs = options?.nowMs ? options.nowMs() : Date.now();
    if (shouldAttemptSingleReload(routeKey, nowMs, storage)) {
      if (options?.onTransientReload) {
        options.onTransientReload();
      } else {
        window.location.reload();
      }
      // Keep Suspense fallback visible while browser navigates/reloads
      return new Promise<T>(() => {});
    }
  }

  throw lastError;
}

export function lazyWithRetry<T extends React.ComponentType<Record<string, unknown>>>(
  factory: () => Promise<{ default: T }>
): React.LazyExoticComponent<T> {
  return lazy(() => loadWithRetry(factory));
}
