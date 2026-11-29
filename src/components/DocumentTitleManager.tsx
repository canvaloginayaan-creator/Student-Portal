import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { getPortalHostMode } from '../lib/portalUrls';

const STUDENT_ROUTE_TITLES: Record<string, string> = {
  '/': 'Home - Bano Qabil',
  '/login': 'Sign In - Bano Qabil',
  '/register': 'Create Account - Bano Qabil',
  '/classroom': 'Classroom - Bano Qabil',
  '/classroom/assignments': 'Assignments - Bano Qabil',
  '/classroom/quizzes': 'Quiz - Bano Qabil',
  '/classroom/attendance': 'Attendance - Bano Qabil',
  '/classroom/forum': 'Class Forum - Bano Qabil',
  '/classroom/progress-report': 'Progress Report - Bano Qabil',
  '/study-guides': 'Study Guides - Bano Qabil',
  '/courses': 'History - Bano Qabil',
  '/complaints': 'Complaints - Bano Qabil',
  '/fees': 'Balance - Bano Qabil',
  '/id-card': 'ID Card - Bano Qabil',
  '/refund': 'Refund - Bano Qabil',
  '/requests': 'Requests - Bano Qabil',
  '/profile': 'Profile - Bano Qabil',
  '/notifications': 'Notifications - Bano Qabil',
};

const FACULTY_SUBROUTE_TITLES: Record<string, string> = {
  '': 'Overview - Bano Qabil Faculty',
  '/': 'Overview - Bano Qabil Faculty',
  '/login': 'Faculty Sign In - Bano Qabil',
  '/batches': 'Batches & Students - Bano Qabil Faculty',
  '/assignments': 'Assignments & Grading - Bano Qabil Faculty',
  '/quizzes': 'Quizzes & Builder - Bano Qabil Faculty',
  '/attendance': 'Attendance Register - Bano Qabil Faculty',
  '/study-guides': 'Study Guides - Bano Qabil Faculty',
  '/forum': 'Class Forum - Bano Qabil Faculty',
  '/announcements': 'Announcements - Bano Qabil Faculty',
  '/requests': 'Requests & Complaints - Bano Qabil Faculty',
  '/team': 'Faculty Team - Bano Qabil Faculty',
};

export function DocumentTitleManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath =
      pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
    const mode = getPortalHostMode();

    // Faculty host (`faculty-banoqabil.vercel.app`) or `/faculty/*` routes
    if (mode === 'faculty' || cleanPath === '/faculty' || cleanPath.startsWith('/faculty/')) {
      const sub =
        cleanPath === '/faculty'
          ? ''
          : cleanPath.startsWith('/faculty/')
          ? cleanPath.slice('/faculty'.length)
          : cleanPath;
      document.title = FACULTY_SUBROUTE_TITLES[sub] || 'Faculty Portal - Bano Qabil';
      return;
    }

    // Exact student route match
    if (STUDENT_ROUTE_TITLES[cleanPath]) {
      document.title = STUDENT_ROUTE_TITLES[cleanPath];
      return;
    }

    // Dynamic detail routes
    if (cleanPath.startsWith('/classroom/assignments/')) {
      document.title = 'Assignment Details - Bano Qabil';
      return;
    }
    if (cleanPath.startsWith('/classroom/quizzes/')) {
      document.title = 'Quiz - Bano Qabil';
      return;
    }

    document.title = 'Student Portal - Bano Qabil';
  }, [pathname]);

  return null;
}
