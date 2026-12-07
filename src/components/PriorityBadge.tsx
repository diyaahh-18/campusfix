import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { PriorityLevel } from '../types/campusfix';
import { getPriorityBadgeClasses } from '../utils/formatters';

interface PriorityBadgeProps {
  level: PriorityLevel;
  score?: number;
  safetyOverride?: boolean;
  showScore?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  level,
  score,
  safetyOverride = false,
  showScore = false,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${getPriorityBadgeClasses(
        level
      )}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          level === 'Critical'
            ? 'bg-red-600'
            : level === 'High'
            ? 'bg-orange-500'
            : level === 'Medium'
            ? 'bg-amber-500'
            : 'bg-emerald-500'
        }`}
      />
      <span>{level}</span>
      {showScore && score !== undefined && <span className="opacity-75">({score})</span>}
      {safetyOverride && (
        <span title="Safety Override Applied">
          <ShieldAlert className="h-3.5 w-3.5 text-red-600" aria-label="Safety Override" />
        </span>
      )}
    </span>
  );
};
