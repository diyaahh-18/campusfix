import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Users,
  Building2,
} from 'lucide-react';
import { CAMPUS_BUILDINGS, ISSUE_CATEGORIES } from '../../constants/campus';
import { useCampusFix } from '../../context/CampusFixContext';
import { detectPotentialDuplicates } from '../../engine/duplicateDetector';
import { calculatePriority } from '../../engine/priorityEngine';
import {
  Issue,
  IssueCategory,
  OperationalImpactLevel,
  RecurrenceLevel,
  SeverityLevel,
  UrgencyLevel,
} from '../../types/campusfix';

type WorkspaceMode = 'report' | 'simulate';

const URGENCY_PILLS: UrgencyLevel[] = ['Low', 'Medium', 'High', 'Immediate'];
const SEVERITY_MAP: Record<UrgencyLevel, SeverityLevel> = {
  Low: 'Low',
  Medium: 'Moderate',
  High: 'High',
  Immediate: 'Severe',
};
const IMPACT_MAP: Record<UrgencyLevel, OperationalImpactLevel> = {
  Low: 'Minimal',
  Medium: 'Moderate',
  High: 'Significant',
  Immediate: 'Severe',
};

function scoreBadgeColors(level: string): string {
  switch (level) {
    case 'Critical':
      return 'bg-[#FF3B30]/12 text-[#FF3B30] border-[#FF3B30]/20';
    case 'High':
      return 'bg-[#FF9500]/15 text-[#C93400] border-[#FF9500]/25';
    case 'Medium':
      return 'bg-[#FFCC00]/20 text-[#996600] border-[#FFCC00]/30';
    default:
      return 'bg-[#34C759]/15 text-[#248A3D] border-[#34C759]/25';
  }
}

export const IosWorkspaceCard: React.FC<{ onSubmitted?: (issue: Issue) => void }> = ({
  onSubmitted,
}) => {
  const { issues, submitIssue } = useCampusFix();

  const [mode, setMode] = useState<WorkspaceMode>('report');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Electrical');
  const [location, setLocation] = useState(CAMPUS_BUILDINGS[1]);
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('High');
  const [peopleAffected, setPeopleAffected] = useState(45);
  const [recurrence, setRecurrence] = useState<RecurrenceLevel>('Occasional');
  const [safetyThreat, setSafetyThreat] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentCreated, setRecentCreated] = useState<Issue | null>(null);

  const duplicates = useMemo(() => {
    if (!title.trim() && !description.trim()) return [];
    return detectPotentialDuplicates(
      {
        title,
        description,
        category,
        location,
      },
      issues
    );
  }, [title, description, category, location, issues]);

  const liveResult = useMemo(() => {
    return calculatePriority({
      title: title.trim() || `${category} maintenance check`,
      description:
        description.trim() ||
        `Simulated ${category.toLowerCase()} incident in ${location} affecting ${peopleAffected} users.`,
      category,
      location,
      severity: SEVERITY_MAP[urgency],
      urgency,
      peopleAffected,
      operationalImpact: IMPACT_MAP[urgency],
      recurrence,
      immediateSafetyThreat: safetyThreat,
      unresolvedSimilarCount: duplicates.length,
    });
  }, [
    title,
    description,
    category,
    location,
    urgency,
    peopleAffected,
    recurrence,
    safetyThreat,
    duplicates.length,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    if (mode === 'simulate') {
      // Load realistic demo preset into quick report mode
      setTitle('Sparking power strip near study desks');
      setDescription(
        'Power strip outlet behind row 3 is overheating and sparking intermittently during class.'
      );
      setMode('report');
      return;
    }

    if (title.trim().length < 5) {
      setErrorMsg('Enter an issue title (at least 5 characters).');
      return;
    }
    if (description.trim().length < 15) {
      setErrorMsg('Add a short description (at least 15 characters) so staff can locate it.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await submitIssue({
        title: title.trim(),
        description: description.trim(),
        category,
        location,
        severity: SEVERITY_MAP[urgency],
        urgency,
        peopleAffected,
        operationalImpact: IMPACT_MAP[urgency],
        recurrence,
        immediateSafetyThreat: safetyThreat,
      });
      setRecentCreated(created);
      setTitle('');
      setDescription('');
      setSafetyThreat(false);
      onSubmitted?.(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit issue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Interactive Smart Triage Workspace"
      className="ios-card p-5"
    >
      {/* Header + Segmented Pill Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-bold tracking-tight text-[#1C1C1E]">
            Smart Triage Workspace
          </h2>
          <p className="text-xs text-[#8E8E93]">Live 5-factor priority scoring &amp; auto-routing</p>
        </div>

        <div
          role="tablist"
          aria-label="Workspace mode"
          className="inline-flex rounded-full bg-[#F2F2F7] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'report'}
            onClick={() => {
              setMode('report');
              setErrorMsg(null);
            }}
            className={`ios-pressable rounded-full px-3 py-1 text-xs font-semibold ${
              mode === 'report'
                ? 'bg-white text-[#1C1C1E] shadow-xs'
                : 'text-[#8E8E93] hover:text-[#1C1C1E]'
            }`}
          >
            Quick Report
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'simulate'}
            onClick={() => {
              setMode('simulate');
              setErrorMsg(null);
            }}
            className={`ios-pressable rounded-full px-3 py-1 text-xs font-semibold ${
              mode === 'simulate'
                ? 'bg-white text-[#1C1C1E] shadow-xs'
                : 'text-[#8E8E93] hover:text-[#1C1C1E]'
            }`}
          >
            Simulator
          </button>
        </div>
      </div>

      {/* Confirmation Banner */}
      {recentCreated && (
        <div className="mt-4 rounded-[18px] border border-[#34C759]/30 bg-[#34C759]/10 p-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#248A3D]" />
              <div>
                <p className="text-xs font-bold text-[#1C1C1E]">
                  Logged {recentCreated.complaintId} · {recentCreated.priorityLevel} (
                  {recentCreated.priorityScore}/100)
                </p>
                <p className="mt-0.5 text-[11px] text-[#3A3A3C]">
                  Routed to {recentCreated.assignedDepartment}.
                </p>
              </div>
            </div>
            <Link
              to={`/issues/${recentCreated.id}`}
              className="shrink-0 text-xs font-semibold text-[#007AFF] hover:underline"
            >
              Track →
            </Link>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
        {mode === 'report' && (
          <>
            <div>
              <label htmlFor="ios-title" className="sr-only">
                Issue title
              </label>
              <input
                id="ios-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs fixing? (e.g., Flickering lights in B204)"
                className="w-full rounded-[14px] border border-black/[0.06] bg-[#F2F2F7] px-3.5 py-2.5 text-[14px] text-[#1C1C1E] placeholder:text-[#8E8E93] focus:border-[#007AFF] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ios-desc" className="sr-only">
                Detailed description
              </label>
              <textarea
                id="ios-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Briefly describe the location, hazard, or impact..."
                className="w-full rounded-[14px] border border-black/[0.06] bg-[#F2F2F7] px-3.5 py-2.5 text-[13px] text-[#1C1C1E] placeholder:text-[#8E8E93] focus:border-[#007AFF] focus:bg-white focus:outline-none"
              />
            </div>
          </>
        )}

        {/* Category + Building */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="ios-category"
              className="mb-1 block text-[11px] font-semibold text-[#8E8E93]"
            >
              Category
            </label>
            <select
              id="ios-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as IssueCategory)}
              className="w-full rounded-[14px] border border-black/[0.06] bg-[#F2F2F7] px-3 py-2 text-xs font-medium text-[#1C1C1E] focus:border-[#007AFF] focus:bg-white focus:outline-none"
            >
              {ISSUE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="ios-building"
              className="mb-1 block text-[11px] font-semibold text-[#8E8E93]"
            >
              Building
            </label>
            <select
              id="ios-building"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-[14px] border border-black/[0.06] bg-[#F2F2F7] px-3 py-2 text-xs font-medium text-[#1C1C1E] focus:border-[#007AFF] focus:bg-white focus:outline-none"
            >
              {CAMPUS_BUILDINGS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Urgency Segmented Control */}
        <div>
          <span className="mb-1.5 block text-[11px] font-semibold text-[#8E8E93]">
            Urgency &amp; Severity
          </span>
          <div className="grid grid-cols-4 gap-1 rounded-[14px] bg-[#F2F2F7] p-1">
            {URGENCY_PILLS.map((pill) => {
              const active = urgency === pill;
              return (
                <button
                  key={pill}
                  type="button"
                  onClick={() => setUrgency(pill)}
                  className={`ios-pressable rounded-[10px] py-1.5 text-xs font-semibold ${
                    active
                      ? 'bg-white text-[#007AFF] shadow-xs'
                      : 'text-[#8E8E93] hover:text-[#1C1C1E]'
                  }`}
                >
                  {pill}
                </button>
              );
            })}
          </div>
        </div>

        {/* People Affected + Recurrence */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[14px] border border-black/[0.06] bg-[#F2F2F7] px-3 py-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#8E8E93]">
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" /> People
              </span>
              <span className="text-[#1C1C1E]">~{peopleAffected}</span>
            </div>
            <input
              type="range"
              aria-label="Estimated people affected"
              min={1}
              max={200}
              value={peopleAffected}
              onChange={(e) => setPeopleAffected(Number(e.target.value))}
              className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#007AFF]"
            />
          </div>

          <div className="rounded-[14px] border border-black/[0.06] bg-[#F2F2F7] px-3 py-2">
            <label
              htmlFor="ios-recurrence"
              className="block text-[11px] font-semibold text-[#8E8E93]"
            >
              Recurrence
            </label>
            <select
              id="ios-recurrence"
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as RecurrenceLevel)}
              className="mt-0.5 w-full bg-transparent text-xs font-semibold text-[#1C1C1E] focus:outline-none"
            >
              <option value="First Occurrence">First Time</option>
              <option value="Occasional">Occasional</option>
              <option value="Frequent">Frequent</option>
              <option value="Chronic">Chronic (&gt;7d)</option>
            </select>
          </div>
        </div>

        {/* iOS Safety Override Switch */}
        <div className="flex items-center justify-between rounded-[14px] border border-black/[0.06] bg-[#F2F2F7]/70 px-3.5 py-2.5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#FF3B30]" aria-hidden="true" />
            <div>
              <span className="block text-xs font-semibold text-[#1C1C1E]">
                Immediate Safety Threat
              </span>
              <span className="block text-[10px] text-[#8E8E93]">
                Triggers Critical priority override
              </span>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={safetyThreat}
            aria-label="Immediate Threat to Human Safety"
            onClick={() => setSafetyThreat((prev) => !prev)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 ${
              safetyThreat ? 'bg-[#FF3B30]' : 'bg-black/15'
            }`}
          >
            <span
              className={`inline-block h-6 w-6 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                safetyThreat ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Real-time Duplicate Warning */}
        {duplicates.length > 0 && (
          <div className="flex items-start gap-2 rounded-[14px] border border-[#FF9500]/30 bg-[#FF9500]/10 px-3 py-2 text-[11px] text-[#8A4600]">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF9500]" />
            <span>
              Similar active report in {location}: <strong>{duplicates[0].issue.complaintId}</strong>{' '}
              ({duplicates[0].similarityScore}% match)
            </span>
          </div>
        )}

        {/* Live Calculated Score Preview Strip */}
        <div className="rounded-[16px] border border-black/[0.06] bg-[#F9F9FB] p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1C1C1E]">
              <Sparkles className="h-3.5 w-3.5 text-[#007AFF]" />
              <span>Engine Preview</span>
            </div>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${scoreBadgeColors(
                liveResult.level
              )}`}
            >
              {liveResult.level} · {liveResult.score}/100
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#8E8E93]">
            <Building2 className="h-3.5 w-3.5 text-[#5856D6]" />
            <span>
              Auto-route: <strong className="text-[#1C1C1E]">{liveResult.recommendedDepartment}</strong>
            </span>
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="text-xs font-semibold text-[#FF3B30]">
            {errorMsg}
          </p>
        )}

        {/* Primary CTA */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="ios-pressable flex flex-1 items-center justify-center gap-2 rounded-[14px] bg-[#007AFF] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#0066D6] disabled:opacity-60"
          >
            {mode === 'simulate'
              ? 'Load Sample into Quick Report'
              : isSubmitting
              ? 'Scoring & Saving...'
              : 'Analyze & Submit Issue'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <Link
            to="/report"
            title="Full report form with photo upload"
            className="ios-pressable rounded-[14px] border border-black/[0.08] bg-[#F2F2F7] px-3.5 py-3 text-xs font-semibold text-[#1C1C1E] hover:bg-black/[0.06]"
          >
            + Photo
          </Link>
        </div>
      </form>
    </section>
  );
};
