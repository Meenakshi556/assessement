import { useEffect, useState } from 'react';
import api from '../../services/api';
import usePatientProfile from '../../hooks/usePatientProfile';

const PatientDashboardPage = () => {
  const { patientProfile } = usePatientProfile(true);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    api.get('/appointments').then((res) => setAppointments(res.data.data)).catch(() => setAppointments([]));
  }, []);

  useEffect(() => {
    if (!patientProfile?.id) return;
    api
      .get(`/emr/prescriptions/${patientProfile.id}`)
      .then((res) => setPrescriptions(res.data.data))
      .catch(() => setPrescriptions([]));
  }, [patientProfile?.id]);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-welcome patient">
        <div>
          <div className="dashboard-welcome-title">Your Care Journey</div>
          <div className="dashboard-welcome-copy">
            Track upcoming visits, prescriptions, and medical services from one secure patient portal.
          </div>
        </div>
        <div className="dashboard-chip-row">
          <span className="dashboard-chip active">Appointments</span>
          <span className="dashboard-chip">Prescriptions</span>
          <span className="dashboard-chip">Reports</span>
        </div>
      </section>

      <section className="dashboard-stat-grid dashboard-stat-grid-three">
        <article className="dashboard-stat-card teal">
          <div className="dashboard-stat-icon teal">AP</div>
          <div className="dashboard-stat-label">Upcoming Visits</div>
          <div className="dashboard-stat-value">{appointments.length}</div>
          <div className="dashboard-stat-trend up">Live appointment view</div>
        </article>
        <article className="dashboard-stat-card blue">
          <div className="dashboard-stat-icon blue">RX</div>
          <div className="dashboard-stat-label">Prescriptions</div>
          <div className="dashboard-stat-value">{prescriptions.length}</div>
          <div className="dashboard-stat-trend up">Updated by your doctors</div>
        </article>
        <article className="dashboard-stat-card purple">
          <div className="dashboard-stat-icon purple">ID</div>
          <div className="dashboard-stat-label">Patient ID</div>
          <div className="dashboard-stat-value">{patientProfile?.id || '--'}</div>
          <div className="dashboard-stat-trend up">Secure health profile</div>
        </article>
      </section>

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Appointment Timeline</div>
          </div>
          <div className="dashboard-panel-body compact">
            {appointments.map((appt) => (
              <div key={appt.id} className="dashboard-appt-item">
                <div className="dashboard-appt-time">{appt.appointment_time}</div>
                <div className="dashboard-appt-dot blue"></div>
                <div>
                  <div className="dashboard-appt-name">Dr. {appt.doctor_name}</div>
                  <div className="dashboard-appt-copy">{appt.specialization} | {appt.appointment_date}</div>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Prescriptions</div>
          </div>
          <div className="dashboard-panel-body compact">
            {prescriptions.map((rx) => (
              <div key={rx.id} className="dashboard-mini-card">
                <div className="dashboard-mini-title">{rx.medicine_name}</div>
                <div className="dashboard-mini-copy">{rx.dosage} | {rx.frequency}</div>
                <div className="dashboard-mini-meta">Duration: {rx.duration_days || 'As directed'} days</div>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
};

export default PatientDashboardPage;
