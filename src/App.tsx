import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PortalProvider, usePortal } from './context/PortalContext';
import { StudentLayout } from './components/StudentLayout';
import { FacultyLayout } from './components/FacultyLayout';
import { GlobalClickFeedback } from './components/ClickMotionSystem';
import { DocumentTitleManager } from './components/DocumentTitleManager';
import {
  FACULTY_PORTAL_URL,
  facultyPath,
  getPortalHostMode,
} from './lib/portalUrls';

// Student Pages
import { StudentLoginPage } from './pages/student/StudentLoginPage';
import { StudentHomePage } from './pages/student/StudentHomePage';
import { StudentClassroomPage } from './pages/student/StudentClassroomPage';
import { StudentAssignmentsPage } from './pages/student/StudentAssignmentsPage';
import { StudentAssignmentDetailPage } from './pages/student/StudentAssignmentDetailPage';
import { StudentQuizzesPage } from './pages/student/StudentQuizzesPage';
import { StudentQuizDetailPage } from './pages/student/StudentQuizDetailPage';
import { StudentProgressReportPage } from './pages/student/StudentProgressReportPage';
import { StudentAttendancePage } from './pages/student/StudentAttendancePage';
import { StudentForumPage } from './pages/student/StudentForumPage';
import { StudentStudyGuidesPage } from './pages/student/StudentStudyGuidesPage';
import { StudentCoursesPage } from './pages/student/StudentCoursesPage';
import { StudentComplaintsPage } from './pages/student/StudentComplaintsPage';
import { StudentBalancePage } from './pages/student/StudentBalancePage';
import { StudentIdCardPage } from './pages/student/StudentIdCardPage';
import { StudentRefundPage } from './pages/student/StudentRefundPage';
import { StudentRequestsPage } from './pages/student/StudentRequestsPage';
import { StudentProfilePage } from './pages/student/StudentProfilePage';
import { StudentNotificationsPage } from './pages/student/StudentNotificationsPage';

// Faculty Pages
import { FacultyLoginPage } from './pages/faculty/FacultyLoginPage';
import { FacultyDashboardPage } from './pages/faculty/FacultyDashboardPage';
import { FacultyBatchesPage } from './pages/faculty/FacultyBatchesPage';
import { FacultyAssignmentsPage } from './pages/faculty/FacultyAssignmentsPage';
import { FacultyQuizzesPage } from './pages/faculty/FacultyQuizzesPage';
import { FacultyAttendancePage } from './pages/faculty/FacultyAttendancePage';
import { FacultyStudyGuidesPage } from './pages/faculty/FacultyStudyGuidesPage';
import { FacultyForumPage } from './pages/faculty/FacultyForumPage';
import { FacultyAnnouncementsPage } from './pages/faculty/FacultyAnnouncementsPage';
import { FacultyRequestsComplaintsPage } from './pages/faculty/FacultyRequestsComplaintsPage';
import { FacultyTeamPage } from './pages/faculty/FacultyTeamPage';

function RequireStudent({ children }: { children: React.ReactElement }) {
  const { student } = usePortal();
  if (!student) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function RequireFaculty({ children }: { children: React.ReactElement }) {
  const { faculty } = usePortal();
  if (!faculty) {
    return <Navigate to={facultyPath('/login')} replace />;
  }
  return children;
}

/**
 * On `students-banoqabil.vercel.app`, redirect any `/faculty*` path to `https://faculty-banoqabil.vercel.app/*`.
 */
function RedirectToExternalFacultyHost() {
  const location = useLocation();
  useEffect(() => {
    const stripped =
      location.pathname === '/faculty'
        ? '/'
        : location.pathname.replace(/^\/faculty/, '') || '/';
    window.location.replace(`${FACULTY_PORTAL_URL}${stripped}${location.search}`);
  }, [location.pathname, location.search]);
  return null;
}

/**
 * On `faculty-banoqabil.vercel.app`, strip `/faculty` prefix so URLs stay clean (`/`, `/login`, `/batches`, ...).
 */
function StripFacultyPrefixRedirect() {
  const location = useLocation();
  const cleanTarget =
    location.pathname === '/faculty'
      ? '/'
      : location.pathname.replace(/^\/faculty/, '') || '/';
  return <Navigate to={`${cleanTarget}${location.search}`} replace />;
}

export function App() {
  const hostMode = getPortalHostMode();

  return (
    <PortalProvider>
      <GlobalClickFeedback />
      <BrowserRouter>
        <DocumentTitleManager />

        {hostMode === 'faculty' ? (
          /* Dedicated Faculty Domain (`faculty-banoqabil.vercel.app`) */
          <Routes>
            <Route path="/login" element={<FacultyLoginPage />} />
            <Route path="/faculty/*" element={<StripFacultyPrefixRedirect />} />
            <Route path="/faculty" element={<StripFacultyPrefixRedirect />} />

            <Route
              path="/"
              element={
                <RequireFaculty>
                  <FacultyLayout />
                </RequireFaculty>
              }
            >
              <Route index element={<FacultyDashboardPage />} />
              <Route path="batches" element={<FacultyBatchesPage />} />
              <Route path="assignments" element={<FacultyAssignmentsPage />} />
              <Route path="quizzes" element={<FacultyQuizzesPage />} />
              <Route path="attendance" element={<FacultyAttendancePage />} />
              <Route path="study-guides" element={<FacultyStudyGuidesPage />} />
              <Route path="forum" element={<FacultyForumPage />} />
              <Route path="announcements" element={<FacultyAnnouncementsPage />} />
              <Route path="requests" element={<FacultyRequestsComplaintsPage />} />
              <Route path="team" element={<FacultyTeamPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          /* Dedicated Student Domain (`students-banoqabil.vercel.app`) or Combined Local Preview */
          <Routes>
            {/* Public Auth Routes */}
            <Route path="/login" element={<StudentLoginPage />} />
            <Route path="/register" element={<StudentLoginPage />} />

            {hostMode === 'student' ? (
              <>
                <Route path="/faculty" element={<RedirectToExternalFacultyHost />} />
                <Route path="/faculty/*" element={<RedirectToExternalFacultyHost />} />
              </>
            ) : (
              <Route path="/faculty/login" element={<FacultyLoginPage />} />
            )}

            {/* Protected Student Portal */}
            <Route
              path="/"
              element={
                <RequireStudent>
                  <StudentLayout />
                </RequireStudent>
              }
            >
              <Route index element={<StudentHomePage />} />
              <Route path="classroom" element={<StudentClassroomPage />} />
              <Route path="classroom/assignments" element={<StudentAssignmentsPage />} />
              <Route
                path="classroom/assignments/:id"
                element={<StudentAssignmentDetailPage />}
              />
              <Route path="classroom/quizzes" element={<StudentQuizzesPage />} />
              <Route path="classroom/quizzes/:id" element={<StudentQuizDetailPage />} />
              <Route
                path="classroom/progress-report"
                element={<StudentProgressReportPage />}
              />
              <Route path="classroom/attendance" element={<StudentAttendancePage />} />
              <Route path="classroom/forum" element={<StudentForumPage />} />
              <Route path="study-guides" element={<StudentStudyGuidesPage />} />
              <Route path="courses" element={<StudentCoursesPage />} />
              <Route path="complaints" element={<StudentComplaintsPage />} />
              <Route path="fees" element={<StudentBalancePage />} />
              <Route path="id-card" element={<StudentIdCardPage />} />
              <Route path="refund" element={<StudentRefundPage />} />
              <Route path="requests" element={<StudentRequestsPage />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="notifications" element={<StudentNotificationsPage />} />
            </Route>

            {/* Combined Local Preview Faculty Routes */}
            {hostMode === 'combined' && (
              <Route
                path="/faculty"
                element={
                  <RequireFaculty>
                    <FacultyLayout />
                  </RequireFaculty>
                }
              >
                <Route index element={<FacultyDashboardPage />} />
                <Route path="batches" element={<FacultyBatchesPage />} />
                <Route path="assignments" element={<FacultyAssignmentsPage />} />
                <Route path="quizzes" element={<FacultyQuizzesPage />} />
                <Route path="attendance" element={<FacultyAttendancePage />} />
                <Route path="study-guides" element={<FacultyStudyGuidesPage />} />
                <Route path="forum" element={<FacultyForumPage />} />
                <Route path="announcements" element={<FacultyAnnouncementsPage />} />
                <Route path="requests" element={<FacultyRequestsComplaintsPage />} />
                <Route path="team" element={<FacultyTeamPage />} />
              </Route>
            )}

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </BrowserRouter>
    </PortalProvider>
  );
}

export default App;
