import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  MapPin,
  Building2,
  Users,
  ShieldAlert,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import { useCampusFix } from '../../context/CampusFixContext';
import { canUserModifyIssueStatus } from '../../services/dataService';
import { Issue, IssueStatus } from '../../types/campusfix';
import { formatRelativeTime } from '../../utils/formatters';
import { IosCategoryIcon } from './IosCategoryIcon';

interface IosIssueSheetModalProps {
  issue: Issue | null;
  onClose: () => void;
}

function priorityPillStyle(level: Issue['priorityLevel']): string {
  switch (level) {
    case 'Critical':
      return 'bg-[#FF3B30]/12 text-[#FF3B30]';
    case 'High':
      return 'bg-[#FF9500]/15 text-[#C93400]';
    case 'Medium':
      return 'bg-[#FFCC00]/20 text-[#996600]';
    case 'Low':
      return 'bg-[#34C759]/15 text-[#248A3D]';
  }
}

export const IosIssueSheetModal: React.FC<IosIssueSheetModalProps> = ({ issue, onClose }) => {
  const { currentUser, updateIssueStatus } = useCampusFix();
  const [note, setNote] = useState('');
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  if (!issue) return null;

  const canResolve =
    currentUser && canUserModifyIssueStatus(currentUser, issue, 'Resolved') && issue.status !== 'Resolved';

  const handleQuickAction = async (target: IssueStatus) => {
    setStatusFeedback(null);
    try {
      await updateIssueStatus(
        issue.id,
        target,
        note.trim() || `Updated to ${target} from iOS quick sheet.`
      );
      setNote('');
      setStatusFeedback(`Marked as ${target}`);
    } catch (err) {
      setStatusFeedback(err instanceof Error ? err.message : 'Unable to update status');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${issue.complaintId}`}
    >
      <div
        className="ios-glass-card max-h-[88vh] w-full max-w-[460px] overflow-y-auto rounded-t-[28px] border border-black/[0.08] p-5 shadow-ios-float sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <IosCategoryIcon category={issue.category} />
            <div>
              <span className="font-mono text-[11px] font-semibold text-[#007AFF]">
                {issue.complaintId}
              </span>
              <p className="text-xs text-[#8E8E93]">
                {issue.category} · {formatRelativeTime(issue.createdAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail sheet"
            className="ios-pressable flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.06] text-[#1C1C1E] hover:bg-black/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <h3 className="mt-4 text-lg font-bold tracking-tight text-[#1C1C1E]">{issue.title}</h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-[#3A3A3C]">{issue.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${priorityPillStyle(
              issue.priorityLevel
            )}`}
          >
            {issue.safetyOverride && <ShieldAlert className="h-3.5 w-3.5" />}
            {issue.priorityLevel} · {issue.priorityScore}/100
          </span>
          <span className="rounded-full bg-black/[0.05] px-3 py-1 text-xs font-semibold text-[#1C1C1E]">
            {issue.status}
          </span>
        </div>

        {/* Metadata card */}
        <div className="mt-4 space-y-2 rounded-[18px] border border-black/[0.06] bg-white p-3.5 text-xs text-[#3A3A3C]">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#007AFF]" />
            <span>
              <strong>Location:</strong> {issue.location}
              {issue.specificArea ? ` · ${issue.specificArea}` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#5856D6]" />
            <span>
              <strong>Assigned:</strong> {issue.assignedDepartment}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#34C759]" />
            <span>
              <strong>Impact:</strong> ~{issue.peopleAffected} people ({issue.operationalImpact})
            </span>
          </div>
        </div>

        {/* Explanation */}
        <div className="mt-3 rounded-[18px] border border-[#007AFF]/15 bg-[#007AFF]/[0.06] p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#007AFF]">
            Smart Priority Reasoning
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#1C1C1E]">{issue.priorityExplanation}</p>
        </div>

        {statusFeedback && (
          <div className="mt-3 flex items-center gap-2 rounded-[14px] bg-[#34C759]/15 px-3.5 py-2.5 text-xs font-semibold text-[#248A3D]">
            <CheckCircle2 className="h-4 w-4" />
            {statusFeedback}
          </div>
        )}

        {canResolve && (
          <div className="mt-4 space-y-2.5 rounded-[18px] border border-black/[0.06] bg-white p-3.5">
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Optional resolution note..."
              className="w-full rounded-[12px] border border-black/[0.08] bg-[#F2F2F7] px-3 py-2 text-xs text-[#1C1C1E] placeholder:text-[#8E8E93] focus:border-[#007AFF] focus:bg-white focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickAction('In Progress')}
                className="ios-pressable rounded-[12px] bg-[#007AFF]/12 py-2 text-xs font-semibold text-[#007AFF]"
              >
                Mark In Progress
              </button>
              <button
                type="button"
                onClick={() => handleQuickAction('Resolved')}
                className="ios-pressable rounded-[12px] bg-[#34C759] py-2 text-xs font-semibold text-white"
              >
                Mark Resolved
              </button>
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2">
          <Link
            to={`/issues/${issue.id}`}
            className="ios-pressable flex w-full items-center justify-center gap-1.5 rounded-[14px] bg-[#007AFF] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0066D6]"
          >
            Open Full Audit Timeline
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
