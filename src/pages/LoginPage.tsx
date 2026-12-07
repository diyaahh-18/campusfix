import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Wrench,
  ShieldCheck,
  ArrowRight,
  Info,
  Building,
  UserCheck,
} from 'lucide-react';
import { DEMO_USERS } from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { User } from '../types/campusfix';

function getLandingRouteForRole(role: User['role']): string {
  switch (role) {
    case 'admin':
      return '/admin';
    case 'staff':
      return '/staff';
    case 'student':
    case 'faculty':
    default:
      return '/student';
  }
}

export const LoginPage: React.FC = () => {
  const { currentUser, loginAsUser, isDemoMode } = useCampusFix();
  const navigate = useNavigate();

  const handleSelectPersona = (user: User) => {
    loginAsUser(user.id);
    navigate(getLandingRouteForRole(user.role));
  };

  const studentsAndFaculty = DEMO_USERS.filter(
    (u) => u.role === 'student' || u.role === 'faculty'
  );
  const staffMembers = DEMO_USERS.filter((u) => u.role === 'staff');
  const admins = DEMO_USERS.filter((u) => u.role === 'admin');

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Building className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-base font-bold text-navy-900">CampusFix</span>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-indigo-600">
                Hackathon Demo Access
              </span>
            </div>
          </Link>
          <Link to="/" className="text-xs font-semibold text-slate-600 hover:text-navy-900">
            ← Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Choose a Demo Role to Explore CampusFix
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select any persona below to experience role-separated workflows for Students/Faculty,
            Maintenance Staff, or Campus Administrators.
          </p>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-xs text-indigo-900 sm:text-sm">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" aria-hidden="true" />
          <div>
            <span className="font-semibold">
              Hackathon Demo Mode ({isDemoMode ? 'Browser LocalStorage Persistence' : 'Connected'}):
            </span>{' '}
            These demo personas allow instant role switching for evaluation and are clearly
            separated from production authentication. All complaint submissions, status updates, and
            analytics persist in your browser across page refreshes.
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {/* Student & Faculty */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="rounded-lg bg-sky-50 p-2 text-sky-600">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Student &amp; Faculty</h2>
                <p className="text-xs text-slate-500">Report issues &amp; track resolution</p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {studentsAndFaculty.map((user) => {
                const active = currentUser?.id === user.id;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleSelectPersona(user)}
                    className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500'
                        : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{user.name}</span>
                        <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sky-700">
                          {user.role}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{user.designation}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">{user.email}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Campus Administrator */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Campus Administrator</h2>
                <p className="text-xs text-slate-500">Assign, override &amp; inspect analytics</p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {admins.map((user) => {
                const active = currentUser?.id === user.id;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleSelectPersona(user)}
                    className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500'
                        : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{user.name}</span>
                        <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-indigo-700">
                          Admin
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">{user.designation}</p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-400">{user.email}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                );
              })}

              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">Admin Capabilities:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>Full campus issue queue &amp; department workload monitor</li>
                  <li>Priority override with mandatory audit justification</li>
                  <li>Department &amp; technician assignment</li>
                  <li>Recurring infrastructure hotspot analytics</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Maintenance Staff */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Maintenance Staff</h2>
                <p className="text-xs text-slate-500">Department-specific work queues</p>
              </div>
            </div>
            <div className="mt-4 max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
              {staffMembers.map((user) => {
                const active = currentUser?.id === user.id;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleSelectPersona(user)}
                    className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500'
                        : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {user.name}
                        </span>
                        {active && <UserCheck className="h-3.5 w-3.5 text-indigo-600" />}
                      </div>
                      <p className="truncate text-xs font-medium text-emerald-700">
                        {user.department}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">{user.designation}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
