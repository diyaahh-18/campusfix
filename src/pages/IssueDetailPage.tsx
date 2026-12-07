import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  RotateCcw,
  ShieldAlert,
  User as UserIcon,
  Users,
  Wrench,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import { IssueTimeline } from '../components/IssueTimeline';
import { PriorityBadge } from '../components/PriorityBadge';
import { PriorityBreakdownCard } from '../components/PriorityBreakdownCard';
import { StatusBadge } from '../components/StatusBadge';
import {
  ALL_PRIORITY_LEVELS,
  ALL_STATUSES,
  DEMO_USERS,
  DEPARTMENTS,
} from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { canUserModifyIssueStatus } from '../services/dataService';
import { DepartmentName, IssueStatus, PriorityLevel } from '../types/campusfix';
import { formatDateTime } from '../utils/formatters';

export const IssueDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    currentUser,
    issues,
    updates,
    updateIssueStatus,
    assignIssue,
    overridePriority,
  } = useCampusFix();

  const issue = issues.find((i) => i.id === id);
  const issueUpdates = useMemo(
    () =>
      updates
        .filter((u) => u.issueId === id)
        .slice()
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    [updates, id]
  );

  // Action states
  const [nextStatus, setNextStatus] = useState<IssueStatus>('In Progress');
  const [statusNote, setStatusNote] = useState('');
  const [assignDept, setAssignDept] = useState<DepartmentName | ''>('');
  const [assignStaffId, setAssignStaffId] = useState<string>('');
  const [assignNote, setAssignNote] = useState('');
  const [overrideLevel, setOverrideLevel] = useState<PriorityLevel>('High');
  const [overrideReason, setOverrideReason] = useState('');
  const [reopenNote, setReopenNote] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  if (!issue) {
    return (
      <AppLayout title="Complaint Not Found">
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-lg font-bold text-slate-900">Complaint record not found</h2>
          <p className="mt-1 text-sm text-slate-500">
            The requested issue ID does not exist or demo data was reset.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
        </div>
      </AppLayout>
    );
  }

  const effectiveDept = (assignDept || issue.assignedDepartment) as DepartmentName;
  const deptStaff = DEMO_USERS.filter(
    (u) => u.role === 'staff' && u.department === effectiveDept
  );

  const isAdmin = currentUser?.role === 'admin';
  const isAuthorizedStaff =
    currentUser?.role === 'staff' && currentUser.department === issue.assignedDepartment;
  const canReopen =
    currentUser &&
    canUserModifyIssueStatus(currentUser, issue, 'Reopened') &&
    issue.status === 'Resolved';

  const allowedStaffStatuses: IssueStatus[] = isAdmin
    ? ALL_STATUSES
    : ['Under Review', 'In Progress', 'Resolved'];

  const handleStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateIssueStatus(issue.id, nextStatus, statusNote);
      setStatusNote('');
      setFeedback({ type: 'success', text: `Status updated to "${nextStatus}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update status.',
      });
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await assignIssue(
        issue.id,
        effectiveDept,
        assignStaffId || deptStaff[0]?.id,
        assignNote
      );
      setAssignNote('');
      setFeedback({ type: 'success', text: `Complaint assigned to ${effectiveDept}.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to assign complaint.',
      });
    }
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await overridePriority(issue.id, overrideLevel, overrideReason);
      setOverrideReason('');
      setFeedback({ type: 'success', text: `Priority updated to ${overrideLevel}.` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to override priority.',
      });
    }
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateIssueStatus(issue.id, 'Reopened', reopenNote);
      setReopenNote('');
      setFeedback({ type: 'success', text: 'Complaint reopened and returned to review.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to reopen complaint.',
      });
    }
  };

  return (
    <AppLayout
      title={issue.complaintId}
      subtitle={`${issue.category} · ${issue.location}`}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={
              currentUser?.role === 'admin'
                ? '/admin'
                : currentUser?.role === 'staff'
                ? '/staff'
                : '/my-complaints'
            }
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-600"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Queue
          </Link>
          <div className="flex items-center gap-2">
            <PriorityBadge
              level={issue.priorityLevel}
              score={issue.priorityScore}
              safetyOverride={issue.safetyOverride}
              showScore
            />
            <StatusBadge status={issue.status} />
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-sm font-medium ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Details + Timeline */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-slate-900">{issue.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700">{issue.description}</p>

              {issue.attachment && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Attached Photo Evidence
                  </p>
                  <img
                    src={issue.attachment.fileUrl}
                    alt={issue.attachment.fileName}
                    className="max-h-72 rounded-xl border border-slate-200 object-contain"
                  />
                </div>
              )}

              <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-xs text-slate-600 sm:grid-cols-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>
                    <strong>Location:</strong> {issue.location}
                    {issue.specificArea ? ` (${issue.specificArea})` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  <span>
                    <strong>Department:</strong> {issue.assignedDepartment}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <UserIcon className="h-4 w-4 text-slate-400" />
                  <span>
                    <strong>Reported By:</strong> {issue.reportedByName} ({issue.reportedByRole})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-slate-400" />
                  <span>
                    <strong>People Affected:</strong> ~{issue.peopleAffected} ·{' '}
                    <strong>Impact:</strong> {issue.operationalImpact}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>
                    <strong>Created:</strong> {formatDateTime(issue.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-slate-400" />
                  <span>
                    <strong>Assigned Staff:</strong> {issue.assignedStaffName ?? 'Pending assignment'}
                  </span>
                </div>
              </div>
            </div>

            <IssueTimeline currentStatus={issue.status} updates={issueUpdates} />
          </div>

          {/* Right: Smart Priority Breakdown & Role Controls */}
          <div className="space-y-6 lg:col-span-5">
            <PriorityBreakdownCard
              score={issue.priorityScore}
              level={issue.priorityLevel}
              safetyOverride={issue.safetyOverride}
              factors={issue.priorityFactors}
              explanation={issue.priorityExplanation}
              recommendedDepartment={issue.recommendedDepartment}
              suggestedResponseSla={issue.suggestedResponseSla}
            />

            {/* Student Reopen Control */}
            {canReopen && (
              <form
                onSubmit={handleReopenSubmit}
                className="rounded-xl border border-amber-200 bg-white p-5 shadow-sm space-y-3"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <RotateCcw className="h-4 w-4 text-amber-600" />
                  Issue Not Fixed? Reopen Complaint
                </div>
                <textarea
                  rows={2}
                  value={reopenNote}
                  onChange={(e) => setReopenNote(e.target.value)}
                  placeholder="Explain why this resolved issue needs to be reopened..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                >
                  Reopen Issue
                </button>
              </form>
            )}

            {/* Staff & Admin Status Update */}
            {(isAdmin || isAuthorizedStaff) && (
              <form
                onSubmit={handleStatusUpdate}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
              >
                <h3 className="text-sm font-bold text-slate-900">
                  Update Progress &amp; Resolution Status
                </h3>
                <div>
                  <label htmlFor="next-status" className="block text-xs font-semibold text-slate-600">
                    New Status
                  </label>
                  <select
                    id="next-status"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as IssueStatus)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {allowedStaffStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="status-note" className="block text-xs font-semibold text-slate-600">
                    Work / Resolution Note
                  </label>
                  <textarea
                    id="status-note"
                    rows={3}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Enter inspection findings, parts replaced, or resolution summary..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  Save Status Update
                </button>
              </form>
            )}

            {/* Admin-only Assignment & Priority Override */}
            {isAdmin && (
              <>
                <form
                  onSubmit={handleAssignSubmit}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
                >
                  <h3 className="text-sm font-bold text-slate-900">
                    Admin: Assign Department &amp; Technician
                  </h3>
                  <div>
                    <label
                      htmlFor="assign-dept"
                      className="block text-xs font-semibold text-slate-600"
                    >
                      Department (Recommended: {issue.recommendedDepartment})
                    </label>
                    <select
                      id="assign-dept"
                      value={effectiveDept}
                      onChange={(e) => {
                        setAssignDept(e.target.value as DepartmentName);
                        setAssignStaffId('');
                      }}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="assign-staff"
                      className="block text-xs font-semibold text-slate-600"
                    >
                      Assigned Technician
                    </label>
                    <select
                      id="assign-staff"
                      value={assignStaffId || deptStaff[0]?.id || ''}
                      onChange={(e) => setAssignStaffId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    >
                      {deptStaff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} ({s.designation})
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={assignNote}
                    onChange={(e) => setAssignNote(e.target.value)}
                    placeholder="Optional assignment instruction..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg border border-indigo-600 bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Assign / Reassign Issue
                  </button>
                </form>

                <form
                  onSubmit={handleOverrideSubmit}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3"
                >
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                    <ShieldAlert className="h-4 w-4 text-orange-600" />
                    Admin: Priority Override
                  </div>
                  <select
                    aria-label="Override priority level"
                    value={overrideLevel}
                    onChange={(e) => setOverrideLevel(e.target.value as PriorityLevel)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  >
                    {ALL_PRIORITY_LEVELS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="Justification (required for audit log)..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Override Priority
                  </button>
                </form>
              </>
            )}

            {!isAdmin && !isAuthorizedStaff && !canReopen && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">Role-Based Access Notice</p>
                <p className="mt-1">
                  Only authorized maintenance staff for{' '}
                  <strong>{issue.assignedDepartment}</strong> or Campus Administrators can modify
                  priority, department assignment, or work progress.{' '}
                  <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                    Switch demo role →
                  </Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
