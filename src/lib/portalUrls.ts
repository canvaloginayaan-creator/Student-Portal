export const FRONTEND_WEB_DEV_COURSE_URL =
  'https://banoqabil.pk/courses/frontend-web-development-6a649b55507b3df93e244492';

export const STUDENTS_PORTAL_URL = 'https://students-banoqabil.vercel.app';
export const FACULTY_PORTAL_URL = 'https://faculty-banoqabil.vercel.app';

export type PortalHostMode = 'student' | 'faculty' | 'combined';

export function getPortalHostMode(): PortalHostMode {
  if (typeof window === 'undefined') return 'combined';
  const host = window.location.hostname.toLowerCase();
  if (host.startsWith('faculty-banoqabil')) return 'faculty';
  if (host.startsWith('students-banoqabil')) return 'student';
  return 'combined';
}

/**
 * Builds an internal path for Faculty Portal routes:
 * - On `faculty-banoqabil.vercel.app`: clean root paths (`/`, `/login`, `/batches`, `/requests`, ...)
 * - On local/combined preview: `/faculty`, `/faculty/login`, `/faculty/batches`, ...
 */
export function facultyPath(subpath = ''): string {
  const normalized = !subpath || subpath === '/'
    ? ''
    : subpath.startsWith('/')
    ? subpath
    : `/${subpath}`;

  if (getPortalHostMode() === 'faculty') {
    return normalized || '/';
  }
  return normalized ? `/faculty${normalized}` : '/faculty';
}

export function getSwitchToFacultyPortal(): { external: boolean; href: string } {
  if (getPortalHostMode() === 'student') {
    return { external: true, href: FACULTY_PORTAL_URL };
  }
  return { external: false, href: '/faculty' };
}

export function getSwitchToFacultyLogin(): { external: boolean; href: string } {
  if (getPortalHostMode() === 'student') {
    return { external: true, href: `${FACULTY_PORTAL_URL}/login` };
  }
  return { external: false, href: '/faculty/login' };
}

export function getSwitchToStudentPortal(): { external: boolean; href: string } {
  if (getPortalHostMode() === 'faculty') {
    return { external: true, href: STUDENTS_PORTAL_URL };
  }
  return { external: false, href: '/' };
}

export function getSwitchToStudentLogin(): { external: boolean; href: string } {
  if (getPortalHostMode() === 'faculty') {
    return { external: true, href: `${STUDENTS_PORTAL_URL}/login` };
  }
  return { external: false, href: '/login' };
}

export function getCourseExternalUrl(courseTitle?: string | null): string | null {
  const title = (courseTitle || 'Frontend Web Development').trim().toLowerCase();
  if (title.includes('frontend web development')) {
    return FRONTEND_WEB_DEV_COURSE_URL;
  }
  return null;
}
