import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCustomer } from '../api/customers';
import { createActivity } from '../api/activities';
import ActivityFeed from '../components/UI/ActivityFeed';
import Badge from '../components/UI/Badge';
import Modal from '../components/UI/Modal';
import toast from 'react-hot-toast';
import { ArrowLeft, Phone, Mail, Building, Globe, Plus, DollarSign } from 'lucide-react';

export default function CustomerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [customer, setCustomer] = useState(null);
  const [activities, setActivities] = useState([]);
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showActivity, setShowActivity] = useState(false);
  const [actForm, setActForm] = useState({ type: 'call', subject: '', description: '', status: 'completed' });
  const [actSaving, setActSaving] = useState(false);

  const fetchCustomer = async () => {
    try {
      const res = await getCustomer(id);
      setCustomer(res.data.data);
      setActivities(res.data.activities || []);
      setDeals(res.data.deals || []);
    } catch { toast.error('Customer not found'); navigate('/customers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCustomer(); }, [id]);

  const handleLogActivity = async (e) => {
    e.preventDefault();
    setActSaving(true);
    try {
      await createActivity({ ...actForm, relatedTo: { model: 'Customer', id }, completedAt: new Date() });
      toast.success('Activity logged!');
      setShowActivity(false);
      setActForm({ type: 'call', subject: '', description: '', status: 'completed' });
      fetchCustomer();
    } catch { toast.error('Failed to log activity'); }
    finally { setActSaving(false); }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!customer) return null;

  const totalDealValue = deals.reduce((s, d) => s + (d.value || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn btn-ghost btn-icon" onClick={() => navigate('/customers')}><ArrowLeft size={18} /></button>
          <div>
            <h1 className="page-title">{customer.firstName} {customer.lastName}</h1>
            <p className="page-subtitle">{customer.jobTitle} {customer.company && `at ${customer.company}`}</p>
          </div>
        </div>
        <div className="page-actions">
          <Badge value={customer.status} />
          <button className="btn btn-primary" onClick={() => setShowActivity(true)}>
            <Plus size={16} /> Log Activity
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-label">Total Deals</div>
          <div className="stat-value">{deals.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pipeline Value</div>
          <div className="stat-value" style={{ color: 'var(--color-success)' }}>${totalDealValue.toLocaleString()}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Activities</div>
          <div className="stat-value">{activities.length}</div>
        </div>
      </div>

      <div className="grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Contact Information</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: Mail, label: 'Email', value: customer.email },
                { icon: Phone, label: 'Phone', value: customer.phone },
                { icon: Building, label: 'Company', value: customer.company },
                { icon: Globe, label: 'Industry', value: customer.industry },
              ].map(({ icon: Icon, label, value }) => value && (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 32, height: 32, background: 'var(--color-bg-input)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent)', flexShrink: 0 }}>
                    <Icon size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>{label}</div>
                    <div style={{ fontSize: 14 }}>{value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deals */}
          {deals.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 14 }}>Deals ({deals.length})</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {deals.map(d => (
                  <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--color-border)' }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{d.title}</div>
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>{d.assignedTo?.name}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Badge value={d.stage} />
                      <span style={{ fontWeight: 700, color: 'var(--color-success)', fontSize: 13 }}>${d.value?.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="card" style={{ maxHeight: 600, overflowY: 'auto' }}>
          <div className="card-header">
            <div className="card-title">Activity Timeline</div>
            <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{activities.length} events</span>
          </div>
          <ActivityFeed activities={activities} />
        </div>
      </div>

      <Modal isOpen={showActivity} onClose={() => setShowActivity(false)} title="Log Activity"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowActivity(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleLogActivity} disabled={actSaving}>
              {actSaving ? 'Saving...' : 'Log'}
            </button>
          </>
        }
      >
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-select" value={actForm.type} onChange={e => setActForm({...actForm, type: e.target.value})}>
              {['call','email','meeting','note','task'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={actForm.status} onChange={e => setActForm({...actForm, status: e.target.value})}>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Subject *</label>
          <input className="form-input" value={actForm.subject} onChange={e => setActForm({...actForm, subject: e.target.value})} required />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="form-textarea" value={actForm.description} onChange={e => setActForm({...actForm, description: e.target.value})} />
        </div>
      </Modal>
    </div>
  );
}
