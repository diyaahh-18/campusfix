import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  ClipboardList,
  Wrench,
  ShieldCheck,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Bolt,
  Home,
  Info,
} from 'lucide-react';
import { useCampusFix } from '../context/CampusFixContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Array<'student' | 'faculty' | 'staff' | 'admin'>;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/student',
    label: 'Student Dashboard',
    icon: LayoutDashboard,
    roles: ['student', 'faculty'],
  },
  {
    to: '/report',
    label: 'Report Issue',
    icon: PlusCircle,
    roles: ['student', 'faculty', 'admin'],
  },
  {
    to: '/my-complaints',
    label: 'My Complaints',
    icon: ClipboardList,
    roles: ['student', 'faculty'],
  },
  {
    to: '/staff',
    label: 'Staff Queue',
    icon: Wrench,
    roles: ['staff'],
  },
  {
    to: '/admin',
    label: 'Admin Console',
    icon: ShieldCheck,
    roles: ['admin'],
  },
  {
    to: '/analytics',
    label: 'Campus Analytics',
    icon: BarChart3,
    roles: ['admin', 'staff', 'faculty'],
  },
  {
    to: '/settings',
    label: 'Settings & Profile',
    icon: Settings,
    roles: ['student', 'faculty', 'staff', 'admin'],
  },
];

export const AppLayout: React.FC<{ title: string; subtitle?: string; children: React.ReactNode }> = ({
  title,
  subtitle,
  children,
}) => {
  const { currentUser, isDemoMode, logout } = useCampusFix();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const role = currentUser?.role ?? 'student';
  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));

  const handleSwitchDemo = () => {
    navigate('/demo');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r-2 border-[#111111] bg-[#FDFBF7] text-[#111111]">
      <div className="flex items-center justify-between border-b-2 border-[#111111] bg-[#FFDE59] px-4 py-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#111111] bg-white">
            <Bolt className="h-5 w-5 fill-[#111111]" aria-hidden="true" />
          </div>
          <div>
            <span className="font-display block text-base font-extrabold tracking-tight text-[#111111]">
              CAMPUSFIX
            </span>
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#111111]">
              Smart Triage
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="brutal-btn bg-white p-1.5 text-[#111111] lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Primary sidebar" className="flex-1 space-y-2 px-3 py-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="brutal-btn mb-2 flex items-center gap-2.5 bg-white px-3 py-2 text-xs font-extrabold uppercase text-[#111111]"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Main Stage</span>
        </Link>
        <Link
          to="/about"
          onClick={() => setMobileOpen(false)}
          className="brutal-btn mb-3 flex items-center gap-2.5 bg-white px-3 py-2 text-xs font-extrabold uppercase text-[#111111]"
        >
          <Info className="h-4 w-4" aria-hidden="true" />
          <span>About Us</span>
        </Link>

        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `brutal-btn flex items-center gap-2.5 px-3 py-2.5 text-xs font-extrabold uppercase tracking-wide ${isActive ? 'bg-[#FFDE59] text-[#111111]' : 'bg-white text-[#111111]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t-2 border-[#111111] p-4">
        {currentUser ? (
          <div className="brutal-card-static bg-white p-3">
            <p className="truncate font-display text-sm font-extrabold text-[#111111]">
              {currentUser.name}
            </p>
            <p className="truncate text-xs font-medium text-[#444444]">
              {currentUser.department ?? currentUser.designation ?? currentUser.role}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchDemo}
                className="brutal-btn flex-1 bg-[#7ED957] px-2.5 py-1.5 text-xs font-extrabold uppercase text-[#111111]"
              >
                Switch Role
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="brutal-btn bg-[#FF5757] p-1.5 text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <Link
            to="/demo"
            className="brutal-btn block w-full bg-[#FFDE59] px-3 py-2 text-center text-xs font-extrabold uppercase text-[#111111]"
          >
            Guest / Demo Accounts
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FDFBF7] lg:flex">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:border-2 focus:border-[#111111] focus:bg-[#FFDE59] focus:px-4 focus:py-2 focus:text-xs focus:font-extrabold focus:uppercase"
      >
        Skip to main content
      </a>
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b-2 border-[#111111] bg-[#FDFBF7]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="brutal-btn bg-white p-2 text-[#111111] lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="font-display text-xl font-extrabold uppercase tracking-tight text-[#111111] sm:text-2xl">
                  {title}
                </h1>
                {subtitle && <p className="text-xs font-medium text-[#444444] sm:text-sm">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {isDemoMode ? (
                <span className="hidden rounded-full border-2 border-[#111111] bg-[#FFDE59] px-3 py-1 text-[11px] font-extrabold uppercase text-[#111111] sm:inline-block">
                  Local Storage
                </span>
              ) : (
                <span className="hidden rounded-full border-2 border-[#111111] bg-[#7ED957] px-3 py-1 text-[11px] font-extrabold uppercase text-[#111111] sm:inline-block">
                  Supabase Live
                </span>
              )}
              <Link
                to="/demo"
                className="brutal-btn bg-white px-3 py-1.5 text-xs font-extrabold uppercase text-[#111111]"
              >
                {currentUser ? `${currentUser.name.split(' ')[0]} (${currentUser.role})` : 'Guest / Demo'}
              </Link>
              <Link
                to="/report"
                className="brutal-btn inline-flex items-center gap-1.5 bg-[#FF5757] px-3.5 py-1.5 text-xs font-extrabold uppercase text-white"
              >
                <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Report Issue
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
};
