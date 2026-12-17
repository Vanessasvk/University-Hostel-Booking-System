// Admin console (CR-06): every sidebar item is a working page.
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { Button, ErrorMessage, Loading, Toast, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { USE_MOCK } from '../../services/api';
import { loadAdmin } from '../../services/adminService';
import { initials } from '../../utils/format';
import useAsync from '../../utils/useAsync';
import useDbVersion from '../../utils/useDb';
import { Drawer } from './AdminParts';
import {
  ChangesSection,
  ComplaintsSection,
  DashboardSection,
  NoticesSection,
  PaymentsSection,
  PenaltiesSection,
  PlansSection,
  RoomsSection,
  SettingsSection,
  StudentDetail,
  StudentsSection,
} from './AdminSections';
import '../../styles/admin.css';

const NAV = [
  { id: 'dashboard', icon: 'grid', label: 'Dashboard', title: 'Dashboard', sub: 'How Bani Hall is doing today' },
  { id: 'students', icon: 'users', label: 'Students', title: 'Students', sub: 'Everyone living in or booked into the hall' },
  { id: 'rooms', icon: 'bed', label: 'Rooms', title: 'Rooms & beds', sub: 'Who is where, free beds and prices' },
  { id: 'payments', icon: 'card', label: 'Payments', title: 'Payments', sub: 'Every fee payment received' },
  { id: 'plans', icon: 'cal', label: 'Instalment plans', title: 'Instalment plans', sub: 'Who pays in parts and what is coming up' },
  { id: 'penalties', icon: 'alert', label: 'Late penalties', title: 'Late penalties', sub: 'Overdue payments, waivers and penalty rules' },
  { id: 'changes', icon: 'swap', label: 'Room changes', title: 'Room changes', sub: 'Requests from students who want to move' },
  { id: 'complaints', icon: 'help', label: 'Complaints', title: 'Complaints', sub: 'Problems reported by residents' },
  { id: 'notices', icon: 'bell', label: 'Notices', title: 'Notices', sub: 'Announcements sent to students' },
  { id: 'settings', icon: 'cog', label: 'Settings', title: 'Settings', sub: 'Hall details and sign-up rules' },
];

export default function AdminDashboard() {
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const tab = new URLSearchParams(location.search).get('tab') || 'dashboard';
  const current = NAV.find((n) => n.id === tab) || NAV[0];
  const version = useDbVersion();
  const { data, loading, error, reload } = useAsync(loadAdmin, [version]);
  const [studentKey, setStudentKey] = useState(null);
  const [toast, showToast] = useToast();

  const go = (id) => {
    navigate(id === 'dashboard' ? '/admin' : `/admin?tab=${id}`);
    window.scrollTo(0, 0);
  };

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const badges = {
    changes: data.changeRequests.filter((c) => c.status === 'Pending').length,
    complaints: data.complaints.filter((c) => c.status !== 'Resolved').length,
    penalties: data.students.filter((s) => s.status === 'Overdue').length,
  };
  const student = studentKey && data.students.find((s) => s.key === studentKey);
  const props = { data, go, toast: showToast, openStudent: setStudentKey, user };

  const Section = {
    dashboard: DashboardSection,
    students: StudentsSection,
    rooms: RoomsSection,
    payments: PaymentsSection,
    plans: PlansSection,
    penalties: PenaltiesSection,
    changes: ChangesSection,
    complaints: ComplaintsSection,
    notices: NoticesSection,
    settings: SettingsSection,
  }[current.id];

  return (
    <div className="admin">
      <aside className="admin__side">
        <div className="admin__brand">
          <span className="admin__logo">BIH</span>
          <div className="col">
            <b>Bani Hall</b>
            <span className="text-xs" style={{ color: 'var(--soft)' }}>Admin console</span>
          </div>
        </div>
        {NAV.map((n) => (
          <button type="button" key={n.id} className={`admin__nav${current.id === n.id ? ' admin__nav--on' : ''}`} onClick={() => go(n.id)} aria-current={current.id === n.id ? 'page' : undefined}>
            <Icon name={n.icon} size={18} />
            {n.label}
            {badges[n.id] > 0 && <span className="badge">{badges[n.id]}</span>}
          </button>
        ))}
        {USE_MOCK && (
          <button type="button" className="admin__nav admin__nav--switch" onClick={() => login('kasante@st.ug.edu.gh', 'demo').then(() => navigate('/home'))}>
            <Icon name="user" size={18} />
            Switch to student view
          </button>
        )}
        <button
          type="button"
          className="admin__nav"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          <Icon name="logout" size={18} />
          Log out
        </button>
      </aside>

      <main className="admin__main">
        <div className="admin__top">
          <div className="col grow">
            <h1 style={{ fontSize: 26, fontWeight: 800 }}>{current.title}</h1>
            <span className="text-sm text-muted">
              {current.sub} · {data.settings.academicYear} · {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>
          {USE_MOCK && (
            <Button size="sm" variant="soft" icon="user" onClick={() => login('kasante@st.ug.edu.gh', 'demo').then(() => navigate('/home'))}>
              Student view
            </Button>
          )}
          <button type="button" className="round-btn admin__bell" style={{ width: 40, height: 40 }} aria-label="Things to do" onClick={() => go('dashboard')}>
            <Icon name="bell" size={18} />
            {badges.changes + badges.complaints > 0 && <span className="admin__dot" />}
          </button>
          <span className="avatar" style={{ width: 40, height: 40, fontSize: 13 }} title={`${user.firstName} ${user.lastName}`}>
            {initials(`${user.firstName} ${user.lastName}`)}
          </span>
        </div>

        {loading && <div className="admin__loading" aria-hidden="true" />}
        <Section key={current.id} {...props} />
      </main>

      {student && (
        <Drawer title={student.name} sub={`${student.studentId} · ${student.booking?.room || 'No room yet'}`} onClose={() => setStudentKey(null)}>
          <StudentDetail s={student} data={data} toast={showToast} />
        </Drawer>
      )}
      <Toast message={toast} />
    </div>
  );
}
