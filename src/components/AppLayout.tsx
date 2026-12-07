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
  Building,
  Sparkles,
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
    navigate('/login');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-100">
      <div className="flex items-center justify-between border-b border-navy-800 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500 text-white shadow-sm">
            <Building className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-white">CampusFix</span>
            <span className="block text-[10px] font-medium uppercase tracking-widest text-indigo-300">
              Smart Campus Ops
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-navy-800 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary sidebar" className="flex-1 space-y-1 px-3 py-4">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-navy-800 p-4">
        {currentUser ? (
          <div className="rounded-lg bg-navy-800/80 p-3">
            <p className="truncate text-sm font-semibold text-white">{currentUser.name}</p>
            <p className="truncate text-xs text-slate-300">
              {currentUser.department ?? currentUser.designation ?? currentUser.role}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchDemo}
                className="flex-1 rounded-md bg-indigo-500/20 px-2.5 py-1.5 text-xs font-medium text-indigo-200 hover:bg-indigo-500/30"
              >
                Switch Role
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-md p-1.5 text-slate-300 hover:bg-navy-700 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <Link
            to="/login"
            className="block w-full rounded-lg bg-indigo-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Select Demo Role
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {isDemoMode && (
                <span className="hidden items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 sm:inline-flex">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Local Demo Mode (Browser Storage)
                </span>
              )}
              <Link
                to="/login"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {currentUser ? `Role: ${currentUser.role.toUpperCase()}` : 'Demo Sign In'}
              </Link>
              <Link
                to="/report"
                className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Report Issue
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
};
