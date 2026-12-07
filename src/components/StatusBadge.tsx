import React from 'react';
import { IssueStatus } from '../types/campusfix';
import { getStatusBadgeClasses } from '../utils/formatters';

interface StatusBadgeProps {
  status: IssueStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClasses(
        status
      )}`}
    >
      {status}
    </span>
  );
};
