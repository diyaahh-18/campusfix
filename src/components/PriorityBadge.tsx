import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { PriorityLevel } from '../types/campusfix';
import { PRIORITY_STYLE_MAP } from '../utils/theme';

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
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-tight ${PRIORITY_STYLE_MAP[level]}`}
    >
      <span>{level}</span>
      {showScore && score !== undefined && <span>({score})</span>}
      {safetyOverride && (
        <span title="Safety Override Applied">
          <ShieldAlert className="h-3.5 w-3.5" aria-label="Safety Override" />
        </span>
      )}
    </span>
  );
};
