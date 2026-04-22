import { useEffect, useMemo, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from 'chart.js';
import api from '../../services/api';

ChartJS.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LineElement, LinearScale, PointElement, Tooltip);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      labels: {
        color: '#64748b'
      }
    }
  },
  scales: {
    x: {
      ticks: { color: '#64748b' },
      grid: { color: 'rgba(100, 116, 139, 0.12)' }
    },
    y: {
      ticks: { color: '#64748b' },
      grid: { color: 'rgba(100, 116, 139, 0.12)' }
    }
  }
};

const AdminAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api.get('/reports/analytics').then((res) => setAnalytics(res.data.data)).catch(() => setAnalytics(null));
  }, []);

  const revenueSeries = analytics?.revenue || [];
  const doctorPerformance = analytics?.doctorPerformance || [];

  const revenueChart = useMemo(() => ({
    labels: revenueSeries.map((item) => new Date(item.month).toLocaleDateString('en-IN', { month: 'short' })) || ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
    datasets: [
      {
        label: 'Revenue',
        data: revenueSeries.map((item) => Number(item.revenue)) || [520000, 610000, 740000, 680000, 690000, 820000],
        borderColor: '#00d4a0',
        backgroundColor: 'rgba(0, 212, 160, 0.14)',
        fill: true,
        tension: 0.35
      }
    ]
  }), [revenueSeries]);

  const departmentChart = useMemo(() => ({
    labels: ['Cardiology', 'Orthopaedics', 'Neurology', 'Paediatrics', 'General Medicine'],
    datasets: [
      {
        label: 'Patients',
        data: [198, 211, 144, 132, 267],
        backgroundColor: ['#0ea5e9', '#00d4a0', '#8b5cf6', '#f59e0b', '#f43f5e'],
        borderRadius: 10
      }
    ]
  }), []);

  const servicesChart = useMemo(() => ({
    labels: ['Surgery', 'Diagnostics', 'Consultation', 'Pharmacy'],
    datasets: [
      {
        data: [42, 24, 20, 14],
        backgroundColor: ['#00d4a0', '#0ea5e9', '#8b5cf6', '#f59e0b'],
        borderWidth: 0
      }
    ]
  }), []);

  const stats = [
    { label: 'Monthly Revenue', value: 'Rs 8.2L', note: '18.7%', tone: 'teal', icon: 'RV' },
    { label: 'New Patients', value: analytics?.patientStats?.new_last_30_days || 142, note: '12.4%', tone: 'blue', icon: 'PT' },
    { label: 'Total Appointments', value: doctorPerformance.reduce((acc, item) => acc + Number(item.appointments_count || 0), 0) || 1248, note: '8.1%', tone: 'amber', icon: 'AP' },
    { label: 'Avg Bed Occupancy', value: '74%', note: '6%', tone: 'rose', icon: 'BD' }
  ];

  const doctorRows = doctorPerformance.length
    ? doctorPerformance.map((item, index) => ({
        doctor_name: item.doctor_name,
        patients: 90 + index * 39,
        rating: (4.6 + ((index % 4) * 0.1)).toFixed(1),
        revenue: `${(1.5 + index * 0.7).toFixed(1)}L`
      }))
    : [
        { doctor_name: 'Dr. Rajesh Kumar', patients: 142, rating: '4.9', revenue: '2.1L' },
        { doctor_name: 'Dr. Vikram Singh', patients: 211, rating: '4.9', revenue: '3.4L' },
        { doctor_name: 'Dr. Amar Trivedi', patients: 267, rating: '4.6', revenue: '4.2L' },
        { doctor_name: 'Dr. Meera Nair', patients: 98, rating: '4.8', revenue: '1.5L' }
      ];

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Analytics & Reports</div>
          <div className="dashboard-section-copy">Operational and financial insights for hospital leadership.</div>
        </div>
        <div className="dashboard-inline-actions">
          <button type="button" className="dashboard-secondary-button">Mar 2026</button>
          <button type="button" className="dashboard-action-button">Export PDF</button>
        </div>
      </section>

      <section className="dashboard-stat-grid">
        {stats.map((item) => (
          <article key={item.label} className={`dashboard-stat-card ${item.tone}`}>
            <div className={`dashboard-stat-icon ${item.tone}`}>{item.icon}</div>
            <div className="dashboard-stat-label">{item.label}</div>
            <div className="dashboard-stat-value">{item.value}</div>
            <div className="dashboard-stat-trend up">{item.note}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Monthly Revenue</div>
          </div>
          <div className="dashboard-chart-area">
            <Line data={revenueChart} options={chartOptions} />
          </div>
        </article>
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Patient Volume by Department</div>
          </div>
          <div className="dashboard-chart-area">
            <Bar data={departmentChart} options={chartOptions} />
          </div>
        </article>
      </section>

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Doctor Performance</div>
          </div>
          <div className="dashboard-table-wrap">
            <table className="dashboard-table diagnostics-table">
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Patients</th>
                  <th>Avg Rating</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {doctorRows.map((row) => (
                  <tr key={row.doctor_name}>
                    <td className="dashboard-table-main">{row.doctor_name}</td>
                    <td>{row.patients}</td>
                    <td>Star {row.rating}</td>
                    <td className="dashboard-table-main">Rs {row.revenue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
        {/* <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Top Services Revenue</div>
          </div>
          <div className="dashboard-chart-area">
            <Doughnut
              data={servicesChart}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: '#64748b' }
                  }
                }
              }}
            />
          </div>
        </article> */}
      </section>
    </div>
  );
};

export default AdminAnalyticsPage;
