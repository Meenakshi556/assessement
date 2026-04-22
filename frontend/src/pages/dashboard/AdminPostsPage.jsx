import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';

const initialForm = {
  title: '',
  content: '',
  mediaUrl: '',
  mediaBase64: '',
  removeMedia: false
};

const initialPlatforms = {
  facebook: false,
  instagram: false,
  website: true
};

const getErrorMessage = (error) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.status === 401) return 'Your session has expired. Please log in again.';
  if (error.response?.status === 403) return 'Only admins can manage posts.';
  if (error.code === 'ERR_NETWORK') return 'Cannot connect to backend. Make sure the backend server is running on port 5000.';
  return error.message || 'Post action failed';
};

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric'
});

export default function AdminPostsPage() {
  const [form, setForm] = useState(initialForm);
  const [platforms, setPlatforms] = useState(initialPlatforms);
  const [status, setStatus] = useState({ loading: false, result: null });
  const [posts, setPosts] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const selectedPlatforms = useMemo(
    () => Object.keys(platforms).filter((key) => platforms[key]).length,
    [platforms]
  );

  const loadPosts = async () => {
    try {
      const response = await api.get('/posts');
      setPosts(response.data.data || []);
    } catch {
      setPosts([]);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const resetComposer = () => {
    setForm(initialForm);
    setPlatforms(initialPlatforms);
    setEditingId(null);
    setPreviewUrl('');
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setForm((current) => ({
        ...current,
        mediaBase64: result,
        mediaUrl: '',
        removeMedia: false
      }));
      setPreviewUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const togglePlatform = (platform) => {
    setPlatforms((prev) => ({
      ...prev,
      [platform]: !prev[platform]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, result: null });

    const payload = {
      ...form,
      mediaUrl: form.mediaBase64 ? '' : form.mediaUrl,
      platforms
    };

    try {
      const response = editingId
        ? await api.put(`/posts/${editingId}`, payload)
        : await api.post('/posts', payload);

      setStatus({
        loading: false,
        result: {
          success: true,
          message: response.data.message || (editingId ? 'Post updated successfully!' : 'Posted successfully!'),
          platforms: response.data.data?.platforms
        }
      });

      resetComposer();
      loadPosts();
    } catch (error) {
      setStatus({
        loading: false,
        result: {
          success: false,
          message: getErrorMessage(error)
        }
      });
    }
  };

  const startEdit = (post) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      content: post.content,
      mediaUrl: post.media_url && !post.media_url.startsWith('/uploads/') ? post.media_url : '',
      mediaBase64: '',
      removeMedia: false
    });
    setPlatforms({
      facebook: false,
      instagram: false,
      website: Boolean(post.website_published)
    });
    setPreviewUrl(post.media_url || '');
    setStatus({ loading: false, result: null });
  };

  const removeSelectedMedia = () => {
    setForm((current) => ({
      ...current,
      mediaUrl: '',
      mediaBase64: '',
      removeMedia: true
    }));
    setPreviewUrl('');
  };

  const deletePost = async (postId) => {
    const confirmed = window.confirm('Delete this post? This cannot be undone.');
    if (!confirmed) return;

    try {
      await api.delete(`/posts/${postId}`);
      setStatus({
        loading: false,
        result: {
          success: true,
          message: 'Post deleted successfully!'
        }
      });
      if (editingId === postId) {
        resetComposer();
      }
      loadPosts();
    } catch (error) {
      setStatus({
        loading: false,
        result: {
          success: false,
          message: getErrorMessage(error)
        }
      });
    }
  };

  return (
    <div className="dashboard-page-stack">
      <section className="dashboard-section-head">
        <div>
          <div className="dashboard-section-title">Announcement Studio</div>
          <div className="dashboard-section-copy">Admin-only posting workspace for website announcements and optional social publishing.</div>
        </div>
      </section>

      <section className="notes-grid">
        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">{editingId ? 'Edit Announcement' : 'Create Announcement'}</div>
              <div className="dashboard-panel-subtitle">Use an image URL or upload a file directly from your device.</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="dashboard-panel-body notes-form">
            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Title</label>
              <input
                className="notes-form-control"
                value={form.title}
                onChange={(e) => setForm((current) => ({ ...current, title: e.target.value }))}
                placeholder="Hospital announcement title"
                required
              />
            </div>

            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Content</label>
              <textarea
                className="notes-form-control notes-textarea"
                value={form.content}
                onChange={(e) => setForm((current) => ({ ...current, content: e.target.value }))}
                placeholder="Write the full announcement..."
                required
              />
            </div>

            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Upload Image</label>
              <input type="file" accept="image/*" onChange={handleFileChange} />
            </div>

            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Or Image URL</label>
              <input
                className="notes-form-control"
                type="url"
                value={form.mediaUrl}
                onChange={(e) => setForm((current) => ({
                  ...current,
                  mediaUrl: e.target.value,
                  mediaBase64: '',
                  removeMedia: false
                }))}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            {previewUrl ? (
              <div className="dashboard-field-stack">
                <label className="dashboard-form-label">Preview</label>
                <img src={previewUrl} alt="Post preview" className="post-preview-image" />
                <button type="button" className="dashboard-secondary-button" onClick={removeSelectedMedia}>Remove Image</button>
              </div>
            ) : null}

            <div className="dashboard-field-stack">
              <label className="dashboard-form-label">Publish Platforms</label>
              <div className="post-platform-grid">
                {[
                  { key: 'website', label: 'Website' },
                  { key: 'facebook', label: 'Facebook' },
                  { key: 'instagram', label: 'Instagram' }
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => togglePlatform(item.key)}
                    className={`post-platform-chip ${platforms[item.key] ? 'active' : ''}`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="dashboard-panel-subtitle">Selected platforms: {selectedPlatforms}</div>
            </div>

            <div className="notes-form-actions">
              {editingId ? <button type="button" className="dashboard-secondary-button" onClick={resetComposer}>Cancel Edit</button> : null}
              <button type="submit" className="dashboard-action-button" disabled={status.loading || selectedPlatforms === 0}>
                {status.loading ? 'Saving...' : editingId ? 'Update Post' : 'Publish Post'}
              </button>
            </div>
          </form>
        </article>

        <article className="dashboard-panel-card">
          <div className="dashboard-panel-head">
            <div>
              <div className="dashboard-panel-title">Existing Announcements</div>
              <div className="dashboard-panel-subtitle">Edit or delete published and draft content.</div>
            </div>
          </div>

          <div className="dashboard-panel-body notes-timeline">
            {posts.map((post) => (
              <article key={post.id} className="note-card">
                <div className="note-card-head">
                  <div>
                    <div className="note-card-title">{post.title}</div>
                    <div className="note-card-meta">
                      {post.created_by_name || 'Admin'} | {formatDate(post.created_at)}
                    </div>
                  </div>
                  <span className={`diagnostics-pill ${post.website_published ? 'teal' : 'slate'}`}>
                    {post.website_published ? 'Website live' : 'Draft'}
                  </span>
                </div>
                <div className="note-card-body">{post.content}</div>
                {post.media_url ? <img src={post.media_url} alt={post.title} className="post-card-image" /> : null}
                <div className="note-card-footer">
                  <span className="note-card-followup">Updated {formatDate(post.updated_at || post.created_at)}</span>
                  <div className="note-card-actions">
                    <button type="button" className="diagnostics-pending-button" onClick={() => startEdit(post)}>Edit</button>
                    <button type="button" className="billing-followup-button" onClick={() => deletePost(post.id)}>Delete</button>
                  </div>
                </div>
              </article>
            ))}

            {!posts.length ? <div className="notes-empty">No announcements created yet.</div> : null}
          </div>
        </article>
      </section>

      {status.result ? (
        <div className={`notes-alert ${status.result.success ? 'success' : 'error'}`}>
          <p>{status.result.message}</p>
          {status.result.platforms ? (
            <ul className="post-platform-status">
              {Object.entries(status.result.platforms).map(([platform, platformStatus]) => (
                <li key={platform}>
                  <strong>{platform}</strong>: {platformStatus}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
