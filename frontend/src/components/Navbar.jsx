import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../images/logo.png';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-3">
          <img src={logo} alt="AmivelTech" className="h-12 w-auto object-contain" />
        </Link>
        <div className="hidden items-center gap-5 md:flex">
          <NavLink to="/" className="text-slate-600 hover:text-primary-700">Platform</NavLink>
          <NavLink to="/drives" className="text-slate-600 hover:text-primary-700">Hiring Drives</NavLink>
          <NavLink to="/assessment-flow" className="text-slate-600 hover:text-primary-700">Assessment Flow</NavLink>
          {!user && <NavLink to="/login" className="text-slate-600 hover:text-primary-700">Login</NavLink>}
          {!user && <NavLink to="/register" className="btn btn-primary">Candidate Register</NavLink>}
          {user && <NavLink to="/dashboard" className="btn btn-primary">Dashboard</NavLink>}
          {user && <button onClick={logout} className="btn btn-danger">Logout</button>}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
