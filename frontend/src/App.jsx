import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import { useAuth } from './context/AuthContext';

import HomePage from './pages/public/HomePage';
import DrivesPage from './pages/public/DrivesPage';
import AssessmentFlowPage from './pages/public/AssessmentFlowPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import AdminDashboardPage from './pages/dashboard/AdminDashboardPage';
import RecruiterDashboardPage from './pages/dashboard/RecruiterDashboardPage';
import CandidateRoundControlPage from './pages/dashboard/CandidateRoundControlPage';
import CandidateDashboardPage from './pages/dashboard/CandidateDashboardPage';
import AdminUsersPage from './pages/dashboard/AdminUsersPage';
import QuestionBankPage from './pages/dashboard/QuestionBankPage';
import AdminRecruitersPage from './pages/dashboard/AdminRecruitersPage';
import AdminExportsPage from './pages/dashboard/AdminExportsPage';
import AdminDrivesPage from './pages/dashboard/AdminDrivesPage';
import AdminAnalyticsPage from './pages/dashboard/AdminAnalyticsPage';
import AdminStudentsPage from './pages/dashboard/AdminStudentsPage';
import InterviewNotesPage from './pages/dashboard/InterviewNotesPage';
import AdminReviewsPage from './pages/dashboard/AdminReviewsPage';

const DashboardIndexRedirect = () => {
  const { user } = useAuth();

  if (user?.role_name === 'admin' || user?.role_name === 'coordinator' || user?.role_name === 'evaluator') {
    return <Navigate to="/dashboard/admin" replace />;
  }

  if (user?.role_name === 'recruiter' || user?.role_name === 'evaluator') {
    return <Navigate to="/dashboard/recruiter" replace />;
  }

  return <Navigate to="/dashboard/candidate" replace />;
};

const App = () => {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  return (
    <div className={isDashboardRoute ? 'dashboard-app-shell' : 'min-h-screen bg-slate-50'}>
      {!isDashboardRoute && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/drives" element={<DrivesPage />} />
        <Route path="/assessment-flow" element={<AssessmentFlowPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={['admin', 'recruiter', 'student', 'coordinator', 'evaluator']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardIndexRedirect />} />
          <Route path="admin" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminDashboardPage /></ProtectedRoute>} />
          <Route path="admin/drives" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminDrivesPage /></ProtectedRoute>} />
          <Route path="admin/students" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminStudentsPage /></ProtectedRoute>} />
          <Route path="admin/recruiters" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminRecruitersPage /></ProtectedRoute>} />
          <Route path="admin/exports" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminExportsPage /></ProtectedRoute>} />
          <Route path="admin/users" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminUsersPage /></ProtectedRoute>} />
          <Route path="admin/reports" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminAnalyticsPage /></ProtectedRoute>} />
          <Route path="admin/reviews" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><AdminReviewsPage /></ProtectedRoute>} />
          <Route path="admin/question-bank" element={<ProtectedRoute roles={['admin', 'coordinator', 'evaluator']}><QuestionBankPage /></ProtectedRoute>} />
          <Route path="recruiter" element={<ProtectedRoute roles={['recruiter', 'evaluator']}><RecruiterDashboardPage /></ProtectedRoute>} />
          <Route path="recruiter/interview-notes" element={<ProtectedRoute roles={['recruiter']}><InterviewNotesPage /></ProtectedRoute>} />
          <Route path="recruiter/question-bank" element={<ProtectedRoute roles={['recruiter', 'evaluator']}><QuestionBankPage /></ProtectedRoute>} />
          <Route path="recruiter/round-control" element={<ProtectedRoute roles={['recruiter', 'evaluator']}><CandidateRoundControlPage /></ProtectedRoute>} />
          <Route path="candidate" element={<ProtectedRoute roles={['student']}><CandidateDashboardPage /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;
