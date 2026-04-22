import { useEffect, useState } from 'react';
import DoctorDirectory from '../../components/DoctorDirectory';
import api from '../../services/api';

const initialForm = {
  full_name: '',
  specialization: 'Cardiology',
  experience_years: 10,
  qualification: '',
  email: '',
  phone: '',
  consultation_fee: 1000,
  department_name: 'Cardiology'
};

const AdminDoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');

  const loadDoctors = () => {
    api.get('/doctors').then((res) => setDoctors(res.data.data)).catch(() => setDoctors([]));
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      await api.post('/doctors', {
        ...form,
        experience_years: Number(form.experience_years),
        consultation_fee: Number(form.consultation_fee)
      });
      setMessage('Doctor added successfully.');
      setOpen(false);
      setForm(initialForm);
      loadDoctors();
    } catch (error) {
      setMessage(error?.response?.data?.message || 'Could not add doctor.');
    }
  };

  return (
    <div className="dashboard-page-stack">
      <DoctorDirectory
        doctors={doctors}
        dashboard
        showActions
        onFilter={() => {}}
        onAction={() => setOpen(true)}
        actionLabel="+ Add Doctor"
        title="Medical Staff"
        subtitle="Manage availability, specialist coverage, and doctor performance across the hospital."
      />
      {message && <div className="dashboard-inline-message">{message}</div>}

      {open && (
        <div className="dashboard-modal-backdrop" onClick={() => setOpen(false)}>
          <div className="dashboard-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="dashboard-modal-head">
              <div>
                <div className="dashboard-panel-title">Add New Doctor</div>
                <div className="dashboard-panel-subtitle">Create a doctor account and medical staff profile in one step.</div>
              </div>
              <button type="button" className="dashboard-modal-close" onClick={() => setOpen(false)}>X</button>
            </div>
            <form onSubmit={submit} className="dashboard-modal-form">
              <div className="dashboard-modal-grid">
                <input className="dashboard-form-control" placeholder="Full Name" value={form.full_name} onChange={(e) => updateField('full_name', e.target.value)} />
                <input className="dashboard-form-control" placeholder="Specialization" value={form.specialization} onChange={(e) => updateField('specialization', e.target.value)} />
                <input className="dashboard-form-control" placeholder="Experience (years)" type="number" value={form.experience_years} onChange={(e) => updateField('experience_years', e.target.value)} />
                <input className="dashboard-form-control" placeholder="Qualification" value={form.qualification} onChange={(e) => updateField('qualification', e.target.value)} />
                <input className="dashboard-form-control dashboard-modal-span" placeholder="Email" value={form.email} onChange={(e) => updateField('email', e.target.value)} />
                <input className="dashboard-form-control" placeholder="Phone" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
                <input className="dashboard-form-control" placeholder="Department" value={form.department_name} onChange={(e) => updateField('department_name', e.target.value)} />
                <input className="dashboard-form-control" placeholder="Consultation Fee" type="number" value={form.consultation_fee} onChange={(e) => updateField('consultation_fee', e.target.value)} />
              </div>
              <div className="dashboard-modal-actions">
                <button type="button" className="dashboard-secondary-button" onClick={() => setOpen(false)}>Cancel</button>
                <button type="submit" className="dashboard-action-button">Add Doctor</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDoctorsPage;
