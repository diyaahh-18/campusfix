import React from 'react';
import { IssueStatus } from '../types/campusfix';
import { STATUS_STYLE_MAP } from '../utils/theme';

interface StatusBadgeProps {
  status: IssueStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center rounded-md border-2 border-[#111111] px-2 py-0.5 text-[11px] font-extrabold uppercase ${STATUS_STYLE_MAP[status]}`}
    >
      {status}
    </span>
  );
};
