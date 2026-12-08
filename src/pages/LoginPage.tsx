import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bolt,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  Wrench,
} from 'lucide-react';
import { DEMO_USERS, DEPARTMENTS } from '../constants/campus';
import { useCampusFix } from '../context/CampusFixContext';
import { DepartmentName, User, UserRole } from '../types/campusfix';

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

  const [showEmailAuth, setShowEmailAuth] = useState(false);
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [department, setDepartment] = useState<DepartmentName>(DEPARTMENTS[0].name);
  const [designation, setDesignation] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setInfoMsg(null);
    setIsSubmitting(true);

    try {
      if (authTab === 'signin') {
        const user = await signIn(email, password);
        navigate(getLandingRouteForRole(user.role));
      } else {
        const res = await signUp({
          name,
          email,
          password,
          role,
          department: role === 'staff' ? department : undefined,
          designation,
        });
        if (res.requiresEmailConfirmation) {
          setInfoMsg('Account created! Please confirm your email before signing in.');
          setAuthTab('signin');
        } else if (res.user) {
          navigate(getLandingRouteForRole(res.user.role));
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111]">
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

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6">
        {/* Top Guest / Demo Banner */}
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
              <p className="mt-2 text-sm font-medium text-[#333333]">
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
            <div className="mt-4 flex items-center gap-2 rounded-[10px] border-2 border-[#111111] bg-[#7ED957] p-3 text-xs font-bold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {infoMsg}
            </div>
          )}
        </section>

        {/* 1-Click Role Demo Account Cards */}
        <section aria-label="1-Click Demo Accounts" className="grid gap-6 lg:grid-cols-3">
          {/* Student & Faculty */}
          <div className="brutal-card-static bg-white p-5">
            <div className="flex items-center gap-2.5 border-b-2 border-[#111111] pb-3">
              <div className="rounded-lg border-2 border-[#111111] bg-[#7CC6FE] p-2">
                <GraduationCap className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase">
                  Student &amp; Faculty
                </h2>
                <p className="text-xs font-medium text-[#555555]">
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
                      <p className="mt-0.5 text-xs font-medium text-[#444444]">{u.designation}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Campus Administrator */}
          <div className="brutal-card-static bg-white p-5">
            <div className="flex items-center gap-2.5 border-b-2 border-[#111111] pb-3">
              <div className="rounded-lg border-2 border-[#111111] bg-[#FFDE59] p-2">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase">
                  Campus Administrator
                </h2>
                <p className="text-xs font-medium text-[#555555]">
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
                      <p className="mt-0.5 text-xs font-medium text-[#444444]">{u.designation}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
              <div className="rounded-[10px] border-2 border-dashed border-[#111111]/40 bg-[#FDFBF7] p-3 text-xs font-medium text-[#333333]">
                Full access to campus KPIs, department workload balance, priority override, and
                recurring building hotspots.
              </div>
            </div>
          </div>

          {/* Maintenance Staff */}
          <div className="brutal-card-static bg-white p-5">
            <div className="flex items-center gap-2.5 border-b-2 border-[#111111] pb-3">
              <div className="rounded-lg border-2 border-[#111111] bg-[#7ED957] p-2">
                <Wrench className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-base font-extrabold uppercase">
                  Maintenance Staff
                </h2>
                <p className="text-xs font-medium text-[#555555]">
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
                      <p className="truncate text-[11px] font-bold text-[#248A3D]">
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

        {/* Optional Email / Password Account Section (Collapsed by Default) */}
        <section className="brutal-card-static bg-white p-5">
          <button
            type="button"
            onClick={() => setShowEmailAuth((v) => !v)}
            aria-expanded={showEmailAuth}
            className="flex w-full items-center justify-between text-left"
          >
            <div>
              <h2 className="font-display text-sm font-extrabold uppercase">
                Optional: Custom Email Account
              </h2>
              <p className="text-xs font-medium text-[#555555]">
                Only needed if you want to test creating a custom user profile locally or via
                Supabase.
              </p>
            </div>
            <ChevronDown
              className={`h-5 w-5 transition-transform ${showEmailAuth ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>

          {showEmailAuth && (
            <div className="mt-5 border-t-2 border-[#111111] pt-5">
              <div className="mb-4 grid max-w-sm grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signin');
                    setErrorMsg(null);
                  }}
                  className={`brutal-btn py-2 text-xs font-extrabold uppercase ${
                    authTab === 'signin' ? 'bg-[#FFDE59]' : 'bg-[#FDFBF7]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setErrorMsg(null);
                  }}
                  className={`brutal-btn py-2 text-xs font-extrabold uppercase ${
                    authTab === 'signup' ? 'bg-[#FFDE59]' : 'bg-[#FDFBF7]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="mb-4 rounded-[10px] border-2 border-[#111111] bg-[#FF5757] p-3 text-xs font-bold text-white"
                >
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleAuthSubmit} noValidate className="max-w-xl space-y-4">
                {authTab === 'signup' && (
                  <>
                    <div>
                      <label htmlFor="auth-name" className="mb-1 block text-xs font-extrabold uppercase">
                        Full Name *
                      </label>
                      <div className="relative">
                        <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444444]" />
                        <input
                          id="auth-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g., Diya Kanabar"
                          className="brutal-input w-full py-2 pl-9 pr-3 text-sm font-medium"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="auth-role" className="mb-1 block text-xs font-extrabold uppercase">
                          Role *
                        </label>
                        <select
                          id="auth-role"
                          value={role}
                          onChange={(e) => setRole(e.target.value as UserRole)}
                          className="brutal-input w-full px-3 py-2 text-sm font-bold"
                        >
                          <option value="student">Student</option>
                          <option value="faculty">Faculty</option>
                          <option value="staff">Maintenance Staff</option>
                          <option value="admin">Campus Administrator</option>
                        </select>
                      </div>

                      {role === 'staff' ? (
                        <div>
                          <label htmlFor="auth-dept" className="mb-1 block text-xs font-extrabold uppercase">
                            Department *
                          </label>
                          <select
                            id="auth-dept"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value as DepartmentName)}
                            className="brutal-input w-full px-3 py-2 text-sm font-bold"
                          >
                            {DEPARTMENTS.map((d) => (
                              <option key={d.id} value={d.name}>
                                {d.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label htmlFor="auth-designation" className="mb-1 block text-xs font-extrabold uppercase">
                            Branch / Dept
                          </label>
                          <input
                            id="auth-designation"
                            type="text"
                            value={designation}
                            onChange={(e) => setDesignation(e.target.value)}
                            placeholder="e.g., B.Tech CSE"
                            className="brutal-input w-full px-3 py-2 text-sm font-medium"
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="auth-email" className="mb-1 block text-xs font-extrabold uppercase">
                      Email *
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444444]" />
                      <input
                        id="auth-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@campus.edu"
                        className="brutal-input w-full py-2 pl-9 pr-3 text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="auth-password" className="mb-1 block text-xs font-extrabold uppercase">
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444444]" />
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={authTab === 'signup' ? 'Min 6 chars' : 'Password'}
                        className="brutal-input w-full py-2 pl-9 pr-10 text-sm font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444444]"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="brutal-btn inline-flex items-center gap-2 bg-[#FF5757] px-5 py-2.5 text-xs font-extrabold uppercase text-white disabled:opacity-60"
                >
                  {isSubmitting
                    ? 'Processing...'
                    : authTab === 'signin'
                    ? 'Sign In'
                    : 'Create Account'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
