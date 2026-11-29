import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  Home,
  MonitorPlay,
  BookOpen,
  History,
  Megaphone,
  Wallet,
  CreditCard,
  RotateCcw,
  ClipboardList,
  User,
  Bell,
  Sun,
  Moon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { BrandMark } from './BrandMark';
import { PageTransition } from './ClickMotionSystem';
import { getSwitchToFacultyPortal } from '../lib/portalUrls';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/classroom', label: 'Classroom', icon: MonitorPlay },
  { to: '/study-guides', label: 'Study Guides', icon: BookOpen },
  { to: '/courses', label: 'History', icon: History },
  { to: '/complaints', label: 'Complaints', icon: Megaphone },
  { to: '/fees', label: 'Balance', icon: Wallet },
  { to: '/id-card', label: 'ID Card', icon: CreditCard },
  { to: '/refund', label: 'Refund', icon: RotateCcw },
  { to: '/requests', label: 'Requests', icon: ClipboardList },
  { to: '/profile', label: 'Profile', icon: User },
];

export function StudentLayout() {
  const { theme, toggleTheme, logoutStudent, unreadCount } = usePortal();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logoutStudent();
    navigate('/login');
  };

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-portal-sidebar border-r border-portal-border select-none">
      {/* Top Brand + Nav */}
      <div className="flex flex-col overflow-y-auto px-3 pt-5 pb-3">
        <div className="mb-6 flex items-center justify-between px-2">
          <Link to="/" className="flex items-center gap-3 group">
            <BrandMark size="md" />
            {(!collapsed || isMobile) && (
              <div className="flex flex-col">
                <span className="text-[15px] font-bold tracking-tight text-portal-text">
                  Bano Qabil
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-portal-faint">
                  Student Portal
                </span>
              </div>
            )}
          </Link>
          {isMobile && (
            <button
              onClick={() => setMobileOpen(false)}
              className="rounded-lg p-1.5 text-portal-muted hover:bg-portal-card"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
                  isActive
                    ? 'pill-silk'
                    : 'text-portal-muted hover:bg-portal-cardHover hover:text-portal-text hover:translate-x-0.5'
                } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`
              }
              title={collapsed && !isMobile ? label : undefined}
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      isActive
                        ? 'text-portal-secondaryInk'
                        : 'text-portal-faint group-hover:text-portal-text'
                    }`}
                  />
                  {(!collapsed || isMobile) && <span>{label}</span>}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom Action Stack */}
      <div className="space-y-2 border-t border-portal-border p-3">
        <NavLink
          to="/notifications"
          onClick={() => isMobile && setMobileOpen(false)}
          className={({ isActive }) =>
            `flex w-full items-center justify-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
              isActive
                ? 'pill-silk border-transparent'
                : 'border-portal-border bg-portal-card text-portal-text hover:border-portal-borderStrong hover:bg-portal-cardHover'
            }`
          }
        >
          <div className="relative">
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-portal-secondary text-portal-secondaryInk px-1 text-[9px] font-extrabold ring-1 ring-portal-sidebar">
                {unreadCount}
              </span>
            )}
          </div>
          {(!collapsed || isMobile) && <span>Notifications</span>}
        </NavLink>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-portal-border bg-portal-card px-3 py-2.5 text-xs font-semibold text-portal-text transition-all hover:border-portal-borderStrong hover:bg-portal-cardHover"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-silk-200 transition-transform duration-300 hover:rotate-45" />
              {(!collapsed || isMobile) && <span>Silk light mode</span>}
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-portal-text transition-transform duration-300 hover:-rotate-12" />
              {(!collapsed || isMobile) && <span>OLED black mode</span>}
            </>
          )}
        </button>

        {(() => {
          const switchTarget = getSwitchToFacultyPortal();
          const btnClass =
            'flex w-full items-center justify-center gap-2 rounded-xl border border-portal-border bg-portal-elevated/60 px-3 py-2 text-[11.5px] font-semibold text-portal-muted transition-all hover:border-portal-borderStrong hover:text-portal-text';
          return switchTarget.external ? (
            <a
              href={switchTarget.href}
              className={btnClass}
              title="Open Faculty Portal"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              {(!collapsed || isMobile) && <span>Faculty Portal</span>}
            </a>
          ) : (
            <Link
              to={switchTarget.href}
              className={btnClass}
              title="Open Faculty Portal"
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              {(!collapsed || isMobile) && <span>Faculty Portal</span>}
            </Link>
          );
        })()}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-portal-border bg-portal-card px-3 py-2.5 text-xs font-semibold text-rose-400 transition-all hover:border-rose-500/30 hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          {(!collapsed || isMobile) && <span>Log out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-portal-bg text-portal-text">
      {/* Desktop Sidebar */}
      <aside
        className={`relative hidden md:block shrink-0 transition-[width] duration-300 ease-out-expo ${
          collapsed ? 'w-[76px]' : 'w-[244px]'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="absolute -right-3 top-7 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-portal-border bg-portal-card text-portal-muted shadow-md hover:border-portal-borderStrong hover:text-portal-text"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-portal-border bg-portal-sidebar/90 px-4 py-3 backdrop-blur-xl md:hidden">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-portal-text hover:bg-portal-card"
            >
              <Menu className="h-5 w-5" />
            </button>
            <BrandMark size="sm" />
            <span className="text-sm font-bold">Bano Qabil</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/notifications"
              className="relative rounded-lg border border-portal-border bg-portal-card p-2"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-portal-secondary ring-2 ring-portal-sidebar" />
              )}
            </Link>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-10 w-64 max-w-[80vw]">
              <SidebarContent isMobile />
            </div>
          </div>
        )}

        {/* Main Content Canvas */}
        <main className="relative flex-1 overflow-x-hidden">
          {/* Warm Champagne Silk eye-comfort ambient top glow */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_60%_50%_at_50%_-15%,rgba(234,226,211,0.065),transparent)]" />
          <div className="relative mx-auto w-full max-w-4xl px-4 py-7 sm:px-8 sm:py-10">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>
      </div>
    </div>
  );
}
