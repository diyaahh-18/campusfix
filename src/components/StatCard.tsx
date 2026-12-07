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
  default: 'bg-[#8E8E93]/12 text-[#636366]',
  danger: 'bg-[#FF3B30]/12 text-[#FF3B30]',
  warning: 'bg-[#FF9500]/15 text-[#FF9500]',
  success: 'bg-[#34C759]/15 text-[#248A3D]',
  indigo: 'bg-[#007AFF]/12 text-[#007AFF]',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'default',
}) => {
  return (
    <div className="ios-card p-5 transition-all hover:shadow-ios-float">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93]">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#1C1C1E]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-[#8E8E93]">{subtitle}</p>}
        </div>
        <div className={`rounded-[14px] p-2.5 ${TONE_STYLES[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};
