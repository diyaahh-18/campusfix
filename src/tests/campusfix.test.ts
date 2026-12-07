import { describe, expect, it } from 'vitest';
import { DEMO_USERS } from '../constants/campus';
import { buildSeedData } from '../data/seedData';
import {
  computeDashboardMetrics,
  computeDepartmentWorkload,
  computeRecurringHotspots,
  filterIssues,
} from '../engine/analyticsEngine';
import { detectPotentialDuplicates } from '../engine/duplicateDetector';
import { calculatePriority, recommendDepartment } from '../engine/priorityEngine';
import {
  assignIssueRecord,
  AuthorizationError,
  createIssueRecord,
  loadStore,
  overrideIssuePriorityRecord,
  saveStore,
  updateIssueStatusRecord,
  ValidationError,
} from '../services/dataService';
import { signInWithEmail, signOutUser, signUpWithEmail } from '../services/authService';
import { IssueFilters } from '../types/campusfix';

const student = DEMO_USERS.find((u) => u.role === 'student')!;
const elecStaff = DEMO_USERS.find((u) => u.id === 'usr-staff-elec')!;
const plumbStaff = DEMO_USERS.find((u) => u.id === 'usr-staff-plumb')!;
const admin = DEMO_USERS.find((u) => u.role === 'admin')!;

const baseFilters: IssueFilters = {
  search: '',
  status: 'All',
  priority: 'All',
  category: 'All',
  department: 'All',
  location: 'All',
  dateRange: 'all',
};

describe('CampusFix Priority Calculation Engine', () => {
  it('calculates low priority for minor isolated issues', () => {
    const result = calculatePriority({
      title: 'Loose chair armrest in seminar hall',
      description: 'One chair in back row has a slightly loose plastic armrest.',
      category: 'Classroom & Furniture',
      location: 'Sports Complex',
      severity: 'Low',
      urgency: 'Low',
      peopleAffected: 1,
      operationalImpact: 'Minimal',
      recurrence: 'First Occurrence',
      immediateSafetyThreat: false,
    });
    expect(result.score).toBeLessThan(35);
    expect(result.level).toBe('Low');
    expect(result.safetyOverride).toBe(false);
    expect(result.recommendedDepartment).toBe('Infrastructure Department');
  });

  it('calculates high/critical priority for high-impact multi-student issues', () => {
    const result = calculatePriority({
      title: 'Internet outage across Computer Science Lab',
      description: 'Core switch offline disrupting practical classes for 60 students.',
      category: 'Internet & IT',
      location: 'Computer Science Lab Wing',
      severity: 'High',
      urgency: 'Immediate',
      peopleAffected: 60,
      operationalImpact: 'Severe',
      recurrence: 'Frequent',
      immediateSafetyThreat: false,
    });
    expect(result.score).toBeGreaterThanOrEqual(60);
    expect(['High', 'Critical']).toContain(result.level);
    expect(result.recommendedDepartment).toBe('IT Department');
    expect(result.explanation).toContain('IT Department');
  });

  it('enforces Critical Safety Override regardless of low crowd/urgency', () => {
    const result = calculatePriority({
      title: 'Exposed live wire behind corridor water cooler',
      description: 'Bare live copper wire touching wet metal frame near staircase.',
      category: 'Electrical',
      location: 'Sports Complex',
      severity: 'Low',
      urgency: 'Low',
      peopleAffected: 2,
      operationalImpact: 'Minimal',
      recurrence: 'First Occurrence',
      immediateSafetyThreat: true,
    });
    expect(result.safetyOverride).toBe(true);
    expect(result.level).toBe('Critical');
    expect(result.explanation).toContain('Safety Override');
  });

  it('recommends correct departments across all 7 categories', () => {
    expect(recommendDepartment('Electrical')).toBe('Electrical Department');
    expect(recommendDepartment('Plumbing & Water')).toBe('Plumbing Department');
    expect(recommendDepartment('Internet & IT')).toBe('IT Department');
    expect(recommendDepartment('Classroom & Furniture')).toBe('Infrastructure Department');
    expect(recommendDepartment('Laboratory Equipment')).toBe('Laboratory Maintenance');
    expect(recommendDepartment('Sanitation & Housekeeping')).toBe('Housekeeping Department');
    expect(recommendDepartment('Campus Safety & Lighting')).toBe('Campus Safety Department');
  });
});

describe('Duplicate & Recurring Detection', () => {
  it('flags similar unresolved complaints in the same building and category', () => {
    const { issues } = buildSeedData();
    const matches = detectPotentialDuplicates(
      {
        title: 'Electrical socket sparking near podium',
        description: 'Wall socket near smartboard podium is sparking in A104.',
        category: 'Electrical',
        location: 'Academic Block A',
      },
      issues
    );
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].issue.complaintId).toBe('CMP-2026-1001-EL');
    expect(matches[0].similarityScore).toBeGreaterThanOrEqual(55);
  });
});

describe('Complaint Submission, Validation, RBAC & Lifecycle', () => {
  it('rejects missing/short title, description, or invalid attachment', () => {
    const seed = buildSeedData();
    expect(() =>
      createIssueRecord(
        seed,
        {
          title: 'Bad',
          description: 'Too short',
          category: 'Electrical',
          location: 'Academic Block A',
          severity: 'Moderate',
          urgency: 'Medium',
          peopleAffected: 10,
          operationalImpact: 'Moderate',
          recurrence: 'First Occurrence',
          immediateSafetyThreat: false,
        },
        student
      )
    ).toThrow(ValidationError);

    expect(() =>
      createIssueRecord(
        seed,
        {
          title: 'Valid electrical socket issue',
          description: 'Detailed description explaining the issue clearly for staff.',
          category: 'Electrical',
          location: 'Academic Block A',
          severity: 'Moderate',
          urgency: 'Medium',
          peopleAffected: 10,
          operationalImpact: 'Moderate',
          recurrence: 'First Occurrence',
          immediateSafetyThreat: false,
          attachment: {
            fileUrl: 'data:text/plain;base64,abc',
            fileName: 'bad.txt',
            fileType: 'text/plain',
            fileSize: 500,
          },
        },
        student
      )
    ).toThrow(ValidationError);
  });

  it('creates complaint, updates status, and reflects in analytics', () => {
    const seed = buildSeedData();
    const initialMetrics = computeDashboardMetrics(seed.issues);

    const { store: afterCreate, createdIssue } = createIssueRecord(
      seed,
      {
        title: 'Broken laboratory centrifuge lid latch',
        description: 'Safety latch on centrifuge unit 2 fails to lock during spin cycle.',
        category: 'Laboratory Equipment',
        location: 'Physics & Chemistry Labs',
        severity: 'High',
        urgency: 'High',
        peopleAffected: 24,
        operationalImpact: 'Significant',
        recurrence: 'First Occurrence',
        immediateSafetyThreat: true,
      },
      student
    );

    expect(createdIssue.complaintId).toMatch(/^CMP-\d{4}-\d{4}-[A-Z0-9]{2}$/);
    expect(createdIssue.priorityLevel).toBe('Critical');
    expect(createdIssue.assignedDepartment).toBe('Laboratory Maintenance');
    expect(afterCreate.issues.length).toBe(seed.issues.length + 1);

    const afterMetrics = computeDashboardMetrics(afterCreate.issues);
    expect(afterMetrics.total).toBe(initialMetrics.total + 1);
    expect(afterMetrics.critical).toBe(initialMetrics.critical + 1);

    const afterAdminAssign = assignIssueRecord(
      afterCreate,
      createdIssue.id,
      'Laboratory Maintenance',
      'usr-staff-lab',
      'Assigned to lab specialist',
      admin
    );
    const assigned = afterAdminAssign.issues.find((i) => i.id === createdIssue.id)!;
    expect(assigned.status).toBe('Assigned');

    const afterResolve = updateIssueStatusRecord(
      afterAdminAssign,
      createdIssue.id,
      'Resolved',
      'Replaced safety interlock latch and tested RPM load.',
      admin
    );
    const resolved = afterResolve.issues.find((i) => i.id === createdIssue.id)!;
    expect(resolved.status).toBe('Resolved');
    expect(resolved.resolvedAt).toBeDefined();
  });

  it('blocks unauthorized role actions (student/wrong-dept staff)', () => {
    const seed = buildSeedData();
    const electricalIssue = seed.issues.find((i) => i.id === 'iss-001')!;

    expect(() =>
      overrideIssuePriorityRecord(seed, electricalIssue.id, 'Low', 'Testing override', student)
    ).toThrow(AuthorizationError);

    expect(() =>
      assignIssueRecord(seed, electricalIssue.id, 'IT Department', undefined, 'Reassign', elecStaff)
    ).toThrow(AuthorizationError);

    // Plumbing staff cannot update an Electrical issue
    expect(() =>
      updateIssueStatusRecord(seed, electricalIssue.id, 'Resolved', 'Attempted close', plumbStaff)
    ).toThrow(AuthorizationError);

    // Electrical staff CAN update an Electrical issue
    const updated = updateIssueStatusRecord(
      seed,
      electricalIssue.id,
      'Resolved',
      'Socket replaced and insulation tested.',
      elecStaff
    );
    expect(updated.issues.find((i) => i.id === electricalIssue.id)!.status).toBe('Resolved');
  });
});

describe('Filtering & Analytics Engine', () => {
  it('filters by search, status, priority, and computes hotspots', () => {
    const { issues } = buildSeedData();
    expect(issues.length).toBe(18);

    const criticalOnly = filterIssues(issues, { ...baseFilters, priority: 'Critical' });
    expect(criticalOnly.length).toBeGreaterThan(0);
    expect(criticalOnly.every((i) => i.priorityLevel === 'Critical')).toBe(true);

    const librarySearch = filterIssues(issues, { ...baseFilters, search: 'library' });
    expect(librarySearch.length).toBeGreaterThanOrEqual(2);

    const workload = computeDepartmentWorkload(issues);
    expect(workload.length).toBe(7);

    const hotspots = computeRecurringHotspots(issues);
    expect(Array.isArray(hotspots)).toBe(true);
  });

  it('persists created and reopened issues across store reload', () => {
    const mockMap = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => mockMap.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mockMap.set(k, v);
      },
      removeItem: (k: string) => {
        mockMap.delete(k);
      },
    };
    Object.defineProperty(globalThis, 'window', {
      value: { localStorage: mockStorage },
      configurable: true,
    });

    const initial = loadStore();
    const { store: afterCreate, createdIssue } = createIssueRecord(
      initial,
      {
        title: 'Broken projector cable in Seminar Hall',
        description: 'HDMI cable connector pins bent and no display signal on projector.',
        category: 'Internet & IT',
        location: 'Academic Block A',
        severity: 'Moderate',
        urgency: 'Medium',
        peopleAffected: 35,
        operationalImpact: 'Moderate',
        recurrence: 'First Occurrence',
        immediateSafetyThreat: false,
      },
      student
    );

    const afterResolve = updateIssueStatusRecord(
      afterCreate,
      createdIssue.id,
      'Resolved',
      'Replaced HDMI wall plate and verified output.',
      admin
    );
    const afterReopen = updateIssueStatusRecord(
      afterResolve,
      createdIssue.id,
      'Reopened',
      'Display flickers again after 10 minutes of use.',
      student
    );
    saveStore(afterReopen);

    const reloaded = loadStore();
    const persisted = reloaded.issues.find((i) => i.id === createdIssue.id)!;
    expect(persisted).toBeDefined();
    expect(persisted.status).toBe('Reopened');
    expect(persisted.resolvedAt).toBeUndefined();

    // Admin priority override succeeds and records update
    const afterOverride = overrideIssuePriorityRecord(
      reloaded,
      createdIssue.id,
      'High',
      'Upcoming guest lecture requires reliable projection.',
      admin
    );
    expect(afterOverride.issues.find((i) => i.id === createdIssue.id)!.priorityLevel).toBe('High');
  });

  it('registers, signs in, rejects wrong password, and signs out cleanly', async () => {
    const res = await signUpWithEmail({
      name: 'Diya Kanabar',
      email: 'diya@campus.edu',
      password: 'Password123!',
      role: 'student',
      designation: 'B.Tech CSE',
    });
    expect(res.user).not.toBeNull();
    expect(res.user?.email).toBe('diya@campus.edu');

    await signOutUser();

    await expect(signInWithEmail('diya@campus.edu', 'WrongPass')).rejects.toThrow(
      /Incorrect password/
    );

    const signedIn = await signInWithEmail('diya@campus.edu', 'Password123!');
    expect(signedIn.name).toBe('Diya Kanabar');
    expect(signedIn.role).toBe('student');
  });
});
