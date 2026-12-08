import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Building2,
  CheckCircle2,
  Flame,
  GraduationCap,
  HeartHandshake,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import { BrutalHeader } from '../components/brutal/BrutalHeader';
import { DEPARTMENTS } from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { computeDashboardMetrics } from '../engine/analyticsEngine';
import { formatDurationHours } from '../utils/formatters';

export const AboutPage: React.FC = () => {
  const { issues } = useCampusFix();
  const metrics = computeDashboardMetrics(issues);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111]">
      <BrutalHeader />

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl space-y-12 px-4 py-10 sm:px-6">
        {/* Hero Block */}
        <section className="brutal-card-static relative overflow-hidden bg-white p-6 sm:p-10">
          <div className="brutal-sticker mb-4 inline-flex items-center gap-2 bg-[#FFDE59] px-3.5 py-1 text-xs font-extrabold uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            About CampusFix · Intelligent Campus Operations
          </div>
          <h1 className="font-display max-w-3xl text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            BUILT TO STOP{' '}
            <span className="inline-block -rotate-1 border-2 border-[#111111] bg-[#FF5757] px-2.5 py-0.5 text-white shadow-brutal-sm">
              CAMPUS ISSUES
            </span>{' '}
            FROM FALLING THROUGH THE CRACKS.
          </h1>
          <p className="mt-4 max-w-2xl text-base font-medium leading-relaxed text-[#333333]">
            On most campuses, urgent problems—like sparking classroom sockets, hostel water cuts,
            or lab Wi-Fi outages—are reported informally in group chats or phone calls. Complaints
            get buried, safety hazards wait behind minor requests, and recurring failures go
            untracked. <strong>CampusFix</strong> replaces chaos with intelligent, transparent
            triage.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/report"
              className="brutal-btn inline-flex items-center gap-2 bg-[#FF5757] px-5 py-3 font-display text-xs font-extrabold uppercase text-white"
            >
              Report an Issue <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/demo"
              className="brutal-btn inline-flex items-center gap-2 bg-[#FFDE59] px-5 py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
            >
              Guest / Demo Accounts
            </Link>
            <Link
              to="/analytics"
              className="brutal-btn inline-flex items-center gap-2 bg-white px-5 py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
            >
              Explore Live Analytics
            </Link>
          </div>
        </section>

        {/* Live Platform Numbers */}
        <section aria-label="Live CampusFix impact">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="brutal-card-static bg-[#FFDE59] p-5">
              <p className="text-[11px] font-extrabold uppercase">Tracked Issues</p>
              <p className="font-display mt-1 text-3xl font-extrabold">{metrics.total}</p>
              <p className="mt-1 text-xs font-bold">Live dataset count</p>
            </div>
            <div className="brutal-card-static bg-[#7ED957] p-5">
              <p className="text-[11px] font-extrabold uppercase">Resolution Rate</p>
              <p className="font-display mt-1 text-3xl font-extrabold">{metrics.resolutionRate}%</p>
              <p className="mt-1 text-xs font-bold">{metrics.resolved} issues closed</p>
            </div>
            <div className="brutal-card-static bg-white p-5">
              <p className="text-[11px] font-extrabold uppercase">Avg Turnaround</p>
              <p className="font-display mt-1 text-3xl font-extrabold">
                {formatDurationHours(metrics.avgResolutionHours)}
              </p>
              <p className="mt-1 text-xs font-bold">Measured resolution SLA</p>
            </div>
            <div className="brutal-card-static bg-[#7CC6FE] p-5">
              <p className="text-[11px] font-extrabold uppercase">Routed Depts</p>
              <p className="font-display mt-1 text-3xl font-extrabold">{DEPARTMENTS.length}</p>
              <p className="mt-1 text-xs font-bold">Specialized teams</p>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="brutal-card-static bg-white p-6">
            <div className="inline-flex rounded-[10px] border-2 border-[#111111] bg-[#FF5757] p-2.5 text-white shadow-brutal-sm">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="font-display mt-4 text-xl font-extrabold uppercase">Our Mission</h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#333333]">
              Shrink the gap between spotting a campus maintenance problem and fixing it. Every
              complaint receives an objective priority score, instant department assignment, and a
              verifiable timeline from submission to resolution.
            </p>
          </div>

          <div className="brutal-card-static bg-white p-6">
            <div className="inline-flex rounded-[10px] border-2 border-[#111111] bg-[#7ED957] p-2.5 text-[#111111] shadow-brutal-sm">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <h2 className="font-display mt-4 text-xl font-extrabold uppercase">Why It Matters</h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-[#333333]">
              A sparking socket in a packed lecture hall or an unlit parking walkway is not equal to
              a loose chair hinge. Deterministic priority scoring ensures human safety and high
              academic impact always come first.
            </p>
          </div>
        </section>

        {/* Priority Engine Breakdown */}
        <section className="brutal-card-static bg-[#FDFBF7] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
            <div className="flex items-center gap-3">
              <div className="rounded-[10px] border-2 border-[#111111] bg-[#FFDE59] p-2">
                <Brain className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold uppercase">
                  Transparent 5-Factor Decision Engine
                </h2>
                <p className="text-xs font-medium text-[#444444]">
                  Every priority score is calculated from weighted operational factors with full
                  transparency.
                </p>
              </div>
            </div>
            <span className="brutal-sticker bg-[#FF5757] px-3 py-1 text-xs font-extrabold uppercase text-white">
              <ShieldAlert className="mr-1 inline h-3.5 w-3.5" />
              Safety Override Ready
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Safety Risk', weight: '35%', color: 'bg-[#FF5757] text-white', note: 'Hazards, severity & signals' },
              { label: 'People Affected', weight: '20%', color: 'bg-[#FFDE59]', note: 'Normalized crowd impact' },
              { label: 'Urgency', weight: '20%', color: 'bg-[#7CC6FE]', note: 'Time criticality' },
              { label: 'Op. Impact', weight: '15%', color: 'bg-[#C4B5FD]', note: 'Classes, labs & hostels' },
              { label: 'Recurrence', weight: '10%', color: 'bg-[#7ED957]', note: 'Chronic & duplicate boost' },
            ].map((item) => (
              <div key={item.label} className={`brutal-card-static p-4 ${item.color}`}>
                <p className="font-display text-2xl font-extrabold">{item.weight}</p>
                <p className="mt-1 font-display text-sm font-extrabold uppercase">{item.label}</p>
                <p className="mt-1 text-xs font-medium opacity-90">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Three User Experiences */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-extrabold uppercase">
            Built For Every Campus Role
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: 'Students & Faculty',
                icon: GraduationCap,
                bg: 'bg-white',
                points: [
                  '30-second validated reporting with optional photo',
                  'Real-time duplicate issue radar',
                  'Transparent priority reasoning & live timeline',
                ],
              },
              {
                title: 'Maintenance Staff',
                icon: Wrench,
                bg: 'bg-[#7ED957]',
                points: [
                  'Department-scoped work queues ranked by score',
                  'Clear SLA targets and building locations',
                  'One-click progress & resolution notes',
                ],
              },
              {
                title: 'Campus Administrators',
                icon: ShieldCheck,
                bg: 'bg-[#FFDE59]',
                points: [
                  'Live campus KPIs & turnaround metrics',
                  'Department reassignment & priority overrides',
                  'Recurring building hotspot analytics',
                ],
              },
            ].map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.title} className={`brutal-card-static p-6 ${role.bg}`}>
                  <div className="inline-flex rounded-[10px] border-2 border-[#111111] bg-white p-2.5">
                    <Icon className="h-5 w-5 text-[#111111]" />
                  </div>
                  <h3 className="font-display mt-4 text-lg font-extrabold uppercase">
                    {role.title}
                  </h3>
                  <ul className="mt-3 space-y-2 text-xs font-bold text-[#111111]">
                    {role.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Platform Architecture & Founder Info */}
        <section className="brutal-card-static flex flex-wrap items-center justify-between gap-4 bg-[#111111] p-6 text-white">
          <div className="flex items-start gap-3">
            <div className="rounded-[10px] border-2 border-white bg-[#FFDE59] p-2.5 text-[#111111]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-base font-extrabold uppercase text-[#FFDE59]">
                CampusFix · Built for Modern Campuses &amp; Universities
              </p>
              <p className="mt-1 text-xs font-medium text-white/85">
                Created by <strong>Diya Kanabar</strong> · Powered by React, TypeScript, Tailwind
                CSS, Recharts, and Supabase-ready PostgreSQL architecture.
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="brutal-btn inline-flex items-center gap-1.5 bg-[#7ED957] px-4 py-2.5 font-display text-xs font-extrabold uppercase text-[#111111]"
          >
            <Flame className="h-4 w-4" /> Try Live Triage Stage
          </Link>
        </section>
      </main>

      <footer className="border-t-2 border-[#111111] bg-[#FFDE59] px-4 py-5 text-center text-xs font-extrabold uppercase tracking-wider text-[#111111]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-4">
          <span>CAMPUSFIX · REPORT. PRIORITIZE. RESOLVE. IMPROVE.</span>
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
