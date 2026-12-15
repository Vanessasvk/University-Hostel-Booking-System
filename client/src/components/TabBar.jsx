import { NavLink } from 'react-router-dom';
import Icon from './Icon';

const TABS = [
  { to: '/home', label: 'Home', icon: 'home' },
  { to: '/rooms', label: 'Book', icon: 'bed' },
  { to: '/payments', label: 'Payments', icon: 'card' },
  { to: '/around', label: 'Around', icon: 'pin' },
  { to: '/support', label: 'Support', icon: 'help' },
];

export default function TabBar() {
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
      <NavLink to="/profile" className={({ isActive }) => `tabbar__item--desktop${isActive ? ' tabbar__item active' : ''}`}>
        <Icon name="user" size={22} />
        Profile
      </NavLink>
    </nav>
  );
}
