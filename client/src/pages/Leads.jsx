import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getLeads, createLead, deleteLead } from '../api/leads';
import { getUsers } from '../api/users';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/UI/Modal';
import Badge from '../components/UI/Badge';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2, Eye, RefreshCw } from 'lucide-react';

const STAGES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
const SOURCES = ['website', 'referral', 'cold_call', 'email_campaign', 'social_media', 'trade_show', 'other'];

const emptyForm = {
  firstName: '', lastName: '', email: '', phone: '', company: '', jobTitle: '',
  source: 'other', status: 'new', value: '', probability: 10,
  assignedTo: '', notes: '',
};

export default function Leads() {
  const { canManage, user } = useAuth();
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState([]);

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getLeads({ page, search, status: statusFilter, limit: 15 });
      setLeads(res.data.data);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load leads'); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchLeads(); }, [fetchLeads]);
  useEffect(() => {
    if (canManage()) getUsers().then(r => setUsers(r.data.data)).catch(() => {});
  }, [canManage]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createLead({ ...form, value: Number(form.value), probability: Number(form.probability) });
      toast.success('Lead created!');
      setShowModal(false);
      setForm(emptyForm);
      fetchLeads();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create lead');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this lead?')) return;
    try {
      await deleteLead(id);
      toast.success('Lead deleted');
      fetchLeads();
    } catch { toast.error('Failed to delete lead'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Leads</h1>
          <p className="page-subtitle">{total} total leads</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-icon" onClick={fetchLeads} title="Refresh">
            <RefreshCw size={16} />
          </button>
          {user?.role !== 'viewer' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> New Lead
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-input-wrapper" style={{ flex: 1, maxWidth: 360 }}>
          <Search size={15} className="search-icon" />
          <input
            className="form-input"
            placeholder="Search leads..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="form-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Stages</option>
          {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : leads.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👤</div>
            <div className="empty-state-title">No leads found</div>
            <div className="empty-state-desc">Create your first lead to get started.</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th><th>Company</th><th>Source</th><th>Stage</th>
                  <th>Value</th><th>Assigned To</th><th>Created</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <tr key={lead._id} onClick={() => navigate(`/leads/${lead._id}`)}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar-placeholder" style={{ width: 32, height: 32, fontSize: 12 }}>
                          {lead.firstName?.[0]}{lead.lastName?.[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{lead.firstName} {lead.lastName}</div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{lead.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{lead.company || '—'}</td>
                    <td><Badge value={lead.source} /></td>
                    <td><Badge value={lead.status} /></td>
                    <td style={{ fontWeight: 600, color: 'var(--color-success)' }}>
                      {lead.value ? `$${lead.value.toLocaleString()}` : '—'}
                    </td>
                    <td>
                      {lead.assignedTo ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div className="avatar-placeholder" style={{ width: 24, height: 24, fontSize: 10 }}>
                            {lead.assignedTo.name?.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span style={{ fontSize: 12 }}>{lead.assignedTo.name}</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => navigate(`/leads/${lead._id}`)} title="View">
                          <Eye size={14} />
                        </button>
                        {canManage() && (
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={(e) => handleDelete(lead._id, e)} title="Delete" style={{ color: 'var(--color-danger)' }}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 15 && (
        <div className="pagination">
          <span>Showing {(page - 1) * 15 + 1}–{Math.min(page * 15, total)} of {total}</span>
          <div className="pagination-controls">
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
            <button className="btn btn-secondary btn-sm" disabled={page * 15 >= total} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setForm(emptyForm); }}
        title="Create New Lead"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create Lead'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name *</label>
              <input className="form-input" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name *</label>
              <input className="form-input" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Company</label>
              <input className="form-input" value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Job Title</label>
              <input className="form-input" value={form.jobTitle} onChange={e => setForm({...form, jobTitle: e.target.value})} />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Source</label>
              <select className="form-select" value={form.source} onChange={e => setForm({...form, source: e.target.value})}>
                {SOURCES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Stage</label>
              <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Deal Value ($)</label>
              <input className="form-input" type="number" value={form.value} onChange={e => setForm({...form, value: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Probability (%)</label>
              <input className="form-input" type="number" min="0" max="100" value={form.probability} onChange={e => setForm({...form, probability: e.target.value})} />
            </div>
          </div>
          {canManage() && users.length > 0 && (
            <div className="form-group">
              <label className="form-label">Assign To</label>
              <select className="form-select" value={form.assignedTo} onChange={e => setForm({...form, assignedTo: e.target.value})}>
                <option value="">Myself</option>
                {users.map(u => <option key={u._id} value={u._id}>{u.name} ({u.role})</option>)}
              </select>
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
