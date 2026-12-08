import { calculatePriority } from '../engine/priorityEngine';
import { Issue, IssueUpdate } from '../types/campusfix';
import { SEED_SPECS, isoHoursAgo } from './seedSpecs';

export function buildSeedData(): { issues: Issue[]; updates: IssueUpdate[] } {
  const issues: Issue[] = [];
  const updates: IssueUpdate[] = [];

  for (const spec of SEED_SPECS) {
    const calc = calculatePriority({
      title: spec.title,
      description: spec.description,
      category: spec.category,
      location: spec.location,
      severity: spec.severity,
      urgency: spec.urgency,
      peopleAffected: spec.peopleAffected,
      operationalImpact: spec.operationalImpact,
      recurrence: spec.recurrence,
      immediateSafetyThreat: spec.immediateSafetyThreat,
    });

    const createdAt = isoHoursAgo(spec.hoursAgoCreated);
    const lastUpdateHours =
      spec.updates.length > 0
        ? spec.updates[spec.updates.length - 1].hoursAgo
        : spec.hoursAgoCreated;
    const updatedAt = isoHoursAgo(lastUpdateHours);
    const resolvedAt =
      spec.hoursAgoResolved !== undefined ? isoHoursAgo(spec.hoursAgoResolved) : undefined;

    issues.push({
      id: spec.id,
      complaintId: spec.complaintId,
      title: spec.title,
      description: spec.description,
      category: spec.category,
      location: spec.location,
      specificArea: spec.specificArea,
      severity: spec.severity,
      urgency: spec.urgency,
      peopleAffected: spec.peopleAffected,
      operationalImpact: spec.operationalImpact,
      recurrence: spec.recurrence,
      immediateSafetyThreat: spec.immediateSafetyThreat,
      priorityScore: calc.score,
      priorityLevel: calc.level,
      safetyOverride: calc.safetyOverride,
      priorityFactors: calc.factors,
      priorityExplanation: calc.explanation,
      suggestedResponseSla: calc.suggestedResponseSla,
      recommendedDepartment: calc.recommendedDepartment,
      assignedDepartment: spec.assignedDepartmentOverride ?? calc.recommendedDepartment,
      assignedStaffId: spec.assignedStaffId,
      assignedStaffName: spec.assignedStaffName,
      status: spec.status,
      reportedById: spec.reportedById,
      reportedByName: spec.reportedByName,
      reportedByRole: spec.reportedByRole,
      createdAt,
      updatedAt,
      resolvedAt,
    });

    spec.updates.forEach((u, idx) => {
      updates.push({
        id: `${spec.id}-upd-${idx + 1}`,
        issueId: spec.id,
        previousStatus: u.previousStatus,
        newStatus: u.newStatus,
        updateNote: u.note,
        updatedBy: u.actorId,
        updatedByName: u.actorName,
        updatedByRole: u.actorRole,
        createdAt: isoHoursAgo(u.hoursAgo),
      });
    });
  }

  return { issues, updates };
}
