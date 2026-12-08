import type { SupabaseClient } from '@supabase/supabase-js';
import { DEMO_USERS } from '../constants/campus';
import { DepartmentName, User, UserRole } from '../types/campusfix';
import { sanitizeText } from '../utils/formatters';
import { withTimeout } from '../utils/async';
import { isSupabaseConfigured, loadSavedUser, saveCurrentUser } from './dataService';

const LOCAL_ACCOUNTS_KEY = 'campusfix_accounts_v1';

interface StoredLocalAccount {
  user: User;
  passwordHash: string;
}

let cachedClient: SupabaseClient | null | undefined;

export async function getSupabaseClient(): Promise<SupabaseClient | null> {
  if (cachedClient !== undefined) return cachedClient;
  if (!isSupabaseConfigured()) {
    cachedClient = null;
    return null;
  }
  const { createClient } = await import('@supabase/supabase-js');
  const url = import.meta.env.VITE_SUPABASE_URL as string;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string;
  cachedClient = createClient(url, key);
  return cachedClient;
}

export async function hashPassword(password: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const data = new TextEncoder().encode(password);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below if Web Crypto subtle is unavailable in test context
  }
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `fallback-${Math.abs(hash)}`;
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

let memoryAccounts: StoredLocalAccount[] = [];

function loadLocalAccounts(): StoredLocalAccount[] {
  const storage = getSafeStorage();
  if (!storage) return memoryAccounts;
  try {
    const raw = storage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredLocalAccount[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: StoredLocalAccount[]): void {
  const storage = getSafeStorage();
  if (!storage) {
    memoryAccounts = accounts;
    return;
  }
  storage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

export interface SignUpParams {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  department?: DepartmentName;
  designation?: string;
}

export async function signUpWithEmail(params: SignUpParams): Promise<{
  user: User | null;
  requiresEmailConfirmation: boolean;
}> {
  const cleanName = sanitizeText(params.name);
  const cleanEmail = params.email.trim().toLowerCase();
  const cleanDesignation = params.designation ? sanitizeText(params.designation) : undefined;

  if (cleanName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (params.password.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const supabase = await getSupabaseClient();
  if (supabase) {
    const { data, error } = await withTimeout(
      supabase.auth.signUp({
        email: cleanEmail,
        password: params.password,
        options: {
          data: {
            name: cleanName,
            role: params.role,
            department: params.role === 'staff' ? params.department : undefined,
            designation: cleanDesignation,
          },
        },
      }),
      10000,
      'Sign-up timed out. Please check your internet connection and try again.'
    );
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Account creation failed.');

    const createdUser: User = {
      id: data.user.id,
      name: cleanName,
      email: cleanEmail,
      role: params.role,
      department: params.role === 'staff' ? params.department : undefined,
      designation: cleanDesignation,
      createdAt: data.user.created_at ?? new Date().toISOString(),
    };

    if (!data.session) {
      return { user: null, requiresEmailConfirmation: true };
    }

    // Attempt profile insert when session is active
    await supabase.from('users').upsert({
      id: createdUser.id,
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
      department: createdUser.department ?? null,
    });

    saveCurrentUser(createdUser);
    return { user: createdUser, requiresEmailConfirmation: false };
  }

  // Local Account Store fallback (when Supabase env vars are not configured)
  const accounts = loadLocalAccounts();
  if (
    accounts.some((a) => a.user.email.toLowerCase() === cleanEmail) ||
    DEMO_USERS.some((u) => u.email.toLowerCase() === cleanEmail)
  ) {
    throw new Error('An account with this email already exists. Please sign in instead.');
  }

  const passwordHash = await hashPassword(params.password);
  const newUser: User = {
    id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    email: cleanEmail,
    role: params.role,
    department: params.role === 'staff' ? params.department : undefined,
    designation: cleanDesignation || `${params.role.toUpperCase()} Member`,
    createdAt: new Date().toISOString(),
  };

  saveLocalAccounts([...accounts, { user: newUser, passwordHash }]);
  saveCurrentUser(newUser);
  return { user: newUser, requiresEmailConfirmation: false };
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both email and password.');
  }

  const supabase = await getSupabaseClient();
  if (supabase) {
    const { data, error } = await withTimeout(
      supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      }),
      10000,
      'Sign-in timed out. Please check your internet connection and try again.'
    );
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Sign-in failed.');

    const meta = data.user.user_metadata as Partial<User> | undefined;
    const { data: profile } = await supabase
      .from('users')
      .select('id, name, email, role, department, created_at')
      .eq('id', data.user.id)
      .maybeSingle();

    const loggedInUser: User = {
      id: data.user.id,
      name: profile?.name ?? meta?.name ?? cleanEmail.split('@')[0],
      email: data.user.email ?? cleanEmail,
      role: (profile?.role as UserRole) ?? meta?.role ?? 'student',
      department: (profile?.department as DepartmentName) ?? meta?.department,
      designation: meta?.designation,
      createdAt: profile?.created_at ?? data.user.created_at ?? new Date().toISOString(),
    };
    saveCurrentUser(loggedInUser);
    return loggedInUser;
  }

  // Local Account Store check
  const accounts = loadLocalAccounts();
  const matchedAccount = accounts.find((a) => a.user.email.toLowerCase() === cleanEmail);
  if (matchedAccount) {
    const candidateHash = await hashPassword(password);
    if (candidateHash !== matchedAccount.passwordHash) {
      throw new Error('Incorrect password. Please try again.');
    }
    saveCurrentUser(matchedAccount.user);
    return matchedAccount.user;
  }

  throw new Error(
    'No registered account found for that email. Click "Create Account" to register, or use a quick campus account below.'
  );
}

export async function restoreAuthSession(): Promise<User | null> {
  const supabase = await getSupabaseClient();
  if (supabase) {
    try {
      const { data } = await withTimeout(supabase.auth.getSession(), 8000);
      if (data.session?.user) {
        const authUser = data.session.user;
        const meta = authUser.user_metadata as Partial<User> | undefined;
        const restored: User = {
          id: authUser.id,
          name: meta?.name ?? authUser.email?.split('@')[0] ?? 'User',
          email: authUser.email ?? '',
          role: meta?.role ?? 'student',
          department: meta?.department,
          designation: meta?.designation,
          createdAt: authUser.created_at ?? new Date().toISOString(),
        };
        saveCurrentUser(restored);
        return restored;
      }
      return null;
    } catch {
      return loadSavedUser();
    }
  }

  return loadSavedUser();
}

export async function signOutUser(): Promise<void> {
  const supabase = await getSupabaseClient();
  if (supabase) {
    await withTimeout(supabase.auth.signOut(), 6000).catch(() => undefined);
  }
  saveCurrentUser(null);
}
