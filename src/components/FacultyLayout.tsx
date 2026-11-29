import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileCheck2,
  HelpCircle,
  CalendarCheck2,
  BookOpen,
  MessageSquare,
  Megaphone,
  Inbox,
  UserCog,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  GraduationCap,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { BrandMark } from './BrandMark';
import { PageTransition } from './ClickMotionSystem';
import { facultyPath, getSwitchToStudentPortal } from '../lib/portalUrls';

const FACULTY_NAV_DEFS = [
  { sub: '', label: 'Overview', icon: LayoutDashboard, end: true },
  { sub: '/batches', label: 'Batches & Students', icon: Users },
  { sub: '/assignments', label: 'Assignments & Grading', icon: FileCheck2 },
  { sub: '/quizzes', label: 'Quizzes & Builder', icon: HelpCircle },
  { sub: '/attendance', label: 'Attendance Register', icon: CalendarCheck2 },
  { sub: '/study-guides', label: 'Study Guides', icon: BookOpen },
  { sub: '/forum', label: 'Class Forum', icon: MessageSquare },
  { sub: '/announcements', label: 'Announcements', icon: Megaphone },
  { sub: '/requests', label: 'Requests & Complaints', icon: Inbox },
  { sub: '/team', label: 'Faculty Team', icon: UserCog },
];

export function FacultyLayout() {
  const { theme, toggleTheme, faculty, logoutFaculty } = usePortal();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const studentSwitch = getSwitchToStudentPortal();

  const handleLogout = () => {
    logoutFaculty();
    navigate(facultyPath('/login'));
  };

  const SidebarInner = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col justify-between bg-portal-sidebar border-r border-portal-border select-none">
      <div className="flex flex-col overflow-y-auto px-3 pt-5 pb-3">
        <div className="mb-5 flex items-center justify-between px-2">
          <Link to={facultyPath('')} className="flex items-center gap-3 group">
            <BrandMark size="md" />
            <div className="flex flex-col">
              <span className="text-[15px] font-bold tracking-tight text-portal-text">
                Bano Qabil
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-portal-faint">
                Faculty Panel
              </span>
            </div>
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

        {faculty && (
          <div className="mb-4 mx-1 rounded-xl border border-portal-border bg-portal-card p-3">
            <div className="flex items-center gap-2.5">
              <div className="badge-obsidian flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                {faculty.full_name
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-portal-text">
                  {faculty.full_name}
                </p>
                <p className="truncate text-[11px] text-portal-muted">{faculty.role}</p>
              </div>
            </div>
          </div>
        )}

        <nav className="space-y-1">
          {FACULTY_NAV_DEFS.map(({ sub, label, icon: Icon, end }) => {
            const to = facultyPath(sub);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => isMobile && setMobileOpen(false)}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200 ${
                    isActive
                      ? 'pill-silk'
                      : 'text-portal-muted hover:bg-portal-cardHover hover:text-portal-text hover:translate-x-0.5'
                  }`
                }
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
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-portal-border p-3">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-portal-border bg-portal-card px-3 py-2.5 text-xs font-semibold text-portal-text transition-all hover:border-portal-borderStrong hover:bg-portal-cardHover"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-silk-200 transition-transform duration-300 hover:rotate-45" />
              <span>Silk light mode</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-portal-text transition-transform duration-300 hover:-rotate-12" />
              <span>OLED black mode</span>
            </>
          )}
        </button>

        {studentSwitch.external ? (
          <a
            href={studentSwitch.href}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-portal-border bg-portal-elevated/60 px-3 py-2 text-[11.5px] font-semibold text-portal-muted transition-all hover:border-portal-borderStrong hover:text-portal-text"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Student Portal</span>
          </a>
        ) : (
          <Link
            to={studentSwitch.href}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-portal-border bg-portal-elevated/60 px-3 py-2 text-[11.5px] font-semibold text-portal-muted transition-all hover:border-portal-borderStrong hover:text-portal-text"
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Student Portal</span>
          </Link>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-portal-border bg-portal-card px-3 py-2.5 text-xs font-semibold text-rose-400 transition-all hover:border-rose-500/30 hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-portal-bg text-portal-text">
      <aside className="hidden md:block w-[256px] shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarInner />
        </div>
      </aside>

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
            <span className="text-sm font-bold">Faculty Panel</span>
          </div>
          {studentSwitch.external ? (
            <a
              href={studentSwitch.href}
              className="rounded-lg border border-portal-border bg-portal-card px-2.5 py-1.5 text-xs font-semibold"
            >
              Student View
            </a>
          ) : (
            <Link
              to={studentSwitch.href}
              className="rounded-lg border border-portal-border bg-portal-card px-2.5 py-1.5 text-xs font-semibold"
            >
              Student View
            </Link>
          )}
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative z-10 w-64 max-w-[82vw]">
              <SidebarInner isMobile />
            </div>
          </div>
        )}

        <main className="relative flex-1 overflow-x-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_60%_50%_at_50%_-15%,rgba(234,226,211,0.065),transparent)]" />
          <div className="relative mx-auto w-full max-w-6xl px-4 py-7 sm:px-8 sm:py-9">
            <PageTransition>
              <Outlet />
            </PageTransition>
          </div>
        </main>
      </div>
    </div>
  );
}
