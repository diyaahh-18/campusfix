import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Building,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  GitBranch,
  Layers,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useCampusFix } from '../context/CampusFixContext';
import { computeDashboardMetrics } from '../engine/analyticsEngine';
import { formatDurationHours } from '../utils/formatters';

export const LandingPage: React.FC = () => {
  const { issues, isDemoMode } = useCampusFix();
  const metrics = computeDashboardMetrics(issues);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Building className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight text-navy-900">
                CampusFix
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-indigo-600">
                Report · Prioritize · Resolve
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <a href="#how-it-works" className="hover:text-navy-900">
              How It Works
            </a>
            <a href="#priority-engine" className="hover:text-navy-900">
              Priority Engine
            </a>
            <a href="#capabilities" className="hover:text-navy-900">
              Capabilities
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:text-sm"
            >
              Explore Demo
            </Link>
            <Link
              to="/report"
              className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-navy-800 sm:text-sm"
            >
              Report an Issue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-navy-950 via-navy-900 to-navy-800 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-3.5 py-1 text-xs font-medium text-indigo-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Hack2skill · Campus &amp; Industries | Smarter Campus Operations
            </div>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              Stop losing campus issues in chats and phone calls.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-300 sm:text-lg">
              <strong className="text-white">CampusFix</strong> centralizes campus maintenance
              reporting, automatically scores every complaint using a transparent 5-factor priority
              engine, routes it to the right department, and tracks resolution end-to-end.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-400"
              >
                Report an Issue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-500/50 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
              >
                Explore Role-Based Demo
              </Link>
            </div>
          </div>

          {/* Live Dynamic Stats Bar */}
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold uppercase tracking-wider">
                Live Platform Metrics ({isDemoMode ? 'Calculated from Demo Dataset' : 'Live Database'})
              </span>
              <Link to="/analytics" className="text-indigo-300 hover:underline">
                View Full Analytics →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-xl bg-white/5 p-4">
                <p className="text-xs text-slate-300">Total Tracked Issues</p>
                <p className="mt-1 text-2xl font-bold text-white">{metrics.total}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-4">
                <p className="text-xs text-slate-300">Critical &amp; High Active</p>
                <p className="mt-1 text-2xl font-bold text-orange-300">
                  {metrics.critical + metrics.highPriority}
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-4">
                <p className="text-xs text-slate-300">Resolved Issues</p>
                <p className="mt-1 text-2xl font-bold text-emerald-300">
                  {metrics.resolved} ({metrics.resolutionRate}%)
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-4">
                <p className="text-xs text-slate-300">Avg Resolution Time</p>
                <p className="mt-1 text-2xl font-bold text-indigo-200">
                  {formatDurationHours(metrics.avgResolutionHours)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
            End-to-End Workflow
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How CampusFix turns raw complaints into fast resolution
          </h2>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Context-Rich Report',
              desc: 'Students or faculty log the issue with building, affected headcount, severity, and duplicate checks.',
              icon: ClipboardCheck,
            },
            {
              step: '02',
              title: 'Smart Prioritization',
              desc: 'Weighted engine scores Safety (35%), People (20%), Urgency (20%), Impact (15%), and Recurrence (10%).',
              icon: Brain,
            },
            {
              step: '03',
              title: 'Automated Routing',
              desc: 'Complaints are routed to Electrical, Plumbing, IT, Lab, Infrastructure, Housekeeping, or Safety teams.',
              icon: GitBranch,
            },
            {
              step: '04',
              title: 'Tracked Resolution',
              desc: 'Staff update work logs with timestamps while admins monitor SLA compliance and recurring hotspots.',
              icon: CheckCircle2,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-lg bg-indigo-50 p-2.5 text-indigo-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-400">{item.step}</span>
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Priority Engine Explainer */}
      <section id="priority-engine" className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Intelligent Decision Engine
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Transparent, deterministic prioritization — not a black box
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Instead of First-In-First-Out queues where a sparking classroom socket waits behind a
              broken desk hinge, CampusFix computes an auditable priority score (0–100) and
              explains every decision in plain English.
            </p>
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <div>
                <span className="font-semibold">Immediate Safety Override:</span> Any report
                involving an immediate threat to human safety is automatically elevated to{' '}
                <span className="font-semibold">Critical</span> regardless of raw score.
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
              Weighted Scoring Formula
            </h3>
            <div className="mt-4 space-y-3">
              {[
                { label: 'Safety Risk & Hazard Signals', weight: '35%', bar: 'w-[35%] bg-red-500' },
                { label: 'Estimated People Affected', weight: '20%', bar: 'w-[20%] bg-orange-500' },
                { label: 'Time Urgency & Severity', weight: '20%', bar: 'w-[20%] bg-indigo-500' },
                { label: 'Operational & Academic Impact', weight: '15%', bar: 'w-[15%] bg-sky-500' },
                { label: 'Recurrence & Unresolved Duplicates', weight: '10%', bar: 'w-[10%] bg-emerald-500' },
              ].map((row) => (
                <div key={row.label} className="rounded-lg bg-white p-3 shadow-xs">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                    <span>{row.label}</span>
                    <span className="text-indigo-600">{row.weight}</span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-100">
                    <div className={`h-full rounded-full ${row.bar}`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section id="capabilities" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: 'Student & Faculty Portal',
              desc: 'Submit issues with live priority previews, check for similar active complaints, and follow step-by-step resolution updates.',
              icon: Layers,
              cta: 'Open Student Demo',
              to: '/login',
            },
            {
              title: 'Maintenance Staff Workbench',
              desc: 'Department-scoped queues ranked by urgency and SLA target, with one-click status transitions and resolution notes.',
              icon: Wrench,
              cta: 'Open Staff Demo',
              to: '/login',
            },
            {
              title: 'Admin Command & Analytics',
              desc: 'Monitor campus-wide KPIs, override priorities with audit trails, inspect building hotspots, and balance department workload.',
              icon: Clock,
              cta: 'Open Admin Demo',
              to: '/login',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="inline-flex rounded-lg bg-navy-50 p-2.5 text-navy-800">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{card.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{card.desc}</p>
                </div>
                <Link
                  to={card.to}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {card.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
        CampusFix · Intelligent Campus Issue Reporting &amp; Resolution System · Built for Hack2skill
        (H2S)
      </footer>
    </div>
  );
};
