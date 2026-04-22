import { useEffect, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Filler,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Filler, Title, Tooltip, Legend);

const appointmentsToday = [
  { time: '09:00', patient: 'Priya Sharma', doctor: 'Dr. Rajesh Kumar', department: 'Cardiology', status: 'Confirmed', tone: 'teal' },
  { time: '10:30', patient: 'Arjun Mehta', doctor: 'Dr. Meera Nair', department: 'Neurology', status: 'In Queue', tone: 'blue' },
  { time: '11:00', patient: 'Sunita Rao', doctor: 'Dr. Vikram Singh', department: 'Orthopaedics', status: 'Waiting', tone: 'amber' },
  { time: '14:00', patient: 'Rahul Gupta', doctor: 'Dr. Anjali Desai', department: 'Oncology', status: 'Scheduled', tone: 'rose' }
];

const activityFeed = [
  { tone: 'teal', title: 'Patient Ravi Kumar was admitted to Ward B, Bed 14', time: '5 min ago' },
  { tone: 'blue', title: 'Invoice INV-0482 generated for Rs 24,000', time: '22 min ago' },
  { tone: 'amber', title: 'Lab report uploaded for Priya Sharma', time: '1 hr ago' },
  { tone: 'rose', title: 'Dr. Meera Nair updated a prescription', time: '1.5 hr ago' }
];

const occupancy = [
  { label: 'Cardiology', value: '18/20', width: '90%', tone: 'rose' },
  { label: 'Orthopaedics', value: '12/16', width: '75%', tone: 'amber' },
  { label: 'Neurology', value: '8/14', width: '57%', tone: 'blue' },
  { label: 'Paediatrics', value: '10/18', width: '55%', tone: 'purple' },
  { label: 'General Medicine', value: '25/28', width: '89%', tone: 'teal' }
];

const quickActions = [
  { icon: 'PT', label: 'New Patient' },
  { icon: 'AP', label: 'Book Appointment' },
  { icon: 'DX', label: 'Lab Request' },
  { icon: 'BL', label: 'Generate Invoice' },
  { icon: 'BD', label: 'Admit Patient' },
  { icon: 'EM', label: 'EMR / Notes' },
  { icon: 'AN', label: 'Reports' },
  { icon: '+', label: 'Quick Reg' }
];

const toneClass = {
  teal: 'teal',
  blue: 'blue',
  amber: 'amber',
  rose: 'rose',
  purple: 'purple'
};

const AdminDashboardPage = () => {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    api.get('/reports/analytics').then((res) => setAnalytics(res.data.data)).catch(() => setAnalytics(null));
  }, []);

  const performanceChart = {
    labels: analytics?.doctorPerformance?.map((item) => item.doctor_name) || ['Dr. Kumar', 'Dr. Nair', 'Dr. Singh'],
    datasets: [
      {
        label: 'Appointments',
        data: analytics?.doctorPerformance?.map((item) => Number(item.appointments_count)) || [34, 29, 23],
        backgroundColor: 'rgba(0, 212, 160, 0.78)',
        borderRadius: 8,
        maxBarThickness: 28
      }
    ]
  };

  const visitsChart = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'OPD',
        data: [42, 58, 51, 64, 47, 38, 29],
        backgroundColor: 'rgba(0, 212, 160, 0.75)',
        borderRadius: 8
      },
      {
        label: 'IPD',
        data: [8, 12, 10, 14, 11, 7, 5],
        backgroundColor: 'rgba(14, 165, 233, 0.45)',
        borderRadius: 8
      }
    ]
  };

  const revenueChart = {
    labels: analytics?.revenue?.map((item) =>
      new Date(item.month).toLocaleDateString('en-IN', { month: 'short' })
    ) || ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
    datasets: [
      {
        label: 'Revenue',
        data: analytics?.revenue?.map((item) => Number(item.revenue)) || [520000, 610000, 740000, 680000, 690000, 820000],
        borderColor: '#00d4a0',
        backgroundColor: 'rgba(0, 212, 160, 0.12)',
        fill: true,
        tension: 0.36
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#8896b0'
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#8896b0' },
        grid: { color: 'rgba(255,255,255,0.05)' }
      },
      y: {
        ticks: { color: '#8896b0' },
        grid: { color: 'rgba(255,255,255,0.05)' }
      }
    }
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-welcome">
        <div>
          <div className="dashboard-welcome-title">Hello,</div>
          <div className="dashboard-welcome-copy">
            Here&apos;s what&apos;s happening across Suvidha Hospital today, from occupancy and appointments to diagnostics and billing.
          </div>
        </div>
        <div className="dashboard-chip-row">
          <span className="dashboard-chip active">Live Ops</span>
          <span className="dashboard-chip">Critical Beds</span>
          <span className="dashboard-chip">Revenue</span>
        </div>
      </section>

      <section className="dashboard-stat-grid">
        <article className="dashboard-stat-card teal">
          <div className="dashboard-stat-icon teal">PT</div>
          <div className="dashboard-stat-label">Total Patients</div>
          <div className="dashboard-stat-value">{analytics?.patientStats?.total_patients || 2847}</div>
          <div className="dashboard-stat-trend up">12.4% this month</div>
        </article>
        <article className="dashboard-stat-card blue">
          <div className="dashboard-stat-icon blue">AP</div>
          <div className="dashboard-stat-label">Appointments Today</div>
          <div className="dashboard-stat-value">64</div>
          <div className="dashboard-stat-trend up">8 more than yesterday</div>
        </article>
        <article className="dashboard-stat-card amber">
          <div className="dashboard-stat-icon amber">BL</div>
          <div className="dashboard-stat-label">Revenue This Month</div>
          <div className="dashboard-stat-value">Rs 8.2L</div>
          <div className="dashboard-stat-trend up">18.7% vs last month</div>
        </article>
        <article className="dashboard-stat-card rose">
          <div className="dashboard-stat-icon rose">BD</div>
          <div className="dashboard-stat-label">Beds Occupied</div>
          <div className="dashboard-stat-value">73/96</div>
          <div className="dashboard-stat-trend down">3 discharged today</div>
        </article>
      </section>

      <section className="dashboard-quick-grid">
        {quickActions.map((item) => (
          <button key={item.label} type="button" className="dashboard-quick-card">
            <span className="dashboard-quick-icon">{item.icon}</span>
            <span className="dashboard-quick-label">{item.label}</span>
          </button>
        ))}
      </section>

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Patient Visits - Last 7 Days</div>
              <div className="dashboard-panel-subtitle">Daily OPD and IPD breakdown</div>
            </div>
          </div>
          <div className="dashboard-chart-area tall">
            <Bar data={visitsChart} options={chartOptions} />
          </div>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Today&apos;s Appointments</div>
            <div className="dashboard-panel-link">View all</div>
          </div>
          <div className="dashboard-panel-body compact">
            {appointmentsToday.map((item) => (
              <div key={`${item.time}-${item.patient}`} className="dashboard-appt-item">
                <div className="dashboard-appt-time">{item.time}</div>
                <div className={`dashboard-appt-dot ${toneClass[item.tone]}`}></div>
                <div>
                  <div className="dashboard-appt-name">{item.patient}</div>
                  <div className="dashboard-appt-copy">
                    {item.doctor} | {item.department}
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
            <div className="dashboard-panel-title">Department Occupancy</div>
          </div>
          <div className="dashboard-panel-body">
            <div className="dashboard-progress-stack">
              {occupancy.map((item) => (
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
            <div className="dashboard-panel-title">Recent Activity</div>
          </div>
          <div className="dashboard-panel-body compact">
            {activityFeed.map((item) => (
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

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Doctor Performance</div>
            <div className="dashboard-panel-subtitle">Appointments handled per consultant</div>
          </div>
          <div className="dashboard-chart-area">
            <Bar data={performanceChart} options={chartOptions} />
          </div>
        </article>
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div className="dashboard-panel-title">Revenue Trend</div>
            <div className="dashboard-panel-subtitle">Rolling 6 month billing performance</div>
          </div>
          <div className="dashboard-chart-area">
            <Line data={revenueChart} options={chartOptions} />
          </div>
        </article>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
