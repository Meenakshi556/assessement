const studentexportPage = () => {
  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Offer Letter</div>
          <div className="dashboard-section-copy">Final selection and offer letter access will appear here after HR approval.</div>
        </div>
      </section>
      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div>
            <div className="dashboard-panel-title">Selection Status</div>
            <div className="dashboard-panel-subtitle">AmivelTech Graduate Engineer Trainee</div>
          </div>
          <span className="assessment-pill blue">Awaiting HR Round</span>
        </div>
        <div className="dashboard-panel-body">
          <p className="dashboard-mini-copy">Complete all rounds to unlock the final offer letter download.</p>
          <button type="button" className="dashboard-secondary-button mt-4">Download unavailable</button>
        </div>
      </section>
    </div>
  );
};

export default studentexportPage;
