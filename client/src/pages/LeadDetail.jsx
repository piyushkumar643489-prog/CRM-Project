import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getLead, updateLead, convertLead } from '../api/leads';
import { createActivity } from '../api/activities';
import { useAuth } from '../context/AuthContext';
import ActivityFeed from '../components/UI/ActivityFeed';
import Badge from '../components/UI/Badge';
import Modal from '../components/UI/Modal';
import toast from 'react-hot-toast';
import { ArrowLeft, Edit3, UserCheck, Phone, Mail, Building, Plus } from 'lucide-react';

const STAGES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];

export default function LeadDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { canManage } = useAuth();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showActivity, setShowActivity] = useState(false);
  const [actForm, setActForm] = useState({ type: 'call', subject: '', description: '', status: 'completed' });
  const [actSaving, setActSaving] = useState(false);
  const [converting, setConverting] = useState(false);

  const fetchLead = async () => {
    try {
      const res = await getLead(id);
      setLead(res.data.data);
      setActivities(res.data.activities || []);
    } catch { toast.error('Lead not found'); navigate('/leads'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchLead(); }, [id]);

  const handleStageChange = async (newStage) => {
    try {
      const res = await updateLead(id, { status: newStage });
      setLead(res.data.data);
      toast.success(`Stage updated to ${newStage}`);
    } catch { toast.error('Failed to update stage'); }
  };

  const handleConvert = async () => {
    if (!confirm('Convert this lead to a customer?')) return;
    setConverting(true);
    try {
      await convertLead(id);
      toast.success('Lead converted to customer!');
      navigate('/customers');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Conversion failed');
    } finally { setConverting(false); }
  };

  const handleLogActivity = async (e) => {
    e.preventDefault();
    setActSaving(true);
    try {
      await createActivity({
        ...actForm,
        relatedTo: { model: 'Lead', id },
        completedAt: new Date(),
      });
      toast.success('Activity logged!');
      setShowActivity(false);
      setActForm({ type: 'call', subject: '', description: '', status: 'completed' });
      fetchLead();
    } catch { toast.error('Failed to log activity'); }
    finally { setActSaving(false); }
  };

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (!lead) return null;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn btn-ghost btn-icon" onClick={() => navigate('/leads')}><ArrowLeft size={18} /></button>
          <div>
            <h1 className="page-title">{lead.firstName} {lead.lastName}</h1>
            <p className="page-subtitle">{lead.jobTitle} {lead.company && `at ${lead.company}`}</p>
          </div>
        </div>
        <div className="page-actions">
          {!lead.isConverted && canManage() && (
            <button className="btn btn-success" onClick={handleConvert} disabled={converting}>
              <UserCheck size={16} /> {converting ? 'Converting...' : 'Convert to Customer'}
            </button>
          )}
          <button className="btn btn-primary" onClick={() => setShowActivity(true)}>
            <Plus size={16} /> Log Activity
          </button>
        </div>
      </div>

      <div className="grid-2">
        {/* Left: Lead Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Lead Information</div>
              <Badge value={lead.status} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: Mail, label: 'Email', value: lead.email },
                { icon: Phone, label: 'Phone', value: lead.phone },
                { icon: Building, label: 'Company', value: lead.company },
              ].map(({ icon: Icon, label, value }) => value && (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 32, height: 32, background: 'var(--color-bg-input)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-accent)', flexShrink: 0 }}>
                    <Icon size={15} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
                    <div style={{ fontSize: 14, color: 'var(--color-text-primary)' }}>{value}</div>
                  </div>
                </div>
              ))}
              <div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Deal Value</div>
                <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-success)' }}>
                  {lead.value ? `$${lead.value.toLocaleString()}` : 'Not set'}
                </div>
              </div>
              {lead.notes && (
                <div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Notes</div>
                  <div style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>{lead.notes}</div>
                </div>
              )}
            </div>
          </div>

          {/* Stage Progression */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 16 }}>Stage</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {STAGES.map(s => (
                <button
                  key={s}
                  className={`btn btn-sm ${lead.status === s ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleStageChange(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Activities */}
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
