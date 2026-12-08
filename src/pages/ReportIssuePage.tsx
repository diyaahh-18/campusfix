import React, { useMemo, useState } from 'react';
import { ShieldAlert, Sparkles } from 'lucide-react';
import { AppLayout } from '../components/AppLayout';
import {
  calculationToBreakdownProps,
  PriorityBreakdownCard,
} from '../components/PriorityBreakdownCard';
import { DuplicateWarningBanner } from '../components/issue/DuplicateWarningBanner';
import { ImageUploadField, UploadedAttachment } from '../components/issue/ImageUploadField';
import { IssueConfirmationCard } from '../components/issue/IssueConfirmationCard';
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
import { useDebounce } from '../hooks/useDebounce';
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

  const [attachment, setAttachment] = useState<UploadedAttachment | undefined>(undefined);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedIssue, setSubmittedIssue] = useState<Issue | null>(null);

  const parsedPeople = Math.max(1, Number(peopleAffected) || 1);
  const debouncedTitle = useDebounce(title, 200);
  const debouncedDescription = useDebounce(description, 200);

  const duplicateMatches = useMemo(() => {
    return detectPotentialDuplicates(
      {
        title: debouncedTitle,
        description: debouncedDescription,
        category,
        location,
      },
      issues
    );
  }, [debouncedTitle, debouncedDescription, category, location, issues]);

  const livePriority = useMemo(() => {
    return calculatePriority({
      title: debouncedTitle || `${category} issue`,
      description: debouncedDescription || 'Pending details',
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
    debouncedTitle,
    debouncedDescription,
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
        <IssueConfirmationCard issue={submittedIssue} onReportAnother={handleReportAnother} />
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Report a Campus Issue"
      subtitle={`Submitting as ${currentUser?.name ?? 'Guest Reporter'}`}
    >
      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="brutal-card-static space-y-5 bg-white p-6 lg:col-span-7"
        >
          {errors.submit && (
            <div
              role="alert"
              className="rounded-lg border-2 border-[#111111] bg-[#FF5757] p-3 text-xs font-bold text-white"
            >
              {errors.submit}
            </div>
          )}

          <DuplicateWarningBanner matches={duplicateMatches} />

          <div>
            <label htmlFor="issue-title" className="block text-xs font-extrabold uppercase text-[#111111]">
              Issue Title <span className="text-[#FF5757]">*</span>
            </label>
            <input
              id="issue-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Exposed power outlet sparking near smartboard"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'title-error' : undefined}
              className="brutal-input mt-1.5 w-full px-3.5 py-2.5 text-sm font-medium text-[#111111]"
            />
            {errors.title && (
              <p id="title-error" role="alert" className="mt-1 text-xs font-bold text-[#FF5757]">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="issue-category" className="block text-xs font-extrabold uppercase text-[#111111]">
                Category <span className="text-[#FF5757]">*</span>
              </label>
              <select
                id="issue-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="brutal-input mt-1.5 w-full px-3 py-2.5 text-sm font-bold text-[#111111]"
              >
                {ISSUE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="issue-location" className="block text-xs font-extrabold uppercase text-[#111111]">
                Campus Building / Location <span className="text-[#FF5757]">*</span>
              </label>
              <select
                id="issue-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-invalid={Boolean(errors.location)}
                className="brutal-input mt-1.5 w-full px-3 py-2.5 text-sm font-bold text-[#111111]"
              >
                {CAMPUS_BUILDINGS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {errors.location && (
                <p role="alert" className="mt-1 text-xs font-bold text-[#FF5757]">
                  {errors.location}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="specific-area" className="block text-xs font-extrabold uppercase text-[#111111]">
              Specific Room / Floor / Landmark
            </label>
            <input
              id="specific-area"
              type="text"
              value={specificArea}
              onChange={(e) => setSpecificArea(e.target.value)}
              placeholder="e.g., Room B204, 2nd Floor West Wing"
              className="brutal-input mt-1.5 w-full px-3.5 py-2.5 text-sm font-medium text-[#111111]"
            />
          </div>

          <div>
            <label htmlFor="issue-description" className="block text-xs font-extrabold uppercase text-[#111111]">
              Detailed Description <span className="text-[#FF5757]">*</span>
            </label>
            <textarea
              id="issue-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what happened, visible damage, safety risks, and when it started..."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'desc-error' : undefined}
              className="brutal-input mt-1.5 w-full px-3.5 py-2.5 text-sm font-medium text-[#111111]"
            />
            {errors.description && (
              <p id="desc-error" role="alert" className="mt-1 text-xs font-bold text-[#FF5757]">
                {errors.description}
              </p>
            )}
          </div>

          <div className="space-y-4 rounded-xl border-2 border-[#111111] bg-[#FDFBF7] p-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#111111]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Context Inputs for Smart Prioritization
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="severity" className="block text-xs font-bold text-[#111111]">
                  Severity Level
                </label>
                <select
                  id="severity"
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                  className="brutal-input mt-1 w-full px-3 py-2 text-xs font-bold text-[#111111]"
                >
                  {SEVERITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="urgency" className="block text-xs font-bold text-[#111111]">
                  Response Urgency
                </label>
                <select
                  id="urgency"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                  className="brutal-input mt-1 w-full px-3 py-2 text-xs font-bold text-[#111111]"
                >
                  {URGENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="people-affected" className="block text-xs font-bold text-[#111111]">
                  Estimated People Affected <span className="text-[#FF5757]">*</span>
                </label>
                <input
                  id="people-affected"
                  type="number"
                  min={1}
                  max={5000}
                  value={peopleAffected}
                  onChange={(e) => setPeopleAffected(e.target.value)}
                  aria-invalid={Boolean(errors.peopleAffected)}
                  className="brutal-input mt-1 w-full px-3 py-2 text-sm font-bold text-[#111111]"
                />
                {errors.peopleAffected && (
                  <p role="alert" className="mt-1 text-xs font-bold text-[#FF5757]">
                    {errors.peopleAffected}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="operational-impact" className="block text-xs font-bold text-[#111111]">
                  Operational / Academic Impact
                </label>
                <select
                  id="operational-impact"
                  value={operationalImpact}
                  onChange={(e) => setOperationalImpact(e.target.value as OperationalImpactLevel)}
                  className="brutal-input mt-1 w-full px-3 py-2 text-xs font-bold text-[#111111]"
                >
                  {OPERATIONAL_IMPACT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="recurrence" className="block text-xs font-bold text-[#111111]">
                  Duration / Recurrence
                </label>
                <select
                  id="recurrence"
                  value={recurrence}
                  onChange={(e) => setRecurrence(e.target.value as RecurrenceLevel)}
                  className="brutal-input mt-1 w-full px-3 py-2 text-xs font-bold text-[#111111]"
                >
                  {RECURRENCE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label} — {opt.hint}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border-2 border-[#111111] bg-[#FF5757]/15 p-3">
              <input
                id="safety-threat"
                type="checkbox"
                checked={immediateSafetyThreat}
                onChange={(e) => setImmediateSafetyThreat(e.target.checked)}
                className="mt-0.5 h-4 w-4 cursor-pointer accent-[#FF5757]"
              />
              <div>
                <label
                  htmlFor="safety-threat"
                  className="flex cursor-pointer items-center gap-1.5 text-sm font-extrabold text-[#111111]"
                >
                  <ShieldAlert className="h-4 w-4 text-[#FF5757]" aria-hidden="true" />
                  Immediate Threat to Human Safety
                </label>
                <span className="block text-xs font-medium text-[#222222]">
                  Check this only for hazards like live exposed wiring, fire/smoke, gas/chemical
                  leaks, or structural collapse risk. Triggers Critical Safety Override.
                </span>
              </div>
            </div>
          </div>

          <ImageUploadField
            attachment={attachment}
            error={errors.attachment}
            onChange={setAttachment}
            onError={(msg) => setErrors((prev) => ({ ...prev, attachment: msg }))}
          />

          <div className="flex items-center justify-end gap-3 border-t-2 border-[#111111] pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="brutal-btn bg-[#FFDE59] px-6 py-2.5 font-display text-sm font-extrabold uppercase text-[#111111] disabled:opacity-60"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Campus Issue'}
            </button>
          </div>
        </form>

        <div className="space-y-4 lg:col-span-5" aria-live="polite">
          <div className="sticky top-24 space-y-4">
            <PriorityBreakdownCard {...calculationToBreakdownProps(livePriority)} compact />
            <div className="brutal-card-static bg-white p-4 text-xs text-[#222222]">
              <p className="font-display font-extrabold uppercase text-[#111111]">
                How this preview works
              </p>
              <p className="mt-1 leading-relaxed">
                As you fill out the complaint details, CampusFix evaluates safety risk (35%), people
                affected (20%), urgency (20%), operational impact (15%), and recurrence (10%) in
                real time using weighted operational criteria.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};
