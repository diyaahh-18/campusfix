import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Database,
  RotateCcw,
  Sliders,
  ChevronRight,
  User as UserIcon,
} from 'lucide-react';
import { DEMO_USERS } from '../../constants/campus';
import { useCampusFix } from '../../context/CampusFixContext';

export const IosProfileTab: React.FC = () => {
  const { currentUser, loginAsUser, isDemoMode, resetDemoData } = useCampusFix();
  const [resetNotice, setResetNotice] = useState(false);

  const featuredPersonas = [
    DEMO_USERS.find((u) => u.id === 'usr-student-1')!,
    DEMO_USERS.find((u) => u.id === 'usr-faculty-1')!,
    DEMO_USERS.find((u) => u.id === 'usr-staff-elec')!,
    DEMO_USERS.find((u) => u.id === 'usr-admin-1')!,
  ];

  const handleReset = () => {
    resetDemoData();
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 3000);
  };

  return (
    <div className="space-y-5">
      {/* Profile Hero Card */}
      <div className="ios-card flex items-center gap-3.5 p-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#007AFF] to-[#5856D6] text-lg font-bold text-white shadow-sm">
          {currentUser ? currentUser.name.charAt(0) : <UserIcon className="h-6 w-6" />}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-bold text-[#1C1C1E]">
            {currentUser?.name ?? 'Aarav Mehta (Demo)'}
          </h2>
          <p className="truncate text-xs text-[#8E8E93]">
            {currentUser?.designation ?? 'B.Tech Computer Science'}
          </p>
          <span className="mt-1 inline-block rounded-full bg-[#007AFF]/12 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#007AFF]">
            Role: {currentUser?.role ?? 'student'}
          </span>
        </div>
      </div>

      {/* Instant Demo Role Switcher */}
      <section className="space-y-2">
        <h3 className="px-1 text-[13px] font-semibold uppercase tracking-wider text-[#8E8E93]">
          Switch Demo Persona
        </h3>
        <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
          {featuredPersonas.map((user) => {
            const active = currentUser?.id === user.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => loginAsUser(user.id)}
                className="ios-pressable flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[#F9F9FB]"
              >
                <div>
                  <p className="text-sm font-semibold text-[#1C1C1E]">
                    {user.name}{' '}
                    <span className="ml-1 text-[11px] font-medium uppercase text-[#007AFF]">
                      {user.role}
                    </span>
                  </p>
                  <p className="text-xs text-[#8E8E93]">
                    {user.department ?? user.designation}
                  </p>
                </div>
                {active && <Check className="h-4 w-4 text-[#007AFF]" />}
              </button>
            );
          })}
          <Link
            to="/login"
            className="ios-pressable flex items-center justify-between px-4 py-3 text-xs font-semibold text-[#007AFF] hover:bg-[#F9F9FB]"
          >
            <span>All 10 Staff &amp; Campus Personas</span>
            <ChevronRight className="h-4 w-4 text-[#C7C7CC]" />
          </Link>
        </div>
      </section>

      {/* Storage & Controls */}
      <section className="space-y-2">
        <h3 className="px-1 text-[13px] font-semibold uppercase tracking-wider text-[#8E8E93]">
          System &amp; Engine
        </h3>
        <div className="ios-card divide-y divide-black/[0.06] overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="rounded-[10px] bg-[#34C759]/15 p-2 text-[#248A3D]">
              <Database className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-[#1C1C1E]">
                {isDemoMode ? 'Local Demo Mode (Browser Storage)' : 'Supabase Connected'}
              </p>
              <p className="text-[11px] text-[#8E8E93]">
                Persists across page refreshes locally
              </p>
            </div>
          </div>

          <Link
            to="/settings"
            className="ios-pressable flex items-center justify-between px-4 py-3 hover:bg-[#F9F9FB]"
          >
            <div className="flex items-center gap-3">
              <div className="rounded-[10px] bg-[#5856D6]/15 p-2 text-[#5856D6]">
                <Sliders className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1C1C1E]">
                  Priority Scoring Weights &amp; Export
                </p>
                <p className="text-[11px] text-[#8E8E93]">Inspect formula &amp; download JSON</p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-[#C7C7CC]" />
          </Link>

          <button
            type="button"
            onClick={handleReset}
            className="ios-pressable flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[#F9F9FB]"
          >
            <div className="rounded-[10px] bg-[#FF3B30]/12 p-2 text-[#FF3B30]">
              <RotateCcw className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#FF3B30]">Reset Demo Dataset</p>
              <p className="text-[11px] text-[#8E8E93]">
                {resetNotice ? 'Restored 18 sample complaints!' : 'Restore original 18 campus issues'}
              </p>
            </div>
          </button>
        </div>
      </section>
    </div>
  );
};
