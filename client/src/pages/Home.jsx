// Screen 03 · Home
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Badge, Button, Card, IconTile, Loading, ErrorMessage, SectionHeader } from '../components/ui';
import { getHome } from '../services/hostelService';
import { formatGHS, initials } from '../utils/format';
import useAsync from '../utils/useAsync';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning,';
  if (h < 17) return 'Good afternoon,';
  return 'Good evening,';
}

export default function Home() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(getHome, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { booking, notices, plan, studyRoom } = data;
  const paid = plan.instalments.filter((i) => i.status === 'PAID').reduce((sum, i) => sum + i.amount, 0);
  const balance = plan.totalFee - paid;
  const overdue = plan.instalments.some((i) => i.status === 'OVERDUE');
  const fullName = `${user.firstName} ${user.lastName}`;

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
        <button type="button" className="round-btn" aria-label="Notifications">
          <Icon name="bell" />
        </button>
      </div>

      <Card navy>
        <div className="row row--between">
          <span className="text-xs bold" style={{ color: 'var(--amber)', letterSpacing: '.04em' }}>
            YOUR ROOM · {booking.academicYear}
          </span>
          {overdue ? <Badge tone="red">Payment overdue</Badge> : <Badge tone="green">✓ Fully paid</Badge>}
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
          <Button variant="light" disabled={overdue} title={overdue ? 'Clear your balance to check in' : undefined}>
            Check in
          </Button>
          <Button variant="dark" to="/payments">
            View details
          </Button>
        </div>
      </Card>

      <div className="grid-4">
        <Link to="/payments/instalments" className="quick">
          <IconTile name="card" />
          Pay fees
        </Link>
        <Link to="/rooms" className="quick">
          <IconTile name="bed" />
          Book room
        </Link>
        <Link to="/signup?stay=vacation" className="quick">
          <IconTile name="sun" />
          Vacation
        </Link>
        <Link to="/support#report" className="quick">
          <IconTile name="alert" tone="red" />
          Report issue
        </Link>
      </div>

      <SectionHeader title="Notices" action="See all" onAction={() => {}} />
      {notices.map((n) => (
        <Card key={n.id}>
          <div className="row row--top" style={{ gap: 12 }}>
            <IconTile name="bell" tone="amber" />
            <div className="col">
              <span className="bold text-sm" style={{ fontSize: 14 }}>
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
    </>
  );
}
