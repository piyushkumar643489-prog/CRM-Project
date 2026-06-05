import { useState, useEffect } from 'react';
import { getReports } from '../api/dashboard';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/UI/Badge';
import toast from 'react-hot-toast';
import { Download, RefreshCw, BarChart3 } from 'lucide-react';
import RevenueChart from '../components/Charts/RevenueChart';
import FunnelChart from '../components/Charts/FunnelChart';
import { getDashboard } from '../api/dashboard';

export default function Reports() {
  const { canManage } = useAuth();
  const [deals, setDeals] = useState([]);
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        getReports({ startDate, endDate }),
        getDashboard(),
      ]);
      setDeals(r1.data.data || []);
      setDashData(r2.data.data);
    } catch { toast.error('Failed to load reports'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const handleExport = async () => {
    try {
      const res = await getReports({ startDate, endDate, format: 'csv' });
      const blob = new Blob([res.data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `crm-report-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Report exported!');
    } catch { toast.error('Export failed'); }
  };

  const totalValue = deals.reduce((s, d) => s + (d.value || 0), 0);
  const wonValue = deals.filter(d => d.stage === 'won').reduce((s, d) => s + (d.value || 0), 0);
  const winRate = deals.length > 0 ? Math.round(deals.filter(d => d.stage === 'won').length / deals.length * 100) : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle">Sales analytics and data export</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-secondary btn-icon" onClick={fetchData}><RefreshCw size={16} /></button>
          {canManage() && (
            <button className="btn btn-primary" onClick={handleExport}>
              <Download size={16} /> Export CSV
            </button>
          )}
        </div>
      </div>

      {/* Date Filters */}
      <div className="filter-bar" style={{ marginBottom: 24 }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label" style={{ marginBottom: 4 }}>From</label>
          <input className="form-input" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label" style={{ marginBottom: 4 }}>To</label>
          <input className="form-input" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
        </div>
        <button className="btn btn-secondary" onClick={fetchData} style={{ alignSelf: 'flex-end' }}>Apply</button>
      </div>

      {/* Summary KPIs */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Deals', value: deals.length, color: '#6366f1' },
          { label: 'Pipeline Value', value: `$${totalValue.toLocaleString()}`, color: '#f59e0b' },
          { label: 'Won Revenue', value: `$${wonValue.toLocaleString()}`, color: '#10b981' },
          { label: 'Win Rate', value: `${winRate}%`, color: '#3b82f6' },
        ].map(k => (
          <div key={k.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: k.color }} />
              <div className="stat-label">{k.label}</div>
            </div>
            <div className="stat-value" style={{ fontSize: 24 }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      {dashData && (
        <div className="grid-2" style={{ marginBottom: 24 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Monthly Revenue</div>
            </div>
            <RevenueChart data={dashData.monthlyRevenue} />
          </div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Deals by Stage</div>
            </div>
            <FunnelChart data={dashData.dealsByStage} />
          </div>
        </div>
      )}

      {/* Deals Table */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <BarChart3 size={18} color="var(--color-accent)" />
          <span style={{ fontWeight: 700, fontSize: 15 }}>Deal Report ({deals.length})</span>
        </div>
        {loading ? (
          <div className="loading-spinner"><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th><th>Stage</th><th>Value</th><th>Probability</th>
                  <th>Assigned To</th><th>Close Date</th><th>Created</th>
                </tr>
              </thead>
              <tbody>
                {deals.map(d => (
                  <tr key={d._id}>
                    <td style={{ fontWeight: 600 }}>{d.title}</td>
                    <td><Badge value={d.stage} /></td>
                    <td style={{ color: 'var(--color-success)', fontWeight: 600 }}>${d.value?.toLocaleString()}</td>
                    <td>{d.probability}%</td>
                    <td>{d.assignedTo?.name || '—'}</td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {d.expectedCloseDate ? new Date(d.expectedCloseDate).toLocaleDateString() : '—'}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                      {new Date(d.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
