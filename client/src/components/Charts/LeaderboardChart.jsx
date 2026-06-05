export default function LeaderboardChart({ data = [] }) {
  const max = Math.max(...data.map((d) => d.totalValue), 1);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {data.length === 0 && (
        <div className="empty-state" style={{ padding: 24 }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🏆</div>
          <div className="empty-state-title" style={{ fontSize: 14 }}>No data yet</div>
        </div>
      )}
      {data.map((rep, idx) => {
        const initials = rep.rep?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || '?';
        const pct = Math.round((rep.totalValue / max) * 100);
        return (
          <div key={rep._id} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: 'var(--color-text-muted)', fontSize: 12, fontWeight: 700, width: 18 }}>
              #{idx + 1}
            </span>
            <div className="avatar-placeholder" style={{ width: 32, height: 32, fontSize: 12, flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                  {rep.rep?.name || 'Unknown'}
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-success)' }}>
                  ${rep.totalValue?.toLocaleString()}
                </span>
              </div>
              <div style={{ height: 6, background: 'var(--color-bg-input)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${pct}%`,
                  background: idx === 0
                    ? 'linear-gradient(90deg, #f59e0b, #f97316)'
                    : 'linear-gradient(90deg, var(--color-accent), var(--color-accent-2))',
                  borderRadius: 3,
                  transition: 'width 0.6s ease',
                }} />
              </div>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{rep.count} deals won</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
