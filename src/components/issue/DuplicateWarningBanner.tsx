import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { DuplicateMatch } from '../../types/campusfix';

interface DuplicateWarningBannerProps {
  matches: DuplicateMatch[];
}

export const DuplicateWarningBanner: React.FC<DuplicateWarningBannerProps> = ({ matches }) => {
  if (matches.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="brutal-card-static bg-[#FFDE59] p-4 text-sm text-[#111111]"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="flex-1">
          <p className="font-display text-xs font-extrabold uppercase">
            Potential Duplicate / Similar Active Complaint Detected
          </p>
          <p className="mt-1 text-xs font-medium text-[#222222]">
            These unresolved issues share the same building, category, or keywords. You can inspect
            them first or submit if yours is a separate occurrence.
          </p>
          <ul className="mt-2.5 space-y-2">
            {matches.map((m) => (
              <li
                key={m.issue.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border-2 border-[#111111] bg-white px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-mono font-extrabold text-[#111111]">
                    {m.issue.complaintId}
                  </span>{' '}
                  <span className="font-bold text-[#111111]">{m.issue.title}</span>
                  <p className="text-[11px] font-medium text-[#444444]">
                    {m.similarityScore}% match · {m.reasons.join(' · ')}
                  </p>
                </div>
                <Link
                  to={`/issues/${m.issue.id}`}
                  className="inline-flex items-center gap-1 font-extrabold text-[#111111] underline"
                >
                  Inspect
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
