import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { PriorityLevel } from '../types/campusfix';

interface PriorityBadgeProps {
  level: PriorityLevel;
  score?: number;
  safetyOverride?: boolean;
  showScore?: boolean;
}

function getBrutalPriorityClasses(level: PriorityLevel): string {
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

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  level,
  score,
  safetyOverride = false,
  showScore = false,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#111111] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-tight ${getBrutalPriorityClasses(
        level
      )}`}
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
