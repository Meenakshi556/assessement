import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';

const HomePage = () => {
  const [doctors, setDoctors] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  useEffect(() => {
    api.get('/doctors').then((res) => setDoctors(res.data.data.slice(0, 3))).catch(() => setDoctors([]));
    api.get('/posts/website').then((res) => setAnnouncements(res.data.data.slice(0, 4))).catch(() => setAnnouncements([]));
  }, []);

  return (
    <div>
      <section className="gradient-hero">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 md:grid-cols-2">
          <div className="fade-in-up">
            <h1 className="text-4xl font-bold leading-tight text-slate-900">Advanced Care, Human Touch</h1>
            <p className="mt-4 text-slate-700">Book appointments, access records, download reports, and manage payments from a single healthcare platform.</p>
            <div className="mt-6 flex gap-3">
              <Link to="/book-appointment" className="btn btn-primary">Book Appointment</Link>
              <Link to="/doctors" className="btn btn-secondary">Find Doctors</Link>
            </div>
          </div>
          <div className="panel p-6 fade-in-up">
            <h3 className="text-lg font-semibold text-slate-900">Departments</h3>
            <ul className="mt-4 space-y-3 text-slate-700">
              <li>Cardiology</li>
              <li>Neurology</li>
              <li>Orthopedics</li>
              <li>General Medicine</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Featured Doctors</h2>
          <Link to="/doctors" className="text-sm font-medium text-primary-700">View all</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {doctors.map((doc) => (
            <article key={doc.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="font-semibold text-slate-900">Dr. {doc.full_name}</h3>
              <p className="text-sm text-slate-600">{doc.specialization}</p>
              <p className="mt-2 text-sm text-slate-500">{doc.department || 'Department Pending'}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Hospital Announcements</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {announcements.length ? announcements.map((post) => (
            <article key={post.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary-700">
                {new Date(post.website_published_at || post.created_at).toLocaleDateString()}
              </p>
              <h3 className="mt-2 text-lg font-semibold text-slate-900">{post.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{post.content}</p>
              {post.media_url ? (
                <img
                  src={post.media_url}
                  alt={post.title}
                  className="mt-4 h-48 w-full rounded-lg object-cover"
                />
              ) : null}
            </article>
          )) : (
            <article className="rounded-xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-500">
              No announcements have been published to the website yet.
            </article>
          )}
        </div>
      </section>
      {/* <section className='hsp-images-grid'>
        
        <div className='messege-box'><br />
          <h1><br /><br />Suvidha Hospital Multi-Speciality & Trauma Centre is a private multi-speciality hospital in Jind that provides general healthcare + emergency trauma care under one roof. It is known locally for handling accidents and critical cases, along with routine treatments.</h1></div>
        <div className='image-box'><img src="../src/images/main.png" alt=""  /></div>
      </section> */}
    </div>
  );
};

export default HomePage;
