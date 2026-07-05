const notes = [
  ['Priya Sharma', 'Strong React fundamentals; improve SQL joins explanation.', 'Technical Interview', 'Shortlist'],
  ['Arjun Mehta', 'Good coding speed, needs cleaner edge-case handling.', 'Technical Test Review', 'Hold'],
  ['Nisha Rao', 'Excellent communication and product mindset.', 'HR Interview', 'Select']
];

const InterviewNotesPage = () => {
  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Interview Notes</div>
          <div className="dashboard-section-copy">Capture structured recruiter feedback for technical and HR interview rounds.</div>
        </div>
        <button type="button" className="dashboard-action-button">Add Feedback</button>
      </section>
      <section className="notes-grid">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head"><div className="dashboard-panel-title">Feedback Form</div></div>
          <form className="dashboard-panel-body notes-form">
            <input className="notes-form-control" placeholder="Candidate registration number" />
            <select className="notes-form-control"><option>Technical Knowledge</option><option>Problem Solving</option><option>Communication</option><option>Cultural Fit</option></select>
            <textarea className="notes-form-control notes-textarea" placeholder="Interview feedback..." />
            <button type="button" className="dashboard-action-button">Save Feedback</button>
          </form>
        </article>
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head"><div className="dashboard-panel-title">Recent Notes</div></div>
          <div className="dashboard-panel-body notes-timeline">
            {notes.map((note) => (
              <article key={note[0]} className="note-card">
                <div className="note-card-title">{note[0]}</div>
                <div className="note-card-meta">{note[2]}</div>
                <div className="note-card-body">{note[1]}</div>
                <span className="assessment-pill blue">{note[3]}</span>
              </article>
            ))}
          </div>
        </article>
      </section>
    </div>
  );
};

export default InterviewNotesPage;
