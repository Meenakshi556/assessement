import { useEffect, useState } from 'react';
import api from '../../services/api';

const DoctorDashboardPage = () => {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    api.get('/appointments').then((res) => setAppointments(res.data.data)).catch(() => setAppointments([]));
  }, []);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Doctor Workspace</div>
          <div className="dashboard-section-copy">Manage rounds, consultations, and the live appointment queue.</div>
        </div>
        <button type="button" className="dashboard-action-button">+ Start Consultation</button>
      </section>

      <section className="dashboard-stat-grid dashboard-stat-grid-three">
        <article className="dashboard-stat-card teal">
          <div className="dashboard-stat-icon teal">AP</div>
          <div className="dashboard-stat-label">Today&apos;s Visits</div>
          <div className="dashboard-stat-value">{appointments.length || 12}</div>
          <div className="dashboard-stat-trend up">Steady patient flow</div>
        </article>
        <article className="dashboard-stat-card blue">
          <div className="dashboard-stat-icon blue">RV</div>
          <div className="dashboard-stat-label">Pending Reviews</div>
          <div className="dashboard-stat-value">7</div>
          <div className="dashboard-stat-trend up">Diagnostics awaiting review</div>
        </article>
        <article className="dashboard-stat-card purple">
          <div className="dashboard-stat-icon purple">RX</div>
          <div className="dashboard-stat-label">Prescriptions Issued</div>
          <div className="dashboard-stat-value">19</div>
          <div className="dashboard-stat-trend up">Across OPD and follow-up</div>
        </article>
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div>
            <div className="dashboard-panel-title">Appointment Board</div>
            <div className="dashboard-panel-subtitle">Patient queue with consultation context</div>
          </div>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Date</th>
                <th>Time</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td className="dashboard-table-main">{appt.patient_name}</td>
                  <td>{appt.appointment_date}</td>
                  <td>{appt.appointment_time}</td>
                  <td>{appt.reason}</td>
                  <td><span className="dashboard-badge blue">{appt.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DoctorDashboardPage;
