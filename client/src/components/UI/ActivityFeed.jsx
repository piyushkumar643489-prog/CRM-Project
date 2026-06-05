import { formatDistanceToNow } from 'date-fns';
import Badge from './Badge';
import { Phone, Mail, Users, FileText, CheckSquare } from 'lucide-react';

const ICONS = {
  call: { icon: Phone, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
  email: { icon: Mail, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
  meeting: { icon: Users, color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
  note: { icon: FileText, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  task: { icon: CheckSquare, color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
};

export default function ActivityFeed({ activities = [], limit }) {
  const items = limit ? activities.slice(0, limit) : activities;
  if (!items.length) {
    return (
      <div className="empty-state" style={{ padding: 32 }}>
        <div className="empty-state-icon">📋</div>
        <div className="empty-state-title">No activities yet</div>
        <div className="empty-state-desc">Log a call, email, or meeting to get started.</div>
      </div>
    );
  }
  return (
    <div className="activity-timeline">
      {items.map((act) => {
        const config = ICONS[act.type] || ICONS.note;
        const Icon = config.icon;
        return (
          <div key={act._id} className="activity-item">
            <div className="activity-icon" style={{ background: config.bg, color: config.color }}>
              <Icon size={15} />
            </div>
            <div className="activity-content">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="activity-subject">{act.subject}</span>
                <Badge value={act.type} />
              </div>
              {act.description && (
                <div className="activity-description">{act.description}</div>
              )}
              <div className="activity-meta">
                {act.createdBy?.name && <span>{act.createdBy.name} · </span>}
                {act.createdAt && (
                  <span>{formatDistanceToNow(new Date(act.createdAt), { addSuffix: true })}</span>
                )}
                {act.duration && <span> · {act.duration} min</span>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
