import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const titles = {
  '/dashboard/admin': 'Command Center',
  '/dashboard/admin/appointments': 'Appointments',
  '/dashboard/admin/patients': 'Patient Registry',
  '/dashboard/admin/doctors': 'Medical Staff',
  '/dashboard/admin/billing': 'Billing & Payments',
  '/dashboard/admin/users': 'User Management',
  '/dashboard/admin/reports': 'Hospital Analytics',
  '/dashboard/admin/diagnostics': 'Vitals Workspace',
  '/dashboard/doctor': 'Doctor Workspace',
  '/dashboard/doctor/notes': 'Patient Notes',
  '/dashboard/doctor/reports': 'Vitals Workspace',
  '/dashboard/patient': 'Patient Portal',
  '/dashboard/patient/reports': 'Medical Reports',
  '/dashboard/patient/billing': 'Billing Center',
  '/dashboard/admin/posts': 'New Posts'
};

const formatNotificationTime = (index) => {
  const slots = ['2 min ago', '18 min ago', '42 min ago', '1 hr ago'];
  return slots[index] || 'Today';
};

const buildNotifications = (role, appointments, user) => {
  const appointmentItems = appointments.slice(0, 3);

  if (role === 'patient') {
    const nextAppointment = appointmentItems[0];
    return [
      nextAppointment && {
        tone: 'teal',
        code: 'AP',
        title: 'Appointment scheduled',
        body: `Your visit with ${nextAppointment.doctor_name || 'the doctor'} is booked for ${nextAppointment.appointment_date || 'today'} at ${nextAppointment.appointment_time || '09:00'}.`,
        time: formatNotificationTime(0)
      },
      {
        tone: 'blue',
        code: 'LB',
        title: 'Lab report update',
        body: 'A diagnostic report is ready to review in your reports dashboard.',
        time: formatNotificationTime(1)
      }
    ].filter(Boolean);
  }

  if (role === 'doctor' || role === 'lab_technician') {
    return [
      ...appointmentItems.slice(0, 2).map((item, index) => ({
        tone: 'teal',
        code: 'AP',
        title: 'Upcoming consultation',
        body: `${item.patient_name || 'Patient'} is scheduled on ${item.appointment_date || 'today'} at ${item.appointment_time || '09:00'}.`,
        time: formatNotificationTime(index)
      })),
      {
        tone: 'amber',
        code: 'LB',
        title: 'Lab report ready for review',
        body: `${appointmentItems[0]?.patient_name || 'A patient'} has a new diagnostics result awaiting validation.`,
        time: formatNotificationTime(2)
      }
    ];
  }

  return [
    ...appointmentItems.slice(0, 2).map((item, index) => ({
      tone: 'teal',
      code: 'AP',
      title: 'Appointment schedule update',
      body: `${item.patient_name || 'Patient'} is booked with ${item.doctor_name || 'the doctor'} on ${item.appointment_date || 'today'} at ${item.appointment_time || '09:00'}.`,
      time: formatNotificationTime(index)
    })),
    {
      tone: 'blue',
      code: 'LB',
      title: 'Lab report uploaded',
      body: `${appointmentItems[0]?.patient_name || 'A patient'} has a diagnostics report ready in the lab workspace.`,
      time: formatNotificationTime(2)
    },
    {
      tone: 'rose',
      code: 'BL',
      title: 'Billing follow-up',
      body: `${user?.full_name?.split(' ')[0] || 'Team'}, one pending invoice needs follow-up before discharge.`,
      time: formatNotificationTime(3)
    }
  ];
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const userMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const pageTitle = titles[location.pathname] || 'MediCore Dashboard';
  const dateText = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const initials = user?.full_name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const notifications = useMemo(() => buildNotifications(user?.role_name, appointments, user), [appointments, user]);

  useEffect(() => {
    api.get('/appointments').then((res) => setAppointments(res.data.data || [])).catch(() => setAppointments([]));
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }

      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <div className="dashboard-shell">
      <Sidebar role={user?.role_name} user={user} />
      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <div className="dashboard-topbar-title">{pageTitle}</div>
            <div className="dashboard-topbar-subtitle">Secure hospital operations, live clinical workflows, and patient services</div>
          </div>
          <div className="dashboard-topbar-tools">
            <div className="dashboard-search">
              <span>SR</span>
              <input type="text" placeholder="Search patients, doctors, invoices..." />
            </div>
            <div className="dashboard-topbar-date">{dateText}</div>
            <div className="dashboard-notification-wrap" ref={notificationRef}>
              <button
                className={`dashboard-icon-button has-dot ${notificationsOpen ? 'active' : ''}`}
                type="button"
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                NT
              </button>
              {notificationsOpen && (
                <div className="dashboard-notification-panel">
                  <div className="dashboard-notification-head">
                    <div>
                      <div className="dashboard-notification-title">Notifications</div>
                      <div className="dashboard-notification-copy">Appointments, diagnostics, and service updates</div>
                    </div>
                    <span className="dashboard-notification-count">{notifications.length}</span>
                  </div>
                  <div className="dashboard-notification-list">
                    {notifications.map((item) => (
                      <div key={`${item.title}-${item.time}`} className="dashboard-notification-item">
                        <div className={`dashboard-notification-icon ${item.tone}`}>{item.code}</div>
                        <div className="dashboard-notification-content">
                          <div className="dashboard-notification-item-title">{item.title}</div>
                          <div className="dashboard-notification-item-body">{item.body}</div>
                          <div className="dashboard-notification-time">{item.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button className="dashboard-icon-button" type="button">ST</button>
            <div className="dashboard-user-menu-wrap" ref={userMenuRef}>
              <button className="dashboard-user-trigger" type="button" onClick={() => setMenuOpen((open) => !open)}>
                {initials || 'DA'}
              </button>
              {menuOpen && (
                <div className="dashboard-user-menu">
                  <div className="dashboard-user-menu-head">
                    <div className="dashboard-user-menu-avatar">{initials || 'DA'}</div>
                    <div>
                      <div className="dashboard-user-menu-name">{user?.full_name || 'Dashboard User'}</div>
                      <div className="dashboard-user-menu-role">{user?.role_name || 'staff'}</div>
                    </div>
                  </div>
                  <button type="button" className="dashboard-user-menu-signout" onClick={logout}>Sign Out</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
