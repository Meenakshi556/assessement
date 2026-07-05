import { useEffect, useState } from 'react';
import api from '../../services/api';
import { downloadRows } from '../../utils/downloads';

const blankRecruiter = { full_name: '', email: '', phone: '', company_name: '', team_name: '' };

const AdminRecruitersPage = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(blankRecruiter);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadRecruiters = async () => {
    const { data } = await api.get('/users/recruiters', { params: { search } });
    setRecruiters(data.data);
  };

  useEffect(() => {
    loadRecruiters().catch(() => setRecruiters([]));
  }, [search]);

  const openCreateModal = () => {
    setEditing(null);
    setForm(blankRecruiter);
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (recruiter) => {
    setEditing(recruiter);
    setForm({
      full_name: recruiter.full_name || '',
      email: recruiter.email || '',
      phone: recruiter.phone || '',
      company_name: recruiter.company_name || '',
      team_name: recruiter.team_name || '',
      is_active: recruiter.is_active
    });
    setError('');
    setModalOpen(true);
  };

  const saveRecruiter = async (event) => {
    event.preventDefault();
    setError('');
    try {
      if (editing) {
        await api.put(`/users/recruiters/${editing.id}`, form);
        setMessage('Recruiter updated.');
      } else {
        const { data } = await api.post('/users/recruiters', form);
        setMessage(`Recruiter created. Temporary password: ${data.data.temporary_password}`);
      }
      setModalOpen(false);
      setEditing(null);
      setForm(blankRecruiter);
      await loadRecruiters();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save recruiter.');
    }
  };

  const deleteRecruiter = async (recruiter) => {
    if (!window.confirm(`Delete recruiter ${recruiter.full_name}?`)) return;
    setError('');
    try {
      await api.delete(`/users/recruiters/${recruiter.id}`);
      setMessage('Recruiter deleted.');
      await loadRecruiters();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to delete recruiter.');
    }
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Recruiters</div>
          <div className="dashboard-section-copy">Create recruiter accounts, generate first-login passwords, and isolate drive access.</div>
        </div>
        <button type="button" className="dashboard-action-button" onClick={openCreateModal}>Add Recruiter</button>
      </section>
      {message && <div className="notes-alert">{message}</div>}
      {error && <div className="notes-alert danger">{error}</div>}
      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-search inline"><span>SR</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search recruiter, email, company" /></div>
          <button type="button" className="dashboard-secondary-button" onClick={() => downloadRows(recruiters, 'recruiters', 'csv')}>Export CSV</button>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table assessment-table">
            <thead>
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Company</th><th>Team</th><th>Active Drives</th><th>Access</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {recruiters.map((recruiter) => (
                <tr key={recruiter.id}>
                  <td className="dashboard-table-main">R-{String(recruiter.id).padStart(3, '0')}</td>
                  <td>{recruiter.full_name}</td>
                  <td>{recruiter.email}</td>
                  <td>{recruiter.company_name}</td>
                  <td>{recruiter.team_name || '-'}</td>
                  <td>{recruiter.active_drives}</td>
                  <td><span className="assessment-pill blue">{recruiter.is_active ? 'Active' : 'Inactive'}</span></td>
                  <td>
                    <div className="dashboard-inline-actions">
                      <button type="button" className="assessment-view-button" onClick={() => openEditModal(recruiter)}>Edit</button>
                      <button type="button" className="assessment-pending-button" onClick={() => deleteRecruiter(recruiter)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!recruiters.length && <tr><td colSpan="8">No recruiters found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="dashboard-modal-backdrop">
          <div className="dashboard-modal-card">
            <div className="dashboard-modal-head">
              <div className="dashboard-panel-title">{editing ? 'Edit Recruiter' : 'Create Recruiter'}</div>
              <button className="dashboard-modal-close" type="button" onClick={() => { setModalOpen(false); setEditing(null); }}>X</button>
            </div>
            <form className="dashboard-modal-form" onSubmit={saveRecruiter}>
              <div className="dashboard-modal-grid">
                {[
                  ['full_name', 'Recruiter Name'],
                  ['email', 'Email'],
                  ['phone', 'Phone'],
                  ['company_name', 'Company Name'],
                  ['team_name', 'Team Name']
                ].map(([name, label]) => (
                  <label className="dashboard-field-stack" key={name}>
                    <span className="dashboard-form-label">{label}</span>
                    <input className="dashboard-form-control" required={name !== 'phone' && name !== 'team_name'} value={form[name]} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
                  </label>
                ))}
                {editing && (
                  <label className="dashboard-field-stack">
                    <span className="dashboard-form-label">Access</span>
                    <select className="dashboard-form-control" value={form.is_active ? 'true' : 'false'} onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.value === 'true' }))}>
                      <option value="true">Active</option>
                      <option value="false">Inactive</option>
                    </select>
                  </label>
                )}
              </div>
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => { setModalOpen(false); setEditing(null); }}>Cancel</button>
                <button type="submit" className="dashboard-action-button">{editing ? 'Update Recruiter' : 'Save Recruiter'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRecruitersPage;
