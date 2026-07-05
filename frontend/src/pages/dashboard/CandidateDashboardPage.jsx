import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const checks = [
  'Full-screen enforcement',
  'Tab switch detection',
  'Multiple tab detection',
  'Refresh protection',
  'Copy-paste prevention',
  'Right-click disable'
];

const CandidateDashboardPage = () => {
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [marked, setMarked] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [remaining,setRemaining]=useState(0);
  const [fullscreenBlocked,setFullscreenBlocked]=useState(false);

  const questions = exam?.questions || [];
  const currentQuestion = questions[currentIndex];
  const expectedQuestions = exam?.total_questions || 25;
  const questionGroups = useMemo(() => {
    const groupNames = [];
    const groupIndexByQuestionId = {};
    questions.forEach((question) => {
      const typeGroup = exam?.round_type === 'technical'
        ? (['MCQ', 'Multiple Select', 'True/False'].includes(question.question_type) ? 'Programming MCQs' : question.question_type)
        : 'Aptitude';
      const groupName = `${typeGroup} - ${question.subject_name || 'General'}`;
      if (!groupNames.includes(groupName)) groupNames.push(groupName);
      groupIndexByQuestionId[question.id] = groupNames.indexOf(groupName);
    });
    return { groupNames, groupIndexByQuestionId };
  }, [exam?.round_type, questions]);
  const answeredCount = useMemo(
    () => questions.filter((question) => {
      const value = answers[question.id];
      return Array.isArray(value) ? value.length > 0 : Boolean(value);
    }).length,
    [answers, questions]
  );
  const isQuestionAnswered = (question) => {
    const value = answers[question?.id];
    return Array.isArray(value) ? value.length > 0 : Boolean(value);
  };
  const currentGroupIndex = questionGroups.groupIndexByQuestionId[currentQuestion?.id] ?? 0;
  const unlockedGroupIndex = questionGroups.groupNames.findIndex((_, groupIndex) => (
    questions.some((question) => questionGroups.groupIndexByQuestionId[question.id] === groupIndex && !isQuestionAnswered(question))
  ));
  const activeUnlockedGroupIndex = unlockedGroupIndex === -1 ? questionGroups.groupNames.length - 1 : unlockedGroupIndex;
  const nextQuestion = questions[currentIndex + 1];
  const nextGroupIndex = questionGroups.groupIndexByQuestionId[nextQuestion?.id] ?? currentGroupIndex;
  const canMoveNext = !nextQuestion || nextGroupIndex <= activeUnlockedGroupIndex;
  const isLastQuestion = currentIndex === questions.length - 1;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const loadExam = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/questions/exam');
      setExam(data.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load assessment. Please contact the assessment team.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExam();
  }, []);

  const reportViolation=(type,details='')=>api.post('/questions/exam/violation',{type,details}).catch(()=>{});
  useEffect(()=>{
    if(!started)return undefined;
    const prevent=e=>e.preventDefault();
    const hidden=()=>{if(document.hidden)reportViolation('tab_switch','Assessment tab lost focus');};
    const fullscreen=()=>{if(!document.fullscreenElement){setFullscreenBlocked(true);reportViolation('fullscreen_exit','Student exited full screen');}else{setFullscreenBlocked(false);}};
    const before=e=>{e.preventDefault();e.returnValue='Assessment is in progress.';};
    const channel='BroadcastChannel' in window?new BroadcastChannel('amivel-assessment'):null;
    if(channel){channel.onmessage=()=>reportViolation('multiple_tab','Another assessment tab was detected');channel.postMessage('active');}
    document.addEventListener('visibilitychange',hidden);document.addEventListener('fullscreenchange',fullscreen);
    document.addEventListener('copy',prevent);document.addEventListener('cut',prevent);document.addEventListener('paste',prevent);document.addEventListener('contextmenu',prevent);window.addEventListener('beforeunload',before);
    return()=>{channel?.close();document.removeEventListener('visibilitychange',hidden);document.removeEventListener('fullscreenchange',fullscreen);document.removeEventListener('copy',prevent);document.removeEventListener('cut',prevent);document.removeEventListener('paste',prevent);document.removeEventListener('contextmenu',prevent);window.removeEventListener('beforeunload',before);};
  },[started]);

  useEffect(()=>{if(!started||remaining<=0)return undefined;const id=window.setInterval(()=>setRemaining(v=>Math.max(0,v-1)),1000);return()=>window.clearInterval(id);},[started,remaining>0]);
  useEffect(()=>{if(started&&remaining===0)submitExam(true);},[remaining,started]);

  const updateAnswer = (question, value, checked) => {
    setAnswers((current) => {
      if (question.question_type === 'Multiple Select') {
        const existing = current[question.id] || [];
        return {
          ...current,
          [question.id]: checked ? [...existing, value] : existing.filter((item) => item !== value)
        };
      }
      return { ...current, [question.id]: value };
    });
  };

  const submitExam = async (autoSubmit=false) => {
    setError('');
    setMessage('');

    if (!questions.length) {
      setError('Recruiter reminder: no active questions are available for this assessment.');
      return;
    }

    if (!autoSubmit && !allAnswered) {
      setError(`Please answer every uploaded question before submitting. Completed ${answeredCount} of ${questions.length}.`);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        round_type: exam.round_type || 'aptitude',
        answers: questions.map((question) => ({
          question_id: question.id,
          response: answers[question.id]
        }))
      };
      await api.post('/questions/exam/submit', payload);
      const completedType = exam.round_type === 'technical' ? 'Technical' : 'Aptitude';
      setMessage(autoSubmit?`Time ended. Successfully completed your ${completedType} assessment.`:`Successfully completed your ${completedType} assessment.`);
      setStarted(false);
      setFullscreenBlocked(false);
      if(document.fullscreenElement) await document.exitFullscreen().catch(()=>{});
      await loadExam();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderQuestionInput = (question) => {
    const options = question.options || [];
    const answer = answers[question.id];

    if (['Descriptive', 'Coding', 'JAM Topic'].includes(question.question_type)) {
      return (
        <textarea
          className="assessment-answer-textarea"
          placeholder={question.question_type === 'Coding' ? 'Write your code or approach here' : 'Type your answer here'}
          value={answer || ''}
          onChange={(event) => updateAnswer(question, event.target.value)}
        />
      );
    }

    return (
      <div className="assessment-options">
        {options.map((option) => {
          const type = question.question_type === 'Multiple Select' ? 'checkbox' : 'radio';
          const checked = type === 'checkbox' ? (answer || []).includes(option.value) : answer === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={checked ? 'selected' : ''}
              onClick={() => updateAnswer(question, option.value, true)}
            >
              <input type={type} checked={checked} readOnly />
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return <div className="dashboard-panel-card p-6">Loading assessment...</div>;
  }

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-welcome candidate">
        <div>
          <div className="dashboard-welcome-title">{exam?.round_name || 'Assessment Dashboard'}</div>
          <div className="dashboard-welcome-copy">
            Scores are sent privately to recruiters. Complete the current assessment and submit once.
          </div>
        </div>
        <div className="dashboard-chip-row">
          <span className="dashboard-chip active">{exam?.already_submitted ? 'Submitted' : 'Ready'}</span>
          <span className="dashboard-chip">{questions.length || expectedQuestions} Questions</span>
          <span className="dashboard-chip">{exam?.duration_minutes || 60} min</span>
        </div>
      </section>

      {message && <div className="notes-alert">{message}</div>}
      {error && <div className="notes-alert danger">{error}</div>}

      {exam?.already_submitted ? (
        <section className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">
                {exam.stage || (exam.awaiting_recruiter ? 'Submitted for Recruiter Review' : 'Assessment Status')}
              </div>
              <div className="notes-alert mt-2">Assessment already submitted.</div>
              <div className="dashboard-panel-subtitle">
                {exam.awaiting_recruiter
                  ? 'Your result has been sent privately to the recruiter.'
                  : `Current status: ${exam.attempt?.status || 'saved'}`}
              </div>
            </div>
            <span className="assessment-pill blue">{exam.stage || 'Submitted'}</span>
          </div>
          <div className="dashboard-panel-body">
            <div className="dashboard-mini-copy">
              {exam.next_round
                ? `${exam.next_round} will be handled offline or by recruiter action.`
                : 'Wait for recruiter action to move to the next round, reject, or hold.'}
            </div>
          </div>
        </section>
      ) : !started ? (
        <section className="dashboard-grid-two">
          <article className="dashboard-panel-card">
            <div className="dashboard-panel-head">
              <div>
                <div className="dashboard-panel-title">Assessment Format</div>
                <div className="dashboard-panel-subtitle">Recruiter-uploaded questions are loaded into this round.</div>
              </div>
              <span className="assessment-pill blue">{exam?.total_marks || 25} marks</span>
            </div>
            <div className="dashboard-panel-body">
              <div className="assessment-format-list">
                {(exam?.pattern || []).map((row) => (
                  <div key={row.subject} className="assessment-format-row">
                    <strong>{row.subject}</strong>
                    <span>{row.questions} Questions</span>
                    <span>{row.marks ? `${row.marks} Marks` : row.time}</span>
                  </div>
                ))}
                <div className="assessment-format-row total">
                  <strong>Total</strong>
                  <span>{expectedQuestions} Questions</span>
                  <span>{exam?.duration_minutes || 60} min</span>
                </div>
              </div>
              {questions.length < expectedQuestions && (
                <div className="notes-alert danger mt-4">
                  Recruiter reminder: {expectedQuestions - questions.length} question(s) are missing from this assessment format.
                </div>
              )}
              <button
                type="button"
                className="dashboard-action-button mt-4"
                onClick={async()=>{try{await document.documentElement.requestFullscreen();await api.post('/questions/exam/start').catch(()=>{});setFullscreenBlocked(false);setRemaining((exam?.duration_minutes||60)*60);setStarted(true);}catch{setError('Full screen is required to start the assessment.');reportViolation('fullscreen_denied','Full screen request was denied');}}}
                disabled={!questions.length}
              >
                Start Assessment
              </button>
            </div>
          </article>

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
        </section>
      ) : (
        <div className="assessment-live-grid">
          {fullscreenBlocked && <div className="assessment-fullscreen-lock"><div className="dashboard-modal-card p-6"><div className="dashboard-panel-title">Assessment Paused</div><p className="dashboard-panel-subtitle mt-2">Full screen is required. Your timer continues while the assessment is paused.</p><button type="button" className="dashboard-action-button mt-4" onClick={async()=>{try{await document.documentElement.requestFullscreen();setFullscreenBlocked(false);}catch{setError('Please allow full screen to continue.');}}}>Resume Full Screen</button></div></div>}
          <section className="assessment-test-shell">
            <div className="assessment-test-topbar">
              <strong>Round {exam.round_type === 'technical' ? '3' : '1'} - {exam.round_name}</strong>
              <span>{String(Math.floor(remaining/60)).padStart(2,'0')}:{String(remaining%60).padStart(2,'0')} remaining</span>
            </div>
            <div className="assessment-question">
              <span>Question {String(currentIndex + 1).padStart(2, '0')} / {String(questions.length).padStart(2, '0')}</span>
              <h2>{currentQuestion?.question_text}</h2>
              <div className="assessment-question-meta">
                {currentQuestion?.subject_name || 'General'} | {currentQuestion?.question_type} | {currentQuestion?.marks} mark(s)
              </div>
              <div className="dashboard-mini-copy mt-2">
                {questionGroups.groupNames[currentGroupIndex] || 'Current subject'}
              </div>
              {currentQuestion && renderQuestionInput(currentQuestion)}
            </div>
            <div className="assessment-test-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setMarked((current) => ({ ...current, [currentQuestion.id]: !current[currentQuestion.id] }))}
              >
                {marked[currentQuestion?.id] ? 'Marked' : 'Mark for Review'}
              </button>
              <div className="dashboard-inline-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setCurrentIndex((value) => Math.max(0, value - 1))} disabled={currentIndex === 0}>
                  Previous
                </button>
                {!isLastQuestion ? (
                  <button type="button" className="btn btn-primary" onClick={() => setCurrentIndex((value) => Math.min(questions.length - 1, value + 1))} disabled={!canMoveNext}>
                    Save and Next
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" onClick={submitExam} disabled={submitting || !allAnswered}>
                    {submitting ? 'Submitting...' : 'Submit Assessment'}
                  </button>
                )}
              </div>
            </div>
          </section>

          <aside className="assessment-security-panel">
            <h2>Question navigator</h2>
            <div className="assessment-question-grid">
              {questions.map((question, index) => (
                <button
                  key={question.id}
                  type="button"
                  className={[
                    currentIndex === index ? 'active' : '',
                    answers[question.id] ? 'answered' : '',
                    marked[question.id] ? 'marked' : ''
                  ].join(' ')}
                  disabled={questionGroups.groupIndexByQuestionId[question.id] > activeUnlockedGroupIndex}
                  onClick={() => setCurrentIndex(index)}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="dashboard-mini-copy mt-4">{answeredCount} of {questions.length} answered</div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CandidateDashboardPage;
