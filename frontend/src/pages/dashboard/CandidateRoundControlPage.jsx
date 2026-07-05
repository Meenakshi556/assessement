import { useEffect, useState } from 'react';
import api from '../../services/api';

const rounds = ['All', 'Aptitude and Reasoning', 'Offline JAM Round', 'Technical Assessment', 'Technical Interview', 'HR Interview'];
const roundLabels = { 'Aptitude and Reasoning': 'Aptitude', 'Offline JAM Round': 'JAM', 'Technical Assessment': 'Technical' };
const actions = [{ action: 'move_next', label: 'Move to Next Round' }, { action: 'bypass_round', label: 'Bypass' }, { action: 'reject', label: 'Reject' }, { action: 'hold', label: 'Hold' }];
const statusLabel = value => ({ submitted: 'Review Pending', moved_next_round: 'Moved to Next Round', bypassed_to_next_round: 'Bypassed', offline_jam_pending: 'JAM Pending', interview_pending: 'Interview Pending', rejected: 'Rejected', on_hold: 'On Hold' }[value] || value);
const exportOptions = [
  { value: 'all', label: 'Stage-wise all sheets', filename: 'candidate-stage-wise-selection-report.xlsx' },
  { value: 'aptitude', label: 'Aptitude selected', filename: 'aptitude-selected-students.xlsx' },
  { value: 'jam', label: 'JAM selected', filename: 'jam-selected-students.xlsx' },
  { value: 'technical', label: 'Technical selected', filename: 'technical-selected-students.xlsx' },
  { value: 'technical_interview', label: 'Technical interview selected', filename: 'technical-interview-selected-students.xlsx' },
  { value: 'hr_interview', label: 'HR round selected', filename: 'hr-interview-selected-students.xlsx' }
];
const formatAnswer = (answer, options = []) => {
  const values = Array.isArray(answer) ? answer : answer ? [answer] : [];
  if (!values.length) return '-';
  return values.map(value => options.find(option => String(option.value) === String(value))?.label || value).join(', ');
};

const CandidateRoundControlPage = () => {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [round, setRound] = useState('All');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [performanceCandidate, setPerformanceCandidate] = useState(null);
  const [exportSheet, setExportSheet] = useState('all');

  const load = async () => {
    setLoading(true);
    try { const { data } = await api.get('/questions/attempts', { params: { search } }); setRows(data.data); }
    catch (err) { setError(err?.response?.data?.message || 'Unable to load submitted students.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { const id = window.setTimeout(load, 250); return () => window.clearTimeout(id); }, [search]);

  const update = async (candidate, action) => {
    const needsReason = ['bypass_round', 'reject', 'hold'].includes(action);
    const reason = needsReason ? window.prompt(`Reason for ${action.replaceAll('_', ' ')}`, '') : '';
    if (needsReason && reason === null) return;
    try { await api.post(`/questions/attempts/${candidate.id}/action`, { action, reason }); setMessage(`${candidate.candidate_name} updated.`); await load(); }
    catch (err) { setError(err?.response?.data?.message || 'Unable to update candidate.'); }
  };
  const visible = round === 'All' ? rows : rows.filter(item => item.round_name === round);
  const exportRoundDecisionReport = async () => {
    try {
      const option = exportOptions.find(item => item.value === exportSheet) || exportOptions[0];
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

  return <div className="dashboard-page-stack">
    {message && <div className="notes-alert">{message}</div>}{error && <div className="notes-alert danger">{error}</div>}
    <section className="dashboard-panel-card">
      <div className="dashboard-panel-head">
        <div><div className="dashboard-panel-title">Candidate Round Control</div><div className="dashboard-panel-subtitle">Submitted students from your assigned drives. Scores are visible only to recruiters.</div></div>
        <div className="dashboard-inline-actions"><select className="dashboard-form-control" value={exportSheet} onChange={e => setExportSheet(e.target.value)}>{exportOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select><button type="button" className="dashboard-secondary-button" onClick={exportRoundDecisionReport}>Download Excel</button><div className="dashboard-search inline"><span>SR</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or register number" /></div></div>
      </div>
      <div className="dashboard-panel-body compact"><div className="dashboard-inline-actions round-filter-scroll">{rounds.map(item => <button key={item} type="button" className={round === item ? 'dashboard-action-button' : 'dashboard-secondary-button'} onClick={() => setRound(item)}>{roundLabels[item] || item}</button>)}</div></div>
      <div className="dashboard-table-wrap"><table className="dashboard-table"><thead><tr><th>Candidate</th><th>Register Number</th><th>College</th><th>Current Round</th><th>Score</th><th>Performance</th><th>Status</th><th>Recruiter Actions</th></tr></thead>
        <tbody>{visible.map(candidate => <tr key={candidate.id}><td className="dashboard-table-main">{candidate.candidate_name}</td><td>{candidate.registration_number}</td><td>{candidate.college_name}</td><td>{candidate.round_name}</td><td>{candidate.score ?? '-'}</td><td><button type="button" className="assessment-view-button" onClick={() => setPerformanceCandidate(candidate)}>{candidate.correct_count ?? 0}/{candidate.total_questions ?? 0} Correct</button></td><td><span className="dashboard-badge blue">{statusLabel(candidate.status)}</span></td><td><div className="dashboard-inline-actions">{actions.map(item => <button key={item.action} type="button" className={item.action === 'move_next' ? 'assessment-view-button' : 'assessment-pending-button'} onClick={() => update(candidate, item.action)}>{item.label}</button>)}</div></td></tr>)}
        {!visible.length && <tr><td colSpan="8">{loading ? 'Loading submitted assessments...' : 'No submitted assessments found for this round.'}</td></tr>}</tbody>
      </table></div>
    </section>
    {performanceCandidate && <div className="dashboard-modal-backdrop"><div className="dashboard-modal-card wide"><div className="dashboard-modal-head"><div><div className="dashboard-panel-title">{performanceCandidate.candidate_name} Performance</div><div className="dashboard-panel-subtitle">{performanceCandidate.round_name} | Score {performanceCandidate.score ?? 0} | {performanceCandidate.correct_count ?? 0} correct out of {performanceCandidate.total_questions ?? 0}</div></div><button className="dashboard-modal-close" type="button" onClick={() => setPerformanceCandidate(null)}>X</button></div><div className="dashboard-table-wrap performance-table-wrap"><table className="dashboard-table"><thead><tr><th>Question</th><th>Student Answer</th><th>Correct Answer</th><th>Result</th><th>Marks</th></tr></thead><tbody>{(performanceCandidate.answers || []).map((answer, index) => <tr key={`${answer.question_id}-${index}`}><td className="dashboard-table-main">{answer.question_text}<span className="dashboard-table-sub"> {answer.subject_name || 'General'} | {answer.question_type}</span></td><td>{formatAnswer(answer.response, answer.options)}</td><td>{formatAnswer(answer.correct_answer, answer.options)}</td><td><span className={`dashboard-badge ${answer.is_correct ? 'green' : 'red'}`}>{answer.is_correct ? 'Correct' : 'Wrong'}</span></td><td>{answer.score_awarded}/{answer.marks}</td></tr>)}{!(performanceCandidate.answers || []).length && <tr><td colSpan="5">No question-level answers are available for this round.</td></tr>}</tbody></table></div></div></div>}
  </div>;
};
export default CandidateRoundControlPage;
