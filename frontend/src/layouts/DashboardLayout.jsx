import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const titles = {
  '/dashboard/admin': 'Assessment Command Center',
  '/dashboard/admin/drives': 'Hiring Drives',
  '/dashboard/admin/students': 'Student Registry',
  '/dashboard/admin/recruiters': 'Recruiters',
  '/dashboard/admin/exports': 'Reports & Exports',
  '/dashboard/admin/users': 'User Management',
  '/dashboard/admin/reports': 'Assessment Analytics',
  '/dashboard/admin/reviews': 'Admin Reviews',
  '/dashboard/admin/question-bank': 'Question Bank',
  '/dashboard/recruiter': 'Recruiter Workspace',
  '/dashboard/recruiter/interview-notes': 'Interview Notes',
  '/dashboard/recruiter/question-bank': 'Question Bank',
  '/dashboard/recruiter/round-control': 'Candidate Round Control',
  '/dashboard/candidate': 'Candidate Portal',
  '/dashboard/candidate/results': 'Assessment Results',
  '/dashboard/candidate/offer': 'Offer Letter',
};

const formatNotificationTime = (index) => {
  const slots = ['2 min ago', '18 min ago', '42 min ago', '1 hr ago'];
  return slots[index] || 'Today';
};

const buildNotifications = (role, schedules, user) => {
  const scheduleItems = schedules.slice(0, 3);

  if (role === 'student') {
    const nextSchedule = scheduleItems[0];
    return [
      nextSchedule && {
        tone: 'blue',
        code: 'AP',
        title: 'Assessment scheduled',
        body: `Your next round is booked for ${nextSchedule.assessment_date || 'today'} at ${nextSchedule.assessment_time || '09:00'}.`,
        time: formatNotificationTime(0)
      },
      {
        tone: 'blue',
        code: 'LB',
        title: 'Result update',
        body: 'A round result is ready to review in your results dashboard.',
        time: formatNotificationTime(1)
      }
    ].filter(Boolean);
  }

  if (role === 'recruiter' || role === 'evaluator') {
    return [
      ...scheduleItems.slice(0, 2).map((item, index) => ({
        tone: 'blue',
        code: 'AP',
        title: 'Upcoming interview',
        body: `${item.candidate_name || 'Candidate'} is scheduled on ${item.assessment_date || 'today'} at ${item.assessment_time || '09:00'}.`,
        time: formatNotificationTime(index)
      })),
      {
        tone: 'blue',
        code: 'LB',
        title: 'Manual score pending',
        body: `${scheduleItems[0]?.candidate_name || 'A candidate'} has a JAM or subjective response awaiting validation.`,
        time: formatNotificationTime(2)
      }
    ];
  }

  return [
    ...scheduleItems.slice(0, 2).map((item, index) => ({
      tone: 'blue',
      code: 'AP',
      title: 'Drive schedule update',
      body: `${item.candidate_name || 'Candidate'} is booked for assessment on ${item.assessment_date || 'today'} at ${item.assessment_time || '09:00'}.`,
      time: formatNotificationTime(index)
    })),
    {
      tone: 'blue',
      code: 'LB',
      title: 'Technical test uploaded',
      body: `${scheduleItems[0]?.candidate_name || 'A candidate'} has a technical test ready for evaluation.`,
      time: formatNotificationTime(2)
    },
    {
      tone: 'blue',
      code: 'BL',
      title: 'Bypass approval requested',
      body: `${user?.full_name?.split(' ')[0] || 'Team'}, one round bypass request needs audit approval.`,
      time: formatNotificationTime(3)
    }
  ];
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [settingsMessage, setSettingsMessage] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [notificationRows, setNotificationRows] = useState([]);
  const userMenuRef = useRef(null);
  const notificationRef = useRef(null);
  const showNotifications = user?.role_name !== 'student';
  const pageTitle = titles[location.pathname] || 'AmivelTech Dashboard';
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
  const fallbackNotifications = useMemo(() => buildNotifications(user?.role_name, schedules, user), [schedules, user]);
  const notifications = notificationRows.length
    ? notificationRows.map((item) => ({
      tone: 'blue',
      code: item.type?.slice(0, 2).toUpperCase() || 'NT',
      title: item.title,
      body: item.body,
      time: new Date(item.created_at).toLocaleDateString('en-IN')
    }))
    : fallbackNotifications;

  useEffect(() => {
    api.get('/reports/analytics').then(() => setSchedules([])).catch(() => setSchedules([]));
    if (showNotifications) {
      api.get('/notifications').then((res) => setNotificationRows(res.data.data)).catch(() => setNotificationRows([]));
    }
  }, [showNotifications]);

  useEffect(() => {
    if (user?.must_change_password) {
      setSettingsOpen(true);
      setSettingsMessage('Please change your temporary password before continuing.');
    }
  }, [user]);

  const submitPasswordChange = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post('/auth/change-password', passwordForm);
      localStorage.setItem('amivel_token', data.data.token);
      localStorage.setItem('amivel_user', JSON.stringify(data.data.user));
      setSettingsMessage('Password changed successfully.');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      setSettingsMessage(error?.response?.data?.message || 'Unable to change password.');
    }
  };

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
            <div className="dashboard-topbar-subtitle">Secure hiring drives, live assessment rounds, and candidate selection workflows</div>
          </div>
          <div className="dashboard-topbar-tools">
            <div className="dashboard-search">
              <span>SR</span>
              <input type="text" placeholder="Search candidates, drives, colleges..." />
            </div>
            <div className="dashboard-topbar-date">{dateText}</div>
            {showNotifications && <div className="dashboard-notification-wrap" ref={notificationRef}>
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
                      <div className="dashboard-notification-copy">Round, score, interview, and audit updates</div>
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
            </div>}
            <button className="dashboard-icon-button" type="button" onClick={() => setSettingsOpen(true)}>ST</button>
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
      {settingsOpen && (
        <div className="dashboard-modal-backdrop">
          <div className="dashboard-modal-card">
            <div className="dashboard-modal-head">
              <div>
                <div className="dashboard-panel-title">Settings</div>
                <div className="dashboard-panel-subtitle">Change your account password securely.</div>
              </div>
              <button className="dashboard-modal-close" type="button" onClick={() => setSettingsOpen(false)}>X</button>
            </div>
            <form className="dashboard-modal-form" onSubmit={submitPasswordChange}>
              {settingsMessage && <div className="notes-alert">{settingsMessage}</div>}
              <div className="dashboard-modal-grid">
                <label className="dashboard-field-stack dashboard-modal-span">
                  <span className="dashboard-form-label">Current Password</span>
                  <input className="dashboard-form-control" type="password" required value={passwordForm.current_password} onChange={(event) => setPasswordForm((current) => ({ ...current, current_password: event.target.value }))} />
                </label>
                <label className="dashboard-field-stack">
                  <span className="dashboard-form-label">New Password</span>
                  <input className="dashboard-form-control" type="password" required minLength="8" value={passwordForm.new_password} onChange={(event) => setPasswordForm((current) => ({ ...current, new_password: event.target.value }))} />
                </label>
                <label className="dashboard-field-stack">
                  <span className="dashboard-form-label">Confirm Password</span>
                  <input className="dashboard-form-control" type="password" required minLength="8" value={passwordForm.confirm_password} onChange={(event) => setPasswordForm((current) => ({ ...current, confirm_password: event.target.value }))} />
                </label>
              </div>
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => setSettingsOpen(false)}>Cancel</button>
                <button type="submit" className="dashboard-action-button">Update Password</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
