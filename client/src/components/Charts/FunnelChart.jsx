import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const STAGE_COLORS = {
  new: '#6366f1', contacted: '#3b82f6', qualified: '#8b5cf6',
  proposal: '#f59e0b', negotiation: '#f97316', won: '#10b981', lost: '#ef4444',
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div style={{
        background: 'var(--color-bg-card)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-md)',
        padding: '10px 14px',
      }}>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>{payload[0].payload._id}</p>
        <p style={{ color: 'var(--color-text-primary)', fontWeight: 700 }}>{payload[0].value} deals</p>
        <p style={{ color: 'var(--color-success)', fontSize: 12 }}>${payload[0].payload.value?.toLocaleString()}</p>
      </div>
    );
  }
  return null;
};

export default function FunnelChart({ data = [] }) {
  const stages = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
  const chartData = stages.map((s) => {
    const found = data.find((d) => d._id === s);
    return { _id: s, count: found?.count || 0, value: found?.value || 0 };
  });

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <XAxis dataKey="_id" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {chartData.map((entry) => (
              <Cell key={entry._id} fill={STAGE_COLORS[entry._id] || '#6366f1'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
