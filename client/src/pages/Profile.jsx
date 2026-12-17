// Screen 09 · Profile (FR-BASE-01.5)
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Icon';
import { Badge, Card, ErrorMessage, IconTile, Loading, SectionHeader } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { getProfile } from '../services/hostelService';
import { USE_MOCK } from '../services/api';

const DEMO_ADMIN = 'admin@st.ug.edu.gh';
import { formatDate, initials, maskPhone } from '../utils/format';
import useAsync from '../utils/useAsync';

function Info({ icon, label, value }) {
  const missing = !value;
  return (
    <div className="list-item" style={{ padding: '12px 16px' }}>
      <span className="text-muted" style={{ display: 'inline-flex' }}>
        <Icon name={icon} size={18} />
      </span>
      <div className="col grow">
        <span className="text-xs text-muted" style={{ fontWeight: 500 }}>
          {label}
        </span>
        <span style={{ fontSize: 14, fontWeight: missing ? 500 : 600, color: missing ? 'var(--link)' : undefined }}>
          {missing ? 'Not added yet' : value}
        </span>
      </div>
      {missing && <Badge tone="blue">Add</Badge>}
    </div>
  );
}

function NavRow({ icon, label, sub, danger, onClick }) {
  return (
    <button type="button" className="list-item" onClick={onClick}>
      <IconTile name={icon} tone={danger ? 'red' : undefined} size={36} />
      <div className="col grow">
        <span style={{ fontSize: 14, fontWeight: 600, color: danger ? 'var(--red)' : undefined }}>{label}</span>
        {sub && <span className="text-xs text-muted">{sub}</span>}
      </div>
      {!danger && <Icon name="chev" size={18} />}
    </button>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const { logout, login } = useAuth();
  const { data: p, loading, error, reload } = useAsync(getProfile, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const fullName = `${p.firstName} ${p.lastName}`;
  const fields = [p.email, p.phone, p.institution, p.programme, p.nationality, p.address, p.guardian?.name, p.guardian?.phone];
  const done = Math.round((fields.filter(Boolean).length / fields.length) * 100);
  const missing = fields.filter((f) => !f).length;

  return (
    <>
      <div className="card card--navy profile-hero" style={{ margin: '-16px -20px 0', borderRadius: '0 0 28px 28px', gap: 16 }}>
        <div className="row row--between">
          <button type="button" className="round-btn" style={{ background: 'var(--navy-2)', border: 0, color: '#fff', width: 40, height: 40 }} onClick={() => navigate(-1)} aria-label="Go back">
            <Icon name="back" />
          </button>
          <b style={{ fontSize: 16 }}>My profile</b>
          <button type="button" className="round-btn" style={{ background: 'var(--navy-2)', border: 0, color: '#fff', width: 40, height: 40 }} aria-label="Edit profile">
            <Icon name="edit" size={18} />
          </button>
        </div>
        <div className="row" style={{ gap: 14 }}>
          <span className="avatar" style={{ width: 72, height: 72, background: '#fff', color: 'var(--navy)', fontSize: 24, fontWeight: 800 }}>
            {initials(fullName)}
          </span>
          <div className="col" style={{ gap: 4 }}>
            <b style={{ fontSize: 20, fontWeight: 800 }}>{fullName}</b>
            <span className="text-sm" style={{ color: 'var(--soft)' }}>
              {p.institution} · ID {p.studentId}{p.level ? ` · Level ${p.level}` : ''}
            </span>
            <span className="row" style={{ gap: 6 }}>
              {p.booking ? (
                <Badge tone="white">
                  {p.booking.room} · {p.booking.block.replace(' Block', '')}
                </Badge>
              ) : (
                <Badge tone="amber">No room yet</Badge>
              )}
            </span>
          </div>
        </div>
        <div style={{ background: 'var(--navy-2)', borderRadius: 14, padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="row row--between">
            <span className="text-sm bold">Profile {done}% complete</span>
            <span className="text-xs" style={{ color: 'var(--soft)' }}>
              {missing} item{missing === 1 ? '' : 's'} missing
            </span>
          </div>
          <div style={{ height: 6, borderRadius: 9, background: 'var(--navy)' }}>
            <div style={{ width: `${done}%`, height: '100%', background: 'var(--amber)', borderRadius: 9 }} />
          </div>
        </div>
      </div>

      <SectionHeader title="Personal details" action="Edit" onAction={() => {}} />
      <Card flush>
        <Info icon="mail" label="Email" value={p.email} />
        <Info icon="phone" label="Phone" value={maskPhone(p.phone)} />
        <Info icon="cap" label="Institution" value={p.institution} />
        <Info icon="doc" label="Programme" value={p.programme} />
        <Info icon="pin" label="Nationality" value={p.nationality} />
        <Info icon="pin" label="Home address" value={p.address} />
      </Card>

      <SectionHeader title="Emergency contact" action="Edit" onAction={() => {}} />
      <Card flush>
        <Info icon="users" label="Guardian" value={p.guardian?.name} />
        <Info icon="phone" label="Guardian phone" value={maskPhone(p.guardian?.phone)} />
      </Card>

      <h2 className="h-section">Account</h2>
      <Card flush>
        <NavRow icon="lock" label="Change password" sub={`Last changed ${formatDate(p.passwordChangedAt)}`} />
        <NavRow icon="bell" label="Notifications" sub="Payments, notices, complaint updates" />
        <NavRow icon="swap" label="My room change" sub="Track your request" onClick={() => navigate('/rooms/change/status')} />
        <NavRow icon="star" label="Rate Bani" sub="Share your experience" onClick={() => navigate('/reviews')} />
        <NavRow icon="doc" label="Tenancy agreement" sub="Signed · 2026/27" />
      </Card>
      {USE_MOCK && (
        <Card flush>
          <NavRow icon="grid" label="Switch to admin view" sub="Demo: see the hall office dashboard" onClick={() => login(DEMO_ADMIN, 'demo').then(() => navigate('/admin'))} />
        </Card>
      )}
      <Card flush>
        <NavRow
          icon="logout"
          label="Log out"
          danger
          onClick={() => {
            logout();
            navigate('/login', { replace: true });
          }}
        />
      </Card>
    </>
  );
}
