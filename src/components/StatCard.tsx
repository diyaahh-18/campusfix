import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'default' | 'danger' | 'warning' | 'success' | 'indigo';
}

const TONE_STYLES: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'bg-[#FDFBF7] text-[#111111]',
  danger: 'bg-[#FF5757] text-white',
  warning: 'bg-[#FFDE59] text-[#111111]',
  success: 'bg-[#7ED957] text-[#111111]',
  indigo: 'bg-[#7CC6FE] text-[#111111]',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'default',
}) => {
  return (
    <div className="brutal-card-static p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#444444]">
            {title}
          </p>
          <p className="font-display mt-2 text-2xl font-extrabold tracking-tight text-[#111111]">
            {value}
          </p>
          {subtitle && <p className="mt-1 text-xs font-medium text-[#555555]">{subtitle}</p>}
        </div>
        <div className={`rounded-[10px] border-2 border-[#111111] p-2.5 shadow-brutal-sm ${TONE_STYLES[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
