import { useEffect, useState } from 'react';
import api from '../../services/api';
import usePatientProfile from '../../hooks/usePatientProfile';

const PatientReportsPage = () => {
  const { patientProfile } = usePatientProfile(true);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    if (!patientProfile?.id) return;
    api.get(`/diagnostics/${patientProfile.id}`).then((res) => setReports(res.data.data)).catch(() => setReports([]));
  }, [patientProfile?.id]);

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Medical Reports</div>
          <div className="dashboard-section-copy">Diagnostic files and test summaries for patient ID {patientProfile?.id || '--'}.</div>
        </div>
      </section>

      <section className="dashboard-grid-two">
        {reports.map((rep) => (
          <article key={rep.id} className="dashboard-panel-card">
            <div className="dashboard-panel-head">
              <div>
                <div className="dashboard-panel-title">{rep.report_title}</div>
                <div className="dashboard-panel-subtitle">{rep.test_name}</div>
              </div>
              <span className="dashboard-badge teal">Downloadable</span>
            </div>
            <div className="dashboard-panel-body">
              <a href={rep.report_url} target="_blank" className="dashboard-text-link" rel="noreferrer">Open report</a>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default PatientReportsPage;
