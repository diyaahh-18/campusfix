import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  FileImage,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
  ExternalLink,
} from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import {
  calculationToBreakdownProps,
  PriorityBreakdownCard,
} from '../components/PriorityBreakdownCard';
import { PriorityBadge } from '../components/PriorityBadge';
import {
  CAMPUS_BUILDINGS,
  ISSUE_CATEGORIES,
  OPERATIONAL_IMPACT_OPTIONS,
  RECURRENCE_OPTIONS,
  SEVERITY_OPTIONS,
  URGENCY_OPTIONS,
} from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { detectPotentialDuplicates } from '../engine/duplicateDetector';
import { calculatePriority } from '../engine/priorityEngine';
import {
  Issue,
  IssueCategory,
  OperationalImpactLevel,
  RecurrenceLevel,
  SeverityLevel,
  UrgencyLevel,
} from '../types/campusfix';

interface FormErrors {
  title?: string;
  description?: string;
  location?: string;
  peopleAffected?: string;
  attachment?: string;
  submit?: string;
}

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ReportIssuePage: React.FC = () => {
  const { issues, submitIssue, currentUser } = useCampusFix();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('Electrical');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState(CAMPUS_BUILDINGS[0]);
  const [specificArea, setSpecificArea] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('Moderate');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Medium');
  const [peopleAffected, setPeopleAffected] = useState<string>('25');
  const [operationalImpact, setOperationalImpact] = useState<OperationalImpactLevel>('Moderate');
  const [recurrence, setRecurrence] = useState<RecurrenceLevel>('First Occurrence');
  const [immediateSafetyThreat, setImmediateSafetyThreat] = useState(false);

  const [attachment, setAttachment] = useState<
    | {
        fileUrl: string;
        fileName: string;
        fileType: string;
        fileSize: number;
      }
    | undefined
  >(undefined);

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedIssue, setSubmittedIssue] = useState<Issue | null>(null);

  const parsedPeople = Math.max(1, Number(peopleAffected) || 1);

  const duplicateMatches = useMemo(() => {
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

  const livePriority = useMemo(() => {
    return calculatePriority({
      title: title || `${category} issue`,
      description: description || 'Pending details',
      category,
      location,
      severity,
      urgency,
      peopleAffected: parsedPeople,
      operationalImpact,
      recurrence,
      immediateSafetyThreat,
      unresolvedSimilarCount: duplicateMatches.length,
    });
  }, [
    title,
    description,
    category,
    location,
    severity,
    urgency,
    parsedPeople,
    operationalImpact,
    recurrence,
    immediateSafetyThreat,
    duplicateMatches.length,
  ]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'Unsupported format. Please upload a JPG, PNG, or WEBP image.',
      }));
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        attachment: 'File exceeds 2 MB limit. Please select a smaller image.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAttachment({
          fileUrl: reader.result,
          fileName: file.name,
          fileType: file.type,
          fileSize: file.size,
        });
        setErrors((prev) => ({ ...prev, attachment: undefined }));
      }
    };
    reader.readAsDataURL(file);
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};
    if (title.trim().length < 5) {
      nextErrors.title = 'Please enter a descriptive issue title (at least 5 characters).';
    }
    if (description.trim().length < 15) {
      nextErrors.description =
        'Please describe the issue in detail (at least 15 characters) so staff can act quickly.';
    }
    if (!location) {
      nextErrors.location = 'Please select a campus building or location.';
    }
    const count = Number(peopleAffected);
    if (!Number.isFinite(count) || count < 1 || count > 5000) {
      nextErrors.peopleAffected = 'Enter an estimated number between 1 and 5000.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const created = await submitIssue({
        title: title.trim(),
        description: description.trim(),
        category,
        location,
        specificArea: specificArea.trim() || undefined,
        severity,
        urgency,
        peopleAffected: Math.round(Number(peopleAffected)),
        operationalImpact,
        recurrence,
        immediateSafetyThreat,
        attachment,
      });
      setSubmittedIssue(created);
    } catch (err) {
      setErrors({
        submit: err instanceof Error ? err.message : 'Unable to submit complaint right now.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReportAnother = () => {
    setSubmittedIssue(null);
    setTitle('');
    setDescription('');
    setSpecificArea('');
    setAttachment(undefined);
    setImmediateSafetyThreat(false);
    setErrors({});
  };

  if (submittedIssue) {
    return (
      <AppLayout
        title="Complaint Submitted"
        subtitle="Your issue has been logged, prioritized, and routed automatically."
      >
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-emerald-100 p-2.5 text-emerald-700">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <span className="font-mono text-xs font-bold text-indigo-600">
                    {submittedIssue.complaintId}
                  </span>
                  <h2 className="mt-0.5 text-xl font-bold text-slate-900">
                    {submittedIssue.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Reported in {submittedIssue.location}
                    {submittedIssue.specificArea ? ` (${submittedIssue.specificArea})` : ''} ·
                    Assigned to <strong>{submittedIssue.assignedDepartment}</strong>
                  </p>
                </div>
              </div>
              <PriorityBadge
                level={submittedIssue.priorityLevel}
                score={submittedIssue.priorityScore}
                safetyOverride={submittedIssue.safetyOverride}
                showScore
              />
            </div>

            <div className="mt-5">
              <PriorityBreakdownCard
                score={submittedIssue.priorityScore}
                level={submittedIssue.priorityLevel}
                safetyOverride={submittedIssue.safetyOverride}
                factors={submittedIssue.priorityFactors}
                explanation={submittedIssue.priorityExplanation}
                recommendedDepartment={submittedIssue.recommendedDepartment}
                suggestedResponseSla={submittedIssue.suggestedResponseSla}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReportAnother}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Report Another Issue
              </button>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  to="/my-complaints"
                  className="rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100"
                >
                  View My Complaints
                </Link>
                <Link
                  to={`/issues/${submittedIssue.id}`}
                  className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-800"
                >
                  Track Complaint Status →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Report a Campus Issue"
      subtitle={`Submitting as ${currentUser?.name ?? 'Aarav Mehta (Demo Student)'}`}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7"
        >
          {errors.submit && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {errors.submit}
            </div>
          )}

          {/* Duplicate Detection Banner */}
          {duplicateMatches.length > 0 && (
            <div
              role="status"
              className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
                <div className="flex-1">
                  <p className="font-semibold">
                    Potential Duplicate / Similar Active Complaint Detected
                  </p>
                  <p className="mt-1 text-xs text-amber-800">
                    These unresolved issues share the same building, category, or keywords. You can
                    inspect them first or still submit if yours is a separate occurrence.
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {duplicateMatches.map((m) => (
                      <li
                        key={m.issue.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-white px-3 py-2 text-xs"
                      >
                        <div>
                          <span className="font-mono font-semibold text-indigo-600">
                            {m.issue.complaintId}
                          </span>{' '}
                          <span className="font-medium text-slate-900">{m.issue.title}</span>
                          <p className="text-[11px] text-slate-500">
                            {m.similarityScore}% match · {m.reasons.join(' · ')}
                          </p>
                        </div>
                        <Link
                          to={`/issues/${m.issue.id}`}
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                        >
                          Inspect
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div>
            <label htmlFor="issue-title" className="block text-sm font-semibold text-slate-800">
              Issue Title <span className="text-red-500">*</span>
            </label>
            <input
              id="issue-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Exposed power outlet sparking near smartboard"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.title && (
              <p id="title-error" className="mt-1 text-xs font-medium text-red-600">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="issue-category"
                className="block text-sm font-semibold text-slate-800"
              >
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="issue-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
                htmlFor="issue-location"
                className="block text-sm font-semibold text-slate-800"
              >
                Campus Building / Location <span className="text-red-500">*</span>
              </label>
              <select
                id="issue-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-invalid={Boolean(errors.location)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {errors.location && (
                <p className="mt-1 text-xs font-medium text-red-600">{errors.location}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="specific-area" className="block text-sm font-semibold text-slate-800">
              Specific Room / Floor / Landmark
            </label>
            <input
              id="specific-area"
              type="text"
              value={specificArea}
              onChange={(e) => setSpecificArea(e.target.value)}
              placeholder="e.g., Room B204, 2nd Floor West Wing"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="issue-description"
              className="block text-sm font-semibold text-slate-800"
            >
              Detailed Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="issue-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, visible damage, safety risks, and when it started..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'desc-error' : undefined}
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.description && (
              <p id="desc-error" className="mt-1 text-xs font-medium text-red-600">
                {errors.description}
              </p>
            )}
          </div>

          {/* Context Factors for Priority Engine */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
              <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Context Inputs for Smart Prioritization
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="severity" className="block text-xs font-semibold text-slate-700">
                  Severity Level
                </label>
                <select
                  id="severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {SEVERITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="urgency" className="block text-xs font-semibold text-slate-700">
                  Response Urgency
                </label>
                <select
                  id="urgency"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {URGENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="people-affected"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Estimated People Affected <span className="text-red-500">*</span>
                </label>
                <input
                  id="people-affected"
                  type="number"
                  min={1}
                  max={5000}
                  value={peopleAffected}
                  onChange={(e) => setPeopleAffected(e.target.value)}
                  aria-invalid={Boolean(errors.peopleAffected)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                {errors.peopleAffected && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.peopleAffected}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="operational-impact"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Operational / Academic Impact
                </label>
                <select
                  id="operational-impact"
                  value={operationalImpact}
                  onChange={(e) => setOperationalImpact(e.target.value as OperationalImpactLevel)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {OPERATIONAL_IMPACT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="recurrence" className="block text-xs font-semibold text-slate-700">
                  Duration / Recurrence
                </label>
                <select
                  id="recurrence"
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as RecurrenceLevel)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                >
                  {RECURRENCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-red-200 bg-red-50/70 p-3">
              <input
                type="checkbox"
                checked={immediateSafetyThreat}
                onChange={(e) => setImmediateSafetyThreat(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-red-300 text-red-600 focus:ring-red-500"
              />
              <div>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-red-900">
                  <ShieldAlert className="h-4 w-4 text-red-600" aria-hidden="true" />
                  Immediate Threat to Human Safety
                </span>
                <span className="block text-xs text-red-700">
                  Check this only for hazards like live exposed wiring, fire/smoke, gas/chemical
                  leaks, or structural collapse risk. Triggers Critical Safety Override.
                </span>
              </div>
            </label>
          </div>

          {/* Optional Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-slate-800">
              Optional Photo Evidence (JPG, PNG, WEBP · Max 2 MB)
            </label>
            {!attachment ? (
              <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center hover:border-indigo-400 hover:bg-indigo-50/30">
                <Upload className="h-6 w-6 text-slate-400" aria-hidden="true" />
                <span className="mt-2 text-xs font-semibold text-slate-700">
                  Click to attach an image
                </span>
                <span className="mt-0.5 text-[11px] text-slate-500">
                  Helps maintenance staff diagnose faster
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            ) : (
              <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center gap-3">
                  <img
                    src={attachment.fileUrl}
                    alt="Uploaded issue preview"
                    className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                  />
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                      <FileImage className="h-3.5 w-3.5 text-indigo-600" />
                      {attachment.fileName}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {(attachment.fileSize / 1024).toFixed(0)} KB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(undefined)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  aria-label="Remove attached image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {errors.attachment && (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.attachment}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Calculating Priority & Submitting...' : 'Submit Campus Issue'}
            </button>
          </div>
        </form>

        {/* Live Priority Preview Column */}
        <div className="space-y-4 lg:col-span-5">
          <div className="sticky top-20 space-y-4">
            <PriorityBreakdownCard {...calculationToBreakdownProps(livePriority)} compact />
            <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
              <p className="font-semibold text-slate-800">How this preview works</p>
              <p className="mt-1 leading-relaxed">
                As you fill out the complaint details, CampusFix evaluates safety risk (35%), people
                affected (20%), urgency (20%), operational impact (15%), and recurrence (10%) in
                real time — no black-box guessing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
