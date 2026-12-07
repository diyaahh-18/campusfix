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
  Smartphone,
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
    <div className="flex h-full flex-col border-r border-black/[0.06] bg-white text-[#1C1C1E]">
      <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#007AFF] text-white shadow-sm">
            <Building className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-[#1C1C1E]">
              CampusFix
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#007AFF]">
              iOS 18 Ops Suite
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-full p-1.5 text-[#8E8E93] hover:bg-[#F2F2F7] lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary sidebar" className="flex-1 space-y-1 px-3 py-4">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="mb-2 flex items-center gap-3 rounded-[14px] bg-[#F2F2F7] px-3 py-2.5 text-sm font-semibold text-[#1C1C1E] hover:bg-black/[0.06]"
        >
          <Smartphone className="h-4 w-4 text-[#007AFF]" aria-hidden="true" />
          <span>Mobile App View</span>
        </Link>

        {visibleNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `ios-pressable flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#007AFF] text-white shadow-sm'
                    : 'text-[#3A3A3C] hover:bg-[#F2F2F7]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-black/[0.06] p-4">
        {currentUser ? (
          <div className="rounded-[18px] border border-black/[0.06] bg-[#F2F2F7] p-3">
            <p className="truncate text-sm font-semibold text-[#1C1C1E]">{currentUser.name}</p>
            <p className="truncate text-xs text-[#8E8E93]">
              {currentUser.department ?? currentUser.designation ?? currentUser.role}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwitchDemo}
                className="ios-pressable flex-1 rounded-[12px] bg-[#007AFF]/12 px-2.5 py-1.5 text-xs font-semibold text-[#007AFF] hover:bg-[#007AFF]/20"
              >
                Switch Role
              </button>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="ios-pressable rounded-[12px] p-1.5 text-[#8E8E93] hover:bg-white hover:text-[#FF3B30]"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <Link
            to="/login"
            className="ios-pressable block w-full rounded-[14px] bg-[#007AFF] px-3 py-2 text-center text-sm font-semibold text-white hover:bg-[#0066D6]"
          >
            Select Demo Role
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F2F2F7] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw]">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Frosted-Glass Top Bar */}
        <header className="ios-glass sticky top-0 z-30 border-b border-black/[0.06]">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="ios-pressable rounded-[12px] border border-black/[0.08] bg-white p-2 text-[#1C1C1E] lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold tracking-[-0.02em] text-[#1C1C1E] sm:text-2xl">
                  {title}
                </h1>
                {subtitle && <p className="text-xs text-[#8E8E93] sm:text-sm">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {isDemoMode && (
                <span className="hidden items-center gap-1.5 rounded-full bg-[#34C759]/15 px-3 py-1 text-xs font-semibold text-[#248A3D] sm:inline-flex">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Demo Live
                </span>
              )}
              <Link
                to="/login"
                className="ios-pressable rounded-full border border-black/[0.08] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1C1C1E] hover:bg-[#F9F9FB]"
              >
                {currentUser ? `${currentUser.role.toUpperCase()}` : 'Demo Sign In'}
              </Link>
              <Link
                to="/report"
                className="ios-pressable inline-flex items-center gap-1.5 rounded-[14px] bg-[#007AFF] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-[#0066D6]"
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
