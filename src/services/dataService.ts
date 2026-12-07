import { DEMO_USERS } from '../constants/campus';
import { buildSeedData } from '../data/seedData';
import { detectPotentialDuplicates } from '../engine/duplicateDetector';
import { calculatePriority } from '../engine/priorityEngine';
import {
  DepartmentName,
  Issue,
  IssueStatus,
  IssueUpdate,
  NewIssueInput,
  PriorityLevel,
  User,
} from '../types/campusfix';
import { generateComplaintId, isSafeImageUrl, sanitizeText } from '../utils/formatters';

const STORAGE_KEYS = {
  ISSUES: 'campusfix_issues_v1',
  UPDATES: 'campusfix_updates_v1',
  CURRENT_USER: 'campusfix_current_user_v1',
  SEED_VERSION: 'campusfix_seed_version_v1',
} as const;

const CURRENT_SEED_VERSION = '2026-12-v1';

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  return Boolean(url && key && url.startsWith('http') && key.length > 10);
}

export interface PersistedStore {
  issues: Issue[];
  updates: IssueUpdate[];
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

let memoryFallbackStore: PersistedStore | null = null;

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
      const parsedIssues = JSON.parse(rawIssues) as Issue[];
      const parsedUpdates = JSON.parse(rawUpdates) as IssueUpdate[];
      if (
        Array.isArray(parsedIssues) &&
        Array.isArray(parsedUpdates) &&
        parsedIssues.every((i) => i && typeof i.id === 'string' && typeof i.title === 'string')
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
    const parsed = JSON.parse(raw) as User;
    const matched = DEMO_USERS.find((u) => u.id === parsed.id);
    return matched ?? parsed;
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

export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateNewIssueInput(input: NewIssueInput): void {
  if (!input.title || sanitizeText(input.title).length < 5) {
    throw new ValidationError('Issue title must be at least 5 characters.');
  }
  if (!input.description || sanitizeText(input.description).length < 15) {
    throw new ValidationError('Detailed description must be at least 15 characters.');
  }
  if (!input.location) {
    throw new ValidationError('Please select a campus building or location.');
  }
  if (!Number.isFinite(input.peopleAffected) || input.peopleAffected < 1 || input.peopleAffected > 5000) {
    throw new ValidationError('Estimated people affected must be between 1 and 5000.');
  }
  if (input.attachment) {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(input.attachment.fileType)) {
      throw new ValidationError('Attachment must be a JPG, PNG, or WEBP image.');
    }
    if (input.attachment.fileSize <= 0 || input.attachment.fileSize > 2 * 1024 * 1024) {
      throw new ValidationError('Attachment size must be 2 MB or less.');
    }
    if (!isSafeImageUrl(input.attachment.fileUrl)) {
      throw new ValidationError('Attachment URL must be a valid image Data URL or HTTPS link.');
    }
  }
}

export function createIssueRecord(
  store: PersistedStore,
  input: NewIssueInput,
  actor: User
): { store: PersistedStore; createdIssue: Issue } {
  validateNewIssueInput(input);

  const similarMatches = detectPotentialDuplicates(
    {
      title: input.title,
      description: input.description,
      category: input.category,
      location: input.location,
    },
    store.issues
  );

  const calc = calculatePriority({
    title: sanitizeText(input.title),
    description: sanitizeText(input.description),
    category: input.category,
    location: input.location,
    severity: input.severity,
    urgency: input.urgency,
    peopleAffected: Math.round(input.peopleAffected),
    operationalImpact: input.operationalImpact,
    recurrence: input.recurrence,
    immediateSafetyThreat: input.immediateSafetyThreat,
    unresolvedSimilarCount: similarMatches.length,
  });

  const nowIso = new Date().toISOString();
  const issueId = `iss-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const complaintId = generateComplaintId(store.issues.length);

  // Auto-match primary department staff if available for smoother demo workflow
  const defaultDeptStaff = DEMO_USERS.find(
    (u) => u.role === 'staff' && u.department === calc.recommendedDepartment
  );

  const createdIssue: Issue = {
    id: issueId,
    complaintId,
    title: sanitizeText(input.title),
    description: sanitizeText(input.description),
    category: input.category,
    location: input.location,
    specificArea: input.specificArea ? sanitizeText(input.specificArea) : undefined,
    severity: input.severity,
    urgency: input.urgency,
    peopleAffected: Math.round(input.peopleAffected),
    operationalImpact: input.operationalImpact,
    recurrence: input.recurrence,
    immediateSafetyThreat: input.immediateSafetyThreat,
    priorityScore: calc.score,
    priorityLevel: calc.level,
    safetyOverride: calc.safetyOverride,
    priorityFactors: calc.factors,
    priorityExplanation: calc.explanation,
    suggestedResponseSla: calc.suggestedResponseSla,
    recommendedDepartment: calc.recommendedDepartment,
    assignedDepartment: calc.recommendedDepartment,
    assignedStaffId: defaultDeptStaff?.id,
    assignedStaffName: defaultDeptStaff?.name,
    status: 'Submitted',
    reportedById: actor.id,
    reportedByName: actor.name,
    reportedByRole: actor.role,
    attachment: input.attachment
      ? {
          id: `att-${Date.now()}`,
          issueId,
          fileUrl: input.attachment.fileUrl,
          fileName: sanitizeText(input.attachment.fileName),
          fileType: input.attachment.fileType,
          fileSize: input.attachment.fileSize,
          createdAt: nowIso,
        }
      : undefined,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const initialUpdate: IssueUpdate = {
    id: `${issueId}-upd-1`,
    issueId,
    previousStatus: null,
    newStatus: 'Submitted',
    updateNote: `Submitted by ${actor.name}. Smart engine classified as ${calc.level} (${calc.score}/100) and recommended ${calc.recommendedDepartment}.`,
    updatedBy: actor.id,
    updatedByName: actor.name,
    updatedByRole: actor.role,
    createdAt: nowIso,
  };

  const nextStore: PersistedStore = {
    issues: [createdIssue, ...store.issues],
    updates: [...store.updates, initialUpdate],
  };

  saveStore(nextStore);
  return { store: nextStore, createdIssue };
}

export function canUserModifyIssueStatus(user: User, issue: Issue, targetStatus: IssueStatus): boolean {
  if (user.role === 'admin') return true;
  if (user.role === 'staff') {
    if (user.department !== issue.assignedDepartment) return false;
    return targetStatus === 'Under Review' || targetStatus === 'In Progress' || targetStatus === 'Resolved';
  }
  if (user.role === 'student' || user.role === 'faculty') {
    // Reporters may only reopen their own resolved complaints
    return issue.reportedById === user.id && issue.status === 'Resolved' && targetStatus === 'Reopened';
  }
  return false;
}

export function updateIssueStatusRecord(
  store: PersistedStore,
  issueId: string,
  newStatus: IssueStatus,
  note: string,
  actor: User
): PersistedStore {
  const issue = store.issues.find((i) => i.id === issueId);
  if (!issue) throw new ValidationError('Complaint not found.');

  if (!canUserModifyIssueStatus(actor, issue, newStatus)) {
    throw new AuthorizationError(
      `Role "${actor.role}" is not authorized to change this complaint to "${newStatus}".`
    );
  }

  const cleanNote = sanitizeText(note);
  if (!cleanNote || cleanNote.length < 4) {
    throw new ValidationError('Please provide a brief status update or resolution note (min 4 characters).');
  }

  const nowIso = new Date().toISOString();
  const updatedIssue: Issue = {
    ...issue,
    status: newStatus,
    updatedAt: nowIso,
    resolvedAt: newStatus === 'Resolved' ? nowIso : newStatus === 'Reopened' ? undefined : issue.resolvedAt,
  };

  const updateRecord: IssueUpdate = {
    id: `${issueId}-upd-${Date.now()}`,
    issueId,
    previousStatus: issue.status,
    newStatus,
    updateNote: cleanNote,
    updatedBy: actor.id,
    updatedByName: actor.name,
    updatedByRole: actor.role,
    createdAt: nowIso,
  };

  const nextStore: PersistedStore = {
    issues: store.issues.map((i) => (i.id === issueId ? updatedIssue : i)),
    updates: [...store.updates, updateRecord],
  };

  saveStore(nextStore);
  return nextStore;
}

export function assignIssueRecord(
  store: PersistedStore,
  issueId: string,
  department: DepartmentName,
  staffId: string | undefined,
  note: string,
  actor: User
): PersistedStore {
  if (actor.role !== 'admin') {
    throw new AuthorizationError('Only Campus Administrators can reassign departments or staff.');
  }
  const issue = store.issues.find((i) => i.id === issueId);
  if (!issue) throw new ValidationError('Complaint not found.');

  const staffUser = staffId ? DEMO_USERS.find((u) => u.id === staffId) : undefined;
  const nowIso = new Date().toISOString();
  const nextStatus: IssueStatus =
    issue.status === 'Submitted' || issue.status === 'Under Review' ? 'Assigned' : issue.status;

  const updatedIssue: Issue = {
    ...issue,
    assignedDepartment: department,
    assignedStaffId: staffUser?.id,
    assignedStaffName: staffUser?.name,
    status: nextStatus,
    updatedAt: nowIso,
  };

  const cleanNote =
    sanitizeText(note) ||
    `Assigned to ${department}${staffUser ? ` (${staffUser.name})` : ''}.`;

  const updateRecord: IssueUpdate = {
    id: `${issueId}-upd-${Date.now()}`,
    issueId,
    previousStatus: issue.status,
    newStatus: nextStatus,
    updateNote: cleanNote,
    updatedBy: actor.id,
    updatedByName: actor.name,
    updatedByRole: actor.role,
    createdAt: nowIso,
  };

  const nextStore: PersistedStore = {
    issues: store.issues.map((i) => (i.id === issueId ? updatedIssue : i)),
    updates: [...store.updates, updateRecord],
  };

  saveStore(nextStore);
  return nextStore;
}

export function overrideIssuePriorityRecord(
  store: PersistedStore,
  issueId: string,
  newLevel: PriorityLevel,
  justification: string,
  actor: User
): PersistedStore {
  if (actor.role !== 'admin') {
    throw new AuthorizationError('Only Campus Administrators can override complaint priority.');
  }
  const issue = store.issues.find((i) => i.id === issueId);
  if (!issue) throw new ValidationError('Complaint not found.');

  const cleanNote = sanitizeText(justification);
  if (cleanNote.length < 6) {
    throw new ValidationError('Please provide a clear justification for overriding priority.');
  }

  const nowIso = new Date().toISOString();
  const updatedIssue: Issue = {
    ...issue,
    priorityLevel: newLevel,
    updatedAt: nowIso,
  };

  const updateRecord: IssueUpdate = {
    id: `${issueId}-upd-${Date.now()}`,
    issueId,
    previousStatus: issue.status,
    newStatus: issue.status,
    updateNote: `Priority manually updated from ${issue.priorityLevel} to ${newLevel}. Reason: ${cleanNote}`,
    updatedBy: actor.id,
    updatedByName: actor.name,
    updatedByRole: actor.role,
    createdAt: nowIso,
  };

  const nextStore: PersistedStore = {
    issues: store.issues.map((i) => (i.id === issueId ? updatedIssue : i)),
    updates: [...store.updates, updateRecord],
  };

  saveStore(nextStore);
  return nextStore;
}
