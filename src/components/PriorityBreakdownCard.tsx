import React from 'react';
import { Brain, ShieldAlert, Building2, Clock } from 'lucide-react';
import { PriorityCalculationResult, PriorityFactorBreakdown, PriorityLevel } from '../types/campusfix';
import { PriorityBadge } from './PriorityBadge';

interface PriorityBreakdownCardProps {
  score: number;
  level: PriorityLevel;
  safetyOverride: boolean;
  factors: PriorityFactorBreakdown;
  explanation: string;
  recommendedDepartment: string;
  suggestedResponseSla: string;
  compact?: boolean;
}

const FACTOR_META: Array<{
  key: keyof PriorityFactorBreakdown;
  label: string;
  weight: string;
}> = [
  { key: 'safetyRisk', label: 'Safety Risk', weight: '35%' },
  { key: 'peopleAffected', label: 'People Affected', weight: '20%' },
  { key: 'urgency', label: 'Urgency', weight: '20%' },
  { key: 'operationalImpact', label: 'Operational Impact', weight: '15%' },
  { key: 'recurrence', label: 'Recurrence', weight: '10%' },
];

export const PriorityBreakdownCard: React.FC<PriorityBreakdownCardProps> = ({
  score,
  level,
  safetyOverride,
  factors,
  explanation,
  recommendedDepartment,
  suggestedResponseSla,
  compact = false,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
            <Brain className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Intelligent Priority Analysis
            </h3>
            <p className="text-xs text-slate-500">Transparent weighted scoring engine</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PriorityBadge level={level} score={score} safetyOverride={safetyOverride} showScore />
        </div>
      </div>

      {safetyOverride && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <span className="font-semibold">Safety Override Triggered:</span> Immediate threat to
            human safety forces <span className="font-semibold">Critical</span> classification
            regardless of raw weighted score ({score}/100).
          </div>
        </div>
      )}

      <p className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-700">
        {explanation}
      </p>

      <div className={`mt-4 grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5">
          <Building2 className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Recommended Dept
            </p>
            <p className="truncate text-xs font-semibold text-slate-800">{recommendedDepartment}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5">
          <Clock className="h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Response SLA
            </p>
            <p className="truncate text-xs font-semibold text-slate-800">{suggestedResponseSla}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500">
          <span>Factor Breakdown (0–100)</span>
          <span className="font-semibold text-slate-800">Weighted Total: {score}/100</span>
        </div>
        {FACTOR_META.map((item) => {
          const val = factors[item.key];
          return (
            <div key={item.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="text-slate-600">
                  {item.label}{' '}
                  <span className="text-[11px] text-slate-400">({item.weight})</span>
                </span>
                <span className="font-semibold text-slate-800">{val}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    val >= 80
                      ? 'bg-red-500'
                      : val >= 60
                      ? 'bg-orange-500'
                      : val >= 35
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                  }`}
                  style={{ width: `${val}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export function calculationToBreakdownProps(calc: PriorityCalculationResult) {
  return {
    score: calc.score,
    level: calc.level,
    safetyOverride: calc.safetyOverride,
    factors: calc.factors,
    explanation: calc.explanation,
    recommendedDepartment: calc.recommendedDepartment,
    suggestedResponseSla: calc.suggestedResponseSla,
  };
}
