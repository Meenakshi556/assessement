import { useEffect, useState } from 'react';
import api from '../../services/api';

const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/users').then((res) => setUsers(res.data.data)).catch(() => setUsers([]));
  }, []);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">User Management</div>
          <div className="dashboard-section-copy">Role-based access, hospital staff accounts, and patient profiles.</div>
        </div>
        <button type="button" className="dashboard-action-button">+ Add User</button>
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-panel-title">Active Accounts</div>
          <div className="dashboard-search inline">
            <span>SR</span>
            <input type="text" placeholder="Search users" />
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
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="dashboard-table-main">{user.full_name}</td>
                  <td>{user.email}</td>
                  <td><span className="dashboard-badge teal">{user.role_name}</span></td>
                  <td>{user.phone || '-'}</td>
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
