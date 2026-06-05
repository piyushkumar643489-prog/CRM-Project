import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Bell, Search } from 'lucide-react';
import './Topbar.css';

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Overview of your CRM activity' },
  '/leads': { title: 'Leads', subtitle: 'Track and manage your leads' },
  '/customers': { title: 'Customers', subtitle: 'Manage your customer relationships' },
  '/pipeline': { title: 'Pipeline', subtitle: 'Drag and drop deal management' },
  '/activities': { title: 'Activities', subtitle: 'Log calls, emails, meetings & notes' },
  '/reports': { title: 'Reports', subtitle: 'Sales analytics and exports' },
  '/settings': { title: 'Settings', subtitle: 'Manage team and system settings' },
};

export default function Topbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const baseRoute = '/' + pathname.split('/')[1];
  const pageInfo = PAGE_TITLES[baseRoute] || { title: 'CRM', subtitle: '' };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1 className="topbar-title">{pageInfo.title}</h1>
        <p className="topbar-subtitle">{pageInfo.subtitle}</p>
      </div>
      <div className="topbar-right">
        <div className="topbar-date">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
        <div className="topbar-avatar">
          <div className="avatar-placeholder" style={{ width: 36, height: 36, fontSize: 13 }}>
            {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
