import React from 'react';
import { Brain, Building2, Clock, ShieldAlert } from 'lucide-react';
import {
  PriorityCalculationResult,
  PriorityFactorBreakdown,
  PriorityLevel,
} from '../types/campusfix';
import { getFactorBarColor } from '../utils/theme';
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
    <div className="brutal-card-static bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg border-2 border-[#111111] bg-[#FFDE59] p-2 text-[#111111]">
            <Brain className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-sm font-extrabold uppercase text-[#111111]">
              Intelligent Priority Analysis
            </h3>
            <p className="text-xs font-medium text-[#333333]">
              Transparent weighted scoring engine
            </p>
          </div>
        </div>
        <PriorityBadge level={level} score={score} safetyOverride={safetyOverride} showScore />
      </div>

      {safetyOverride && (
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border-2 border-[#111111] bg-[#FF5757] p-3 text-xs font-bold text-white">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <span className="uppercase">Safety Override Triggered:</span> Immediate threat to human
            safety forces <strong>Critical</strong> classification regardless of raw weighted score (
            {score}/100).
          </div>
        </div>
      )}

      <p className="mt-4 rounded-lg border-2 border-[#111111] bg-[#FDFBF7] p-3.5 text-sm font-medium leading-relaxed text-[#111111]">
        {explanation}
      </p>

      <div className={`mt-4 grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div className="flex items-center gap-2.5 rounded-lg border-2 border-[#111111] bg-[#7ED957] px-3 py-2.5">
          <Building2 className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#111111]">
              Recommended Dept
            </p>
            <p className="truncate text-xs font-extrabold text-[#111111]">{recommendedDepartment}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 rounded-lg border-2 border-[#111111] bg-[#FFDE59] px-3 py-2.5">
          <Clock className="h-4 w-4 shrink-0 text-[#111111]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#111111]">
              Response SLA
            </p>
            <p className="truncate text-xs font-extrabold text-[#111111]">{suggestedResponseSla}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-[#333333]">
          <span>Factor Breakdown (0–100)</span>
          <span className="font-extrabold text-[#111111]">Weighted Total: {score}/100</span>
        </div>
        {FACTOR_META.map((item) => {
          const val = factors[item.key];
          return (
            <div key={item.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-bold text-[#222222]">
                  {item.label} <span className="text-[11px] text-[#333333]">({item.weight})</span>
                </span>
                <span className="font-extrabold text-[#111111]">{val}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-[#111111] bg-[#FDFBF7]">
                <div
                  className={`h-full border-r-2 border-[#111111] transition-all duration-300 ${getFactorBarColor(
                    val
                  )}`}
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
