import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const initialForm = {
  diagnosis: '',
  treatment_notes: '',
  follow_up_date: ''
};

const formatNoteDate = (value) => {
  if (!value) return 'No follow-up date';
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const DoctorNotesPage = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ tone: '', text: '' });

  useEffect(() => {
    api.get('/appointments')
      .then((res) => setAppointments(res.data.data || []))
      .catch(() => setAppointments([]));
  }, []);

  const patientOptions = useMemo(() => {
    const map = new Map();
    appointments.forEach((item) => {
      if (!map.has(item.patient_id)) {
        map.set(item.patient_id, {
          patient_id: item.patient_id,
          patient_name: item.patient_name,
          specialization: item.specialization
        });
      }
    });
    return Array.from(map.values());
  }, [appointments]);

  useEffect(() => {
    if (!selectedPatientId && patientOptions.length) {
      setSelectedPatientId(String(patientOptions[0].patient_id));
    }
  }, [patientOptions, selectedPatientId]);

  const loadNotes = async (patientId) => {
    if (!patientId) {
      setNotes([]);
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.get(`/emr/records/${patientId}`);
      setNotes(data.data || []);
    } catch (error) {
      setNotes([]);
      setMessage({
        tone: 'error',
        text: error.response?.data?.message || 'Could not load patient notes.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMessage({ tone: '', text: '' });
    loadNotes(selectedPatientId);
  }, [selectedPatientId]);

  const selectedPatient = patientOptions.find((item) => String(item.patient_id) === String(selectedPatientId));

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatientId) {
      setMessage({ tone: 'error', text: 'Select a patient first.' });
      return;
    }

    setSaving(true);
    setMessage({ tone: '', text: '' });

    const payload = {
      patient_id: Number(selectedPatientId),
      diagnosis: form.diagnosis,
      treatment_notes: form.treatment_notes,
      follow_up_date: form.follow_up_date || undefined
    };

    try {
      if (editingId) {
        await api.put(`/emr/records/${editingId}`, {
          diagnosis: payload.diagnosis,
          treatment_notes: payload.treatment_notes,
          follow_up_date: payload.follow_up_date
        });
        setMessage({ tone: 'success', text: 'Medical note updated.' });
      } else {
        await api.post('/emr/records', payload);
        setMessage({ tone: 'success', text: 'Medical note added.' });
      }

      resetForm();
      loadNotes(selectedPatientId);
    } catch (error) {
      setMessage({
        tone: 'error',
        text: error.response?.data?.message || 'Could not save medical note.'
      });
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (note) => {
    setEditingId(note.id);
    setForm({
      diagnosis: note.diagnosis || '',
      treatment_notes: note.treatment_notes || '',
      follow_up_date: note.follow_up_date ? String(note.follow_up_date).slice(0, 10) : ''
    });
  };

  const deleteNote = async (noteId) => {
    const confirmed = window.confirm('Delete this medical note? This action cannot be undone.');
    if (!confirmed) return;

    try {
      await api.delete(`/emr/records/${noteId}`);
      setMessage({ tone: 'success', text: 'Medical note deleted.' });
      if (editingId === noteId) resetForm();
      loadNotes(selectedPatientId);
    } catch (error) {
      setMessage({
        tone: 'error',
        text: error.response?.data?.message || 'Could not delete medical note.'
      });
    }
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Patient Notes</div>
          <div className="dashboard-section-copy">Write consultation notes, review past assessments, and manage your own entries securely.</div>
        </div>
      </section>

      <section className="dashboard-stat-grid dashboard-stat-grid-three">
        <article className="dashboard-stat-card teal">
          <div className="dashboard-stat-icon teal">PT</div>
          <div className="dashboard-stat-label">Assigned Patients</div>
          <div className="dashboard-stat-value">{patientOptions.length}</div>
          <div className="dashboard-stat-trend up">From your appointment queue</div>
        </article>
        <article className="dashboard-stat-card blue">
          <div className="dashboard-stat-icon blue">NT</div>
          <div className="dashboard-stat-label">Visible Notes</div>
          <div className="dashboard-stat-value">{notes.length}</div>
          <div className="dashboard-stat-trend up">Shared across authorized doctors</div>
        </article>
        <article className="dashboard-stat-card purple">
          <div className="dashboard-stat-icon purple">ME</div>
          <div className="dashboard-stat-label">Editable By You</div>
          <div className="dashboard-stat-value">{notes.filter((note) => note.doctor_user_id === user?.id).length}</div>
          <div className="dashboard-stat-trend up">Only your own notes can be changed</div>
        </article>
      </section>

      {message.text ? (
        <div className={`notes-alert ${message.tone === 'error' ? 'error' : 'success'}`}>{message.text}</div>
      ) : null}

      <section className="notes-grid">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Compose Medical Note</div>
              <div className="dashboard-panel-subtitle">Each note is attached to one patient and stamped with your doctor identity.</div>
            </div>
          </div>
          <form className="dashboard-panel-body notes-form" onSubmit={handleSubmit}>
            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Patient</label>
              <select
                className="notes-form-control"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
              >
                <option value="">Select patient</option>
                {patientOptions.map((patient) => (
                  <option key={patient.patient_id} value={patient.patient_id}>
                    {patient.patient_name} (ID {patient.patient_id})
                  </option>
                ))}
              </select>
            </div>

            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Diagnosis</label>
              <input
                className="notes-form-control"
                value={form.diagnosis}
                onChange={(e) => setForm((current) => ({ ...current, diagnosis: e.target.value }))}
                placeholder="Primary diagnosis or assessment"
                required
              />
            </div>

            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Treatment Notes</label>
              <textarea
                className="notes-form-control notes-textarea"
                value={form.treatment_notes}
                onChange={(e) => setForm((current) => ({ ...current, treatment_notes: e.target.value }))}
                placeholder="Medications, plan, counseling, and clinical observations"
              />
            </div>

            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Follow-up Date</label>
              <input
                type="date"
                className="notes-form-control"
                value={form.follow_up_date}
                onChange={(e) => setForm((current) => ({ ...current, follow_up_date: e.target.value }))}
              />
            </div>

            <div className="notes-form-actions">
              {editingId ? (
                <button type="button" className="dashboard-secondary-button" onClick={resetForm}>Cancel Edit</button>
              ) : null}
              <button type="submit" className="dashboard-action-button" disabled={saving || !selectedPatientId}>
                {saving ? 'Saving...' : editingId ? 'Update Note' : 'Add Note'}
              </button>
            </div>
          </form>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Patient Note Timeline</div>
              <div className="dashboard-panel-subtitle">
                {selectedPatient ? `${selectedPatient.patient_name} | Patient ID ${selectedPatient.patient_id}` : 'Select a patient to view notes'}
              </div>
            </div>
          </div>

          <div className="dashboard-panel-body notes-timeline">
            {loading ? <div className="notes-empty">Loading notes...</div> : null}
            {!loading && !selectedPatientId ? <div className="notes-empty">Choose a patient from your appointment list.</div> : null}
            {!loading && selectedPatientId && !notes.length ? <div className="notes-empty">No medical notes recorded for this patient yet.</div> : null}

            {!loading && notes.map((note) => {
              const isOwner = note.doctor_user_id === user?.id;
              return (
                <article key={note.id} className="note-card">
                  <div className="note-card-head">
                    <div>
                      <div className="note-card-title">{note.diagnosis}</div>
                      <div className="note-card-meta">
                        Created by {note.doctor_name || 'Hospital doctor'} | {formatNoteDate(note.created_at)}
                      </div>
                    </div>
                    <span className={`diagnostics-pill ${isOwner ? 'teal' : 'slate'}`}>
                      {isOwner ? 'Your note' : 'Read only'}
                    </span>
                  </div>
                  <div className="note-card-body">{note.treatment_notes || 'No treatment notes added.'}</div>
                  <div className="note-card-footer">
                    <span className="note-card-followup">Follow-up: {formatNoteDate(note.follow_up_date)}</span>
                    {isOwner ? (
                      <div className="note-card-actions">
                        <button type="button" className="diagnostics-pending-button" onClick={() => startEdit(note)}>Edit</button>
                        <button type="button" className="billing-followup-button" onClick={() => deleteNote(note.id)}>Delete</button>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
};

export default DoctorNotesPage;
