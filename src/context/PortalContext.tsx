import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Batch, FacultyProfile, StudentProfile } from '../types/portal';
import {
  fetchBatches,
  fetchNotificationsForStudent,
  fetchStudentById,
} from '../lib/portalApi';

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface PortalContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  student: StudentProfile | null;
  setStudent: (s: StudentProfile | null) => void;
  refreshStudent: () => Promise<void>;
  logoutStudent: () => void;
  faculty: FacultyProfile | null;
  setFaculty: (f: FacultyProfile | null) => void;
  logoutFaculty: () => void;
  batches: Batch[];
  currentBatch: Batch | null;
  refreshBatches: () => Promise<void>;
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

const PortalContext = createContext<PortalContextValue | undefined>(undefined);

const STUDENT_STORAGE_KEY = 'bq_portal_student_session';
const FACULTY_STORAGE_KEY = 'bq_portal_faculty_session';
const THEME_STORAGE_KEY = 'bq_portal_black_theme_v2';

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'light' ? 'light' : 'dark';
  });

  const [student, setStudentState] = useState<StudentProfile | null>(() => {
    try {
      const raw = localStorage.getItem(STUDENT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StudentProfile) : null;
    } catch {
      return null;
    }
  });

  const [faculty, setFacultyState] = useState<FacultyProfile | null>(() => {
    try {
      const raw = localStorage.getItem(FACULTY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as FacultyProfile) : null;
    } catch {
      return null;
    }
  });

  const [batches, setBatches] = useState<Batch[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(() => {
        setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      });
    } else {
      setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    }
  }, []);

  const setStudent = useCallback((s: StudentProfile | null) => {
    setStudentState(s);
    if (s) {
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(s));
    } else {
      localStorage.removeItem(STUDENT_STORAGE_KEY);
    }
  }, []);

  const setFaculty = useCallback((f: FacultyProfile | null) => {
    setFacultyState(f);
    if (f) {
      localStorage.setItem(FACULTY_STORAGE_KEY, JSON.stringify(f));
    } else {
      localStorage.removeItem(FACULTY_STORAGE_KEY);
    }
  }, []);

  const logoutStudent = useCallback(() => {
    setStudent(null);
  }, [setStudent]);

  const logoutFaculty = useCallback(() => {
    setFaculty(null);
  }, [setFaculty]);

  const refreshBatches = useCallback(async () => {
    try {
      const list = await fetchBatches();
      setBatches(list);
    } catch {
      // ignore
    }
  }, []);

  const refreshStudent = useCallback(async () => {
    if (!student?.id) return;
    try {
      const fresh = await fetchStudentById(student.id);
      if (fresh) setStudent(fresh);
    } catch {
      // ignore
    }
  }, [student?.id, setStudent]);

  const refreshUnreadCount = useCallback(async () => {
    if (!student?.id) {
      setUnreadCount(0);
      return;
    }
    try {
      const notifs = await fetchNotificationsForStudent(student.id, student.current_batch_id);
      setUnreadCount(notifs.filter((n) => !n.is_read).length);
    } catch {
      // ignore
    }
  }, [student?.id, student?.current_batch_id]);

  useEffect(() => {
    refreshBatches();
  }, [refreshBatches]);

  useEffect(() => {
    refreshUnreadCount();
  }, [refreshUnreadCount]);

  const currentBatch =
    batches.find((b) => b.id === student?.current_batch_id) ||
    batches.find((b) => b.is_active) ||
    batches[0] ||
    null;

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'success') => {
      const id = Math.random().toString(36).slice(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  return (
    <PortalContext.Provider
      value={{
        theme,
        toggleTheme,
        student,
        setStudent,
        refreshStudent,
        logoutStudent,
        faculty,
        setFaculty,
        logoutFaculty,
        batches,
        currentBatch,
        refreshBatches,
        unreadCount,
        refreshUnreadCount,
        showToast,
      }}
    >
      {children}

      {/* Floating Toast Stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 pointer-events-none max-w-sm">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`animate-toast-enter pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md transition-all ${
              t.type === 'error'
                ? 'border-rose-500/40 bg-zinc-950/95 text-rose-100'
                : t.type === 'info'
                ? 'border-white/20 bg-zinc-950/95 text-zinc-100'
                : 'border-emerald-500/35 bg-zinc-950/95 text-emerald-100'
            }`}
          >
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                t.type === 'error'
                  ? 'bg-rose-400'
                  : t.type === 'info'
                  ? 'bg-white'
                  : 'bg-emerald-400'
              }`}
            />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used inside PortalProvider');
  return ctx;
}
