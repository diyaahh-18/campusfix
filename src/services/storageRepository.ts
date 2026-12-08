import { DEMO_USERS } from '../constants/campus';
import { buildSeedData } from '../data/seedData';
import { Issue, IssueUpdate, User } from '../types/campusfix';

const STORAGE_KEYS = {
  ISSUES: 'campusfix_issues_v1',
  UPDATES: 'campusfix_updates_v1',
  CURRENT_USER: 'campusfix_current_user_v1',
  SEED_VERSION: 'campusfix_seed_version_v1',
} as const;

const CURRENT_SEED_VERSION = '2026-12-v1';

export interface PersistedStore {
  issues: Issue[];
  updates: IssueUpdate[];
}

export function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

let memoryFallbackStore: PersistedStore | null = null;

function isValidIssueRecord(item: unknown): item is Issue {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    !Object.prototype.hasOwnProperty.call(candidate, '__proto__') &&
    typeof candidate.id === 'string' &&
    typeof candidate.complaintId === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.priorityScore === 'number'
  );
}

function isValidUpdateRecord(item: unknown): item is IssueUpdate {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.issueId === 'string' &&
    typeof candidate.newStatus === 'string'
  );
}

export function loadStore(): PersistedStore {
  const storage = getSafeStorage();
  if (!storage) {
    if (!memoryFallbackStore) {
      memoryFallbackStore = buildSeedData();
    }
    return memoryFallbackStore;
  }

  try {
    const version = storage.getItem(STORAGE_KEYS.SEED_VERSION);
    const rawIssues = storage.getItem(STORAGE_KEYS.ISSUES);
    const rawUpdates = storage.getItem(STORAGE_KEYS.UPDATES);

    if (version === CURRENT_SEED_VERSION && rawIssues && rawUpdates) {
      const parsedIssues = JSON.parse(rawIssues) as unknown;
      const parsedUpdates = JSON.parse(rawUpdates) as unknown;
      if (
        Array.isArray(parsedIssues) &&
        Array.isArray(parsedUpdates) &&
        parsedIssues.every(isValidIssueRecord) &&
        parsedUpdates.every(isValidUpdateRecord)
      ) {
        return { issues: parsedIssues, updates: parsedUpdates };
      }
    }
  } catch {
    // Corrupted local storage falls back cleanly to fresh seed data
  }

  const seeded = buildSeedData();
  saveStore(seeded);
  return seeded;
}

export function saveStore(store: PersistedStore): void {
  const storage = getSafeStorage();
  if (!storage) {
    memoryFallbackStore = store;
    return;
  }
  try {
    storage.setItem(STORAGE_KEYS.SEED_VERSION, CURRENT_SEED_VERSION);
    storage.setItem(STORAGE_KEYS.ISSUES, JSON.stringify(store.issues));
    storage.setItem(STORAGE_KEYS.UPDATES, JSON.stringify(store.updates));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetStoreToDemoSeed(): PersistedStore {
  const seeded = buildSeedData();
  saveStore(seeded);
  return seeded;
}

export function loadSavedUser(): User | null {
  const storage = getSafeStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<User>;
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.role !== 'string') {
      return null;
    }
    const matched = DEMO_USERS.find((u) => u.id === parsed.id);
    return matched ?? (parsed as User);
  } catch {
    return null;
  }
}

export function saveCurrentUser(user: User | null): void {
  const storage = getSafeStorage();
  if (!storage) return;
  if (!user) {
    storage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return;
  }
  storage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
}
