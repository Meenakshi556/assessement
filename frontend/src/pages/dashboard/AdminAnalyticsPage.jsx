import { Bar, Doughnut } from 'react-chartjs-2';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import { useEffect,useState } from 'react';
import api from '../../services/api';

ChartJS.register(ArcElement, BarElement, CategoryScale, Legend, LinearScale, Tooltip);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#475569' } } },
  scales: {
    x: { ticks: { color: '#475569' }, grid: { color: 'rgba(29,78,216,0.10)' } },
    y: { ticks: { color: '#475569' }, grid: { color: 'rgba(29,78,216,0.10)' } }
  }
};

const AdminAnalyticsPage = () => {
  const [live,setLive]=useState({registered:0,advanced:0,rejected:0,held:0,violations:0});
  useEffect(()=>{const load=()=>api.get('/notifications/analytics/live').then(({data})=>setLive(data.data)).catch(()=>{});load();const id=window.setInterval(load,30000);return()=>window.clearInterval(id);},[]);
  const pass=Math.round((live.advanced/Math.max(live.registered,1))*100);
  const branchChart = {
    labels: ['CSE', 'IT', 'ECE', 'EEE', 'Mechanical'],
    datasets: [{ label: 'Candidates', data: [680, 430, 310, 190, 140], backgroundColor: '#1d4ed8', borderRadius: 10 }]
  };
  const selectionChart = {
    labels: ['Selected', 'Rejected', 'Hold', 'Interview'],
    datasets: [{ data: [live.advanced, live.rejected, live.held, Math.max(live.registered-live.advanced-live.rejected-live.held,0)], backgroundColor: ['#1d4ed8', '#2563eb', '#60a5fa', '#93c5fd'], borderWidth: 0 }]
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Assessment Analytics</div>
          <div className="dashboard-section-copy">Pass percentage, selection percentage, branch ranking, college ranking, and final reports.</div>
        </div>
      </section>
      <section className="dashboard-stat-grid">
        {[
          ['Pass Percentage', `${pass}%`, 'blue', 'PS'],
          ['Fail Percentage', `${100-pass}%`, 'blue', 'FL'],
          ['Registered', live.registered, 'blue', 'SL'],
          ['Violations Logged', live.violations, 'blue', 'VL']
        ].map(([label, value, tone, icon]) => (
          <article key={label} className={`dashboard-stat-card ${tone}`}>
            <div className={`dashboard-stat-icon ${tone}`}>{icon}</div>
            <div className="dashboard-stat-label">{label}</div>
            <div className="dashboard-stat-value">{value}</div>
            <div className="dashboard-stat-trend up">Current drive</div>
          </article>
        ))}
      </section>
      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head"><div className="dashboard-panel-title">Branch Ranking Volume</div></div>
          <div className="dashboard-chart-area"><Bar data={branchChart} options={chartOptions} /></div>
        </article>
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head"><div className="dashboard-panel-title">Selection Distribution</div></div>
          <div className="dashboard-chart-area"><Doughnut data={selectionChart} options={{ responsive: true, maintainAspectRatio: false }} /></div>
        </article>
      </section>
    </div>
  );
};

export default AdminAnalyticsPage;
