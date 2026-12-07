import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Flame,
  ShieldAlert,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { CAMPUS_BUILDINGS, ISSUE_CATEGORIES } from '../../constants/campus';
import { useCampusFix } from '../../context/CampusFixContext';
import { detectPotentialDuplicates } from '../../engine/duplicateDetector';
import { calculatePriority } from '../../engine/priorityEngine';
import {
  Issue,
  IssueCategory,
  OperationalImpactLevel,
  PriorityLevel,
  RecurrenceLevel,
  SeverityLevel,
  UrgencyLevel,
} from '../../types/campusfix';

const URGENCY_OPTIONS: UrgencyLevel[] = ['Low', 'Medium', 'High', 'Immediate'];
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

const PITCH_PRESETS: Array<{
  label: string;
  title: string;
  category: IssueCategory;
  location: string;
  description: string;
  urgency: UrgencyLevel;
  people: number;
  recurrence: RecurrenceLevel;
  safety: boolean;
}> = [
  {
    label: '⚡ Sparking Socket',
    title: 'Sparking wall socket behind smartboard in Block A',
    category: 'Electrical',
    location: 'Academic Block A',
    description:
      'Main 16A power outlet sparks whenever projector turns on, strong burnt insulation smell.',
    urgency: 'Immediate',
    people: 65,
    recurrence: 'Occasional',
    safety: true,
  },
  {
    label: '🌐 Lab Wi-Fi Dead',
    title: 'Complete internet outage in CS Lab 2 workstations',
    category: 'Internet & IT',
    location: 'Computer Science Lab Wing',
    description:
      'All 48 desktops and Wi-Fi access point lost connectivity during practical coding exam.',
    urgency: 'High',
    people: 55,
    recurrence: 'Frequent',
    safety: false,
  },
  {
    label: '🪑 Loose Desk Hinge',
    title: 'Two loose desk writing flaps in Room B105',
    category: 'Classroom & Furniture',
    location: 'Academic Block B',
    description:
      'Last row desk hinges are loose and wobble slightly when writing lecture notes.',
    urgency: 'Low',
    people: 4,
    recurrence: 'First Occurrence',
    safety: false,
  },
];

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

export const BrutalSplitStage: React.FC = () => {
  const { issues, submitIssue } = useCampusFix();

  const [title, setTitle] = useState(PITCH_PRESETS[0].title);
  const [category, setCategory] = useState<IssueCategory>(PITCH_PRESETS[0].category);
  const [location, setLocation] = useState(PITCH_PRESETS[0].location);
  const [description, setDescription] = useState(PITCH_PRESETS[0].description);
  const [urgency, setUrgency] = useState<UrgencyLevel>(PITCH_PRESETS[0].urgency);
  const [peopleAffected, setPeopleAffected] = useState(PITCH_PRESETS[0].people);
  const [recurrence, setRecurrence] = useState<RecurrenceLevel>(PITCH_PRESETS[0].recurrence);
  const [safetyThreat, setSafetyThreat] = useState(PITCH_PRESETS[0].safety);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedIssue, setSubmittedIssue] = useState<Issue | null>(null);

  const duplicates = useMemo(() => {
    return detectPotentialDuplicates({ title, description, category, location }, issues);
  }, [title, description, category, location, issues]);

  const livePriority = useMemo(() => {
    return calculatePriority({
      title: title || `${category} campus issue`,
      description: description || 'Pending issue description',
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

  const applyPreset = (preset: (typeof PITCH_PRESETS)[number]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setLocation(preset.location);
    setDescription(preset.description);
    setUrgency(preset.urgency);
    setPeopleAffected(preset.people);
    setRecurrence(preset.recurrence);
    setSafetyThreat(preset.safety);
    setSubmittedIssue(null);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    if (title.trim().length < 5) {
      setErrorMsg('Issue title must be at least 5 characters!');
      return;
    }
    if (description.trim().length < 15) {
      setErrorMsg('Please add at least 15 characters describing the issue.');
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
      setSubmittedIssue(created);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit issue.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Punchy Hero Title Block */}
      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border-2 border-[#111111] bg-[#FFDE59] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#111111] shadow-brutal-sm">
            <Sparkles className="h-3.5 w-3.5" />
            Report · Prioritize · Resolve · Improve
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-[#111111] sm:text-5xl">
            NO MORE LOST{' '}
            <span className="inline-block -rotate-1 border-2 border-[#111111] bg-[#FF5757] px-2.5 py-0.5 text-white shadow-brutal-sm">
              CAMPUS
            </span>{' '}
            COMPLAINTS.
          </h1>
          <p className="mt-3 max-w-2xl text-base font-medium text-[#222222]">
            Test our live 5-factor Priority Engine right here: tweak the controls on the left and
            watch CampusFix score hazards, detect duplicates, and dispatch departments in real time.
          </p>
        </div>

        {/* 1-Click Pitch Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#111111]">
            Pitch Presets:
          </span>
          {PITCH_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset)}
              className="brutal-btn bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Split-Screen Main Stage */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* LEFT SIDE: Interactive Controls & Step-by-Step Inputs */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="brutal-card-static space-y-5 bg-white p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b-2 border-[#111111] pb-3">
            <h2 className="font-display text-xl font-extrabold uppercase tracking-tight">
              01 / Interactive Issue Builder
            </h2>
            <span className="brutal-sticker bg-[#7ED957] px-2.5 py-0.5 text-[11px] font-extrabold uppercase">
              Live Engine
            </span>
          </div>

          {/* Step 1: Title */}
          <div>
            <label
              htmlFor="brutal-title"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider"
            >
              Step 1 · Issue Headline *
            </label>
            <input
              id="brutal-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What broke on campus?"
              className="brutal-input w-full px-3.5 py-2.5 text-sm font-medium text-[#111111]"
            />
          </div>

          {/* Step 2: Category & Building */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="brutal-cat"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider"
              >
                Step 2 · Category
              </label>
              <select
                id="brutal-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="brutal-input w-full px-3 py-2.5 text-sm font-bold text-[#111111]"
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
                htmlFor="brutal-building"
                className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider"
              >
                Building / Zone
              </label>
              <select
                id="brutal-building"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="brutal-input w-full px-3 py-2.5 text-sm font-bold text-[#111111]"
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Step 3: Chunky Urgency Toggles & People Slider */}
          <div className="space-y-4 rounded-[12px] border-2 border-[#111111] bg-[#FDFBF7] p-4">
            <div>
              <span className="mb-2 block text-xs font-extrabold uppercase tracking-wider">
                Step 3 · Urgency &amp; Severity
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {URGENCY_OPTIONS.map((opt) => {
                  const active = urgency === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setUrgency(opt)}
                      className={`brutal-btn px-3 py-2 text-xs font-extrabold uppercase ${
                        active
                          ? 'bg-[#FFDE59] text-[#111111]'
                          : 'bg-white text-[#111111] opacity-85'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold uppercase">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" /> People Affected
                  </span>
                  <span className="rounded border-2 border-[#111111] bg-[#FFDE59] px-2 py-0.5 text-xs font-extrabold">
                    ~{peopleAffected}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Estimated people affected"
                  min={1}
                  max={200}
                  value={peopleAffected}
                  onChange={(e) => setPeopleAffected(Number(e.target.value))}
                  className="h-2.5 w-full cursor-pointer accent-[#111111]"
                />
              </div>

              <div>
                <label
                  htmlFor="brutal-recurrence"
                  className="mb-1.5 block text-xs font-extrabold uppercase"
                >
                  Recurrence
                </label>
                <select
                  id="brutal-recurrence"
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as RecurrenceLevel)}
                  className="brutal-input w-full px-3 py-1.5 text-xs font-bold text-[#111111]"
                >
                  <option value="First Occurrence">First Occurrence</option>
                  <option value="Occasional">Occasional</option>
                  <option value="Frequent">Frequent</option>
                  <option value="Chronic">Chronic (&gt; 7 Days)</option>
                </select>
              </div>
            </div>

            {/* Chunky Safety Override Toggle */}
            <div className="flex items-center justify-between gap-3 rounded-[10px] border-2 border-[#111111] bg-white p-3">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg border-2 border-[#111111] bg-[#FF5757] p-1.5 text-white">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-extrabold uppercase text-[#111111]">
                    Immediate Safety Threat!
                  </p>
                  <p className="text-[11px] font-medium text-[#444444]">
                    Forces CRITICAL priority override regardless of score
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={safetyThreat}
                aria-label="Immediate Threat to Human Safety"
                onClick={() => setSafetyThreat((v) => !v)}
                className={`brutal-btn px-3.5 py-1.5 text-xs font-extrabold uppercase ${
                  safetyThreat ? 'bg-[#FF5757] text-white' : 'bg-[#FDFBF7] text-[#111111]'
                }`}
              >
                {safetyThreat ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Step 4: Description */}
          <div>
            <label
              htmlFor="brutal-desc"
              className="mb-1.5 block text-xs font-extrabold uppercase tracking-wider"
            >
              Step 4 · Detailed Context *
            </label>
            <textarea
              id="brutal-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain exact location, hazard, and impact..."
              className="brutal-input w-full px-3.5 py-2.5 text-sm font-medium text-[#111111]"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-[10px] border-2 border-[#111111] bg-[#FF5757] px-3.5 py-2.5 text-xs font-bold text-white"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="brutal-btn flex flex-1 items-center justify-center gap-2 bg-[#FFDE59] px-5 py-3.5 font-display text-sm font-extrabold uppercase tracking-wide text-[#111111] disabled:opacity-60"
            >
              <Zap className="h-4 w-4 fill-[#111111]" />
              {isSubmitting ? 'Calculating & Saving...' : 'Run Triage & Submit Issue'}
              <ArrowRight className="h-4 w-4 stroke-[2.5]" />
            </button>
            <Link
              to="/report"
              className="brutal-btn bg-white px-4 py-3.5 text-xs font-extrabold uppercase text-[#111111]"
            >
              + Photo Form
            </Link>
          </div>
        </form>

        {/* RIGHT SIDE: Live Dynamic Output Cards with Colorful Status Stickers */}
        <div className="space-y-5 lg:col-span-5">
          {/* Live Output Card */}
          <div className="brutal-card-static relative bg-white p-5 sm:p-6">
            {/* Floating Rotated Sticker */}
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
                  02 / Real-Time Decision Output
                </p>
                <h2 className="font-display text-3xl font-extrabold text-[#111111]">
                  {livePriority.score}
                  <span className="text-base font-bold text-[#666666]"> / 100</span>
                </h2>
              </div>
              {livePriority.safetyOverride && (
                <span className="brutal-sticker -rotate-2 bg-[#FF5757] px-3 py-1 text-[11px] font-extrabold uppercase text-white">
                  Safety Override!
                </span>
              )}
            </div>

            {/* Department & SLA Stickers */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[12px] border-2 border-[#111111] bg-[#7ED957] p-3">
                <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase">
                  <Building2 className="h-3.5 w-3.5" /> Assigned Dept
                </p>
                <p className="mt-1 font-display text-sm font-extrabold text-[#111111]">
                  {livePriority.recommendedDepartment}
                </p>
              </div>
              <div className="rounded-[12px] border-2 border-[#111111] bg-[#FFDE59] p-3">
                <p className="flex items-center gap-1 text-[10px] font-extrabold uppercase">
                  <Clock className="h-3.5 w-3.5" /> Target SLA
                </p>
                <p className="mt-1 text-xs font-extrabold text-[#111111]">
                  {livePriority.suggestedResponseSla}
                </p>
              </div>
            </div>

            {/* Context Explanation */}
            <div className="mt-4 rounded-[12px] border-2 border-[#111111] bg-[#FDFBF7] p-3.5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#111111]">
                Why This Score?
              </p>
              <p className="mt-1 text-xs font-medium leading-relaxed text-[#222222]">
                {livePriority.explanation}
              </p>
            </div>

            {/* 5 Weighted Factor Bars */}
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

          {/* Duplicate Detector Warning Sticker Card */}
          {duplicates.length > 0 && (
            <div className="brutal-card-static bg-[#FFDE59] p-4">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-[#111111]" />
                <div className="flex-1">
                  <p className="font-display text-xs font-extrabold uppercase">
                    Duplicate Radar Triggered! ({duplicates[0].similarityScore}% Match)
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

          {/* Post-Submission Ticket Card */}
          {submittedIssue && (
            <div className="brutal-card-static bg-[#7ED957] p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 stroke-[2.5] text-[#111111]" />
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
                <Flame className="h-5 w-5 text-[#FFDE59]" />
                <span className="text-xs font-bold">
                  Ready for live pitch — hit &ldquo;Run Triage &amp; Submit&rdquo; to persist!
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
