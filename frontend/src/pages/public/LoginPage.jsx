import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@hms.com');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role_name === 'admin' || user.role_name === 'receptionist' || user.role_name === 'nurse') {
        navigate('/dashboard/admin');
      } else if (user.role_name === 'doctor' || user.role_name === 'lab_technician') {
        navigate('/dashboard/doctor');
      } else {
        navigate('/dashboard/patient');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold">Login</h1>
      <p className="mt-2 text-sm text-slate-500">Use your hospital or patient credentials to open the dashboard.</p>
      <form onSubmit={onSubmit} className="panel mt-5 space-y-4 p-6">
        <input type="email" className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" className="input" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <p className="text-sm text-slate-500">Default demo admin target: `admin@hms.com` / `Admin@123` after creating that account.</p>
      </form>
    </div>
  );
};

export default LoginPage;
