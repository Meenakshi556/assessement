import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const supportedTypes = ['MCQ', 'Multiple Select', 'True/False', 'Descriptive', 'Coding', 'JAM Topic'];
const difficulties = ['easy', 'medium', 'hard'];


const blankForm = {
  category_name: 'Aptitude and Reasoning',
  subject_name: 'Quantitative Aptitude',
  exam_type: 'Aptitude',
  question_type: 'MCQ',
  difficulty: 'medium',
  question_text: '',
  options_text: 'A) Option one\nB) Option two\nC) Option three\nD) Option four',
  correct_answer: 'A',
  marks: 1,
  negative_marks: 0,
  is_active: true
};

const parseOptions = (text, type) => {
  if (type === 'True/False') {
    return [
      { label: 'True', value: 'True' },
      { label: 'False', value: 'False' }
    ];
  }

  if (['Descriptive', 'Coding', 'JAM Topic'].includes(type)) return [];

  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const match = line.match(/^([A-Z0-9]+)[).:-]\s*(.+)$/i);
      const value = match ? match[1].toUpperCase() : String.fromCharCode(65 + index);
      const label = match ? match[2] : line;
      return { value, label };
    });
};

const formatOptions = (options = []) => options.map((option) => `${option.value}) ${option.label}`).join('\n');

const QuestionBankPage = () => {
  const [questions, setQuestions] = useState([]);
  const [search, setSearch] = useState('');
  const [examFilter, setExamFilter] = useState('All');
  const [form, setForm] = useState(blankForm);
  const [editing, setEditing] = useState(null);
  const [importText, setImportText] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const activeCount = useMemo(() => questions.filter((question) => question.is_active).length, [questions]);

  const loadQuestions = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/questions', { params: { search } });
      setQuestions(data.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to load questions.');
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, [search]);

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const buildPayload = () => ({
    category_name: form.category_name,
    subject_name: form.subject_name,
    exam_type: form.exam_type,
    question_type: form.question_type,
    difficulty: form.difficulty,
    question_text: form.question_text,
    options: parseOptions(form.options_text, form.question_type),
    correct_answer: ['Multiple Select'].includes(form.question_type)
      ? form.correct_answer.split(',').map((item) => item.trim()).filter(Boolean)
      : form.correct_answer.trim(),
    marks: Number(form.marks),
    negative_marks: Number(form.negative_marks),
    is_active: Boolean(form.is_active)
  });

  const saveQuestion = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      const payload = buildPayload();
      if (editing) {
        await api.put(`/questions/${editing.id}`, payload);
        setMessage('Question updated.');
      } else {
        await api.post('/questions', payload);
        setMessage('Question added.');
      }
      setEditing(null);
      setForm(blankForm);
      await loadQuestions();
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to save question.');
    }
  };

  const editQuestion = (question) => {
    setEditing(question);
    setForm({
      category_name: question.category_name || 'Aptitude and Reasoning',
      subject_name: question.subject_name || 'General Aptitude',
      exam_type: question.exam_type || 'Aptitude',
      question_type: question.question_type,
      difficulty: question.difficulty,
      question_text: question.question_text,
      options_text: formatOptions(question.options || []),
      correct_answer: Array.isArray(question.correct_answer) ? question.correct_answer.join(',') : (question.correct_answer || ''),
      marks: question.marks,
      negative_marks: question.negative_marks,
      is_active: question.is_active
    });
  };

  const deleteQuestion = async (question) => {
    if (!window.confirm(`Delete question ${question.id}?`)) return;
    await api.delete(`/questions/${question.id}`);
    setMessage('Question deleted.');
    await loadQuestions();
  };

  const importQuestions = async () => {
    setMessage('');
    setError('');
    try {
      const parsed = JSON.parse(importText);
      const questionsToImport = Array.isArray(parsed) ? parsed : parsed.questions;
      await api.post('/questions/import', { questions: questionsToImport });
      setImportText('');
      setMessage(`${questionsToImport.length} questions imported.`);
      await loadQuestions();
    } catch (err) {
      setError(err?.response?.data?.message || 'Import failed. Paste a valid JSON array of questions.');
    }
  };
  const filteredQuestions = questions.filter((question) => {
  if (examFilter === 'All') return true;
  return question.exam_type === examFilter;
});

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Question Bank</div>
          <div className="dashboard-section-copy">Add live exam questions. Active questions appear in the student assessment.</div>
        </div>
      </section>

      {message && <div className="notes-alert">{message}</div>}
      {error && <div className="notes-alert">{error}</div>}

      <section className="assessment-stat-grid">
        {[
          ['Question Types', supportedTypes.length, 'QT'],
          ['Total Questions', questions.length, 'QB'],
          ['Active Questions', activeCount, 'ON'],
          ['Exam Limit', '25', 'EX']
        ].map(([label, value, icon]) => (
          <article key={label} className="assessment-stat-card blue">
            <div className="assessment-stat-icon blue">{icon}</div>
            <div className="assessment-stat-label">{label}</div>
            <div className="assessment-stat-value">{value}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid-two">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">{editing ? 'Edit Question' : 'Add Question'}</div>
              <div className="dashboard-panel-subtitle">MCQ answers use option values like A, B, C, D.</div>
            </div>
          </div>
          <form className="dashboard-panel-body notes-form" onSubmit={saveQuestion}>
            <div className="grid gap-3 md:grid-cols-2">
              <select
  className="notes-form-control"
  value={form.exam_type}
  onChange={(event) => updateForm('exam_type', event.target.value)}
>
  <option value="Aptitude">Aptitude</option>
  <option value="Technical">Technical</option>
</select>
              <input className="notes-form-control" placeholder="Category" value={form.category_name} onChange={(event) => updateForm('category_name', event.target.value)} />
              <input className="notes-form-control" placeholder="Subject / skill" value={form.subject_name} onChange={(event) => updateForm('subject_name', event.target.value)} />
              <select className="notes-form-control" value={form.question_type} onChange={(event) => updateForm('question_type', event.target.value)}>
                {supportedTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
              <select className="notes-form-control" value={form.difficulty} onChange={(event) => updateForm('difficulty', event.target.value)}>
                {difficulties.map((difficulty) => <option key={difficulty}>{difficulty}</option>)}
              </select>
            </div>
            <textarea className="notes-form-control notes-textarea" placeholder="Question text" required value={form.question_text} onChange={(event) => updateForm('question_text', event.target.value)} />
            <textarea className="notes-form-control notes-textarea" placeholder="Options, one per line: A) Answer" value={form.options_text} onChange={(event) => updateForm('options_text', event.target.value)} />
            <div className="grid gap-3 md:grid-cols-3">
              <input className="notes-form-control" placeholder="Correct answer" value={form.correct_answer} onChange={(event) => updateForm('correct_answer', event.target.value)} />
              <input className="notes-form-control" type="number" min="0" step="0.5" placeholder="Marks" value={form.marks} onChange={(event) => updateForm('marks', event.target.value)} />
              <input className="notes-form-control" type="number" min="0" step="0.25" placeholder="Negative marks" value={form.negative_marks} onChange={(event) => updateForm('negative_marks', event.target.value)} />
            </div>
            <label className="assessment-module-item">
              <input type="checkbox" checked={form.is_active} onChange={(event) => updateForm('is_active', event.target.checked)} />
              <span>Active in student exam</span>
            </label>
            <div className="dashboard-inline-actions">
              <button type="submit" className="dashboard-action-button">{editing ? 'Update Question' : 'Save Question'}</button>
              {editing && <button type="button" className="dashboard-secondary-button" onClick={() => { setEditing(null); setForm(blankForm); }}>Cancel Edit</button>}
            </div>
          </form>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Import Questions</div>
              <div className="dashboard-panel-subtitle">Paste a JSON array and import in one click. Set exam_type to Aptitude or Technical; students receive only the type for their current round.</div>
            </div>
          </div>
          <div className="dashboard-panel-body notes-form">
            <textarea
              className="notes-form-control notes-textarea"
              placeholder='[{"exam_type":"Technical","category_name":"Technical","subject_name":"SQL","question_type":"MCQ","difficulty":"medium","question_text":"What does SELECT return?","options":[{"label":"Rows","value":"A"},{"label":"Tables","value":"B"}],"correct_answer":"A","marks":1,"negative_marks":0,"is_active":true}]'
              value={importText}
              onChange={(event) => setImportText(event.target.value)}
            />
            <button type="button" className="dashboard-action-button" onClick={importQuestions}>Import Questions</button>
          </div>
        </article>
      </section>

      {/* <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-search inline"><span>SR</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search question, subject, category" /></div>
        </div> */}
        <section className="dashboard-panel-card">
  <div className="dashboard-panel-head">
    <div
      className="dashboard-search inline"
      style={{ display: 'flex', gap: '10px', alignItems: 'center' }}
    >
      <span>SR</span>

      <input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search question, subject, category"
      />

      <select
        className="notes-form-control"
        value={examFilter}
        onChange={(e) => setExamFilter(e.target.value)}
      >
        <option value="All">All Exams</option>
        <option value="Aptitude">Aptitude</option>
        <option value="Technical">Technical</option>
      </select>
    </div>
  </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table assessment-table">
            <thead>
  <tr>
    <th>No</th>
    <th>Exam</th>
    <th>Subject</th>
    <th>Type</th>
    <th>Difficulty</th>
    <th>Question</th>
    <th>Marks</th>
    <th>Active</th>
    <th>Actions</th>
  </tr>
</thead>
            <tbody>
              {/* {questions.map((question) => ( */}
              {filteredQuestions.map((question, index) => (
                <tr key={question.id}>
                  {/* <td className="dashboard-table-main">Q-{question.id}</td> */}
                  <td className="dashboard-table-main">
  {index + 1}
</td>
                  <td>{question.exam_type || 'Aptitude'}</td>
                  <td>{question.subject_name || '-'}</td>
                  <td>{question.question_type}</td>
                  <td>{question.difficulty}</td>
                  <td>{question.question_text}</td>
                  <td>{question.marks}</td>
                  <td>{question.is_active ? 'Yes' : 'No'}</td>
                  <td>
                    <div className="dashboard-inline-actions">
                      <button type="button" className="assessment-view-button" onClick={() => editQuestion(question)}>Edit</button>
                      <button type="button" className="assessment-pending-button" onClick={() => deleteQuestion(question)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!questions.length && <tr><td colSpan="9">{loading ? 'Loading questions...' : 'No questions found. Add one above.'}</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default QuestionBankPage;
