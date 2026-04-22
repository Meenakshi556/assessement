import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  // CareAxis Hospital

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-primary-700"><img src="../src/images/logo.png" alt="logo" width={200} /></Link>
        <div className="hidden items-center gap-5 md:flex">
          <NavLink to="/" className="text-slate-600 hover:text-primary-700">Home</NavLink>
          <NavLink to="/doctors" className="text-slate-600 hover:text-primary-700">Doctors</NavLink>
          <NavLink to="/book-appointment" className="text-slate-600 hover:text-primary-700">Book Appointment</NavLink>
          {!user && <NavLink to="/login" className="text-slate-600 hover:text-primary-700">Login</NavLink>}
          {!user && <NavLink to="/register" className="btn btn-primary">Register</NavLink>}
          {user && <NavLink to="/dashboard" className="btn btn-primary">Dashboard</NavLink>}
          {user && <button onClick={logout} className="btn btn-danger">Logout</button>}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
