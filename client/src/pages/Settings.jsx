import { useState, useEffect } from 'react';
import { getUsers, updateUser } from '../api/users';
import { register } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/UI/Badge';
import Modal from '../components/UI/Modal';
import toast from 'react-hot-toast';
import { UserPlus, Shield, RefreshCw } from 'lucide-react';

const emptyForm = { name: '', email: '', password: '', role: 'sales_rep', phone: '', department: '' };

export default function Settings() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getUsers();
      setUsers(res.data.data);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await register(form);
      toast.success('User created!');
      setShowModal(false);
      setForm(emptyForm);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create user');
    } finally { setSaving(false); }
  };

  const handleToggleActive = async (u) => {
    try {
      await updateUser(u._id, { isActive: !u.isActive });
      toast.success(`User ${u.isActive ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch { toast.error('Failed to update user'); }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUser(userId, { role: newRole });
      toast.success('Role updated!');
      fetchUsers();
    } catch { toast.error('Failed to update role'); }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">Manage team members and roles</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-icon" onClick={fetchUsers}><RefreshCw size={16} /></button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <UserPlus size={16} /> Add User
          </button>
        </div>
      </div>

      {/* RBAC Info */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <Shield size={18} color="var(--color-accent)" />
          <div className="card-title">Role Permissions</div>
        </div>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Permission</th>
                <th>Super Admin</th><th>Manager</th><th>Sales Rep</th><th>Viewer</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['View all records', '✅', '✅', 'Own only', '✅'],
                ['Create lead/deal', '✅', '✅', '✅', '❌'],
                ['Edit any record', '✅', '✅', 'Own only', '❌'],
                ['Delete records', '✅', '✅', '❌', '❌'],
                ['Manage users', '✅', '❌', '❌', '❌'],
                ['Export reports', '✅', '✅', '❌', '❌'],
              ].map(([perm, ...vals]) => (
                <tr key={perm}>
                  <td style={{ fontWeight: 500 }}>{perm}</td>
                  {vals.map((v, i) => (
                    <td key={i} style={{ textAlign: 'center', color: v === '❌' ? 'var(--color-danger)' : v === '✅' ? 'var(--color-success)' : 'var(--color-warning)' }}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Users Table */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', fontWeight: 700, fontSize: 15 }}>
          Team Members ({users.length})
        </div>
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr><th>User</th><th>Role</th><th>Department</th><th>Status</th><th>Last Login</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar-placeholder" style={{ width: 34, height: 34, fontSize: 13 }}>
                          {u.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {user._id !== u._id ? (
                        <select className="form-select" style={{ width: 'auto' }} value={u.role}
                          onChange={e => handleRoleChange(u._id, e.target.value)}>
                          {['super_admin','manager','sales_rep','viewer'].map(r => (
                            <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                          ))}
                        </select>
                      ) : <Badge value={u.role} />}
                    </td>
                    <td style={{ color: 'var(--color-text-secondary)' }}>{u.department || '—'}</td>
                    <td><Badge value={u.isActive ? 'active' : 'inactive'} /></td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never'}
                    </td>
                    <td>
                      {user._id !== u._id && (
                        <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleToggleActive(u)}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add Team Member"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
              {saving ? 'Creating...' : 'Create User'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCreate}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password *</label>
              <input className="form-input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required minLength={6} />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-select" value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                {['super_admin','manager','sales_rep','viewer'].map(r => (
                  <option key={r} value={r}>{r.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input className="form-input" value={form.department} onChange={e => setForm({...form, department: e.target.value})} />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
