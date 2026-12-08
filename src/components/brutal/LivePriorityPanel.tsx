import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Building2, CheckCircle2, Clock, Flame } from 'lucide-react';
import { DuplicateMatch, Issue, PriorityCalculationResult, PriorityLevel } from '../../types/campusfix';

function priorityStickerColors(level: PriorityLevel): string {
  switch (level) {
    case 'Critical':
      return 'bg-[#FF5757] text-white';
    case 'High':
      return 'bg-[#FFDE59] text-[#111111]';
    case 'Medium':
      return 'bg-[#7CC6FE] text-[#111111]';
    case 'Low':
      return 'bg-[#7ED957] text-[#111111]';
  }
}

interface LivePriorityPanelProps {
  livePriority: PriorityCalculationResult;
  duplicates: DuplicateMatch[];
  submittedIssue: Issue | null;
}

export const LivePriorityPanel: React.FC<LivePriorityPanelProps> = ({
  livePriority,
  duplicates,
  submittedIssue,
}) => {
  return (
    <div className="space-y-5 lg:col-span-5" aria-live="polite">
      <div className="brutal-card-static relative bg-white p-5 sm:p-6">
        <div
          className={`brutal-sticker absolute -right-2 -top-3 rotate-2 px-3.5 py-1 font-display text-xs font-extrabold uppercase ${priorityStickerColors(
            livePriority.level
          )}`}
        >
          {livePriority.level} PRIORITY
        </div>

        <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#555555]">
              Calculated Priority
            </p>
            <h2 className="font-display text-3xl font-extrabold text-[#111111]">
              {livePriority.score}
              <span className="text-base font-bold text-[#666666]"> / 100</span>
            </h2>
          </div>
          {livePriority.safetyOverride && (
            <span className="brutal-sticker -rotate-2 bg-[#FF5757] px-3 py-1 text-[11px] font-extrabold uppercase text-white">
              Safety Override
            </span>
          )}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-[12px] border-2 border-[#111111] bg-[#7ED957] p-3">
            <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> Assigned Dept
            </p>
            <p className="mt-1 font-display text-sm font-extrabold text-[#111111]">
              {livePriority.recommendedDepartment}
            </p>
          </div>
          <div className="rounded-[12px] border-2 border-[#111111] bg-[#FFDE59] p-3">
            <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Target SLA
            </p>
            <p className="mt-1 text-xs font-extrabold text-[#111111]">
              {livePriority.suggestedResponseSla}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[12px] border-2 border-[#111111] bg-[#FDFBF7] p-3.5">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#111111]">
            Priority Reasoning
          </p>
          <p className="mt-1 text-xs font-medium leading-relaxed text-[#222222]">
            {livePriority.explanation}
          </p>
        </div>

        <div className="mt-4 space-y-2.5">
          {[
            { label: 'Safety Risk (35%)', val: livePriority.factors.safetyRisk, color: 'bg-[#FF5757]' },
            { label: 'People Affected (20%)', val: livePriority.factors.peopleAffected, color: 'bg-[#FFDE59]' },
            { label: 'Urgency (20%)', val: livePriority.factors.urgency, color: 'bg-[#7CC6FE]' },
            { label: 'Operational Impact (15%)', val: livePriority.factors.operationalImpact, color: 'bg-[#C4B5FD]' },
            { label: 'Recurrence (10%)', val: livePriority.factors.recurrence, color: 'bg-[#7ED957]' },
          ].map((f) => (
            <div key={f.label}>
              <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                <span>{f.label}</span>
                <span>{f.val}/100</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#111111] bg-[#FDFBF7]">
                <div
                  className={`h-full border-r-2 border-[#111111] transition-all duration-200 ${f.color}`}
                  style={{ width: `${f.val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {duplicates.length > 0 && (
        <div className="brutal-card-static bg-[#FFDE59] p-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-[#111111]" aria-hidden="true" />
            <div className="flex-1">
              <p className="font-display text-xs font-extrabold uppercase">
                Possible Duplicate Found ({duplicates[0].similarityScore}% Match)
              </p>
              <p className="mt-1 text-xs font-bold text-[#111111]">
                Active ticket {duplicates[0].issue.complaintId}: &ldquo;
                {duplicates[0].issue.title}&rdquo;
              </p>
              <Link
                to={`/issues/${duplicates[0].issue.id}`}
                className="mt-2 inline-block text-xs font-extrabold underline"
              >
                Inspect Existing Issue →
              </Link>
            </div>
          </div>
        </div>
      )}

      {submittedIssue && (
        <div className="brutal-card-static bg-[#7ED957] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-[#111111]" aria-hidden="true" />
              <div>
                <p className="font-display text-sm font-extrabold uppercase">
                  Logged {submittedIssue.complaintId}!
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#111111]">
                  Saved to persistent queue &amp; routed to {submittedIssue.assignedDepartment}.
                </p>
              </div>
            </div>
            <Link
              to={`/issues/${submittedIssue.id}`}
              className="brutal-btn shrink-0 bg-white px-3 py-1.5 text-xs font-extrabold uppercase"
            >
              Track →
            </Link>
          </div>
        </div>
      )}

      {!submittedIssue && duplicates.length === 0 && (
        <div className="brutal-card-static flex items-center justify-between bg-[#111111] p-4 text-white">
          <div className="flex items-center gap-2.5">
            <Flame className="h-5 w-5 text-[#FFDE59]" aria-hidden="true" />
            <span className="text-xs font-bold">
              Priority updates automatically as you adjust severity, crowd impact, or safety
              inputs.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
