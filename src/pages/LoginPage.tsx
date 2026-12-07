import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bolt,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  User as UserIcon,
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
  const { currentUser, isDemoMode, signIn, signUp, loginAsUser, logout } = useCampusFix();
  const navigate = useNavigate();

  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Sign-up fields
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [department, setDepartment] = useState<DepartmentName>(DEPARTMENTS[0].name);
  const [designation, setDesignation] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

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
          setInfoMsg(
            'Account created! Please check your email inbox to confirm your address before signing in.'
          );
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

  const handleQuickPersona = (user: User) => {
    loginAsUser(user.id);
    navigate(getLandingRouteForRole(user.role));
  };

  const handleSignOut = async () => {
    await logout();
    setInfoMsg('Signed out cleanly.');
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
            ← Back to Stage
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* LEFT: Real Email & Password Sign In / Sign Up */}
          <section className="brutal-card-static bg-white p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#111111] pb-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold uppercase tracking-tight">
                  {authTab === 'signin' ? 'Sign In to CampusFix' : 'Create Your Account'}
                </h1>
                <p className="mt-1 text-xs font-medium text-[#444444]">
                  {isDemoMode
                    ? 'Local Account Auth active (configure VITE_SUPABASE_URL & ANON_KEY for cloud Supabase Auth)'
                    : 'Connected to Supabase Authentication'}
                </p>
              </div>
              <span
                className={`brutal-sticker px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                  isDemoMode ? 'bg-[#FFDE59]' : 'bg-[#7ED957]'
                }`}
              >
                {isDemoMode ? 'Local Auth' : 'Supabase Auth'}
              </span>
            </div>

            {currentUser && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border-2 border-[#111111] bg-[#7ED957] p-3.5">
                <div className="text-xs font-bold">
                  Signed in as <strong>{currentUser.name}</strong> ({currentUser.email} ·{' '}
                  {currentUser.role.toUpperCase()})
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to={getLandingRouteForRole(currentUser.role)}
                    className="brutal-btn bg-white px-2.5 py-1 text-[11px] font-extrabold uppercase"
                  >
                    Go to Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="brutal-btn bg-[#FF5757] px-2.5 py-1 text-[11px] font-extrabold uppercase text-white"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            )}

            {/* Sign In / Create Account Tabs */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('signin');
                  setErrorMsg(null);
                }}
                className={`brutal-btn py-2.5 text-xs font-extrabold uppercase ${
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
                className={`brutal-btn py-2.5 text-xs font-extrabold uppercase ${
                  authTab === 'signup' ? 'bg-[#FFDE59]' : 'bg-[#FDFBF7]'
                }`}
              >
                Create Account
              </button>
            </div>

            {infoMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-[10px] border-2 border-[#111111] bg-[#7ED957] p-3 text-xs font-bold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                {infoMsg}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 rounded-[10px] border-2 border-[#111111] bg-[#FF5757] p-3 text-xs font-bold text-white"
              >
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} noValidate className="mt-5 space-y-4">
              {authTab === 'signup' && (
                <>
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1 block text-xs font-extrabold uppercase"
                    >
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
                        className="brutal-input w-full py-2.5 pl-9 pr-3 text-sm font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="auth-role"
                        className="mb-1 block text-xs font-extrabold uppercase"
                      >
                        Campus Role *
                      </label>
                      <select
                        id="auth-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value as UserRole)}
                        className="brutal-input w-full px-3 py-2.5 text-sm font-bold"
                      >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                        <option value="staff">Maintenance Staff</option>
                        <option value="admin">Campus Administrator</option>
                      </select>
                    </div>

                    {role === 'staff' ? (
                      <div>
                        <label
                          htmlFor="auth-dept"
                          className="mb-1 block text-xs font-extrabold uppercase"
                        >
                          Department *
                        </label>
                        <select
                          id="auth-dept"
                          value={department}
                          onChange={(e) => setDepartment(e.target.value as DepartmentName)}
                          className="brutal-input w-full px-3 py-2.5 text-sm font-bold"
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
                        <label
                          htmlFor="auth-designation"
                          className="mb-1 block text-xs font-extrabold uppercase"
                        >
                          Department / Branch
                        </label>
                        <input
                          id="auth-designation"
                          type="text"
                          value={designation}
                          onChange={(e) => setDesignation(e.target.value)}
                          placeholder="e.g., B.Tech CSE"
                          className="brutal-input w-full px-3 py-2.5 text-sm font-medium"
                        />
                      </div>
                    )}
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1 block text-xs font-extrabold uppercase">
                  Campus Email *
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444444]" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@campus.edu"
                    autoComplete="email"
                    className="brutal-input w-full py-2.5 pl-9 pr-3 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1 block text-xs font-extrabold uppercase"
                >
                  Password *
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#444444]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={authTab === 'signup' ? 'Min 6 characters' : 'Enter your password'}
                    autoComplete={authTab === 'signin' ? 'current-password' : 'new-password'}
                    className="brutal-input w-full py-2.5 pl-9 pr-10 text-sm font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#444444] hover:text-[#111111]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="brutal-btn flex w-full items-center justify-center gap-2 bg-[#FF5757] py-3 font-display text-sm font-extrabold uppercase text-white disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Authenticating...'
                  : authTab === 'signin'
                  ? 'Sign In'
                  : 'Create Account & Sign In'}
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </button>
            </form>
          </section>

          {/* RIGHT: Cloud Auth Status + Optional Quick Judge Accounts */}
          <aside className="space-y-5 lg:col-span-5">
            <div className="brutal-card-static bg-[#FFDE59] p-5">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                <h2 className="font-display text-base font-extrabold uppercase">
                  How Real Auth Works
                </h2>
              </div>
              <p className="mt-2 text-xs font-medium leading-relaxed text-[#111111]">
                {isDemoMode
                  ? 'Accounts you register here work immediately using hashed passwords in browser storage. To enable multi-device cloud authentication, add your Supabase project keys to .env (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY).'
                  : 'Supabase Auth is active! Accounts are authenticated against your live Supabase project with Row Level Security.'}
              </p>
            </div>

            <div className="brutal-card-static bg-white p-5">
              <div className="flex items-center gap-2 border-b-2 border-[#111111] pb-2.5">
                <ShieldCheck className="h-4 w-4" />
                <h2 className="font-display text-sm font-extrabold uppercase">
                  1-Click Evaluator Personas
                </h2>
              </div>
              <p className="mt-2 text-[11px] font-medium text-[#555555]">
                Optional shortcuts for hackathon evaluators to inspect role permissions without
                creating an account:
              </p>
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {DEMO_USERS.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickPersona(u)}
                    className="brutal-btn flex w-full items-center justify-between bg-[#FDFBF7] px-3 py-2 text-left text-xs"
                  >
                    <div>
                      <span className="font-extrabold text-[#111111]">{u.name}</span>
                      <span className="ml-2 rounded border border-[#111111] bg-white px-1.5 py-0.5 text-[10px] font-extrabold uppercase">
                        {u.role}
                      </span>
                      <p className="text-[11px] text-[#555555]">
                        {u.department ?? u.designation}
                      </p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
