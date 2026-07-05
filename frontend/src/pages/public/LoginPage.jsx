import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password);
      if (user.role_name === 'admin' || user.role_name === 'coordinator' || user.role_name === 'evaluator') {
        navigate('/dashboard/admin');
      } else if (user.role_name === 'recruiter' || user.role_name === 'evaluator') {
        navigate('/dashboard/recruiter');
      } else {
        navigate('/dashboard/candidate');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <p className="assessment-kicker">Secure login</p>
      <h1 className="text-3xl font-bold text-slate-950">Open assessment dashboard</h1>
      <p className="mt-2 text-sm text-slate-500">
        Sign in as admin, recruiter, coordinator, or student to continue the hiring workflow.
      </p>
      <form onSubmit={onSubmit} className="panel mt-5 space-y-4 p-6">
        <input type="email" className="input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" className="input" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
        {error && <p className="text-sm text-primary-700">{error}</p>}
        <p className="text-sm text-slate-500">Use the seeded admin account or the credentials issued by AmivelTech.</p>
      </form>
    </div>
  );
};

export default LoginPage;
