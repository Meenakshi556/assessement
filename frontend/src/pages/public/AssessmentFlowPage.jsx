const checks = [
  'Full-screen enforcement',
  'Tab switch detection',
  'Multiple tab detection',
  'Refresh protection',
  'Copy-paste prevention',
  'Right-click disable',
  'Activity and violation logs'
];

const BookassessmentPage = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="assessment-section-head">
        <p className="assessment-kicker">Assessment flow</p>
        <h1 className="text-3xl font-bold text-slate-950">Secure candidate assessment workspace</h1>
        <p className="mt-2 max-w-3xl text-slate-600">
          Students move through aptitude, JAM, technical test, technical interview, and HR interview
          with admin approvals between stages and audit trails for every action.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="assessment-test-shell">
          <div className="assessment-test-topbar">
            <strong>Round 1 - Aptitude and Reasoning</strong>
            <span>42:18 remaining</span>
          </div>
          <div className="assessment-question">
            <span>Question 08 / 30</span>
            <h2>If a train covers 240 km in 3 hours, what is the average speed?</h2>
            <div className="assessment-options">
              <button>70 km/h</button>
              <button className="selected">80 km/h</button>
              <button>90 km/h</button>
              <button>100 km/h</button>
            </div>
          </div>
          <div className="assessment-test-footer">
            <button className="btn btn-secondary">Mark for Review</button>
            <button className="btn btn-primary">Save and Next</button>
          </div>
        </section>

        <aside className="assessment-security-panel">
          <h2>Integrity controls</h2>
          <div className="assessment-module-list">
            {checks.map((check) => (
              <div key={check} className="assessment-module-item">
                <span>OK</span>
                {check}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default BookassessmentPage;
