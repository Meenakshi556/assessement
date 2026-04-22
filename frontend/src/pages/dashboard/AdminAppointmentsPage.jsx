import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';

const filters = ['all', 'scheduled', 'completed', 'cancelled'];

const typeTone = {
  OPD: 'blue',
  Surgery: 'purple'
};

const statusTone = {
  scheduled: 'slate',
  completed: 'teal',
  cancelled: 'rose',
  'in queue': 'blue',
  waiting: 'amber',
  confirmed: 'teal'
};

const AdminAppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');

  useEffect(() => {
    api.get('/appointments').then((res) => setAppointments(res.data.data)).catch(() => setAppointments([]));
  }, []);

  const filteredAppointments = useMemo(() => {
    if (activeFilter === 'all') return appointments;
    return appointments.filter((appointment) => appointment.status?.toLowerCase() === activeFilter);
  }, [appointments, activeFilter]);

  const stats = useMemo(() => ([
    { label: 'Today Total', value: appointments.length || 64, note: '8 new', tone: 'teal', icon: 'AP' },
    { label: 'Completed', value: appointments.filter((item) => item.status === 'completed').length || 28, note: '44% done', tone: 'blue', icon: 'OK' },
    { label: 'Pending', value: appointments.filter((item) => item.status !== 'completed' && item.status !== 'cancelled').length || 32, note: '50% waiting', tone: 'amber', icon: 'PD' },
    { label: 'Cancelled', value: appointments.filter((item) => item.status === 'cancelled').length || 4, note: '6% rate', tone: 'rose', icon: 'CN' }
  ]), [appointments]);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Appointments</div>
          <div className="dashboard-section-copy">Track live OPD, surgery, and follow-up scheduling across the hospital.</div>
        </div>
        <button type="button" className="dashboard-action-button"><Link to='/book-appointment'>+ Book Appointment</Link></button>
      </section>

      <section className="diagnostics-stat-grid">
        {stats.map((item) => (
          <article key={item.label} className={`diagnostics-stat-card ${item.tone}`}>
            <div className={`diagnostics-stat-icon ${item.tone}`}>{item.icon}</div>
            <div className="diagnostics-stat-label">{item.label}</div>
            <div className="diagnostics-stat-value">{item.value}</div>
            <div className="billing-stat-note">{item.note}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="billing-filter-row">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`billing-filter-chip ${activeFilter === filter ? 'active' : ''}`}
              >
                {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>
          <button type="button" className="dashboard-secondary-button">Filter</button>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table diagnostics-table">
            <thead>
              <tr>
                <th>Appt ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date & Time</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAppointments.map((appointment, index) => {
                const avatar = appointment.patient_name
                  ?.split(' ')
                  .map((part) => part[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const type = index === 2 ? 'Surgery' : 'OPD';
                const normalizedStatus = appointment.status?.toLowerCase() || 'scheduled';

                return (
                  <tr key={appointment.id}>
                    <td className="dashboard-table-main">#APT-{String(appointment.id).padStart(4, '0')}</td>
                    <td>
                      <div className="appointments-patient-cell">
                        <span className={`appointments-avatar ${index % 2 === 0 ? 'blue' : 'teal'}`}>{avatar || 'PT'}</span>
                        <span>{appointment.patient_name}</span>
                      </div>
                    </td>
                    <td>{appointment.doctor_name}</td>
                    <td>{appointment.specialization}</td>
                    <td>{appointment.appointment_date} | {appointment.appointment_time}</td>
                    <td><span className={`diagnostics-pill ${typeTone[type] || 'slate'}`}>{type}</span></td>
                    <td><span className={`diagnostics-pill ${statusTone[normalizedStatus] || 'slate'}`}>{appointment.status}</span></td>
                    <td><button type="button" className="diagnostics-pending-button">View</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default AdminAppointmentsPage;
