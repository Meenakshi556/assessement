import { useMemo, useState } from 'react';
import api from '../../services/api';

const demoTests = [
  {
    id: '#LAB-0441',
    patient: 'Priya Sharma',
    tests: 'CBC, LFT, Lipid Profile',
    requestedBy: 'Dr. Rajesh Kumar',
    priority: 'STAT',
    status: 'Ready',
    reportAction: 'View'
  },
  {
    id: '#LAB-0442',
    patient: 'Ravi Kumar',
    tests: 'Troponin I, ECG, PT INR',
    requestedBy: 'Dr. Rajesh Kumar',
    priority: 'STAT',
    status: 'Processing',
    reportAction: 'Pending'
  },
  {
    id: '#LAB-0443',
    patient: 'Arjun Mehta',
    tests: 'MRI Brain, CSF Analysis',
    requestedBy: 'Dr. Meera Nair',
    priority: 'Routine',
    status: 'Processing',
    reportAction: 'Pending'
  },
  {
    id: '#LAB-0444',
    patient: 'Sunita Rao',
    tests: 'X-Ray Hip, Bone Density',
    requestedBy: 'Dr. Vikram Singh',
    priority: 'Normal',
    status: 'Ready',
    reportAction: 'View'
  },
  {
    id: '#LAB-0445',
    patient: 'Fatima Khan',
    tests: 'Paed CBC, Blood Culture',
    requestedBy: 'Dr. Suresh Pillai',
    priority: 'STAT',
    status: 'Collected',
    reportAction: 'Pending'
  }
];

const priorityTone = {
  STAT: 'rose',
  Routine: 'amber',
  Normal: 'slate'
};

const statusTone = {
  Ready: 'teal',
  Processing: 'amber',
  Collected: 'blue'
};

const DiagnosticsPage = () => {
  const [patientId, setPatientId] = useState('');
  const [liveReports, setLiveReports] = useState([]);

  const rows = useMemo(() => {
    if (!liveReports.length) return demoTests;

    return liveReports.map((report, index) => ({
      id: `#LAB-${String(5000 + index).padStart(4, '0')}`,
      patient: `Patient ${patientId}`,
      tests: report.test_name || report.report_title || 'Diagnostic Panel',
      requestedBy: 'Hospital Team',
      priority: 'Routine',
      status: 'Ready',
      reportAction: 'View'
    }));
  }, [liveReports, patientId]);

  const stats = useMemo(() => {
    const testsToday = rows.length + 33;
    const ready = rows.filter((item) => item.status === 'Ready').length + 20;
    const processing = rows.filter((item) => item.status === 'Processing').length + 10;
    const critical = rows.filter((item) => item.priority === 'STAT').length;

    return [
      { label: 'Tests Today', value: testsToday, tone: 'blue', icon: 'TS' },
      { label: 'Results Ready', value: ready, tone: 'teal', icon: 'OK' },
      { label: 'Processing', value: processing, tone: 'amber', icon: 'PR' },
      { label: 'Critical Values', value: critical, tone: 'rose', icon: 'AL' }
    ];
  }, [rows]);

  const load = async () => {
    if (!patientId) return;
    const { data } = await api.get(`/diagnostics/${patientId}`);
    setLiveReports(data.data || []);
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Laboratory</div>
          <div className="dashboard-section-copy">Monitor test throughput, report readiness, and critical diagnostic activity in real time.</div>
        </div>
        <button type="button" className="dashboard-action-button">+ New Test Request</button>
      </section>

      <section className="diagnostics-stat-grid">
        {stats.map((item) => (
          <article key={item.label} className={`diagnostics-stat-card ${item.tone}`}>
            <div className={`diagnostics-stat-icon ${item.tone}`}>{item.icon}</div>
            <div className="diagnostics-stat-label">{item.label}</div>
            <div className="diagnostics-stat-value">{item.value}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div>
            <div className="dashboard-panel-title">Test Requests</div>
            <div className="dashboard-panel-subtitle">Live lab queue with report status and priority indicators</div>
          </div>
          <div className="dashboard-inline-form diagnostics-inline-tools">
            <input
              className="dashboard-form-control"
              placeholder="Load live reports by patient ID"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            />
            <button onClick={load} className="dashboard-secondary-button" type="button">Load</button>
          </div>
        </div>

        <div className="dashboard-table-wrap">
          <table className="dashboard-table diagnostics-table">
            <thead>
              <tr>
                <th>Test ID</th>
                <th>Patient</th>
                <th>Tests Ordered</th>
                <th>Requested By</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Report</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td className="dashboard-table-main">{item.id}</td>
                  <td>{item.patient}</td>
                  <td>{item.tests}</td>
                  <td>{item.requestedBy}</td>
                  <td>
                    <span className={`diagnostics-pill ${priorityTone[item.priority] || 'slate'}`}>{item.priority}</span>
                  </td>
                  <td>
                    <span className={`diagnostics-pill ${statusTone[item.status] || 'slate'}`}>{item.status}</span>
                  </td>
                  <td>
                    <button type="button" className={item.reportAction === 'View' ? 'diagnostics-view-button' : 'diagnostics-pending-button'}>
                      {item.reportAction}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default DiagnosticsPage;
