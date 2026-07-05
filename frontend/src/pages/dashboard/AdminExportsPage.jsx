import { useState } from 'react';
import api from '../../services/api';
import { downloadRows } from '../../utils/downloads';

const reports = [
  ['students', 'Students', 'Candidate profiles, college, branch, and approval status'],
  ['recruiters', 'Recruiters', 'Recruiter accounts, companies, teams, and access'],
  ['assessments', 'Assessments', 'Drive rounds, marks, passing marks, and round types'],
  ['drives', 'Drives', 'Drive status, rounds, and result publication'],
  ['results', 'Results', 'Candidate scores, submission status, and evaluation state'],
  ['reviews', 'Reviews', 'Admin and recruiter review records'],
  ['reports', 'Activity Reports', 'Audit and system activity logs']
];

const formats = ['csv', 'xlsx'];

const AdminExportsPage = () => {
  const [loading, setLoading] = useState('');
  const [message, setMessage] = useState('');

  const exportReport = async (type, format) => {
    setLoading(`${type}-${format}`);
    try {
      const { data } = await api.get(`/exports/${type}`);
      downloadRows(data.data, `${type}-export`, format);
      setMessage(`${type} exported as ${format.toUpperCase()}.`);
    } finally {
      setLoading('');
    }
  };

  const exportAll = async () => {
    for (const [type] of reports) {
      const { data } = await api.get(`/exports/${type}`);
      downloadRows(data.data, `${type}-export`, 'csv');
    }
    setMessage('All reports exported as CSV files.');
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Reports & Exports</div>
          <div className="dashboard-section-copy">Generate downloadable Excel and CSV reports for every assessment workflow.</div>
        </div>
        <button type="button" className="dashboard-action-button" onClick={exportAll}>Export All</button>
      </section>
      {message && <div className="notes-alert">{message}</div>}
      <section className="assessment-stat-grid">
        {[['Excel Exports', 'XLSX'], ['CSV Dumps', 'CSV'], ['Datasets', reports.length]].map(([label, value]) => (
          <article key={label} className="assessment-stat-card blue">
            <div className="assessment-stat-icon blue">{String(value).slice(0, 2)}</div>
            <div className="assessment-stat-label">{label}</div>
            <div className="assessment-stat-value">{value}</div>
          </article>
        ))}
      </section>
      <section className="dashboard-grid-two">
        {reports.map(([type, title, description]) => (
          <article key={type} className="dashboard-panel-card">
            <div className="dashboard-panel-head">
              <div>
                <div className="dashboard-panel-title">{title}</div>
                <div className="dashboard-panel-subtitle">{description}</div>
              </div>
            </div>
            <div className="dashboard-panel-body">
              <div className="dashboard-inline-actions">
                {formats.map((format) => (
                  <button key={format} type="button" className="dashboard-secondary-button" disabled={loading === `${type}-${format}`} onClick={() => exportReport(type, format)}>
                    {loading === `${type}-${format}` ? 'Generating...' : format.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default AdminExportsPage;
