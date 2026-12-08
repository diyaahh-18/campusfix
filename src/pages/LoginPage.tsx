import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bolt,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { OptionalEmailAuthPanel } from '../components/auth/OptionalEmailAuthPanel';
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
  const { currentUser, signIn, signUp, loginAsUser, logout } = useCampusFix();
  const navigate = useNavigate();
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const studentsAndFaculty = DEMO_USERS.filter(
    (u) => u.role === 'student' || u.role === 'faculty'
  );
  const staffMembers = DEMO_USERS.filter((u) => u.role === 'staff');
  const admins = DEMO_USERS.filter((u) => u.role === 'admin');

  const handleSelectDemoAccount = (user: User) => {
    loginAsUser(user.id);
    navigate(getLandingRouteForRole(user.role));
  };

  const handleContinueAsGuest = () => {
    loginAsUser(DEMO_USERS[0].id);
    navigate('/');
  };

  const handleSignOut = async () => {
    await logout();
    setInfoMsg('Cleared active session — browsing in open guest mode.');
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border-2 focus:border-[#111111] focus:bg-[#FFDE59] focus:px-4 focus:py-2 focus:text-xs focus:font-extrabold focus:uppercase"
      >
        Skip to main content
      </a>

      <header className="border-b-2 border-[#111111] bg-[#FDFBF7] px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/" className="brutal-btn inline-flex items-center gap-2 bg-[#FFDE59] px-3 py-1.5">
            <Bolt className="h-4 w-4 fill-[#111111]" aria-hidden="true" />
            <span className="font-display text-base font-extrabold">CAMPUSFIX</span>
          </Link>
          <Link to="/" className="brutal-btn bg-white px-3 py-1.5 text-xs font-extrabold uppercase">
            ← Back to Main Stage
          </Link>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        <section className="brutal-card-static bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <span className="brutal-sticker inline-flex items-center gap-1.5 bg-[#7ED957] px-3 py-1 text-xs font-extrabold uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                No Sign-Up Required · Instant Guest &amp; Demo Access
              </span>
              <h1 className="font-display mt-3 text-2xl font-extrabold uppercase tracking-tight sm:text-4xl">
                Guest &amp; Demo Accounts
              </h1>
              <p className="mt-2 text-sm font-medium text-[#222222]">
                Explore every CampusFix workflow immediately with 1-click demo accounts—no
                password or registration needed. All synthetic sample data persists in your browser
                session.
              </p>
            </div>

            <button
              type="button"
              onClick={handleContinueAsGuest}
              className="brutal-btn inline-flex items-center gap-2 bg-[#FFDE59] px-5 py-3 font-display text-xs font-extrabold uppercase text-[#111111]"
            >
              Continue as Guest
              <ArrowRight className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>

          {currentUser && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border-2 border-[#111111] bg-[#FDFBF7] p-3.5">
              <div className="text-xs font-bold">
                Active Account: <strong>{currentUser.name}</strong> ({currentUser.role.toUpperCase()}
                {currentUser.department ? ` · ${currentUser.department}` : ''})
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={getLandingRouteForRole(currentUser.role)}
                  className="brutal-btn bg-[#7ED957] px-3 py-1.5 text-[11px] font-extrabold uppercase"
                >
                  Open {currentUser.role} Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="brutal-btn bg-white px-3 py-1.5 text-[11px] font-extrabold uppercase"
                >
                  Reset Session
                </button>
              </div>
            </div>
          )}

          {infoMsg && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 flex items-center gap-2 rounded-[10px] border-2 border-[#111111] bg-[#7ED957] p-3 text-xs font-bold"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              {infoMsg}
            </div>
          )}
        </section>

        <section aria-label="1-Click Demo Accounts" className="grid gap-6 lg:grid-cols-3">
          <div className="brutal-card-static bg-white p-5">
            <div className="flex items-center gap-2.5 border-b-2 border-[#111111] pb-3">
              <div className="rounded-lg border-2 border-[#111111] bg-[#7CC6FE] p-2">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase">
                  Student &amp; Faculty
                </h2>
                <p className="text-xs font-medium text-[#333333]">
                  Report issues &amp; track updates
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-2.5">
              {studentsAndFaculty.map((u) => {
                const active = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectDemoAccount(u)}
                    className={`brutal-btn flex w-full items-center justify-between p-3 text-left ${
                      active ? 'bg-[#FFDE59]' : 'bg-[#FDFBF7]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">
                        {u.name}{' '}
                        <span className="ml-1 rounded border border-[#111111] bg-white px-1.5 py-0.5 text-[10px] uppercase">
                          {u.role}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#333333]">{u.designation}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="brutal-card-static bg-white p-5">
            <div className="flex items-center gap-2.5 border-b-2 border-[#111111] pb-3">
              <div className="rounded-lg border-2 border-[#111111] bg-[#FFDE59] p-2">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase">
                  Campus Administrator
                </h2>
                <p className="text-xs font-medium text-[#333333]">
                  Assign teams, override &amp; analytics
                </p>
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {admins.map((u) => {
                const active = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectDemoAccount(u)}
                    className={`brutal-btn flex w-full items-center justify-between p-3 text-left ${
                      active ? 'bg-[#FFDE59]' : 'bg-[#FDFBF7]'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">
                        {u.name}{' '}
                        <span className="ml-1 rounded border border-[#111111] bg-[#FF5757] px-1.5 py-0.5 text-[10px] uppercase text-white">
                          Admin
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-[#333333]">{u.designation}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
              <div className="rounded-[10px] border-2 border-dashed border-[#111111]/40 bg-[#FDFBF7] p-3 text-xs font-medium text-[#222222]">
                Full access to campus KPIs, department workload balance, priority override, and
                recurring building hotspots.
              </div>
            </div>
          </div>

          <div className="brutal-card-static bg-white p-5">
            <div className="flex items-center gap-2.5 border-b-2 border-[#111111] pb-3">
              <div className="rounded-lg border-2 border-[#111111] bg-[#7ED957] p-2">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase">
                  Maintenance Staff
                </h2>
                <p className="text-xs font-medium text-[#333333]">
                  Department-scoped repair queues
                </p>
              </div>
            </div>
            <div className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1">
              {staffMembers.map((u) => {
                const active = currentUser?.id === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleSelectDemoAccount(u)}
                    className={`brutal-btn flex w-full items-center justify-between p-2.5 text-left ${
                      active ? 'bg-[#FFDE59]' : 'bg-[#FDFBF7]'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-extrabold text-[#111111]">{u.name}</p>
                      <p className="truncate text-[11px] font-bold text-[#14532D]">
                        {u.department}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <OptionalEmailAuthPanel
          onSignIn={signIn}
          onSignUp={signUp}
          onSuccessNavigate={(role) => navigate(getLandingRouteForRole(role))}
          onNotice={setInfoMsg}
        />
      </main>
    </div>
  );
};
