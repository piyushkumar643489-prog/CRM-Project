import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCustomers, createCustomer, deleteCustomer } from '../api/customers';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/UI/Modal';
import Badge from '../components/UI/Badge';
import toast from 'react-hot-toast';
import { Plus, Search, Trash2, Eye, RefreshCw } from 'lucide-react';

const emptyForm = {
  firstName: '', lastName: '', email: '', phone: '', company: '',
  jobTitle: '', industry: '', status: 'active', notes: '',
};

export default function Customers() {
  const { canManage, user } = useAuth();
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCustomers({ page, search, status: statusFilter, limit: 15 });
      setCustomers(res.data.data);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createCustomer(form);
      toast.success('Customer created!');
      setShowModal(false);
      setForm(emptyForm);
      fetchCustomers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create customer');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this customer?')) return;
    try {
      await deleteCustomer(id);
      toast.success('Customer deleted');
      fetchCustomers();
    } catch { toast.error('Failed to delete'); }
  };

  const INDUSTRIES = ['Technology', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Education', 'Other'];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="page-subtitle">{total} total customers</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-icon" onClick={fetchCustomers}><RefreshCw size={16} /></button>
          {user?.role !== 'viewer' && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> New Customer
            </button>
          )}
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-input-wrapper" style={{ flex: 1, maxWidth: 360 }}>
          <Search size={15} className="search-icon" />
          <input className="form-input" placeholder="Search customers..." value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="form-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="churned">Churned</option>
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <div className="empty-state-title">No customers found</div>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th><th>Company</th><th>Industry</th><th>Status</th>
                  <th>Assigned To</th><th>Created</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c._id} onClick={() => navigate(`/customers/${c._id}`)}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar-placeholder" style={{ width: 32, height: 32, fontSize: 12 }}>
                          {c.firstName?.[0]}{c.lastName?.[0]}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{c.firstName} {c.lastName}</div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{c.company || '—'}</td>
                    <td style={{ color: 'var(--color-text-secondary)' }}>{c.industry || '—'}</td>
                    <td><Badge value={c.status} /></td>
                    <td>
                      {c.assignedTo ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div className="avatar-placeholder" style={{ width: 24, height: 24, fontSize: 10 }}>
                            {c.assignedTo.name?.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span style={{ fontSize: 12 }}>{c.assignedTo.name}</span>
                        </div>
                      ) : '—'}
                    </td>
                    <td style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>
                      {new Date(c.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => navigate(`/customers/${c._id}`)}>
                          <Eye size={14} />
                        </button>
                        {canManage() && (
                          <button className="btn btn-ghost btn-icon btn-sm" onClick={(e) => handleDelete(c._id, e)} style={{ color: 'var(--color-danger)' }}>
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

      {total > 15 && (
        <div className="pagination">
          <span>Showing {(page - 1) * 15 + 1}–{Math.min(page * 15, total)} of {total}</span>
          <div className="pagination-controls">
            <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Prev</button>
            <button className="btn btn-secondary btn-sm" disabled={page * 15 >= total} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New Customer"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create Customer'}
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
              <label className="form-label">Industry</label>
              <select className="form-select" value={form.industry} onChange={e => setForm({...form, industry: e.target.value})}>
                <option value="">Select...</option>
                {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="churned">Churned</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
