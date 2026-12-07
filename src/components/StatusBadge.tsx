import React from 'react';
import { IssueStatus } from '../types/campusfix';

interface StatusBadgeProps {
  status: IssueStatus;
}

function getBrutalStatusClasses(status: IssueStatus): string {
  switch (status) {
    case 'Submitted':
      return 'bg-[#FDFBF7] text-[#111111]';
    case 'Under Review':
      return 'bg-[#C4B5FD] text-[#111111]';
    case 'Assigned':
      return 'bg-[#7CC6FE] text-[#111111]';
    case 'In Progress':
      return 'bg-[#FFDE59] text-[#111111]';
    case 'Resolved':
      return 'bg-[#7ED957] text-[#111111]';
    case 'Reopened':
      return 'bg-[#FFDE59] text-[#111111]';
    case 'Rejected':
      return 'bg-[#FF5757] text-white';
  }
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center rounded-md border-2 border-[#111111] px-2 py-0.5 text-[11px] font-extrabold uppercase ${getBrutalStatusClasses(
        status
      )}`}
    >
      {status}
    </span>
  );
};
