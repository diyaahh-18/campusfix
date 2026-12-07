import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEMO_USERS } from '../constants/campus';
import {
  restoreAuthSession,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  SignUpParams,
} from '../services/authService';
import {
  assignIssueRecord,
  createIssueRecord,
  isSupabaseConfigured,
  loadStore,
  overrideIssuePriorityRecord,
  PersistedStore,
  resetStoreToDemoSeed,
  saveCurrentUser,
  updateIssueStatusRecord,
} from '../services/dataService';
import {
  DepartmentName,
  Issue,
  IssueStatus,
  IssueUpdate,
  NewIssueInput,
  PriorityLevel,
  User,
} from '../types/campusfix';

interface CampusFixContextValue {
  currentUser: User | null;
  issues: Issue[];
  updates: IssueUpdate[];
  isLoading: boolean;
  isDemoMode: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (params: SignUpParams) => Promise<{
    user: User | null;
    requiresEmailConfirmation: boolean;
  }>;
  loginAsUser: (userId: string) => void;
  logout: () => Promise<void>;
  submitIssue: (input: NewIssueInput) => Promise<Issue>;
  updateIssueStatus: (issueId: string, status: IssueStatus, note: string) => Promise<void>;
  assignIssue: (
    issueId: string,
    department: DepartmentName,
    staffId: string | undefined,
    note: string
  ) => Promise<void>;
  overridePriority: (issueId: string, level: PriorityLevel, justification: string) => Promise<void>;
  resetDemoData: () => void;
}

const CampusFixContext = createContext<CampusFixContextValue | undefined>(undefined);

export const CampusFixProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<PersistedStore>({ issues: [], updates: [] });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isDemoMode = !isSupabaseConfigured();

  useEffect(() => {
    let active = true;
    const init = async () => {
      const loadedStore = loadStore();
      const restoredUser = await restoreAuthSession();
      if (!active) return;
      setStore(loadedStore);
      setCurrentUser(restoredUser);
      setIsLoading(false);
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const user = await signInWithEmail(email, password);
    setCurrentUser(user);
    return user;
  }, []);

  const signUp = useCallback(async (params: SignUpParams) => {
    const result = await signUpWithEmail(params);
    if (result.user) {
      setCurrentUser(result.user);
    }
    return result;
  }, []);

  const loginAsUser = useCallback((userId: string) => {
    const found = DEMO_USERS.find((u) => u.id === userId) ?? DEMO_USERS[0];
    setCurrentUser(found);
    saveCurrentUser(found);
  }, []);

  const logout = useCallback(async () => {
    await signOutUser();
    setCurrentUser(null);
  }, []);

  const submitIssue = useCallback(
    async (input: NewIssueInput): Promise<Issue> => {
      const actor = currentUser ?? DEMO_USERS[0];
      const { store: nextStore, createdIssue } = createIssueRecord(store, input, actor);
      setStore(nextStore);
      return createdIssue;
    },
    [currentUser, store]
  );

  const updateIssueStatus = useCallback(
    async (issueId: string, status: IssueStatus, note: string) => {
      if (!currentUser) throw new Error('Please sign in first to update complaint status.');
      const nextStore = updateIssueStatusRecord(store, issueId, status, note, currentUser);
      setStore(nextStore);
    },
    [currentUser, store]
  );

  const assignIssue = useCallback(
    async (
      issueId: string,
      department: DepartmentName,
      staffId: string | undefined,
      note: string
    ) => {
      if (!currentUser) throw new Error('Please sign in as an Administrator first.');
      const nextStore = assignIssueRecord(store, issueId, department, staffId, note, currentUser);
      setStore(nextStore);
    },
    [currentUser, store]
  );

  const overridePriority = useCallback(
    async (issueId: string, level: PriorityLevel, justification: string) => {
      if (!currentUser) throw new Error('Please sign in as an Administrator first.');
      const nextStore = overrideIssuePriorityRecord(
        store,
        issueId,
        level,
        justification,
        currentUser
      );
      setStore(nextStore);
    },
    [currentUser, store]
  );

  const resetDemoData = useCallback(() => {
    const fresh = resetStoreToDemoSeed();
    setStore(fresh);
  }, []);

  return (
    <CampusFixContext.Provider
      value={{
        currentUser,
        issues: store.issues,
        updates: store.updates,
        isLoading,
        isDemoMode,
        signIn,
        signUp,
        loginAsUser,
        logout,
        submitIssue,
        updateIssueStatus,
        assignIssue,
        overridePriority,
        resetDemoData,
      }}
    >
      {children}
    </CampusFixContext.Provider>
  );
};

export function useCampusFix(): CampusFixContextValue {
  const ctx = useContext(CampusFixContext);
  if (!ctx) {
    throw new Error('useCampusFix must be used within a CampusFixProvider');
  }
  return ctx;
}
