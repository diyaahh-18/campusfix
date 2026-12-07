import {
  BUILDING_CRITICALITY_BONUS,
  CATEGORY_TO_DEPARTMENT,
  PRIORITY_WEIGHTS,
} from '../constants/campus';
import {
  DepartmentName,
  IssueCategory,
  OperationalImpactLevel,
  PriorityCalculationResult,
  PriorityLevel,
  RecurrenceLevel,
  SeverityLevel,
  UrgencyLevel,
} from '../types/campusfix';

export interface PriorityInput {
  title: string;
  description: string;
  category: IssueCategory;
  location: string;
  severity: SeverityLevel;
  urgency: UrgencyLevel;
  peopleAffected: number;
  operationalImpact: OperationalImpactLevel;
  recurrence: RecurrenceLevel;
  immediateSafetyThreat: boolean;
  unresolvedSimilarCount?: number;
}

const SAFETY_KEYWORDS = [
  'spark',
  'sparking',
  'exposed wire',
  'live wire',
  'short circuit',
  'fire',
  'smoke',
  'gas leak',
  'chemical spill',
  'shock',
  'electrocution',
  'collapse',
  'falling',
  'broken glass',
  'flood',
  'slippery',
  'hazard',
  'unlit',
  'pitch dark',
  'injury',
  'emergency',
];

const SEVERITY_BASE_SCORE: Record<SeverityLevel, number> = {
  Low: 15,
  Moderate: 40,
  High: 72,
  Severe: 95,
};

const CATEGORY_SAFETY_BASELINE: Record<IssueCategory, number> = {
  'Campus Safety & Lighting': 40,
  Electrical: 32,
  'Laboratory Equipment': 28,
  'Plumbing & Water': 20,
  'Sanitation & Housekeeping': 18,
  'Classroom & Furniture': 14,
  'Internet & IT': 8,
};

const URGENCY_SCORE: Record<UrgencyLevel, number> = {
  Low: 20,
  Medium: 50,
  High: 80,
  Immediate: 100,
};

const OPERATIONAL_IMPACT_SCORE: Record<OperationalImpactLevel, number> = {
  Minimal: 15,
  Moderate: 45,
  Significant: 75,
  Severe: 100,
};

const RECURRENCE_SCORE: Record<RecurrenceLevel, number> = {
  'First Occurrence': 15,
  Occasional: 50,
  Frequent: 80,
  Chronic: 100,
};

function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * Normalizes estimated people affected to a 0–100 scale.
 * Uses realistic campus crowd brackets so 1–2 people stays low while
 * full lecture halls / hostels / campus-wide outages score near 100.
 */
export function normalizePeopleAffected(count: number): number {
  const safeCount = Number.isFinite(count) ? Math.max(1, count) : 1;
  if (safeCount <= 2) return 15;
  if (safeCount <= 10) return 35;
  if (safeCount <= 25) return 55;
  if (safeCount <= 60) return 75;
  if (safeCount <= 150) return 90;
  return 100;
}

/**
 * Calculates safety risk (0–100) from explicit hazard toggle,
 * severity, category risk baseline, and safety keyword signals.
 */
export function calculateSafetyRisk(input: PriorityInput): {
  score: number;
  detectedKeywords: string[];
} {
  if (input.immediateSafetyThreat) {
    return { score: 100, detectedKeywords: [] };
  }

  const combinedText = `${input.title} ${input.description}`.toLowerCase();
  const detectedKeywords = SAFETY_KEYWORDS.filter((kw) => combinedText.includes(kw));

  const severityComponent = SEVERITY_BASE_SCORE[input.severity] * 0.55;
  const categoryComponent = CATEGORY_SAFETY_BASELINE[input.category] * 0.8;
  const keywordBonus = Math.min(25, detectedKeywords.length * 12);

  return {
    score: clamp(severityComponent + categoryComponent + keywordBonus),
    detectedKeywords,
  };
}

export function recommendDepartment(category: IssueCategory): DepartmentName {
  return CATEGORY_TO_DEPARTMENT[category] ?? 'Infrastructure Department';
}

export function getSuggestedSla(level: PriorityLevel): string {
  switch (level) {
    case 'Critical':
      return 'Immediate response (within 1–2 hours)';
    case 'High':
      return 'Urgent response (within 6 hours)';
    case 'Medium':
      return 'Standard response (within 24–48 hours)';
    case 'Low':
      return 'Scheduled maintenance (within 3–5 business days)';
  }
}

export function classifyPriorityLevel(score: number, safetyOverride: boolean): PriorityLevel {
  if (safetyOverride || score >= 80) return 'Critical';
  if (score >= 60) return 'High';
  if (score >= 35) return 'Medium';
  return 'Low';
}

/**
 * Deterministic, transparent Priority Calculation Engine.
 * Evaluates Safety Risk (35%), People Affected (20%), Urgency (20%),
 * Operational Impact (15%), and Recurrence (10%), plus Safety Override.
 */
export function calculatePriority(input: PriorityInput): PriorityCalculationResult {
  const { score: safetyRisk, detectedKeywords } = calculateSafetyRisk(input);
  const peopleAffected = normalizePeopleAffected(input.peopleAffected);

  // Urgency blends selected urgency with high severity signal
  const urgencyBase = URGENCY_SCORE[input.urgency];
  const severityModifier = input.severity === 'Severe' ? 10 : input.severity === 'High' ? 5 : 0;
  const urgency = clamp(urgencyBase + severityModifier);

  // Operational impact blends selected impact with building criticality
  const impactBase = OPERATIONAL_IMPACT_SCORE[input.operationalImpact];
  const buildingBonus = BUILDING_CRITICALITY_BONUS[input.location] ?? 5;
  const operationalImpact = clamp(impactBase * 0.88 + buildingBonus);

  // Recurrence blends user-reported recurrence with unresolved similar issues on campus
  const recurrenceBase = RECURRENCE_SCORE[input.recurrence];
  const duplicateBoost = Math.min(30, (input.unresolvedSimilarCount ?? 0) * 15);
  const recurrence = clamp(recurrenceBase + duplicateBoost);

  const weightedScore = clamp(
    safetyRisk * PRIORITY_WEIGHTS.safetyRisk +
      peopleAffected * PRIORITY_WEIGHTS.peopleAffected +
      urgency * PRIORITY_WEIGHTS.urgency +
      operationalImpact * PRIORITY_WEIGHTS.operationalImpact +
      recurrence * PRIORITY_WEIGHTS.recurrence
  );

  const safetyOverride = input.immediateSafetyThreat;
  const level = classifyPriorityLevel(weightedScore, safetyOverride);
  const recommendedDept = recommendDepartment(input.category);
  const suggestedResponseSla = getSuggestedSla(level);

  const explanation = buildContextExplanation({
    input,
    score: weightedScore,
    level,
    safetyOverride,
    recommendedDept,
    suggestedResponseSla,
    safetyRisk,
    peopleAffected,
    operationalImpact,
    recurrence,
    detectedKeywords,
  });

  return {
    score: weightedScore,
    level,
    safetyOverride,
    factors: {
      safetyRisk,
      peopleAffected,
      urgency,
      operationalImpact,
      recurrence,
    },
    recommendedDepartment: recommendedDept,
    suggestedResponseSla,
    explanation,
  };
}

function buildContextExplanation(params: {
  input: PriorityInput;
  score: number;
  level: PriorityLevel;
  safetyOverride: boolean;
  recommendedDept: DepartmentName;
  suggestedResponseSla: string;
  safetyRisk: number;
  peopleAffected: number;
  operationalImpact: number;
  recurrence: number;
  detectedKeywords: string[];
}): string {
  const {
    input,
    score,
    level,
    safetyOverride,
    recommendedDept,
    suggestedResponseSla,
    safetyRisk,
    peopleAffected,
    operationalImpact,
    recurrence,
    detectedKeywords,
  } = params;

  const reasons: string[] = [];

  if (safetyOverride) {
    reasons.push('it flags an immediate threat to human safety (Safety Override triggered)');
  } else if (safetyRisk >= 70) {
    const kwText =
      detectedKeywords.length > 0 ? ` (${detectedKeywords.slice(0, 2).join(', ')})` : '';
    reasons.push(`it carries elevated safety risk${kwText}`);
  }

  if (peopleAffected >= 75) {
    reasons.push(`it affects ~${input.peopleAffected} people at ${input.location}`);
  } else if (peopleAffected >= 35) {
    reasons.push(`it impacts multiple users (~${input.peopleAffected}) in ${input.location}`);
  }

  if (operationalImpact >= 70) {
    reasons.push(`it causes ${input.operationalImpact.toLowerCase()} operational disruption`);
  }

  if (input.urgency === 'Immediate' || input.urgency === 'High') {
    reasons.push(`${input.urgency.toLowerCase()} response urgency was indicated`);
  }

  if (recurrence >= 70 || (input.unresolvedSimilarCount ?? 0) > 0) {
    reasons.push(
      (input.unresolvedSimilarCount ?? 0) > 0
        ? `similar unresolved complaints already exist at ${input.location}`
        : `it is a ${input.recurrence.toLowerCase()} problem`
    );
  }

  if (reasons.length === 0) {
    reasons.push(
      `it is a ${input.severity.toLowerCase()}-severity ${input.category.toLowerCase()} issue in ${input.location} affecting ~${input.peopleAffected} ${input.peopleAffected === 1 ? 'person' : 'people'}`
    );
  }

  const joinedReasons =
    reasons.length === 1
      ? reasons[0]
      : `${reasons.slice(0, -1).join(', ')} and ${reasons[reasons.length - 1]}`;

  const overrideSuffix =
    safetyOverride && score < 80 ? ` (Calculated score: ${score}/100; escalated via Safety Override)` : ` (Score: ${score}/100)`;

  return `Classified as ${level.toUpperCase()} priority${overrideSuffix} because ${joinedReasons}. Recommended department: ${recommendedDept} — ${suggestedResponseSla}.`;
}
