function stripControlChars(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if ((code >= 32 && code !== 127) || code === 9 || code === 10 || code === 13) {
      out += value[i];
    }
  }
  return out;
}

/**
 * Strips control characters, HTML angle brackets, and unsafe URI schemes
 * to prevent injection/XSS in stored user text.
 */
export function sanitizeText(input: string): string {
  if (typeof input !== 'string') return '';
  return stripControlChars(input)
    .replace(/[<>]/g, '')
    .replace(/\b(javascript|vbscript):/gi, '')
    .trim();
}

/**
 * Validates that an image URL is either a safe base64 image data URI
 * (JPG/PNG/WEBP) or an HTTPS URL.
 */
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
