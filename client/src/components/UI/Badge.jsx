// Badge component for status/stage/role display
const STAGE_COLORS = {
  new: 'new', contacted: 'contacted', qualified: 'qualified',
  proposal: 'proposal', negotiation: 'negotiation', won: 'won', lost: 'lost',
  active: 'active', inactive: 'inactive', churned: 'churned',
  super_admin: 'super_admin', manager: 'manager', sales_rep: 'sales_rep', viewer: 'viewer',
  call: 'call', email: 'email', meeting: 'meeting', note: 'note', task: 'task',
};

export default function Badge({ value, label }) {
  const key = (value || '').toLowerCase();
  const colorClass = `badge-${STAGE_COLORS[key] || 'inactive'}`;
  const display = label || (value || '').replace(/_/g, ' ');
  return <span className={`badge ${colorClass}`}>{display}</span>;
}
