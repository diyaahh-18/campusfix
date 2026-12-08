import React, { useState } from 'react';
import { ArrowRight, ChevronDown, Eye, EyeOff, Lock, Mail, User as UserIcon } from 'lucide-react';
import { DEPARTMENTS } from '../../constants/campus';
import { SignUpParams } from '../../services/authService';
import { DepartmentName, User, UserRole } from '../../types/campusfix';

interface OptionalEmailAuthPanelProps {
  onSignIn: (email: string, password: string) => Promise<User>;
  onSignUp: (params: SignUpParams) => Promise<{
    user: User | null;
    requiresEmailConfirmation: boolean;
  }>;
  onSuccessNavigate: (role: User['role']) => void;
  onNotice: (msg: string) => void;
}

export const OptionalEmailAuthPanel: React.FC<OptionalEmailAuthPanelProps> = ({
  onSignIn,
  onSignUp,
  onSuccessNavigate,
  onNotice,
}) => {
  const [expanded, setExpanded] = useState(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      if (authTab === 'signin') {
        const user = await onSignIn(email, password);
        onSuccessNavigate(user.role);
      } else {
        const res = await onSignUp({
          name,
          email,
          password,
          role,
          department: role === 'staff' ? department : undefined,
          designation,
        });
        if (res.requiresEmailConfirmation) {
          onNotice('Account created. Please confirm your email before signing in.');
          setAuthTab('signin');
        } else if (res.user) {
          onSuccessNavigate(res.user.role);
        }
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="brutal-card-static bg-white p-5">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between text-left"
      >
        <div>
          <h2 className="font-display text-sm font-extrabold uppercase">
            Optional: Custom Email Account
          </h2>
          <p className="text-xs font-medium text-[#333333]">
            Create or sign in with a custom campus email profile.
          </p>
        </div>
        <ChevronDown
          className={`h-5 w-5 transition-transform ${expanded ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {expanded && (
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

          <form onSubmit={handleSubmit} noValidate className="max-w-xl space-y-4">
            {authTab === 'signup' && (
              <>
                <div>
                  <label htmlFor="auth-name" className="mb-1 block text-xs font-extrabold uppercase">
                    Full Name *
                  </label>
                  <div className="relative">
                    <UserIcon
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#333333]"
                      aria-hidden="true"
                    />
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
                  <Mail
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#333333]"
                    aria-hidden="true"
                  />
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
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#333333]"
                    aria-hidden="true"
                  />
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
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#333333]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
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
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
