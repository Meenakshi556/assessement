import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const initialForm = {
  drive_title: '', college_name: '', location: '', drive_datetime: '', recruiter_id: '', assessment_type: 'aptitude', visibility_status: 'hidden',
  company_name: '',
  job_role: '',
  package: '',
  job_description: '',
  eligible_year: '',
  number_of_rounds: 5,
  status: 'active',
  manage_actions: 'view,edit,delete,publish-results'
};

const AdminDrivesPage = () => {
  const [drives, setDrives] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [recruiters,setRecruiters]=useState([]);

  const params = useMemo(() => ({ search, status }), [search, status]);

  const loadDrives = async () => {
    const { data } = await api.get('/drives', { params });
    setDrives(data.data);
  };

  useEffect(() => {
    loadDrives().catch(() => setDrives([]));
  }, [params]);
  useEffect(()=>{api.get('/users/recruiters').then(({data})=>setRecruiters(data.data)).catch(()=>setRecruiters([]));},[]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEdit = (drive) => {
    setEditing(drive);
    setForm({
      drive_title: drive.drive_title||'', college_name: drive.college_name||'', location: drive.location||'', drive_datetime: drive.drive_datetime?drive.drive_datetime.slice(0,16):'', recruiter_id: drive.recruiter_id||'', assessment_type: drive.assessment_type||'aptitude', visibility_status: drive.visibility_status||'hidden',
      company_name: drive.company_name || '',
      job_role: drive.job_role || '',
      package: drive.package || '',
      job_description: drive.job_description || '',
      eligible_year: drive.eligible_year || '',
      number_of_rounds: drive.number_of_rounds || 5,
      status: drive.status || 'active',
      manage_actions: Array.isArray(drive.manage_actions) ? drive.manage_actions.join(',') : 'view,edit,delete,publish-results'
    });
    setModalOpen(true);
  };

  const submitDrive = async (event) => {
    event.preventDefault();
    const payload = {
      ...form,
      number_of_rounds: Number(form.number_of_rounds),
      manage_actions: form.manage_actions.split(',').map((item) => item.trim()).filter(Boolean)
      ,recruiter_id: form.recruiter_id ? Number(form.recruiter_id) : null
    };
    if (editing) {
      await api.put(`/drives/${editing.id}`, payload);
      setMessage('Drive updated successfully.');
    } else {
      await api.post('/drives', payload);
      setMessage('Drive created successfully.');
    }
    setModalOpen(false);
    await loadDrives();
  };

  const deleteDrive = async (drive) => {
    if (!window.confirm(`Delete ${drive.company_name} - ${drive.job_role}?`)) return;
    await api.delete(`/drives/${drive.id}`);
    setMessage('Drive deleted.');
    await loadDrives();
  };

  const toggleResults = async (drive) => {
    await api.post(`/drives/${drive.id}/${drive.results_published ? 'hide-results' : 'publish-results'}`);
    setMessage(drive.results_published ? 'Results hidden from students.' : 'Results published to students.');
    await loadDrives();
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Hiring Drives</div>
          <div className="dashboard-section-copy">Create drives, manage candidates and rounds, and control result visibility.</div>
        </div>
        <button type="button" className="dashboard-action-button" onClick={openCreate}>Create Drive</button>
      </section>
      {message && <div className="notes-alert">{message}</div>}
      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-search inline"><span>SR</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search drive, company, role, status" /></div>
          <select className="dashboard-form-control" value={status} onChange={(event) => setStatus(event.target.value)} style={{ maxWidth: 180 }}>
            <option value="">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="draft">Draft</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table assessment-table">
            <thead>
              <tr><th>Drive</th><th>College / Location</th><th>Date & Time</th><th>Recruiter</th><th>Assessment</th><th>Visibility</th><th>Candidates</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {drives.map((drive) => (
                <tr key={drive.id}>
                  <td className="dashboard-table-main">{drive.drive_title}<span className="dashboard-table-sub">{drive.company_name} · {drive.job_role}</span></td>
                  <td>{drive.college_name}<span className="dashboard-table-sub">{drive.location}</span></td>
                  <td>{drive.drive_datetime?new Date(drive.drive_datetime).toLocaleString():'-'}</td>
                  <td>{drive.recruiter_name||'Unassigned'}</td><td>{drive.assessment_type}</td><td><span className="assessment-pill blue">{drive.visibility_status}</span></td>
                  <td>{drive.candidates || 0}</td>
                  <td>
                    <div className="dashboard-inline-actions">
                      <button type="button" className="assessment-view-button" onClick={() => openEdit(drive)}>Edit</button>
                      <button type="button" className="assessment-pending-button" onClick={async()=>{await api.post(`/drives/${drive.id}/${drive.visibility_status==='published'?'hide':'publish'}`);await loadDrives();}}>{drive.visibility_status==='published'?'Hide':'Publish'}</button>
                      <button type="button" className="assessment-pending-button" onClick={() => deleteDrive(drive)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!drives.length && <tr><td colSpan="8">No drives found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="dashboard-modal-backdrop">
          <div className="dashboard-modal-card">
            <div className="dashboard-modal-head">
              <div className="dashboard-panel-title">{editing ? 'Edit Drive' : 'Create Drive'}</div>
              <button className="dashboard-modal-close" type="button" onClick={() => setModalOpen(false)}>X</button>
            </div>
            <form className="dashboard-modal-form" onSubmit={submitDrive}>
              <div className="dashboard-modal-grid">
                {[
                  ['drive_title','Drive Title'],['college_name','College Name'],['location','Location'],['drive_datetime','Date and Time'],
                  ['company_name', 'Company Name'],
                  ['job_role', 'Job Role'],
                  ['package', 'Package'],
                  ['eligible_year', 'Eligible Year'],
                  ['number_of_rounds', 'Rounds'],
                  ['manage_actions', 'Manage Actions']
                ].map(([name, label]) => (
                  <label className="dashboard-field-stack" key={name}>
                    <span className="dashboard-form-label">{label}</span>
                    <input type={name==='drive_datetime'?'datetime-local':'text'} className="dashboard-form-control" required={!['package','eligible_year'].includes(name)} name={name} value={form[name]} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
                  </label>
                ))}
                <label className="dashboard-field-stack"><span className="dashboard-form-label">Assigned Recruiter</span><select className="dashboard-form-control" value={form.recruiter_id} onChange={e=>setForm(f=>({...f,recruiter_id:e.target.value}))}><option value="">Unassigned</option>{recruiters.map(r=><option key={r.id} value={r.id}>{r.full_name}</option>)}</select></label>
                <label className="dashboard-field-stack"><span className="dashboard-form-label">Assessment Type</span><select className="dashboard-form-control" value={form.assessment_type} onChange={e=>setForm(f=>({...f,assessment_type:e.target.value}))}><option value="aptitude">Aptitude</option><option value="technical">Technical</option><option value="both">Both</option></select></label>
                <label className="dashboard-field-stack"><span className="dashboard-form-label">Publish / Hide</span><select className="dashboard-form-control" value={form.visibility_status} onChange={e=>setForm(f=>({...f,visibility_status:e.target.value}))}><option value="hidden">Hidden</option><option value="published">Published</option></select></label>
                <label className="dashboard-field-stack">
                  <span className="dashboard-form-label">Status</span>
                  <select className="dashboard-form-control" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </label>
                <label className="dashboard-field-stack dashboard-modal-span">
                  <span className="dashboard-form-label">Job Description</span>
                  <textarea className="dashboard-form-control dashboard-form-textarea" value={form.job_description} onChange={(event) => setForm((current) => ({ ...current, job_description: event.target.value }))} />
                </label>
              </div>
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="dashboard-action-button">Save Drive</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDrivesPage;
