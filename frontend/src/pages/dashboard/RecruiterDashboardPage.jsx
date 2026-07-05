import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const actionButtons = [
  { label: 'Move to Next Round', action: 'move_next' },
  { label: 'Bypass Round', action: 'bypass_round' },
  { label: 'Reject', action: 'reject' },
  { label: 'Hold', action: 'hold' }
];

const recruiterTools = [
  'Create Hiring Drive',
  'Create Assessment',
  'Manage Question Bank',
  'Assign Questions to Rounds',
  'Schedule Interview',
  'Record Feedback'
];

const exportOptions = [
  { value: 'all', label: 'Stage-wise all sheets', filename: 'candidate-stage-wise-selection-report.xlsx' },
  { value: 'aptitude', label: 'Aptitude selected', filename: 'aptitude-selected-students.xlsx' },
  { value: 'jam', label: 'JAM selected', filename: 'jam-selected-students.xlsx' },
  { value: 'technical', label: 'Technical selected', filename: 'technical-selected-students.xlsx' },
  { value: 'technical_interview', label: 'Technical interview selected', filename: 'technical-interview-selected-students.xlsx' },
  { value: 'hr_interview', label: 'HR round selected', filename: 'hr-interview-selected-students.xlsx' }
];

const statusLabel = (status) => ({
  submitted: 'Review Pending',
  moved_next_round: 'Moved to Next Round',
  bypassed_to_next_round: 'Bypassed',
  offline_jam_pending: 'Offline JAM Pending',
  rejected: 'Rejected',
  on_hold: 'On Hold'
}[status] || status || 'Ready for Action');

const formatAnswer = (answer, options = []) => {
  const values = Array.isArray(answer) ? answer : answer ? [answer] : [];
  if (!values.length) return '-';
  return values.map((value) => options.find((option) => String(option.value) === String(value))?.label || value).join(', ');
};

const actionLabel = (roundName, action) => {
  if (roundName === 'Aptitude and Reasoning' && action === 'move_next') return 'Move to JAM';
  if (roundName === 'Aptitude and Reasoning' && action === 'bypass_round') return 'Bypass JAM';
  if (roundName === 'Offline JAM Round' && action === 'move_next') return 'Complete JAM';
  if (roundName === 'Offline JAM Round' && action === 'bypass_round') return 'Bypass JAM';
  if (roundName === 'Technical Assessment' && action === 'move_next') return 'Select';
  return actionButtons.find((button) => button.action === action)?.label || action;
};

const RecruiterDashboardPage = () => {
  const [attempts, setAttempts] = useState([]);
  const [coverage, setCoverage] = useState({ aptitude: [], technical: [] });
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [drives,setDrives]=useState([]); const [driveOpen,setDriveOpen]=useState(false);
  const [driveForm,setDriveForm]=useState({drive_title:'',college_name:'',location:'',drive_datetime:'',assessment_type:'aptitude',visibility_status:'hidden',company_name:'AmivelTech',job_role:'Campus Hire',number_of_rounds:3,status:'active',manage_actions:['view','edit']});
  const [performanceCandidate, setPerformanceCandidate] = useState(null);
  const [exportSheet, setExportSheet] = useState('all');

  const loadAttempts = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/questions/attempts', { params: { search } });
      setAttempts(data.data);
    } catch (err) {
      setAttempts([]);
      setError(err?.response?.data?.message || 'Unable to load submitted assessments.');
    } finally {
      setLoading(false);
    }
  };

  const loadCoverage = async () => {
    try {
      const { data } = await api.get('/questions/coverage');
      setCoverage(data.data);
    } catch (err) {
      setCoverage({ aptitude: [], technical: [] });
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(loadAttempts, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    loadCoverage();
    api.get('/drives').then(({data})=>setDrives(data.data)).catch(()=>setDrives([]));
  }, []);

  const createDrive=async(e)=>{e.preventDefault();try{await api.post('/drives',driveForm);setMessage('Hiring drive created and assigned to you.');setDriveOpen(false);const {data}=await api.get('/drives');setDrives(data.data);}catch(err){setError(err?.response?.data?.message||'Unable to create drive.');}};

  const stats = useMemo(() => {
    const source = attempts;
    return {
      submitted: source.filter((item) => item.status === 'submitted').length,
      moved: source.filter((item) => item.status === 'moved_next_round' || item.status === 'bypassed_to_next_round').length,
      held: source.filter((item) => item.status === 'on_hold').length,
      rejected: source.filter((item) => item.status === 'rejected').length
    };
  }, [attempts]);

  const actOnCandidate = async (candidate, action) => {
    setMessage('');
    setError('');
    const needsReason = ['bypass_round', 'reject', 'hold'].includes(action);
    const reason = needsReason
      ? window.prompt(`Reason for ${actionLabel(candidate.round_name, action)}`, action === 'bypass_round' ? 'Recruiter approved JAM bypass' : '')
      : '';

    if (needsReason && reason === null) return;

    try {
      await api.post(`/questions/attempts/${candidate.id}/action`, { action, reason });
      setMessage(`${candidate.candidate_name} updated successfully.`);
      await loadAttempts();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save recruiter action.');
    }
  };

  const exportRoundDecisionReport = async () => {
    try {
      const option = exportOptions.find((item) => item.value === exportSheet) || exportOptions[0];
      const params = option.value === 'all' ? {} : { sheet: option.value };
      const { data } = await api.get('/questions/round-decisions/export', { params, responseType: 'blob' });
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = option.filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to export stage-wise Excel sheets.');
    }
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Recruiter Progression Control</div>
          <div className="dashboard-section-copy">
            Search students, review submitted scores privately, and move, bypass, reject, or hold candidates.
          </div>
        </div>
        <div className="dashboard-inline-actions">
          <select className="dashboard-form-control" value={exportSheet} onChange={(event) => setExportSheet(event.target.value)}>
            {exportOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <button type="button" className="dashboard-secondary-button" onClick={exportRoundDecisionReport}>Download Excel</button>
          <button type="button" className="dashboard-action-button" onClick={()=>setDriveOpen(true)}>Create Hiring Drive</button>
        </div>
      </section>

      {message && <div className="notes-alert">{message}</div>}
      {error && <div className="notes-alert danger">{error}</div>}

      <section className="assessment-stat-grid">
        {[
          ['Review Pending', stats.submitted, 'RP'],
          ['Moved/Bypassed', stats.moved, 'NX'],
          ['On Hold', stats.held, 'HD'],
          ['Rejected', stats.rejected, 'RJ']
        ].map(([label, value, icon]) => (
          <article key={label} className="assessment-stat-card blue">
            <div className="assessment-stat-icon blue">{icon}</div>
            <div className="assessment-stat-label">{label}</div>
            <div className="assessment-stat-value">{value}</div>
          </article>
        ))}
      </section>
      <section className="dashboard-panel-card"><div className="dashboard-panel-head"><div><div className="dashboard-panel-title">Assigned Hiring Drives</div><div className="dashboard-panel-subtitle">Only drives assigned to your recruiter account are shown.</div></div></div><div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Drive</th><th>College</th><th>Schedule</th><th>Assessment</th><th>Visibility</th></tr></thead><tbody>{drives.map(d=><tr key={d.id}><td>{d.drive_title}</td><td>{d.college_name}</td><td>{d.drive_datetime?new Date(d.drive_datetime).toLocaleString():'-'}</td><td>{d.assessment_type}</td><td>{d.visibility_status}</td></tr>)}{!drives.length&&<tr><td colSpan="5">No assigned drives.</td></tr>}</tbody></table></div></section>

      <section className="dashboard-quick-grid">
        {recruiterTools.map((tool) => (
          <button key={tool} type="button" className="dashboard-quick-card" onClick={() => setMessage(`${tool} selected.`)}>
            <span className="dashboard-quick-icon">{tool.slice(0, 2).toUpperCase()}</span>
            <span className="dashboard-quick-label">{tool}</span>
          </button>
        ))}
      </section>

      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div>
            <div className="dashboard-panel-title">Candidate Round Control</div>
            <div className="dashboard-panel-subtitle">Aptitude submissions go to recruiter review. JAM can be bypassed to technical assessment.</div>
          </div>
          <div className="dashboard-search inline">
            <span>SR</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search student, ID, college, round"
            />
          </div>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Candidate</th><th>Register Number</th>
                <th>College</th>
                <th>Current Round</th>
                <th>Score</th>
                <th>Performance</th>
                <th>Status</th>
                <th>Recruiter Actions</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((candidate) => {
                return (
                  <tr key={candidate.id}>
                    <td className="dashboard-table-main">
                      {candidate.candidate_name}
                      <span className="dashboard-table-sub"> {candidate.registration_number}</span>
                    </td>
                    <td>{candidate.registration_number}</td>
                    <td>{candidate.college_name}</td>
                    <td>{candidate.round_name}</td>
                    <td>{candidate.score ?? '-'}</td>
                    <td>
                      <button type="button" className="assessment-view-button" onClick={() => setPerformanceCandidate(candidate)}>
                        {candidate.correct_count ?? 0}/{candidate.total_questions ?? 0} Correct
                      </button>
                    </td>
                    <td><span className="dashboard-badge blue">{statusLabel(candidate.status)}</span></td>
                    <td>
                      <div className="dashboard-inline-actions">
                        {actionButtons.map((button) => (
                          <button
                            key={button.action}
                            type="button"
                            className={button.action === 'move_next' ? 'assessment-view-button' : 'assessment-pending-button'}
                            onClick={() => actOnCandidate(candidate, button.action)}
                            title={actionLabel(candidate.round_name, button.action)}
                          >
                            {actionLabel(candidate.round_name, button.action)}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!attempts.length && (
                <tr><td colSpan="8">{loading ? 'Loading submitted assessments...' : 'No submitted assessments found.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {performanceCandidate && (
        <div className="dashboard-modal-backdrop">
          <div className="dashboard-modal-card wide">
            <div className="dashboard-modal-head">
              <div>
                <div className="dashboard-panel-title">{performanceCandidate.candidate_name} Performance</div>
                <div className="dashboard-panel-subtitle">
                  {performanceCandidate.round_name} | Score {performanceCandidate.score ?? 0} | {performanceCandidate.correct_count ?? 0} correct out of {performanceCandidate.total_questions ?? 0}
                </div>
              </div>
              <button className="dashboard-modal-close" type="button" onClick={() => setPerformanceCandidate(null)}>X</button>
            </div>
            <div className="dashboard-table-wrap performance-table-wrap">
              <table className="dashboard-table">
                <thead><tr><th>Question</th><th>Student Answer</th><th>Correct Answer</th><th>Result</th><th>Marks</th></tr></thead>
                <tbody>
                  {(performanceCandidate.answers || []).map((answer, index) => (
                    <tr key={`${answer.question_id}-${index}`}>
                      <td className="dashboard-table-main">{answer.question_text}<span className="dashboard-table-sub"> {answer.subject_name || 'General'} | {answer.question_type}</span></td>
                      <td>{formatAnswer(answer.response, answer.options)}</td>
                      <td>{formatAnswer(answer.correct_answer, answer.options)}</td>
                      <td><span className={`dashboard-badge ${answer.is_correct ? 'green' : 'red'}`}>{answer.is_correct ? 'Correct' : 'Wrong'}</span></td>
                      <td>{answer.score_awarded}/{answer.marks}</td>
                    </tr>
                  ))}
                  {!(performanceCandidate.answers || []).length && <tr><td colSpan="5">No question-level answers are available for this round.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
      {driveOpen&&<div className="dashboard-modal-backdrop"><div className="dashboard-modal-card"><div className="dashboard-modal-head"><div className="dashboard-panel-title">Create Hiring Drive</div><button className="dashboard-modal-close" onClick={()=>setDriveOpen(false)}>X</button></div><form className="dashboard-modal-form" onSubmit={createDrive}><div className="dashboard-modal-grid">{[['drive_title','Drive Title'],['college_name','College Name'],['location','Location'],['drive_datetime','Date and Time'],['company_name','Company Name'],['job_role','Job Role']].map(([key,label])=><label key={key} className="dashboard-field-stack"><span className="dashboard-form-label">{label}</span><input required type={key==='drive_datetime'?'datetime-local':'text'} className="dashboard-form-control" value={driveForm[key]} onChange={e=>setDriveForm(f=>({...f,[key]:e.target.value}))}/></label>)}<label className="dashboard-field-stack"><span className="dashboard-form-label">Assessment Type</span><select className="dashboard-form-control" value={driveForm.assessment_type} onChange={e=>setDriveForm(f=>({...f,assessment_type:e.target.value}))}><option value="aptitude">Aptitude</option><option value="technical">Technical</option><option value="both">Both</option></select></label><label className="dashboard-field-stack"><span className="dashboard-form-label">Publish / Hide</span><select className="dashboard-form-control" value={driveForm.visibility_status} onChange={e=>setDriveForm(f=>({...f,visibility_status:e.target.value}))}><option value="hidden">Hidden</option><option value="published">Published</option></select></label></div><div className="dashboard-modal-actions"><button type="button" className="dashboard-secondary-button" onClick={()=>setDriveOpen(false)}>Cancel</button><button className="dashboard-action-button">Create Drive</button></div></form></div></div>}

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Assessment Requirements</div>
              <div className="dashboard-panel-subtitle">Recruiters should upload every question before opening a round.</div>
            </div>
          </div>
          <div className="dashboard-panel-body">
            <div className="assessment-format-list">
              <div className="assessment-format-row total"><strong>Aptitude Total</strong><span>25 Questions</span><span>25 Marks</span></div>
              {(coverage.aptitude.length ? coverage.aptitude : [
                { section: 'Quantitative Aptitude', required: 10, available: 0, missing: 10 },
                { section: 'Logical Reasoning', required: 8, available: 0, missing: 8 },
                { section: 'Verbal Ability', required: 7, available: 0, missing: 7 }
              ]).map((row) => (
                <div key={row.section} className={`assessment-format-row ${row.missing ? 'missing' : ''}`}>
                  <strong>{row.section}</strong>
                  <span>{row.required} Required</span>
                  <span>{row.missing ? `${row.missing} Missing` : 'Ready'}</span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Technical Test Format</div>
              <div className="dashboard-panel-subtitle">Students enter this round after JAM is completed or bypassed.</div>
            </div>
          </div>
          <div className="dashboard-panel-body">
            <div className="assessment-format-list">
              {(coverage.technical.length ? coverage.technical : [
                { section: 'Technical MCQs', required: 20, available: 0, missing: 20 },
                { section: 'Coding Problems', required: 2, available: 0, missing: 2 },
                { section: 'Subjective Questions', required: 3, available: 0, missing: 3 }
              ]).map((row) => (
                <div key={row.section} className={`assessment-format-row ${row.missing ? 'missing' : ''}`}>
                  <strong>{row.section}</strong>
                  <span>{row.required} Required</span>
                  <span>{row.missing ? `${row.missing} Missing` : 'Ready'}</span>
                </div>
              ))}
              <div className="assessment-format-row total"><strong>Total</strong><span>25 Questions</span><span>60 min</span></div>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
};

export default RecruiterDashboardPage;
