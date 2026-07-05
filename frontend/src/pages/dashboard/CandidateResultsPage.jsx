import { useEffect, useState } from 'react';
import api from '../../services/api';

const CandidateResultsPage = () => {
  const [payload, setPayload] = useState({ results_published: false, results: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/drives/candidate/results')
      .then((res) => setPayload(res.data.data))
      .catch(() => setPayload({ results_published: false, results: [] }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="notes-alert">Loading result status...</div>;
  }

  if (!payload.results_published) {
    return (
      <div className="dashboard-page-stack">
        <section className="dashboard-section-head">
          <div>
            <div className="dashboard-section-title">Assessment Results</div>
            <div className="dashboard-section-copy">Results are hidden until the admin publishes the final outcome.</div>
          </div>
        </section>
        <section className="dashboard-panel-card">
          <div className="dashboard-panel-body">
            <div className="dashboard-round-title">Results not published yet</div>
            <div className="dashboard-mini-copy mt-2">Scores, rankings, and final result status will appear here only after official publication.</div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Assessment Results</div>
          <div className="dashboard-section-copy">Published round-wise scores and selection progress for your current drive.</div>
        </div>
      </section>
      <section className="dashboard-grid-two">
        {payload.results.map((report, index) => (
          <article key={`${report.round_name}-${index}`} className="dashboard-panel-card">
            <div className="dashboard-panel-head">
              <div>
                <div className="dashboard-panel-title">{report.round_name || report.job_role}</div>
                <div className="dashboard-panel-subtitle">{report.company_name} - {report.weight_percent || 0}% weight</div>
              </div>
              <span className="dashboard-badge blue">{report.status || 'Pending'}</span>
            </div>
            <div className="dashboard-panel-body">
              <div className="dashboard-export-amount">{report.status || 'Pending'}</div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
};

export default CandidateResultsPage;
