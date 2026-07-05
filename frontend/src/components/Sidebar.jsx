import { NavLink } from 'react-router-dom';

const linksByRole = {
  admin: [
    {
      label: 'Control',
      items: [
        { to: '/dashboard/admin', icon: 'CC', label: 'Command Center' },
        { to: '/dashboard/admin/reports', icon: 'AN', label: 'Analytics' }
      ]
    },
    {
      label: 'Assessment Ops',
      items: [
        { to: '/dashboard/admin/drives', icon: 'DR', label: 'Hiring Drives', badge: '6' },
        { to: '/dashboard/admin/students', icon: 'ST', label: 'Students', badge: '248' },
        { to: '/dashboard/admin/recruiters', icon: 'RC', label: 'Recruiters' },
        { to: '/dashboard/admin/users', icon: 'US', label: 'Users' },
        { to: '/dashboard/admin/reviews', icon: 'RV', label: 'Reviews' },
        { to: '/dashboard/admin/question-bank', icon: 'QB', label: 'Question Bank' },
        { to: '/dashboard/admin/exports', icon: 'RP', label: 'Reports' }
      ]
    }
  ],
  recruiter: [
    {
      label: 'Recruiter',
      items: [
        { to: '/dashboard/recruiter', icon: 'DR', label: 'Drive Workspace' },
        { to: '/dashboard/recruiter/round-control', icon: 'CR', label: 'Candidate Round Control' },
        { to: '/dashboard/recruiter/interview-notes', icon: 'IN', label: 'Interview Notes' },
        { to: '/dashboard/recruiter/question-bank', icon: 'QB', label: 'Question Bank' }
      ]
    }
  ],
  student: [
    {
      label: 'Candidate',
      items: [
        { to: '/dashboard/candidate', icon: 'RD', label: 'My Rounds' }
      ]
    }
  ],
  coordinator: [
    {
      label: 'Coordinator',
      items: [
        { to: '/dashboard/admin', icon: 'CO', label: 'College View' },
        { to: '/dashboard/admin/students', icon: 'ST', label: 'Students' }
      ]
    }
  ],
  evaluator: [
    {
      label: 'Evaluator',
      items: [
        { to: '/dashboard/admin', icon: 'EV', label: 'Evaluation Board' },
        { to: '/dashboard/admin/students', icon: 'ST', label: 'Candidates' }
      ]
    }
  ],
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
        <div className="dashboard-logo-mark">AV</div>
        <div>
          <div className="dashboard-logo-text">AmivelTech</div>
          <div className="dashboard-logo-sub">Assessment OS</div>
        </div>
      </div>

      <div className="dashboard-sidebar-scroll">
        {sections.map((section) => (
          <div key={section.label}>
            <div className="dashboard-sidebar-label">{section.label}</div>
            <div className="dashboard-nav-group">
              {section.items.map((item) => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `dashboard-nav-item ${isActive ? 'active' : ''}`}>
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
        <div className="dashboard-user-avatar">{initials || 'AV'}</div>
        <div className="dashboard-user-copy">
          <div className="dashboard-user-name">{user?.full_name || 'Amivel User'}</div>
          <div className="dashboard-user-role">{role?.replace('_', ' ') || 'staff'}</div>
        </div>
        <div className="dashboard-user-more">...</div>
      </div>
    </aside>
  );
};

export default Sidebar;
