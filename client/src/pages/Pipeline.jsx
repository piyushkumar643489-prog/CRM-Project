import { useState, useEffect, useCallback } from 'react';
import { getDeals, createDeal, deleteDeal } from '../api/deals';
import { getCustomers } from '../api/customers';
import { useAuth } from '../context/AuthContext';
import KanbanBoard from '../components/Pipeline/KanbanBoard';
import Modal from '../components/UI/Modal';
import toast from 'react-hot-toast';
import { Plus, List, Columns, RefreshCw } from 'lucide-react';

const emptyForm = {
  title: '', relatedToModel: 'Customer', relatedToId: '', stage: 'new',
  value: '', probability: 10, assignedTo: '',
};

export default function Pipeline() {
  const { user } = useAuth();
  const [deals, setDeals] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchDeals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDeals({ limit: 200 });
      setDeals(res.data.data);
    } catch { toast.error('Failed to load deals'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    fetchDeals();
    getCustomers({ limit: 100 }).then(r => setCustomers(r.data.data)).catch(() => {});
  }, [fetchDeals]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.relatedToId) { toast.error('Please select a customer.'); return; }
    setSaving(true);
    try {
      await createDeal({
        title: form.title,
        relatedTo: { model: form.relatedToModel, id: form.relatedToId },
        stage: form.stage,
        value: Number(form.value),
        probability: Number(form.probability),
        assignedTo: form.assignedTo || undefined,
      });
      toast.success('Deal created!');
      setShowModal(false);
      setForm(emptyForm);
      fetchDeals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create deal');
    } finally { setSaving(false); }
  };

  const totalPipeline = deals.reduce((s, d) => d.stage !== 'won' && d.stage !== 'lost' ? s + (d.value || 0) : s, 0);
  const wonRevenue = deals.filter(d => d.stage === 'won').reduce((s, d) => s + (d.value || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pipeline</h1>
          <p className="page-subtitle">
            {deals.length} deals · <span style={{ color: 'var(--color-warning)' }}>${totalPipeline.toLocaleString()} open</span>
            {' · '}<span style={{ color: 'var(--color-success)' }}>${wonRevenue.toLocaleString()} won</span>
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-icon" onClick={fetchDeals} title="Refresh"><RefreshCw size={16} /></button>
          {user?.role !== 'viewer' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> New Deal
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner"><div className="spinner" /></div>
      ) : (
        <KanbanBoard deals={deals} onDealUpdate={fetchDeals} />
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create New Deal"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create Deal'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label className="form-label">Deal Title *</label>
            <input className="form-input" placeholder="e.g. Enterprise Plan - Acme Corp" value={form.title}
              onChange={e => setForm({...form, title: e.target.value})} required />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Customer</label>
              <select className="form-select" value={form.relatedToId} onChange={e => setForm({...form, relatedToId: e.target.value})}>
                <option value="">Select customer...</option>
                {customers.map(c => (
                  <option key={c._id} value={c._id}>{c.firstName} {c.lastName} ({c.company})</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Stage</label>
              <select className="form-select" value={form.stage} onChange={e => setForm({...form, stage: e.target.value})}>
                {['new','contacted','qualified','proposal','negotiation','won','lost'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Deal Value ($)</label>
              <input className="form-input" type="number" value={form.value} onChange={e => setForm({...form, value: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Probability (%)</label>
              <input className="form-input" type="number" min="0" max="100" value={form.probability} onChange={e => setForm({...form, probability: e.target.value})} />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
