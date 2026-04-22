import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import { useAuth } from './context/AuthContext';

import HomePage from './pages/public/HomePage';
import DoctorsPage from './pages/public/DoctorsPage';
import BookAppointmentPage from './pages/public/BookAppointmentPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import AdminDashboardPage from './pages/dashboard/AdminDashboardPage';
import DoctorDashboardPage from './pages/dashboard/DoctorDashboardPage';
import PatientDashboardPage from './pages/dashboard/PatientDashboardPage';
import PatientReportsPage from './pages/dashboard/PatientReportsPage';
import PatientBillingPage from './pages/dashboard/PatientBillingPage';
import AdminUsersPage from './pages/dashboard/AdminUsersPage';
import DoctorReportsPage from './pages/dashboard/DoctorReportsPage';
import AdminDoctorsPage from './pages/dashboard/AdminDoctorsPage';
import AdminBillingPage from './pages/dashboard/AdminBillingPage';
import AdminAppointmentsPage from './pages/dashboard/AdminAppointmentsPage';
import AdminAnalyticsPage from './pages/dashboard/AdminAnalyticsPage';
import AdminPatientsPage from './pages/dashboard/AdminPatientsPage';
import AdminPostsPage from './pages/dashboard/AdminPostsPage';
import DoctorNotesPage from './pages/dashboard/DoctorNotesPage';

const DashboardIndexRedirect = () => {
  const { user } = useAuth();

  if (user?.role_name === 'admin' || user?.role_name === 'receptionist' || user?.role_name === 'nurse') {
    return <Navigate to="/dashboard/admin" replace />;
  }

  if (user?.role_name === 'doctor' || user?.role_name === 'lab_technician') {
    return <Navigate to="/dashboard/doctor" replace />;
  }

  return <Navigate to="/dashboard/patient" replace />;
};

const App = () => {
  const location = useLocation();
  const isDashboardRoute = location.pathname.startsWith('/dashboard');

  return (
    <div className={isDashboardRoute ? 'dashboard-app-shell' : 'min-h-screen bg-slate-50'}>
      {!isDashboardRoute && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/doctors" element={<DoctorsPage />} />
        <Route path="/book-appointment" element={<BookAppointmentPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={['admin', 'doctor', 'patient', 'receptionist', 'nurse', 'lab_technician']}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardIndexRedirect />} />
          <Route path="admin" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><AdminDashboardPage /></ProtectedRoute>} />
          <Route path="/dashboard/admin/posts" element={<ProtectedRoute roles={['admin']}><AdminPostsPage /></ProtectedRoute>} />
          <Route path="admin/appointments" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><AdminAppointmentsPage /></ProtectedRoute>} />
          <Route path="admin/patients" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><AdminPatientsPage /></ProtectedRoute>} />
          <Route path="admin/doctors" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><AdminDoctorsPage /></ProtectedRoute>} />
          <Route path="admin/billing" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><AdminBillingPage /></ProtectedRoute>} />
          <Route path="admin/users" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><AdminUsersPage /></ProtectedRoute>} />
          <Route path="admin/reports" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><AdminAnalyticsPage /></ProtectedRoute>} />
          <Route path="admin/diagnostics" element={<ProtectedRoute roles={['admin', 'receptionist', 'nurse']}><DoctorReportsPage /></ProtectedRoute>} />
          <Route path="doctor" element={<ProtectedRoute roles={['doctor', 'lab_technician']}><DoctorDashboardPage /></ProtectedRoute>} />
          <Route path="doctor/notes" element={<ProtectedRoute roles={['doctor']}><DoctorNotesPage /></ProtectedRoute>} />
          <Route path="doctor/reports" element={<ProtectedRoute roles={['doctor', 'lab_technician']}><DoctorReportsPage /></ProtectedRoute>} />
          <Route path="patient" element={<ProtectedRoute roles={['patient']}><PatientDashboardPage /></ProtectedRoute>} />
          <Route path="patient/reports" element={<ProtectedRoute roles={['patient']}><PatientReportsPage /></ProtectedRoute>} />
          <Route path="patient/billing" element={<ProtectedRoute roles={['patient']}><PatientBillingPage /></ProtectedRoute>} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
};

export default App;
