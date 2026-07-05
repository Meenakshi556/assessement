import { Link } from 'react-router-dom';
import logo from '../../images/logo.png';

const platformStats = [
  { value: '18k+', label: 'Candidates assessed' },
  { value: '96%', label: 'Auto-evaluated submissions' },
  { value: '5', label: 'Configurable hiring rounds' },
  { value: '24/7', label: 'Secure drive monitoring' }
];

const rounds = [
  ['01', 'Aptitude', 'Quant, logical, and verbal sections with timer, random questions, and negative marking.'],
  ['02', 'JAM', 'Audio or video responses with topic banks, manual review, hold, pass, fail, and bypass controls.'],
  ['03', 'Technical Test', 'MCQ, coding, and subjective questions across Java, Python, SQL, React, Node, DSA, and more.'],
  ['04', 'Technical Interview', 'Scheduling, meeting links, feedback rubrics, and interviewer scoring.'],
  ['05', 'HR Interview', 'Communication, leadership, cultural fit, and final selection workflows.']
];

const modules = [
  'College access control',
  'Question bank imports',
  'Anti-cheating violation logs',
  'Weighted final ranking',
  'PDF, Excel, CSV reports'
];

const HomePage = () => {
  return (
    <main className="assessment-site">
      <section className="assessment-hero">
        <div className="assessment-hero-copy">
          <img src={logo} alt="AmivelTech" className="assessment-hero-logo" />
          <p className="assessment-kicker assessment-hero-kicker">Professional assessment system for campus hiring</p>
          <h1 className="assessment-hero-title">AmivelTech Hiring Assessment Platform</h1>
          <p className="assessment-hero-text">
            A secure recruitment operating system for registering students, running multi-round assessments,
            monitoring integrity, evaluating performance, and selecting candidates with clean admin control.
          </p>
          <div className="assessment-actions">
            <Link to="/register" className="btn btn-primary">Register Candidate</Link>
            <Link to="/assessment-flow" className="btn btn-secondary">View Assessment Flow</Link>
          </div>
        </div>

        <div className="assessment-command-panel" aria-label="Assessment command preview">
          <div className="assessment-panel-head">
            <span>Live Drive</span>
            <strong>AmivelTech Graduate Engineer Trainee</strong>
          </div>
          <div className="assessment-metric-grid">
            {platformStats.map((item) => (
              <div key={item.label} className="assessment-metric">
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="assessment-section">
        <div className="assessment-section-head">
          <p className="assessment-kicker">Round engine</p>
          <h2>Every hiring stage controlled from one place</h2>
        </div>
        <div className="assessment-round-grid">
          {rounds.map(([step, title, copy]) => (
            <article key={title} className="assessment-round-card">
              <span>{step}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="assessment-section assessment-split">
        <div>
          <p className="assessment-kicker">Admin controlled</p>
          <h2>Built for recruiters, colleges, students, and super admins</h2>
          <p>
            Role-based dashboards keep each user in their lane: recruiters manage only their drives,
            coordinators see their college, students track their current round, and admins control the full platform.
          </p>
        </div>
        <div className="assessment-module-list">
          {modules.map((module) => (
            <div key={module} className="assessment-module-item">
              <span>OK</span>
              {module}
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};

export default HomePage;
