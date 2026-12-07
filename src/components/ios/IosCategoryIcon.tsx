import React from 'react';
import {
  Zap,
  Droplets,
  Wifi,
  Armchair,
  FlaskConical,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { IssueCategory } from '../../types/campusfix';

const CATEGORY_VISUALS: Record<
  IssueCategory,
  { icon: React.ComponentType<{ className?: string }>; bg: string; fg: string }
> = {
  Electrical: {
    icon: Zap,
    bg: 'bg-[#FF9500]/15',
    fg: 'text-[#FF9500]',
  },
  'Plumbing & Water': {
    icon: Droplets,
    bg: 'bg-[#007AFF]/15',
    fg: 'text-[#007AFF]',
  },
  'Internet & IT': {
    icon: Wifi,
    bg: 'bg-[#5856D6]/15',
    fg: 'text-[#5856D6]',
  },
  'Classroom & Furniture': {
    icon: Armchair,
    bg: 'bg-[#8E8E93]/15',
    fg: 'text-[#636366]',
  },
  'Laboratory Equipment': {
    icon: FlaskConical,
    bg: 'bg-[#AF52DE]/15',
    fg: 'text-[#AF52DE]',
  },
  'Sanitation & Housekeeping': {
    icon: Sparkles,
    bg: 'bg-[#34C759]/15',
    fg: 'text-[#248A3D]',
  },
  'Campus Safety & Lighting': {
    icon: ShieldAlert,
    bg: 'bg-[#FF3B30]/15',
    fg: 'text-[#FF3B30]',
  },
};

export const IosCategoryIcon: React.FC<{ category: IssueCategory; size?: 'sm' | 'md' }> = ({
  category,
  size = 'md',
}) => {
  const visual = CATEGORY_VISUALS[category] ?? CATEGORY_VISUALS['Classroom & Furniture'];
  const Icon = visual.icon;
  const dim = size === 'sm' ? 'h-9 w-9 rounded-[12px]' : 'h-10 w-10 rounded-[14px]';

  return (
    <div className={`flex shrink-0 items-center justify-center ${dim} ${visual.bg} ${visual.fg}`}>
      <Icon className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} aria-hidden="true" />
    </div>
  );
};
