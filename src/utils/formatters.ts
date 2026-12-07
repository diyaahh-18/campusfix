import { IssueStatus, PriorityLevel } from '../types/campusfix';

export function sanitizeText(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    // Strip ASCII control characters except standard newlines/tabs
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    // Strip angle brackets to prevent HTML tag injection
    .replace(/[<>]/g, '')
    // Neutralize dangerous URI schemes if pasted in text
    .replace(/\b(javascript|vbscript):/gi, '')
    .trim();
}

export function isSafeImageUrl(url: string): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }
  if (/^https:\/\/.+/i.test(trimmed)) {
    return true;
  }
  return false;
}

export function generateComplaintId(existingCount: number): string {
  const year = new Date().getFullYear();
  const sequence = String(1001 + existingCount).padStart(4, '0');
  const suffix = Math.random().toString(36).substring(2, 4).toUpperCase();
  return `CMP-${year}-${sequence}-${suffix}`;
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });
}

export function formatRelativeTime(isoString: string): string {
  const now = Date.now();
  const then = new Date(isoString).getTime();
  if (Number.isNaN(then)) return '—';
  const diffMinutes = Math.max(0, Math.floor((now - then) / 60000));
  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return '1 day ago';
  return `${diffDays} days ago`;
}

export function formatDurationHours(hours: number | null): string {
  if (hours === null || !Number.isFinite(hours)) return '—';
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 24) return `${hours.toFixed(1)}h`;
  return `${(hours / 24).toFixed(1)}d`;
}

export function getPriorityBadgeClasses(level: PriorityLevel): string {
  switch (level) {
    case 'Critical':
      return 'bg-red-50 text-red-700 border-red-200 ring-red-600/10';
    case 'High':
      return 'bg-orange-50 text-orange-700 border-orange-200 ring-orange-600/10';
    case 'Medium':
      return 'bg-amber-50 text-amber-800 border-amber-200 ring-amber-600/10';
    case 'Low':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-600/10';
  }
}

export function getStatusBadgeClasses(status: IssueStatus): string {
  switch (status) {
    case 'Submitted':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'Under Review':
      return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    case 'Assigned':
      return 'bg-sky-50 text-sky-700 border-sky-200';
    case 'In Progress':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Resolved':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'Reopened':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Rejected':
      return 'bg-rose-50 text-rose-700 border-rose-200';
  }
}
