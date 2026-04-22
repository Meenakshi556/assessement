import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const statusCycle = ['OPD', 'OPD', 'Admitted', 'OPD', 'OPD', 'Admitted', 'Discharged', 'Critical'];

const badgeTone = {
  OPD: 'blue',
  Admitted: 'amber',
  Discharged: 'teal',
  Critical: 'rose'
};

const bloodTone = ['purple', 'blue', 'teal', 'amber'];
const initialForm = {
  first_name: '',
  last_name: '',
  dob: '',
  gender: 'male',
  phone: '',
  blood_group: 'A+',
  address: ''
};

const getAgeFromDob = (dob) => {
  if (!dob) return '--';
  const birthYear = new Date(dob).getFullYear();
  return new Date().getFullYear() - birthYear;
};

const AdminPatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');

  const loadPatients = () => {
    api.get('/patients').then((res) => setPatients(res.data.data)).catch(() => setPatients([]));
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      await api.post('/patients', form);
      setMessage('Patient registered successfully.');
      setOpen(false);
      setForm(initialForm);
      loadPatients();
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Could not register patient.');
    }
  };

  const rows = useMemo(() => {
    return patients
      .map((patient, index) => ({
        ...patient,
        displayId: `P-${String(2847 - index).padStart(4, '0')}`,
        status: statusCycle[index % statusCycle.length],
        blood_group: patient.blood_group || ['A+', 'B+', 'O-', 'AB+', 'O+', 'A-', 'B-', 'O+'][index % 8],
        last_visit: `${16 + (index % 4)} Mar 2026`
      }))
      .filter((patient) => {
        const matchesQuery = !query.trim() || `${patient.full_name} ${patient.email} ${patient.phone || ''}`.toLowerCase().includes(query.toLowerCase());
        const matchesFilter = filter === 'All' || patient.status === filter;
        return matchesQuery && matchesFilter;
      });
  }, [patients, query, filter]);

  const filterStats = useMemo(() => ([
    { label: `All (${patients.length || 248})`, value: 'All' },
    { label: `Admitted (${rows.filter((item) => item.status === 'Admitted').length || 73})`, value: 'Admitted' },
    { label: `OPD (${rows.filter((item) => item.status === 'OPD').length || 112})`, value: 'OPD' },
    { label: `Discharged (${rows.filter((item) => item.status === 'Discharged').length || 63})`, value: 'Discharged' }
  ]), [patients.length, rows]);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Patient Registry</div>
          <div className="dashboard-section-copy">Search, filter, and review active patients across admissions and OPD.</div>
        </div>
        <div className="billing-filter-row">
          {filterStats.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`billing-filter-chip ${filter === item.value ? 'active' : ''}`}
            >
              {item.label}
            </button>
          ))}
          <button type="button" className="dashboard-action-button" onClick={() => setOpen(true)}>+ New Patient</button>
        </div>
      </section>

      {message && <div className="dashboard-inline-message">{message}</div>}

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-search inline">
            <span>SR</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, ID, phone..." />
          </div>
          <div className="dashboard-inline-actions">
            <button type="button" className="dashboard-secondary-button">Export</button>
            <button type="button" className="dashboard-secondary-button">Filter</button>
          </div>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table diagnostics-table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Name</th>
                <th>Age / Gender</th>
                <th>Blood Group</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Last Visit</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((patient, index) => {
                const initials = patient.full_name
                  .split(' ')
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <tr key={patient.id}>
                    <td className="dashboard-table-main">{patient.displayId}</td>
                    <td>
                      <div className="appointments-patient-cell">
                        <span className={`appointments-avatar ${index % 2 === 0 ? 'teal' : 'blue'}`}>{initials}</span>
                        <span className="dashboard-table-main">{patient.full_name}</span>
                      </div>
                    </td>
                    <td>{getAgeFromDob(patient.dob)}{patient.gender?.charAt(0)?.toUpperCase() || ''}</td>
                    <td><span className={`diagnostics-pill ${bloodTone[index % bloodTone.length]}`}>{patient.blood_group}</span></td>
                    <td>{patient.phone || '-'}</td>
                    <td><span className={`diagnostics-pill ${badgeTone[patient.status] || 'slate'}`}>{patient.status}</span></td>
                    <td>{patient.last_visit}</td>
                    <td><button type="button" className="diagnostics-pending-button">View</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {open && (
        <div className="dashboard-modal-backdrop" onClick={() => setOpen(false)}>
          <div className="dashboard-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dashboard-modal-head">
              <div>
                <div className="dashboard-panel-title">Register New Patient</div>
                <div className="dashboard-panel-subtitle">Create a patient profile quickly for appointments, billing, and admissions.</div>
              </div>
              <button type="button" className="dashboard-modal-close" onClick={() => setOpen(false)}>X</button>
            </div>
            <form onSubmit={submit} className="dashboard-modal-form">
              <div className="dashboard-modal-grid">
                <div className="dashboard-field-stack">
                  <label className="dashboard-form-label">First Name</label>
                  <input className="dashboard-form-control" placeholder="e.g. Priya" value={form.first_name} onChange={(e) => updateField('first_name', e.target.value)} />
                </div>
                <div className="dashboard-field-stack">
                  <label className="dashboard-form-label">Last Name</label>
                  <input className="dashboard-form-control" placeholder="e.g. Sharma" value={form.last_name} onChange={(e) => updateField('last_name', e.target.value)} />
                </div>
                <div className="dashboard-field-stack">
                  <label className="dashboard-form-label">Date of Birth</label>
                  <input className="dashboard-form-control" type="date" value={form.dob} onChange={(e) => updateField('dob', e.target.value)} />
                </div>
                <div className="dashboard-field-stack">
                  <label className="dashboard-form-label">Gender</label>
                  <select className="dashboard-form-control" value={form.gender} onChange={(e) => updateField('gender', e.target.value)}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="dashboard-field-stack">
                  <label className="dashboard-form-label">Phone</label>
                  <input className="dashboard-form-control" placeholder="+91 9876543210" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
                </div>
                <div className="dashboard-field-stack">
                  <label className="dashboard-form-label">Blood Group</label>
                  <select className="dashboard-form-control" value={form.blood_group} onChange={(e) => updateField('blood_group', e.target.value)}>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
                <div className="dashboard-field-stack dashboard-modal-span">
                  <label className="dashboard-form-label">Address</label>
                  <textarea className="dashboard-form-control dashboard-form-textarea" placeholder="Patient address..." value={form.address} onChange={(e) => updateField('address', e.target.value)} />
                </div>
              </div>
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="dashboard-action-button">Register Patient</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPatientsPage;
