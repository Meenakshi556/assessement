import { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import usePatientProfile from '../../hooks/usePatientProfile';

const BookAppointmentPage = () => {
  const { user } = useAuth();
  const { patientProfile } = usePatientProfile(user?.role_name === 'patient');
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: '',
    appointment_time: '',
    reason: ''
  });

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoadingDoctors(true);
      try {
        const res = await api.get('/doctors');
        setDoctors(res.data.data || []);
      } catch {
        setDoctors([]);
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  useEffect(() => {
    if (user?.role_name === 'patient') {
      setForm((prev) => ({
        ...prev,
        patient_id: patientProfile?.id || user.id || ''
      }));
    }
  }, [patientProfile, user]);

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!form.doctor_id) {
      setMessage('Please select a doctor before booking.');
      return;
    }

    try {
      await api.post('/appointments', {
        ...form,
        patient_id: Number(form.patient_id),
        doctor_id: Number(form.doctor_id)
      });
      setMessage('Appointment booked successfully.');
    } catch (error) {
      const backendMessage = error?.response?.data?.message;
      setMessage(
        backendMessage || 'Booking failed. Please login as patient and make sure a patient profile exists before booking.'
      );
    }
  };

  const noDoctors = !loadingDoctors && doctors.length === 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Book Appointment</h1>
      <form onSubmit={submit} className="panel mt-6 space-y-4 p-6">
        <input
          className="input"
          placeholder="Patient ID"
          value={form.patient_id}
          disabled={user?.role_name === 'patient'}
          onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
        />

        {user?.role_name === 'patient' && (
          <p className="text-sm text-slate-500">
            Patient ID is filled automatically from your account for faster booking.
          </p>
        )}

        <select
          className="select"
          value={form.doctor_id}
          disabled={loadingDoctors || noDoctors}
          onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
        >
          <option value="">
            {loadingDoctors ? 'Loading doctors...' : noDoctors ? 'No doctors available yet' : 'Select Doctor'}
          </option>
          {doctors.map((doc) => (
            <option value={doc.id} key={doc.id}>
              Dr. {doc.full_name} - {doc.specialization}
            </option>
          ))}
        </select>

        {noDoctors && (
          <p className="text-sm text-amber-700">
            No doctor profiles were found. Run `npm run seed:doctors` inside `backend` or add doctors from the admin dashboard.
          </p>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <input type="date" className="input" onChange={(e) => setForm({ ...form, appointment_date: e.target.value })} />
          <input type="time" className="input" onChange={(e) => setForm({ ...form, appointment_time: e.target.value })} />
        </div>
        <textarea className="textarea" placeholder="Reason" onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        <button className="btn btn-primary">Confirm Booking</button>
        {message && <p className="text-sm text-slate-600">{message}</p>}
      </form>
    </div>
  );
};

export default BookAppointmentPage;
