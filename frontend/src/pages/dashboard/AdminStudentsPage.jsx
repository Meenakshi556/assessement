import { useEffect, useState } from 'react';
import api from '../../services/api';
import { downloadRows } from '../../utils/downloads';

const blankStudent = { full_name: '', email: '', phone: '', registration_number: '', college_name: '', branch: '', academic_year: '', gender: '' };

const AdminStudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(blankStudent);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');

  const loadStudents = async () => {
    const { data } = await api.get('/users/students', { params: { search, status } });
    setStudents(data.data);
  };

  useEffect(() => {
    loadStudents().catch(() => setStudents([]));
  }, [search, status]);

  const createStudent = async (event) => {
    event.preventDefault();
    const { data } = await api.post('/users/students', form);
    setMessage(`Student created. Temporary password: ${data.data.temporary_password}`);
    setModalOpen(false);
    setForm(blankStudent);
    await loadStudents();
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Student Registry</div>
          <div className="dashboard-section-copy">Create students, send first-login credentials, search progress, and export candidate records.</div>
        </div>
        <button type="button" className="dashboard-action-button" onClick={() => setModalOpen(true)}>Add Student</button>
      </section>
      {message && <div className="notes-alert">{message}</div>}
      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-search inline"><span>SR</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, college, reg no..." /></div>
          <select className="dashboard-form-control" value={status} onChange={(event) => setStatus(event.target.value)} style={{ maxWidth: 180 }}>
            <option value="">All status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="selected">Selected</option>
          </select>
          <button type="button" className="dashboard-secondary-button" onClick={() => downloadRows(students, 'students', 'csv')}>Export CSV</button>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table assessment-table">
            <thead>
              <tr><th>Reg No</th><th>Name</th><th>Email</th><th>College</th><th>Branch</th><th>Current Round</th><th>Status</th></tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id}>
                  <td className="dashboard-table-main">{student.registration_number}</td>
                  <td>{student.full_name}</td>
                  <td>{student.email}</td>
                  <td>{student.college_name || '-'}</td>
                  <td>{student.branch}</td>
                  <td>{student.current_round}</td>
                  <td><span className="assessment-pill blue">{student.progress_status}</span></td>
                </tr>
              ))}
              {!students.length && <tr><td colSpan="7">No students found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {modalOpen && (
        <div className="dashboard-modal-backdrop">
          <div className="dashboard-modal-card">
            <div className="dashboard-modal-head">
              <div className="dashboard-panel-title">Create Student</div>
              <button className="dashboard-modal-close" type="button" onClick={() => setModalOpen(false)}>X</button>
            </div>
            <form className="dashboard-modal-form" onSubmit={createStudent}>
              <div className="dashboard-modal-grid">
                {[
                  ['full_name', 'Student Name'],
                  ['email', 'Email'],
                  ['phone', 'Phone'],
                  ['registration_number', 'Registration Number'],
                  ['college_name', 'College'],
                  ['branch', 'Branch'],
                  ['academic_year', 'Academic Year'],
                  ['gender', 'Gender']
                ].map(([name, label]) => (
                  <label className="dashboard-field-stack" key={name}>
                    <span className="dashboard-form-label">{label}</span>
                    <input className="dashboard-form-control" required={name !== 'phone' && name !== 'gender'} value={form[name]} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} />
                  </label>
                ))}
              </div>
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="dashboard-action-button">Save Student</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminStudentsPage;
