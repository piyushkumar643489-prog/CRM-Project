import { useState } from 'react';
import { updateDeal } from '../../api/deals';
import toast from 'react-hot-toast';
import Badge from '../UI/Badge';
import { GripVertical, User } from 'lucide-react';

const STAGES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
const STAGE_COLORS = {
  new: '#6366f1', contacted: '#3b82f6', qualified: '#8b5cf6',
  proposal: '#f59e0b', negotiation: '#f97316', won: '#10b981', lost: '#ef4444',
};

function DealCard({ deal, onDragStart }) {
  const value = deal.value?.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const company = deal.relatedTo?.id?.company || deal.relatedTo?.id?.firstName || 'Unknown';

  return (
    <div
      className="deal-card"
      draggable
      onDragStart={(e) => onDragStart(e, deal._id)}
    >
      <div className="deal-card-title">{deal.title}</div>
      <div className="deal-card-company">{company}</div>
      <div className="deal-card-footer">
        <span className="deal-card-value">{value}</span>
        <span className="deal-card-prob">{deal.probability}%</span>
      </div>
      {deal.assignedTo && (
        <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div className="avatar-placeholder" style={{ width: 22, height: 22, fontSize: 9 }}>
            {deal.assignedTo.name?.split(' ').map(n => n[0]).join('').toUpperCase()}
          </div>
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{deal.assignedTo.name}</span>
        </div>
      )}
    </div>
  );
}

function KanbanColumn({ stage, deals, onDragStart, onDrop, onDragOver, onDragLeave, isDragOver }) {
  const totalValue = deals.reduce((s, d) => s + (d.value || 0), 0);
  const color = STAGE_COLORS[stage];

  return (
    <div className="kanban-column">
      <div className="kanban-column-header">
        <div className="kanban-column-title">
          <div className="kanban-stage-dot" style={{ background: color }} />
          {stage}
        </div>
        <span className="kanban-column-count">{deals.length}</span>
      </div>
      <div className="kanban-column-value">
        ${totalValue.toLocaleString()} pipeline
      </div>
      <div
        className={`kanban-cards ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, stage)}
        onDragLeave={onDragLeave}
        style={{ minHeight: 60 }}
      >
        {deals.map((deal) => (
          <DealCard key={deal._id} deal={deal} onDragStart={onDragStart} />
        ))}
        {deals.length === 0 && !isDragOver && (
          <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--color-text-muted)', fontSize: 12 }}>
            Drop deals here
          </div>
        )}
      </div>
    </div>
  );
}

export default function KanbanBoard({ deals: initialDeals, onDealUpdate }) {
  const [deals, setDeals] = useState(initialDeals || []);
  const [dragId, setDragId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);

  const onDragStart = (e, id) => {
    setDragId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onDragOver = (e, stage) => {
    e.preventDefault();
    setDragOverStage(stage);
  };

  const onDragLeave = () => setDragOverStage(null);

  const onDrop = async (e, targetStage) => {
    e.preventDefault();
    setDragOverStage(null);
    if (!dragId) return;
    const deal = deals.find((d) => d._id === dragId);
    if (!deal || deal.stage === targetStage) return;

    // Optimistic update
    setDeals((prev) => prev.map((d) => d._id === dragId ? { ...d, stage: targetStage } : d));

    try {
      await updateDeal(dragId, { stage: targetStage });
      toast.success(`Deal moved to ${targetStage}`);
      onDealUpdate?.();
    } catch {
      // Revert
      setDeals((prev) => prev.map((d) => d._id === dragId ? { ...d, stage: deal.stage } : d));
      toast.error('Failed to update deal stage');
    }
    setDragId(null);
  };

  // Group by stage
  const byStage = STAGES.reduce((acc, s) => {
    acc[s] = deals.filter((d) => d.stage === s);
    return acc;
  }, {});

  return (
    <div className="kanban-board">
      {STAGES.map((stage) => (
        <KanbanColumn
          key={stage}
          stage={stage}
          deals={byStage[stage]}
          onDragStart={onDragStart}
          onDrop={onDrop}
          onDragOver={(e) => onDragOver(e, stage)}
          onDragLeave={onDragLeave}
          isDragOver={dragOverStage === stage}
        />
      ))}
    </div>
  );
}
