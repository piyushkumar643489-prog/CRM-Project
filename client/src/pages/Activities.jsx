import { useState, useEffect, useCallback } from 'react';
import { getActivities, createActivity } from '../api/activities';
import { useAuth } from '../context/AuthContext';
import ActivityFeed from '../components/UI/ActivityFeed';
import Modal from '../components/UI/Modal';
import Badge from '../components/UI/Badge';
import toast from 'react-hot-toast';
import { Plus, RefreshCw } from 'lucide-react';

const TYPES = ['call', 'email', 'meeting', 'note', 'task'];
const MODELS = ['Lead', 'Customer', 'Deal'];

const emptyForm = {
  type: 'call', subject: '', description: '', relatedToModel: 'Lead',
  relatedToId: '', status: 'completed', duration: '',
};

export default function Activities() {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getActivities({ page, limit: 20, type: typeFilter });
      setActivities(res.data.data);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load activities'); }
    finally { setLoading(false); }
  }, [page, typeFilter]);

  useEffect(() => { fetchActivities(); }, [fetchActivities]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.subject.trim()) { toast.error('Subject is required'); return; }
    setSaving(true);
    try {
      await createActivity({
        type: form.type,
        subject: form.subject,
        description: form.description,
        relatedTo: { model: form.relatedToModel, id: form.relatedToId || '000000000000000000000000' },
        status: form.status,
        duration: form.duration ? Number(form.duration) : undefined,
        completedAt: form.status === 'completed' ? new Date() : undefined,
      });
      toast.success('Activity logged!');
      setShowModal(false);
      setForm(emptyForm);
      fetchActivities();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log activity');
    } finally { setSaving(false); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Activities</h1>
          <p className="page-subtitle">{total} total activities logged</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-icon" onClick={fetchActivities}><RefreshCw size={16} /></button>
          {user?.role !== 'viewer' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Log Activity
            </button>
          )}
        </div>
      </div>

      {/* Type Filter */}
      <div className="filter-bar">
        <button className={`btn ${!typeFilter ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => { setTypeFilter(''); setPage(1); }}>All</button>
        {TYPES.map(t => (
          <button key={t} className={`btn ${typeFilter === t ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => { setTypeFilter(t); setPage(1); }}>
            <Badge value={t} /> {t}
          </button>
        ))}
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : (
          <ActivityFeed activities={activities} />
        )}
      </div>

      {total > 20 && (
        <div className="pagination">
          <span>Page {page} of {Math.ceil(total / 20)}</span>
          <div className="pagination-controls">
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
            <button className="btn btn-secondary btn-sm" disabled={page * 20 >= total} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Log Activity"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Saving...' : 'Log Activity'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Activity Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Subject *</label>
            <input className="form-input" placeholder="e.g. Follow-up call with Acme Corp" value={form.subject}
              onChange={e => setForm({...form, subject: e.target.value})} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" placeholder="What was discussed?" value={form.description}
              onChange={e => setForm({...form, description: e.target.value})} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Related To</label>
              <select className="form-select" value={form.relatedToModel} onChange={e => setForm({...form, relatedToModel: e.target.value})}>
                {MODELS.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            {(form.type === 'call' || form.type === 'meeting') && (
              <div className="form-group">
                <label className="form-label">Duration (minutes)</label>
                <input className="form-input" type="number" value={form.duration}
                  onChange={e => setForm({...form, duration: e.target.value})} />
              </div>
            )}
          </div>
        </form>
      </Modal>
    </div>
  );
}
