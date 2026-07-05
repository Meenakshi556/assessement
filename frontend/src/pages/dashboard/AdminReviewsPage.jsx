import { useEffect, useState } from 'react';
import api from '../../services/api';

const blankReview = { title: '', comments: '', rating: 5, status: 'open', student_id: '', drive_id: '' };

const AdminReviewsPage = () => {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(blankReview);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');

  const loadReviews = async () => {
    const { data } = await api.get('/reviews', { params: { search, status } });
    setReviews(data.data);
  };

  useEffect(() => {
    loadReviews().catch(() => setReviews([]));
  }, [search, status]);

  const openForm = (review = null) => {
    setEditing(review);
    setForm(review ? {
      title: review.title || '',
      comments: review.comments || '',
      rating: review.rating || 5,
      status: review.status || 'open',
      student_id: review.student_id || '',
      drive_id: review.drive_id || ''
    } : blankReview);
    setModalOpen(true);
  };

  const submitReview = async (event) => {
    event.preventDefault();
    const payload = { ...form, student_id: form.student_id || undefined, drive_id: form.drive_id || undefined };
    if (editing) await api.put(`/reviews/${editing.id}`, payload);
    else await api.post('/reviews', payload);
    setMessage(editing ? 'Review updated.' : 'Review added.');
    setModalOpen(false);
    await loadReviews();
  };

  const deleteReview = async (review) => {
    if (!window.confirm(`Delete review "${review.title}"?`)) return;
    await api.delete(`/reviews/${review.id}`);
    setMessage('Review deleted.');
    await loadReviews();
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Admin Reviews</div>
          <div className="dashboard-section-copy">View, add, edit, delete, search, and filter reviews.</div>
        </div>
        <button type="button" className="dashboard-action-button" onClick={() => openForm()}>Add Review</button>
      </section>
      {message && <div className="notes-alert">{message}</div>}
      <section className="dashboard-panel-card">
        <div className="dashboard-panel-head">
          <div className="dashboard-search inline"><span>SR</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reviews" /></div>
          <select className="dashboard-form-control" value={status} onChange={(event) => setStatus(event.target.value)} style={{ maxWidth: 180 }}>
            <option value="">All status</option>
            <option value="open">Open</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Title</th><th>Student</th><th>Drive</th><th>Rating</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {reviews.map((review) => (
                <tr key={review.id}>
                  <td className="dashboard-table-main">{review.title}</td>
                  <td>{review.student_name || '-'}</td>
                  <td>{review.company_name || '-'}</td>
                  <td>{review.rating || '-'}</td>
                  <td><span className="assessment-pill blue">{review.status}</span></td>
                  <td><div className="dashboard-inline-actions"><button className="assessment-view-button" type="button" onClick={() => openForm(review)}>Edit</button><button className="assessment-pending-button" type="button" onClick={() => deleteReview(review)}>Delete</button></div></td>
                </tr>
              ))}
              {!reviews.length && <tr><td colSpan="6">No reviews found.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
      {modalOpen && (
        <div className="dashboard-modal-backdrop">
          <div className="dashboard-modal-card">
            <div className="dashboard-modal-head"><div className="dashboard-panel-title">{editing ? 'Edit Review' : 'Add Review'}</div><button className="dashboard-modal-close" type="button" onClick={() => setModalOpen(false)}>X</button></div>
            <form className="dashboard-modal-form" onSubmit={submitReview}>
              <div className="dashboard-modal-grid">
                {['title', 'student_id', 'drive_id', 'rating'].map((name) => <label className="dashboard-field-stack" key={name}><span className="dashboard-form-label">{name.replace('_', ' ')}</span><input className="dashboard-form-control" required={name === 'title'} value={form[name]} onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))} /></label>)}
                <label className="dashboard-field-stack"><span className="dashboard-form-label">Status</span><select className="dashboard-form-control" value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value }))}><option value="open">Open</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="closed">Closed</option></select></label>
                <label className="dashboard-field-stack dashboard-modal-span"><span className="dashboard-form-label">Comments</span><textarea className="dashboard-form-control dashboard-form-textarea" required value={form.comments} onChange={(event) => setForm((current) => ({ ...current, comments: event.target.value }))} /></label>
              </div>
              <div className="dashboard-modal-actions"><button className="dashboard-secondary-button" type="button" onClick={() => setModalOpen(false)}>Cancel</button><button className="dashboard-action-button" type="submit">Save Review</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReviewsPage;
