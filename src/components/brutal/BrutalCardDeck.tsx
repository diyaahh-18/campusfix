import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Brain,
  Radar,
  ShieldCheck,
  BarChart3,
  ArrowUpRight,
  Wrench,
  GraduationCap,
} from 'lucide-react';
import { useCampusFix } from '../../context/CampusFixContext';
import { PriorityLevel } from '../../types/campusfix';
import { formatRelativeTime } from '../../utils/formatters';

export const BrutalCardDeck: React.FC = () => {
  const { issues } = useCampusFix();
  const [filterPriority, setFilterPriority] = useState<'All' | PriorityLevel>('All');

  const visibleIssues = useMemo(() => {
    return issues
      .filter((i) => (filterPriority === 'All' ? true : i.priorityLevel === filterPriority))
      .slice()
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 6);
  }, [issues, filterPriority]);

  const deckCards = [
    {
      title: '5-Factor Priority Engine',
      badge: 'CORE AI LOGIC',
      desc: 'Scores Safety (35%), Crowd (20%), Urgency (20%), Impact (15%), & Recurrence (10%) with an automatic Human Safety Override.',
      icon: Brain,
      bg: 'bg-[#FFDE59]',
      to: '/report',
      cta: 'Full Report Form',
    },
    {
      title: 'Duplicate Radar',
      badge: 'SMART TRIAGE',
      desc: 'Flags matching unresolved complaints by building, category, and keywords before creating noisy duplicate tickets.',
      icon: Radar,
      bg: 'bg-[#7ED957]',
      to: '/student',
      cta: 'Student Portal',
    },
    {
      title: 'Admin Command Deck',
      badge: 'OPERATIONS',
      desc: 'Reassign technicians, override priorities with mandatory audit logs, and track department SLA bottlenecks live.',
      icon: ShieldCheck,
      bg: 'bg-[#FF5757] text-white',
      darkText: false,
      to: '/admin',
      cta: 'Open Admin Ops',
    },
    {
      title: 'Hotspot Analytics',
      badge: 'INSIGHTS',
      desc: 'Interactive Recharts breakdowns of failing buildings, top categories, and 10-day resolution velocity.',
      icon: BarChart3,
      bg: 'bg-white',
      to: '/analytics',
      cta: 'View Charts',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl space-y-10 px-4 pb-16 sm:px-6">
      {/* 3. Interactive Card Deck */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight">
            03 / Platform Power Deck
          </h2>
          <div className="flex items-center gap-2">
            <Link
              to="/demo"
              className="brutal-btn inline-flex items-center gap-1.5 bg-[#FFDE59] px-3 py-1.5 text-xs font-extrabold uppercase"
            >
              <GraduationCap className="h-4 w-4" /> Guest / Demo Accounts
            </Link>
            <Link
              to="/staff"
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-extrabold uppercase"
            >
              <Wrench className="h-4 w-4" /> Staff Queue
            </Link>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {deckCards.map((card) => {
            const Icon = card.icon;
            const isCoral = card.bg.includes('#FF5757');
            return (
              <Link
                key={card.title}
                to={card.to}
                className={`brutal-btn flex flex-col justify-between p-5 ${card.bg}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-14 w-14 items-center justify-center rounded-[12px] border-2 border-[#111111] bg-white text-[#111111] shadow-brutal-sm">
                      <Icon className="h-8 w-8 stroke-[2.2]" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border-2 border-[#111111] bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#111111]">
                      {card.badge}
                    </span>
                  </div>
                  <h3
                    className={`mt-4 font-display text-lg font-extrabold leading-tight ${
                      isCoral ? 'text-white' : 'text-[#111111]'
                    }`}
                  >
                    {card.title}
                  </h3>
                  <p
                    className={`mt-2 text-xs font-medium leading-relaxed ${
                      isCoral ? 'text-white/95' : 'text-[#222222]'
                    }`}
                  >
                    {card.desc}
                  </p>
                </div>

                <div
                  className={`mt-5 inline-flex items-center gap-1 text-xs font-extrabold uppercase ${
                    isCoral ? 'text-white' : 'text-[#111111]'
                  }`}
                >
                  {card.cta}
                  <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Interactive Live Queue Deck */}
      <div className="brutal-card-static bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#111111] pb-4">
          <div>
            <h2 className="font-display text-xl font-extrabold uppercase">
              Live Campus Triage Feed ({issues.length} Total)
            </h2>
            <p className="text-xs font-medium text-[#444444]">
              Click any complaint card to inspect its 5-factor breakdown &amp; audit timeline
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setFilterPriority(lvl)}
                className={`brutal-btn px-3 py-1 text-xs font-extrabold uppercase ${
                  filterPriority === lvl ? 'bg-[#FFDE59]' : 'bg-[#FDFBF7]'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleIssues.map((issue) => (
            <Link
              key={issue.id}
              to={`/issues/${issue.id}`}
              className="brutal-btn flex flex-col justify-between bg-[#FDFBF7] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-extrabold text-[#111111]">
                    {issue.complaintId}
                  </span>
                  <span
                    className={`rounded-full border-2 border-[#111111] px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                      issue.priorityLevel === 'Critical'
                        ? 'bg-[#FF5757] text-white'
                        : issue.priorityLevel === 'High'
                        ? 'bg-[#FFDE59] text-[#111111]'
                        : issue.priorityLevel === 'Medium'
                        ? 'bg-[#7CC6FE] text-[#111111]'
                        : 'bg-[#7ED957] text-[#111111]'
                    }`}
                  >
                    {issue.priorityLevel} · {issue.priorityScore}
                  </span>
                </div>
                <h3 className="mt-2.5 line-clamp-2 font-display text-sm font-extrabold text-[#111111]">
                  {issue.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#444444]">
                  {issue.location} · {issue.assignedDepartment}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t-2 border-[#111111]/15 pt-2.5 text-[11px] font-bold">
                <span className="rounded border border-[#111111] bg-white px-2 py-0.5">
                  {issue.status}
                </span>
                <span>{formatRelativeTime(issue.createdAt)}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
