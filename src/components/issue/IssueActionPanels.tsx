import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { ALL_PRIORITY_LEVELS, ALL_STATUSES, DEMO_USERS, DEPARTMENTS } from '../../constants/campus';
import { canUserModifyIssueStatus } from '../../services/dataService';
import { DepartmentName, Issue, IssueStatus, PriorityLevel, User } from '../../types/campusfix';

interface IssueActionPanelsProps {
  issue: Issue;
  currentUser: User | null;
  onUpdateStatus: (issueId: string, status: IssueStatus, note: string) => Promise<void>;
  onAssignIssue: (
    issueId: string,
    department: DepartmentName,
    staffId: string | undefined,
    note: string
  ) => Promise<void>;
  onOverridePriority: (
    issueId: string,
    level: PriorityLevel,
    justification: string
  ) => Promise<void>;
  onFeedback: (msg: { type: 'success' | 'error'; text: string }) => void;
}

export const IssueActionPanels: React.FC<IssueActionPanelsProps> = ({
  issue,
  currentUser,
  onUpdateStatus,
  onAssignIssue,
  onOverridePriority,
  onFeedback,
}) => {
  const [nextStatus, setNextStatus] = useState<IssueStatus>('In Progress');
  const [statusNote, setStatusNote] = useState('');
  const [assignDept, setAssignDept] = useState<DepartmentName | ''>('');
  const [assignStaffId, setAssignStaffId] = useState<string>('');
  const [assignNote, setAssignNote] = useState('');
  const [overrideLevel, setOverrideLevel] = useState<PriorityLevel>('High');
  const [overrideReason, setOverrideReason] = useState('');
  const [reopenNote, setReopenNote] = useState('');
  const [busyAction, setBusyAction] = useState<'status' | 'assign' | 'override' | 'reopen' | null>(
    null
  );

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
    if (busyAction) return;
    setBusyAction('status');
    try {
      await onUpdateStatus(issue.id, nextStatus, statusNote);
      setStatusNote('');
      onFeedback({ type: 'success', text: `Status updated to "${nextStatus}".` });
    } catch (err) {
      onFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update status.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyAction) return;
    setBusyAction('assign');
    try {
      await onAssignIssue(issue.id, effectiveDept, assignStaffId || deptStaff[0]?.id, assignNote);
      setAssignNote('');
      onFeedback({ type: 'success', text: `Complaint assigned to ${effectiveDept}.` });
    } catch (err) {
      onFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to assign complaint.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleOverrideSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyAction) return;
    setBusyAction('override');
    try {
      await onOverridePriority(issue.id, overrideLevel, overrideReason);
      setOverrideReason('');
      onFeedback({ type: 'success', text: `Priority updated to ${overrideLevel}.` });
    } catch (err) {
      onFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to override priority.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleReopenSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busyAction) return;
    setBusyAction('reopen');
    try {
      await onUpdateStatus(issue.id, 'Reopened', reopenNote);
      setReopenNote('');
      onFeedback({ type: 'success', text: 'Complaint reopened and returned to review.' });
    } catch (err) {
      onFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to reopen complaint.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <>
      {canReopen && (
        <form
          onSubmit={handleReopenSubmit}
          className="brutal-card-static space-y-3 bg-white p-5"
        >
          <div className="flex items-center gap-2 text-sm font-extrabold uppercase text-[#111111]">
            <RotateCcw className="h-4 w-4 text-[#FF5757]" aria-hidden="true" />
            Issue Not Fixed? Reopen Complaint
          </div>
          <label htmlFor="reopen-note" className="sr-only">
            Reason for reopening complaint
          </label>
          <textarea
            id="reopen-note"
            rows={2}
            value={reopenNote}
            onChange={(e) => setReopenNote(e.target.value)}
            placeholder="Explain why this resolved issue needs to be reopened..."
            className="brutal-input w-full px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={busyAction !== null}
            className="brutal-btn w-full bg-[#FFDE59] px-4 py-2 text-xs font-extrabold uppercase text-[#111111] disabled:opacity-60"
          >
            {busyAction === 'reopen' ? 'Reopening...' : 'Reopen Issue'}
          </button>
        </form>
      )}

      {(isAdmin || isAuthorizedStaff) && (
        <form
          onSubmit={handleStatusUpdate}
          className="brutal-card-static space-y-3 bg-white p-5"
        >
          <h3 className="font-display text-sm font-extrabold uppercase text-[#111111]">
            Update Progress &amp; Resolution Status
          </h3>
          <div>
            <label htmlFor="next-status" className="block text-xs font-bold text-[#333333]">
              New Status
            </label>
            <select
              id="next-status"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value as IssueStatus)}
              className="brutal-input mt-1 w-full px-3 py-2 text-sm font-bold"
            >
              {allowedStaffStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="status-note" className="block text-xs font-bold text-[#333333]">
              Work / Resolution Note
            </label>
            <textarea
              id="status-note"
              rows={3}
              value={statusNote}
              onChange={(e) => setStatusNote(e.target.value)}
              placeholder="Enter inspection findings, parts replaced, or resolution summary..."
              className="brutal-input mt-1 w-full px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={busyAction !== null}
            className="brutal-btn w-full bg-[#7ED957] px-4 py-2 text-xs font-extrabold uppercase text-[#111111] disabled:opacity-60"
          >
            {busyAction === 'status' ? 'Saving Update...' : 'Save Status Update'}
          </button>
        </form>
      )}

      {isAdmin && (
        <>
          <form
            onSubmit={handleAssignSubmit}
            className="brutal-card-static space-y-3 bg-white p-5"
          >
            <h3 className="font-display text-sm font-extrabold uppercase text-[#111111]">
              Admin: Assign Department &amp; Technician
            </h3>
            <div>
              <label htmlFor="assign-dept" className="block text-xs font-bold text-[#333333]">
                Department (Recommended: {issue.recommendedDepartment})
              </label>
              <select
                id="assign-dept"
                value={effectiveDept}
                onChange={(e) => {
                  setAssignDept(e.target.value as DepartmentName);
                  setAssignStaffId('');
                }}
                className="brutal-input mt-1 w-full px-3 py-2 text-sm font-bold"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="assign-staff" className="block text-xs font-bold text-[#333333]">
                Assigned Technician
              </label>
              <select
                id="assign-staff"
                value={assignStaffId || deptStaff[0]?.id || ''}
                onChange={(e) => setAssignStaffId(e.target.value)}
                className="brutal-input mt-1 w-full px-3 py-2 text-sm font-bold"
              >
                {deptStaff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.designation})
                  </option>
                ))}
              </select>
            </div>
            <label htmlFor="assign-note" className="sr-only">
              Assignment instruction
            </label>
            <input
              id="assign-note"
              type="text"
              value={assignNote}
              onChange={(e) => setAssignNote(e.target.value)}
              placeholder="Optional assignment instruction..."
              className="brutal-input w-full px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={busyAction !== null}
              className="brutal-btn w-full bg-[#FFDE59] px-4 py-2 text-xs font-extrabold uppercase text-[#111111] disabled:opacity-60"
            >
              {busyAction === 'assign' ? 'Assigning...' : 'Assign / Reassign Issue'}
            </button>
          </form>

          <form
            onSubmit={handleOverrideSubmit}
            className="brutal-card-static space-y-3 bg-white p-5"
          >
            <div className="flex items-center gap-2 text-sm font-extrabold uppercase text-[#111111]">
              <ShieldAlert className="h-4 w-4 text-[#FF5757]" aria-hidden="true" />
              Admin: Priority Override
            </div>
            <select
              aria-label="Override priority level"
              value={overrideLevel}
              onChange={(e) => setOverrideLevel(e.target.value as PriorityLevel)}
              className="brutal-input w-full px-3 py-2 text-sm font-bold"
            >
              {ALL_PRIORITY_LEVELS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <label htmlFor="override-reason" className="sr-only">
              Justification for priority override
            </label>
            <input
              id="override-reason"
              type="text"
              value={overrideReason}
              onChange={(e) => setOverrideReason(e.target.value)}
              placeholder="Justification (required for audit log)..."
              className="brutal-input w-full px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={busyAction !== null}
              className="brutal-btn w-full bg-[#FF5757] px-4 py-2 text-xs font-extrabold uppercase text-white disabled:opacity-60"
            >
              {busyAction === 'override' ? 'Updating Priority...' : 'Override Priority'}
            </button>
          </form>
        </>
      )}

      {!isAdmin && !isAuthorizedStaff && !canReopen && (
        <div className="brutal-card-static bg-[#FDFBF7] p-4 text-xs text-[#333333]">
          <p className="font-extrabold uppercase text-[#111111]">Role-Based Access Notice</p>
          <p className="mt-1">
            Only authorized maintenance staff for <strong>{issue.assignedDepartment}</strong> or
            Campus Administrators can modify priority, department assignment, or work progress.{' '}
            <Link to="/login" className="font-extrabold underline">
              Sign in with authorized role →
            </Link>
          </p>
        </div>
      )}
    </>
  );
};
