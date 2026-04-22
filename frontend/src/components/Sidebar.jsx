import { NavLink } from 'react-router-dom';

const linksByRole = {
  admin: [
    {
      label: 'Overview',
      items: [
        { to: '/dashboard/admin', icon: 'DB', label: 'Dashboard' },
        { to: '/dashboard/admin/reports', icon: 'AN', label: 'Analytics' }
      ]
    },
    {
      label: 'Clinical',
      items: [
        { to: '/dashboard/admin/appointments', icon: 'AP', label: 'Appointments', badge: '4' },
        { to: '/dashboard/admin/patients', icon: 'PT', label: 'Patients', badge: '248' },
        { to: '/dashboard/admin/doctors', icon: 'DR', label: 'Doctors' },
        { to: '/dashboard/admin/users', icon: 'US', label: 'Users', badge: '12' },
        { to: '/dashboard/admin/diagnostics', icon: 'DX', label: 'Diagnostics' },
        { to: '/dashboard/admin/billing', icon: 'BL', label: 'Billing' },
        { to: '/dashboard/admin/posts', icon: 'PS', label:'Add Posts'}
      ]
    }
  ],
  doctor: [
    {
      label: 'Workspace',
      items: [
        { to: '/dashboard/doctor', icon: 'AP', label: 'Appointments' },
        { to: '/dashboard/doctor/notes', icon: 'NT', label: 'Patient Notes' },
        { to: '/dashboard/doctor/reports', icon: 'DX', label: 'Diagnostics' }
      ]
    }
  ],
  patient: [
    {
      label: 'Portal',
      items: [
        { to: '/dashboard/patient', icon: 'PT', label: 'My Dashboard' },
        { to: '/dashboard/patient/reports', icon: 'RP', label: 'Reports' },
        { to: '/dashboard/patient/billing', icon: 'BL', label: 'Billing' }
      ]
    }
  ],
  receptionist: [
    {
      label: 'Front Desk',
      items: [
        { to: '/dashboard/admin', icon: 'OP', label: 'Operations' },
        { to: '/dashboard/admin/appointments', icon: 'AP', label: 'Appointments' },
        { to: '/dashboard/admin/patients', icon: 'PT', label: 'Patients' }
      ]
    }
  ],
  nurse: [
    {
      label: 'Care Ops',
      items: [
        { to: '/dashboard/admin', icon: 'WB', label: 'Ward Board' },
        { to: '/dashboard/admin/patients', icon: 'PT', label: 'Patients' }
      ]
    }
  ],
  lab_technician: [
    {
      label: 'Diagnostics',
      items: [{ to: '/dashboard/doctor/reports', icon: 'DX', label: 'Lab Workspace' }]
    }
  ]
};

const Sidebar = ({ role, user }) => {
  const sections = linksByRole[role] || [];
  const initials = user?.full_name
    ?.split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-sidebar-logo">
        <div className="dashboard-logo-mark">+</div>
        <div>
          <div className="dashboard-logo-text">Suvidha</div>
          <div className="dashboard-logo-sub">Hospital OS</div>
        </div>
      </div>

      <div className="dashboard-sidebar-scroll">
        {sections.map((section) => (
          <div key={section.label}>
            <div className="dashboard-sidebar-label">{section.label}</div>
            <div className="dashboard-nav-group">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `dashboard-nav-item ${isActive ? 'active' : ''}`}
                >
                  <span className="dashboard-nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge && <span className="dashboard-nav-badge">{item.badge}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-sidebar-user">
        <div className="dashboard-user-avatar">{initials || 'MC'}</div>
        <div className="dashboard-user-copy">
          <div className="dashboard-user-name">{user?.full_name || 'MediCore User'}</div>
          <div className="dashboard-user-role">{role?.replace('_', ' ') || 'staff'}</div>
        </div>
        <div className="dashboard-user-more">...</div>
      </div>
    </aside>
  );
};

export default Sidebar;
