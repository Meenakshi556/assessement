import { Bar, Line } from 'react-chartjs-2';
import { useEffect,useState } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler, Tooltip, Legend);

const funnel = [
  { label: 'Registered', value: '2,847', tone: 'blue', trend: '412 this week' },
  { label: 'Aptitude Passed', value: '1,934', tone: 'blue', trend: '68% pass rate' },
  { label: 'Interviews', value: '486', tone: 'blue', trend: '72 scheduled today' },
  { label: 'Final Selected', value: '128', tone: 'blue', trend: 'Offer letters ready' }
];

const actions = ['Create Drive', 'Approve Students', 'Import Questions', 'Bypass Round', 'Export Reports', 'Schedule Interview', 'Audit Logs'];

const drives = [
  { time: '09:00', name: 'GET 2026 - Aptitude', scope: '3 colleges | 824 candidates', status: 'Live', tone: 'blue' },
  { time: '11:30', name: 'Full Stack - Technical Test', scope: 'React, Node, SQL', status: 'Evaluating', tone: 'blue' },
  { time: '14:00', name: 'Data Analyst - JAM', scope: 'Manual review queue', status: 'Hold', tone: 'blue' },
  { time: '16:00', name: 'HR Interview Batch A', scope: '32 candidates', status: 'Scheduled', tone: 'blue' }
];

const audit = [
  { tone: 'blue', title: 'Aptitude auto-submission completed for 168 candidates', time: '5 min ago' },
  { tone: 'blue', title: 'Question bank imported: JavaScript MCQ set', time: '24 min ago' },
  { tone: 'blue', title: 'Round bypass requested for candidate AMV-2048', time: '1 hr ago' },
  { tone: 'blue', title: 'Tab switch violation logged for 11 candidates', time: '2 hr ago' }
];

const weights = [
  { label: 'Aptitude', value: '20%', width: '20%', tone: 'blue' },
  { label: 'JAM', value: '10%', width: '10%', tone: 'blue' },
  { label: 'Technical Test', value: '30%', width: '30%', tone: 'blue' },
  { label: 'Technical Interview', value: '25%', width: '25%', tone: 'blue' },
  { label: 'HR Interview', value: '15%', width: '15%', tone: 'blue' }
];

const toneClass = { blue: 'blue' };

const AdminDashboardPage = () => {
  const navigate=useNavigate();
  const [liveActivity,setLiveActivity]=useState([]);
  useEffect(()=>{const load=()=>api.get('/notifications/activity-feed/live').then(({data})=>setLiveActivity(data.data)).catch(()=>{});load();const id=window.setInterval(load,30000);return()=>window.clearInterval(id);},[]);
  const passRateChart = {
    labels: ['Aptitude', 'JAM', 'Technical', 'Tech Interview', 'HR'],
    datasets: [
      {
        label: 'Pass Rate',
        data: [68, 74, 53, 61, 82],
        backgroundColor: ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'],
        borderRadius: 8,
        maxBarThickness: 36
      }
    ]
  };

  const registrationsChart = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Registrations',
        data: [210, 360, 420, 390, 510, 280, 330],
        borderColor: '#1d4ed8',
        backgroundColor: 'rgba(0, 166, 184, 0.12)',
        fill: true,
        tension: 0.36
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#475569' } } },
    scales: {
      x: { ticks: { color: '#475569' }, grid: { color: 'rgba(29,78,216,0.10)' } },
      y: { ticks: { color: '#475569' }, grid: { color: 'rgba(29,78,216,0.10)' } }
    }
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-welcome">
        <div>
          <div className="dashboard-welcome-title">Assessment control room</div>
          <div className="dashboard-welcome-copy">
            Monitor drives, candidates, colleges, violations, scores, round approvals, and final selections from one admin surface.
          </div>
        </div>
        <div className="dashboard-chip-row">
          <span className="dashboard-chip active">Live Drives</span>
          <span className="dashboard-chip">Integrity</span>
          <span className="dashboard-chip">Ranking</span>
        </div>
      </section>

      <section className="dashboard-stat-grid">
        {funnel.map((item) => (
          <article key={item.label} className={`dashboard-stat-card ${item.tone}`}>
            <div className={`dashboard-stat-icon ${item.tone}`}>{item.label.slice(0, 2).toUpperCase()}</div>
            <div className="dashboard-stat-label">{item.label}</div>
            <div className="dashboard-stat-value">{item.value}</div>
            <div className="dashboard-stat-trend up">{item.trend}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-quick-grid">
        {actions.map((label) => (
          <button key={label} type="button" className="dashboard-quick-card" onClick={()=>label==='Create Drive'&&navigate('/dashboard/admin/drives')}>
            <span className="dashboard-quick-icon">{label.slice(0, 2).toUpperCase()}</span>
            <span className="dashboard-quick-label">{label}</span>
          </button>
        ))}
      </section>

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Round Pass Rate</div>
              <div className="dashboard-panel-subtitle">Current active drive performance</div>
            </div>
          </div>
          <div className="dashboard-chart-area tall">
            <Bar data={passRateChart} options={chartOptions} />
          </div>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Drive Timeline</div>
            <div className="dashboard-panel-link">View all</div>
          </div>
          <div className="dashboard-panel-body compact">
            {drives.map((item) => (
              <div key={item.name} className="dashboard-appt-item">
                <div className="dashboard-appt-time">{item.time}</div>
                <div className={`dashboard-appt-dot ${toneClass[item.tone]}`}></div>
                <div>
                  <div className="dashboard-appt-name">{item.name}</div>
                  <div className="dashboard-appt-copy">
                    {item.scope}
                    <span className={`dashboard-badge ${toneClass[item.tone]}`}>{item.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Weighted Scoring</div>
          </div>
          <div className="dashboard-panel-body">
            <div className="dashboard-progress-stack">
              {weights.map((item) => (
                <div key={item.label}>
                  <div className="dashboard-progress-top">
                    <span>{item.label}</span>
                    <span>{item.value}</span>
                  </div>
                  <div className="dashboard-progress">
                    <div className={`dashboard-progress-fill ${toneClass[item.tone]}`} style={{ width: item.width }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Audit Activity</div>
          </div>
          <div className="dashboard-panel-body compact">
            {(liveActivity.length?liveActivity.map(item=>({tone:'blue',title:item.action.replaceAll('_',' '),time:new Date(item.created_at).toLocaleString()})):audit).map((item) => (
              <div key={item.title} className="dashboard-activity-item">
                <div className={`dashboard-activity-dot ${toneClass[item.tone]}`}></div>
                <div>
                  <div className="dashboard-activity-copy">{item.title}</div>
                  <div className="dashboard-activity-time">{item.time}</div>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div>
            <div className="dashboard-panel-title">Registration Trend</div>
            <div className="dashboard-panel-subtitle">Candidate registration activity across approved colleges</div>
          </div>
        </div>
        <div className="dashboard-chart-area">
          <Line data={registrationsChart} options={chartOptions} />
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
