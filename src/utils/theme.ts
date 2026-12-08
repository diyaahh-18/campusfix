import { IssueStatus, PriorityLevel } from '../types/campusfix';

export const PRIORITY_STYLE_MAP: Record<PriorityLevel, string> = {
  Critical: 'bg-[#FF5757] text-white',
  High: 'bg-[#FFDE59] text-[#111111]',
  Medium: 'bg-[#7CC6FE] text-[#111111]',
  Low: 'bg-[#7ED957] text-[#111111]',
};

export const STATUS_STYLE_MAP: Record<IssueStatus, string> = {
  Submitted: 'bg-[#FDFBF7] text-[#111111]',
  'Under Review': 'bg-[#C4B5FD] text-[#111111]',
  Assigned: 'bg-[#7CC6FE] text-[#111111]',
  'In Progress': 'bg-[#FFDE59] text-[#111111]',
  Resolved: 'bg-[#7ED957] text-[#111111]',
  Reopened: 'bg-[#FFDE59] text-[#111111]',
  Rejected: 'bg-[#FF5757] text-white',
};

export function getFactorBarColor(score: number): string {
  if (score >= 80) return 'bg-[#FF5757]';
  if (score >= 60) return 'bg-[#FFDE59]';
  if (score >= 35) return 'bg-[#7CC6FE]';
  return 'bg-[#7ED957]';
}
