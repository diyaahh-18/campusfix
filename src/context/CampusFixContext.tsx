import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEMO_USERS } from '../constants/campus';
import {
  assignIssueRecord,
  createIssueRecord,
  isSupabaseConfigured,
  loadSavedUser,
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
  loginAsUser: (userId: string) => void;
  logout: () => void;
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
    const loadedStore = loadStore();
    const savedUser = loadSavedUser();
    setStore(loadedStore);
    setCurrentUser(savedUser);
    setIsLoading(false);
  }, []);

  const loginAsUser = useCallback((userId: string) => {
    const found = DEMO_USERS.find((u) => u.id === userId) ?? DEMO_USERS[0];
    setCurrentUser(found);
    saveCurrentUser(found);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    saveCurrentUser(null);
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
      if (!currentUser) throw new Error('Please select a demo account first.');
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
      if (!currentUser) throw new Error('Please select a demo account first.');
      const nextStore = assignIssueRecord(store, issueId, department, staffId, note, currentUser);
      setStore(nextStore);
    },
    [currentUser, store]
  );

  const overridePriority = useCallback(
    async (issueId: string, level: PriorityLevel, justification: string) => {
      if (!currentUser) throw new Error('Please select a demo account first.');
      const nextStore = overrideIssuePriorityRecord(store, issueId, level, justification, currentUser);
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
