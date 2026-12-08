import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, ShieldCheck } from 'lucide-react';
import { BrutalHeader } from '../components/brutal/BrutalHeader';

interface LegalPageProps {
  doc: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ doc }) => {
  const isPrivacy = doc === 'privacy';

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111]">
      <BrutalHeader />

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/"
            className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3.5 py-2 text-xs font-extrabold uppercase text-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>

          <div className="flex gap-2">
            <Link
              to="/legal/privacy"
              className={`brutal-btn px-3 py-1.5 text-xs font-extrabold uppercase ${
                isPrivacy ? 'bg-[#FFDE59]' : 'bg-white'
              }`}
            >
              Privacy Policy
            </Link>
            <Link
              to="/legal/terms"
              className={`brutal-btn px-3 py-1.5 text-xs font-extrabold uppercase ${
                !isPrivacy ? 'bg-[#FFDE59]' : 'bg-white'
              }`}
            >
              Terms of Service
            </Link>
          </div>
        </div>

        <article className="brutal-card-static bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3 border-b-2 border-[#111111] pb-4">
            <div className="rounded-[10px] border-2 border-[#111111] bg-[#7ED957] p-2.5">
              {isPrivacy ? (
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <FileText className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
              </h1>
              <p className="text-xs font-medium text-[#555555]">
                Effective Date: December 2026 · CampusFix Operations Platform
              </p>
            </div>
          </div>

          {isPrivacy ? (
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#222222]">
              <section>
                <h2 className="font-display text-base font-extrabold uppercase">
                  1. Information Collected
                </h2>
                <p className="mt-1">
                  CampusFix collects only the details needed to triage and resolve campus
                  maintenance requests: issue title, description, building location, category,
                  impact metrics, optional uploaded photo attachments (JPG, PNG, WEBP up to 2 MB),
                  and optional reporter profile details.
                </p>
              </section>
              <section>
                <h2 className="font-display text-base font-extrabold uppercase">
                  2. Local Browser Storage &amp; Optional Cloud Sync
                </h2>
                <p className="mt-1">
                  In open Guest and Demo mode, submitted complaints and workspace state are stored
                  locally in your browser&apos;s <code>localStorage</code> and are not transmitted
                  to third-party advertising networks. When connected to a configured Supabase
                  database, data is protected by PostgreSQL Row Level Security (RLS) policies.
                </p>
              </section>
              <section>
                <h2 className="font-display text-base font-extrabold uppercase">
                  3. Data Retention &amp; Deletion
                </h2>
                <p className="mt-1">
                  Users can clear or reset local browser records at any time from the Settings page
                  using <strong>Reset Demo Dataset</strong> or by clearing browser site storage.
                </p>
              </section>
            </div>
          ) : (
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#222222]">
              <section>
                <h2 className="font-display text-base font-extrabold uppercase">
                  1. Acceptable Use
                </h2>
                <p className="mt-1">
                  CampusFix is provided for reporting and managing campus facility, IT, safety, and
                  maintenance issues. Users agree not to upload unlawful content, executable code,
                  or false emergency reports.
                </p>
              </section>
              <section>
                <h2 className="font-display text-base font-extrabold uppercase">
                  2. Priority Engine &amp; Safety Disclaimer
                </h2>
                <p className="mt-1">
                  Priority scores and department recommendations are automated decision aids. For
                  life-threatening emergencies (fire, electrocution, gas leaks, medical crises),
                  always contact campus security or emergency services immediately in addition to
                  logging a ticket.
                </p>
              </section>
              <section>
                <h2 className="font-display text-base font-extrabold uppercase">
                  3. Availability
                </h2>
                <p className="mt-1">
                  Guest and Demo workspaces are provided &ldquo;as is&rdquo; for evaluation and
                  campus operational triage without warranty of uninterrupted uptime.
                </p>
              </section>
            </div>
          )}
        </article>
      </main>

      <footer className="border-t-2 border-[#111111] bg-[#FFDE59] px-4 py-5 text-center text-xs font-extrabold uppercase tracking-wider text-[#111111]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4">
          <span>CAMPUSFIX · INTELLIGENT CAMPUS OPERATIONS</span>
          <Link to="/legal/privacy" className="underline">
            Privacy Policy
          </Link>
          <Link to="/legal/terms" className="underline">
            Terms of Service
          </Link>
        </div>
      </footer>
    </div>
  );
};
