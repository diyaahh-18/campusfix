import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bolt, Plus, Users, ShieldCheck, BarChart3, Wrench, Info } from 'lucide-react';
import { useCampusFix } from '../../context/CampusFixContext';
import { computeDashboardMetrics, computeRecurringHotspots } from '../../engine/analyticsEngine';
import { formatDurationHours } from '../../utils/formatters';

export const BrutalHeader: React.FC = () => {
  const { currentUser, issues } = useCampusFix();
  const metrics = useMemo(() => computeDashboardMetrics(issues), [issues]);
  const hotspots = useMemo(() => computeRecurringHotspots(issues), [issues]);
  const topHotspot = hotspots[0];

  const tickerItems = [
    `LIVE CAMPUS OPS: ${metrics.total} TRACKED ISSUES`,
    `🔥 ${metrics.critical} CRITICAL ACTIVE`,
    `⚡ ${metrics.highPriority} HIGH PRIORITY`,
    `✅ ${metrics.resolutionRate}% RESOLUTION RATE`,
    `⏱️ AVG TURNAROUND: ${formatDurationHours(metrics.avgResolutionHours)}`,
    topHotspot
      ? `📍 TOP HOTSPOT: ${topHotspot.location.toUpperCase()} (${topHotspot.count} REPORTS)`
      : '📍 ZERO UNRESOLVED HOTSPOTS',
    '🛡️ SAFETY OVERRIDE ENGINE: ARMED',
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FDFBF7]">
      {/* Bold Top Bar */}
      <div className="border-b-2 border-[#111111] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          {/* Chunky Brand Badge */}
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="brutal-btn inline-flex items-center gap-2 bg-[#FFDE59] px-3.5 py-2 text-[#111111]"
            >
              <Bolt className="h-5 w-5 fill-[#111111]" aria-hidden="true" />
              <span className="font-display text-lg font-extrabold tracking-tight">
                CAMPUSFIX
              </span>
            </Link>
            <span className="hidden rounded-full border-2 border-[#111111] bg-[#7ED957] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#111111] md:inline-block">
              Smart Campus Ops
            </span>
          </div>

          {/* Role Quick Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-2 lg:flex"
          >
            <Link
              to="/student"
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
            >
              <Users className="h-3.5 w-3.5" />
              Student
            </Link>
            <Link
              to="/staff"
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
            >
              <Wrench className="h-3.5 w-3.5" />
              Staff
            </Link>
            <Link
              to="/admin"
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
            <Link
              to="/analytics"
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              Analytics
            </Link>
            <Link
              to="/about"
              className="brutal-btn inline-flex items-center gap-1.5 bg-white px-3 py-1.5 text-xs font-bold text-[#111111]"
            >
              <Info className="h-3.5 w-3.5" />
              About Us
            </Link>
          </nav>

          {/* High-Contrast CTA & Account */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/demo"
              className="brutal-btn bg-white px-3 py-2 text-xs font-bold uppercase tracking-wide text-[#111111]"
            >
              {currentUser ? `${currentUser.name.split(' ')[0]} · ${currentUser.role}` : 'Guest / Demo'}
            </Link>
            <Link
              to="/report"
              className="brutal-btn inline-flex items-center gap-1.5 bg-[#FF5757] px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-white"
            >
              <Plus className="h-4 w-4 stroke-[3]" aria-hidden="true" />
              Report Issue
            </Link>
          </div>
        </div>
      </div>

      {/* Live Stats Marquee Ticker */}
      <div className="overflow-hidden border-b-2 border-[#111111] bg-[#111111] py-2 text-[#FFDE59]">
        <div className="animate-brutal-marquee flex items-center gap-8 whitespace-nowrap font-display text-xs font-bold uppercase tracking-wider">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-3">
              <span>{item}</span>
              <span className="text-[#FF5757]">★</span>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
};
