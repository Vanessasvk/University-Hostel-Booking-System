// Screen 04 · Payments (FR-BASE-03)
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { Badge, Button, Card, ErrorMessage, IconTile, Loading, Note, PageTitle, Progress, SectionHeader } from '../components/ui';
import { getPayments, outstandingFor } from '../services/hostelService';
import { formatDate, formatGHS } from '../utils/format';
import useAsync from '../utils/useAsync';
import useDbVersion from '../utils/useDb';

export default function Payments() {
  const version = useDbVersion();
  const { data, loading, error, reload } = useAsync(getPayments, [version]);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { booking, payments, plan } = data;

  if (!booking) {
    return (
      <>
        <PageTitle title="Payments" subtitle="Nothing to pay yet" />
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <IconTile name="card" />
          <b>You haven’t booked a room yet</b>
          <span className="text-sm text-muted">Once you choose a room, your fees and payment plan show up here.</span>
          <Button to="/rooms?onboarding=1">Find a room</Button>
        </Card>
      </>
    );
  }

  const paid = payments.reduce((sum, p) => sum + p.amount, 0);
  const { total: outstanding, items } = outstandingFor(plan);
  const pct = Math.min(100, (paid / booking.totalFee) * 100);
  const lastDue = plan?.instalments[plan.instalments.length - 1]?.dueDate;

  return (
    <>
      <PageTitle title="Payments" subtitle={`${booking.academicYear} academic year · ${booking.block}`} />

      <Card navy>
        <div className="row row--between">
          <span className="text-sm" style={{ color: 'var(--soft)' }}>
            Total paid
          </span>
          {plan && items.length === 0 ? <Badge tone="green">✓ Cleared</Badge> : <Badge tone="amber">Balance due</Badge>}
        </div>
        <div style={{ fontSize: 32, fontWeight: 800 }}>{formatGHS(paid)}</div>
        <Progress value={pct} />
        <div className="grid-3">
          <div className="col">
            <span className="stat__label">Room fee</span>
            <b className="text-sm">{formatGHS(booking.totalFee)}</b>
          </div>
          <div className="col">
            <span className="stat__label">Owed now</span>
            <b className="text-sm">{formatGHS(plan ? outstanding : booking.totalFee, { decimals: outstanding % 1 ? 2 : 0 })}</b>
          </div>
          <div className="col">
            <span className="stat__label">Final deadline</span>
            <b className="text-sm">{lastDue ? formatDate(lastDue) : 'Pick a plan'}</b>
          </div>
        </div>
      </Card>

      <div className="btn-row">
        {plan ? (
          <Button icon="card" to="/payments/pay" disabled={!items.length}>
            Make payment
          </Button>
        ) : (
          <Button icon="cal" to="/payments/plan?onboarding=1">
            Choose a plan
          </Button>
        )}
        <Button variant="outline" icon="download" onClick={() => window.print()}>
          Statement
        </Button>
      </div>

      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className="text-xs text-muted">We accept</span>
        {['MTN MoMo', 'Telecel Cash', 'AT Money', 'Visa', 'Mastercard', 'Bank transfer'].map((m) => (
          <Badge key={m} tone="blue">
            {m}
          </Badge>
        ))}
      </div>

      {plan && (
        <Link to="/payments/instalments" className="card" style={{ flexDirection: 'row', alignItems: 'center', color: 'inherit' }}>
          <IconTile name="cal" />
          <div className="col grow">
            <b style={{ fontSize: 14 }}>Instalment plan</b>
            <span className="text-xs text-muted">
              {plan.instalments.length} instalment{plan.instalments.length > 1 ? 's' : ''} · {plan.instalments.filter((i) => i.status === 'PAID').length} paid
            </span>
          </div>
          <Icon name="chev" size={18} />
        </Link>
      )}

      <SectionHeader title="Receipts" />
      {payments.length === 0 ? (
        <p className="text-sm text-muted">No payments yet. Your receipts will appear here.</p>
      ) : (
        <Card flush>
          {payments.map((p) => (
            <div key={p.id} className="list-item">
              <IconTile name="receipt" />
              <div className="col grow">
                <span className="bold" style={{ fontSize: 14 }}>
                  Payment #{p.id}
                </span>
                <span className="text-xs text-muted">
                  {p.mode} · {formatDate(p.date)}
                </span>
              </div>
              <b style={{ fontSize: 14 }}>{formatGHS(p.amount, { decimals: p.amount % 1 ? 2 : 0 })}</b>
            </div>
          ))}
        </Card>
      )}

      <Note title="Refund policy">
        Fees are non-refundable. If your bed is reassigned to another student, 80% of the amount realised is refunded.
      </Note>
    </>
  );
}
