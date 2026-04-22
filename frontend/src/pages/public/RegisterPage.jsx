import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    role_name: 'patient'
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      await register(form);
      setMessage('Registration complete. You can now login.');
      setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold">Create Account</h1>
      <p className="mt-2 text-sm text-slate-500">Create a patient or staff login. Use `admin` only in development.</p>
      <form onSubmit={submit} className="panel mt-5 space-y-4 p-6">
        <input className="input" placeholder="Full Name" value={form.full_name} onChange={(e) => updateField('full_name', e.target.value)} />
        <input type="email" className="input" placeholder="Email" value={form.email} onChange={(e) => updateField('email', e.target.value)} />
        <input type="password" className="input" placeholder="Password" value={form.password} onChange={(e) => updateField('password', e.target.value)} />
        <input className="input" placeholder="Phone" value={form.phone} onChange={(e) => updateField('phone', e.target.value)} />
        <select className="select" value={form.role_name} onChange={(e) => updateField('role_name', e.target.value)}>
          <option value="patient">Patient</option>
          <option value="admin">Admin</option>
          <option value="doctor">Doctor</option>
          <option value="nurse">Nurse</option>
          <option value="receptionist">Receptionist</option>
          <option value="lab_technician">Lab Technician</option>
        </select>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
        {message && <p className="text-sm text-emerald-600">{message}</p>}
        {error && <p className="text-sm text-rose-600">{error}</p>}
      </form>
    </div>
  );
};

export default RegisterPage;
