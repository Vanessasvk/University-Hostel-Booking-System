// Screen 03 · Home
import { Link, useNavigate } from 'react-router-dom';
import { USE_MOCK } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Badge, Button, Card, IconTile, Loading, ErrorMessage, SectionHeader } from '../components/ui';
import { getHome, outstandingFor } from '../services/hostelService';
import { formatGHS, initials } from '../utils/format';
import useAsync from '../utils/useAsync';
import useDbVersion from '../utils/useDb';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 17) return 'Good afternoon,';
  return 'Good evening,';
}

function SetupSteps({ booking, plan }) {
  const steps = [
    { label: 'Choose a room', done: Boolean(booking), to: '/rooms?onboarding=1' },
    { label: 'Pick a payment plan', done: Boolean(plan), to: '/payments/plan?onboarding=1' },
    { label: 'Pay your first instalment', done: Boolean(plan?.instalments.some((i) => i.status === 'PAID')), to: '/payments/pay?onboarding=1' },
  ];
  const nextStep = steps.find((s) => !s.done);
  if (!nextStep) return null;
  return (
    <Card navy>
      <span className="text-xs bold" style={{ color: 'var(--amber)', letterSpacing: '.04em' }}>
        GET SET UP · {steps.filter((s) => s.done).length} OF 3 DONE
      </span>
      <div style={{ fontSize: 22, fontWeight: 800 }}>{booking ? 'Almost there!' : 'Let’s get you a room'}</div>
      <div className="stack" style={{ gap: 10 }}>
        {steps.map((s, i) => (
          <div key={s.label} className="row" style={{ gap: 10 }}>
            <span
              className="num"
              style={{ background: s.done ? 'var(--green)' : s === nextStep ? 'var(--amber)' : 'var(--navy-2)', color: s === nextStep ? 'var(--navy)' : '#fff' }}
            >
              {s.done ? <Icon name="check" size={14} /> : i + 1}
            </span>
            <span className="text-sm" style={{ fontWeight: s === nextStep ? 700 : 500, color: s.done ? 'var(--soft)' : '#fff' }}>
              {s.label}
            </span>
          </div>
        ))}
      </div>
      <Button variant="light" to={nextStep.to}>
        {nextStep.label}
      </Button>
    </Card>
  );
}

export default function Home() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const version = useDbVersion();
  const { data, loading, error, reload } = useAsync(getHome, [version]);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { booking, notices, plan, payments, studyRoom, unread } = data;
  const paid = payments.reduce((sum, p) => sum + p.amount, 0);
  const { items } = outstandingFor(plan);
  const overdue = items.some((i) => i.penalty > 0 || new Date(i.dueDate) < new Date(plan.today));
  const balance = booking ? Math.max(0, booking.totalFee - paid) : 0;
  const fullyPaid = booking && plan && items.length === 0;
  const fullName = `${user.firstName} ${user.lastName}`;
  const setupDone = booking && plan && plan.instalments.some((i) => i.status === 'PAID');

  return (
    <>
      <div className="row" style={{ gap: 12 }}>
        <Link to="/profile" className="avatar" aria-label="Open profile">
          {initials(fullName)}
        </Link>
        <div className="col grow">
          <span className="text-sm text-muted">{greeting()}</span>
          <span style={{ fontSize: 18, fontWeight: 700 }}>{fullName}</span>
        </div>
        <Link to="/notifications" className="round-btn" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} style={{ position: 'relative', color: 'var(--ink)' }}>
          <Icon name="bell" />
          {unread > 0 && <span className="dot-badge">{unread > 9 ? '9+' : unread}</span>}
        </Link>
      </div>

      {!setupDone && <SetupSteps booking={booking} plan={plan} />}

      {booking && setupDone && (
        <Card navy>
          <div className="row row--between">
            <span className="text-xs bold" style={{ color: 'var(--amber)', letterSpacing: '.04em' }}>
              YOUR ROOM · {booking.academicYear}
            </span>
            {overdue ? <Badge tone="red">Payment overdue</Badge> : fullyPaid ? <Badge tone="green">✓ Fully paid</Badge> : <Badge tone="amber">On a plan</Badge>}
          </div>
          <div style={{ fontSize: 28, fontWeight: 800 }}>
            {booking.room} · {booking.bed}
          </div>
          <p className="text-sm" style={{ color: 'var(--soft)' }}>
            {booking.block} · {booking.roomType}
          </p>
          <div className="grid-3">
            <div className="stat">
              <span className="stat__label">Paid</span>
              <span className="stat__value">{formatGHS(paid)}</span>
            </div>
            <div className="stat">
              <span className="stat__label">Balance</span>
              <span className="stat__value">{formatGHS(balance)}</span>
            </div>
            <div className="stat">
              <span className="stat__label">Status</span>
              <span className="stat__value">{booking.status}</span>
            </div>
          </div>
          <div className="btn-row">
            <Button variant="light" disabled={!fullyPaid} title={fullyPaid ? undefined : 'Clear your balance to check in'}>
              Check in
            </Button>
            <Button variant="dark" to={items.length ? '/payments/pay' : '/payments'}>
              {items.length ? 'Pay now' : 'View details'}
            </Button>
          </div>
        </Card>
      )}

      <div className="grid-4">
        <Link to={plan ? '/payments/pay' : booking ? '/payments/plan' : '/rooms?onboarding=1'} className="quick">
          <IconTile name="card" />
          Pay fees
        </Link>
        <Link to="/rooms" className="quick">
          <IconTile name="bed" />
          Book room
        </Link>
        <Link to="/notifications" className="quick">
          <IconTile name="bell" />
          Alerts
        </Link>
        <Link to="/support#report" className="quick">
          <IconTile name="alert" tone="red" />
          Report issue
        </Link>
      </div>

      <SectionHeader title="Notices" />
      {notices.map((n) => (
        <Card key={n.id}>
          <div className="row row--top" style={{ gap: 12 }}>
            <IconTile name="bell" tone="amber" />
            <div className="col">
              <span className="bold" style={{ fontSize: 14 }}>
                {n.title}
              </span>
              <span className="text-sm text-muted">{n.body}</span>
            </div>
          </div>
        </Card>
      ))}

      <SectionHeader title="Around Bani" action="Explore" to="/around" />
      <div className="grid-3">
        <Link to="/around" className="mini">
          <IconTile name="food" size={36} />
          <b className="text-sm">Food</b>
          <span className="text-xs text-muted">Canteen &amp; grills</span>
        </Link>
        <Link to="/around" className="mini">
          <IconTile name="scissors" size={36} />
          <b className="text-sm">Salons</b>
          <span className="text-xs text-muted">Hair &amp; barbering</span>
        </Link>
        <Link to="/around" className="mini">
          <IconTile name="book" size={36} />
          <b className="text-sm">Study room</b>
          <span className="text-xs text-muted">{studyRoom.freeSeats} seats free</span>
        </Link>
      </div>

      <div className="row" style={{ background: 'var(--amber-bg)', borderRadius: 16, padding: 14, gap: 12 }}>
        <div className="col grow">
          <b style={{ fontSize: 14 }}>How is Bani treating you?</b>
          <span className="text-xs text-muted">Rate your stay and help improve the hall.</span>
        </div>
        <Button to="/reviews">Rate</Button>
      </div>

      {USE_MOCK && (
        <button type="button" className="switch-view" onClick={() => login('admin@st.ug.edu.gh', 'demo').then(() => navigate('/admin'))}>
          <Icon name="grid" size={18} />
          <span className="grow">
            <b>Switch to admin view</b>
            <span className="text-xs text-muted" style={{ display: 'block' }}>Demo: see what the hall office sees</span>
          </span>
          <Icon name="chev" size={18} />
        </button>
      )}
    </>
  );
}
