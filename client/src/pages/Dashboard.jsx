import { useState, useEffect } from 'react';
import { getDashboard } from '../api/dashboard';
import { useAuth } from '../context/AuthContext';
import RevenueChart from '../components/Charts/RevenueChart';
import FunnelChart from '../components/Charts/FunnelChart';
import LeaderboardChart from '../components/Charts/LeaderboardChart';
import ActivityFeed from '../components/UI/ActivityFeed';
import { Users, UserCheck, Briefcase, TrendingUp, Award, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then((res) => setData(res.data.data))
      .catch(() => setError('Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;
  if (error) return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 20, color: 'var(--color-danger)' }}>
      <AlertCircle size={20} /> {error}
    </div>
  );

  const { kpis, dealsByStage, recentActivities, topReps, monthlyRevenue } = data;

  const statCards = [
    { label: 'Total Leads', value: kpis.totalLeads, icon: Users, colorClass: 'purple', change: `+${kpis.newLeadsThisMonth} this month`, positive: true },
    { label: 'Customers', value: kpis.totalCustomers, icon: UserCheck, colorClass: 'blue', change: 'Total accounts', positive: true },
    { label: 'Open Deals', value: kpis.openDeals, icon: Briefcase, colorClass: 'yellow', change: `${kpis.wonDeals} won · ${kpis.lostDeals} lost` },
    { label: 'Total Revenue', value: `$${(kpis.totalRevenue || 0).toLocaleString()}`, icon: TrendingUp, colorClass: 'green', change: `${kpis.winRate}% win rate`, positive: true },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's what's happening with your sales today.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="stat-card">
              <div className={`stat-icon ${stat.colorClass}`}><Icon size={20} /></div>
              <div className="stat-label">{stat.label}</div>
              <div className="stat-value">{stat.value}</div>
              <div className={`stat-change ${stat.positive ? 'positive' : ''}`}>
                {stat.change}
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Revenue Over Time</div>
              <div className="card-subtitle">Monthly won deal revenue</div>
            </div>
          </div>
          <RevenueChart data={monthlyRevenue} />
        </div>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Pipeline by Stage</div>
              <div className="card-subtitle">Deals per stage</div>
            </div>
          </div>
          <FunnelChart data={dealsByStage} />
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">🏆 Top Performers</div>
              <div className="card-subtitle">By won deal revenue</div>
            </div>
          </div>
          <LeaderboardChart data={topReps} />
        </div>
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Activity</div>
              <div className="card-subtitle">Latest team updates</div>
            </div>
          </div>
          <ActivityFeed activities={recentActivities} limit={6} />
        </div>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
