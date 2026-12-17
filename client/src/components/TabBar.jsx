import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../services/api';
import Icon from './Icon';
import { unreadCount } from '../services/hostelService';
import useDbVersion from '../utils/useDb';

const TABS = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/rooms', label: 'Book', icon: 'bed' },
  { to: '/payments', label: 'Payments', icon: 'card' },
  { to: '/around', label: 'Around', icon: 'pin' },
  { to: '/support', label: 'Support', icon: 'help' },
];

export default function TabBar() {
  useDbVersion(); // keeps the unread count fresh
  const unread = unreadCount();
  const { login } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="tabbar" aria-label="Main">
      <div className="tabbar__brand">
        <span className="tabbar__logo">BIH</span>
        <b>Bani Hall</b>
      </div>
      {TABS.map((tab) => (
        <NavLink key={tab.to} to={tab.to} className={({ isActive }) => `tabbar__item${isActive ? ' active' : ''}`}>
          <Icon name={tab.icon} size={22} />
          {tab.label}
        </NavLink>
      ))}
      <NavLink to="/notifications" className={({ isActive }) => `tabbar__item--desktop${isActive ? ' tabbar__item active' : ''}`}>
        <Icon name="bell" size={22} />
        Notifications
        {unread > 0 && (
          <span className="badge" style={{ marginLeft: 'auto', background: 'var(--amber)', color: 'var(--navy)' }}>
            {unread}
          </span>
        )}
      </NavLink>
      <NavLink to="/profile" className={({ isActive }) => `tabbar__item--desktop${isActive ? ' tabbar__item active' : ''}`}>
        <Icon name="user" size={22} />
        Profile
      </NavLink>
      {USE_MOCK && (
        <button
          type="button"
          className="tabbar__item--desktop tabbar__switch"
          onClick={() => login('admin@st.ug.edu.gh', 'demo').then(() => navigate('/admin'))}
        >
          <Icon name="grid" size={22} />
          Switch to admin view
        </button>
      )}
    </nav>
  );
}
