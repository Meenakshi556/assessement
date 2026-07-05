import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get('/users').then((res) => setUsers(res.data.data)).catch(() => setUsers([]));
  }, []);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">User Management</div>
          <div className="dashboard-section-copy">Role-based access for super admins, recruiters, college coordinators, evaluators, and students.</div>
        </div>
        <button type="button" className="dashboard-action-button" onClick={() => setMessage('Use Add Student or Add Recruiter to create role-specific accounts with credentials.')}>+ Add User</button>
      </section>
      {message && <div className="notes-alert">{message}</div>}

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-panel-title">Active Accounts</div>
          <div className="dashboard-search inline">
            <span>SR</span>
            <input type="text" placeholder="Search users" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Phone</th>
                <th>First Login</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.filter((user) => [user.full_name, user.email, user.role_name, user.phone].filter(Boolean).join(' ').toLowerCase().includes(search.toLowerCase())).map((user) => (
                <tr key={user.id}>
                  <td className="dashboard-table-main">{user.full_name}</td>
                  <td>{user.email}</td>
                  <td><span className="dashboard-badge blue">{user.role_name}</span></td>
                  <td>{user.phone || '-'}</td>
                  <td>{user.must_change_password ? 'Required' : 'Complete'}</td>
                  <td>
                    <button
                      type="button"
                      className="assessment-pending-button"
                      onClick={async () => {
                        const { data } = await api.post(`/users/${user.id}/reset-password`, {});
                        setMessage(`Temporary password for ${user.email}: ${data.data.temporary_password}`);
                      }}
                    >
                      Reset Password
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminUsersPage;
