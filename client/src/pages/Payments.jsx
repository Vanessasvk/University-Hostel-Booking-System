// Screen 04 · Payments (FR-BASE-03)
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { Badge, Button, Card, ErrorMessage, IconTile, Loading, Note, PageTitle, Progress, SectionHeader } from '../components/ui';
import { getPayments } from '../services/hostelService';
import { formatDate, formatGHS } from '../utils/format';
import useAsync from '../utils/useAsync';

export default function Payments() {
  const { data, loading, error, reload } = useAsync(getPayments, []);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { booking, payments, plan } = data;
  const paid = payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = booking.totalFee - paid;
  const pct = (paid / booking.totalFee) * 100;

  return (
    <>
      <PageTitle title="Payments" subtitle={`${booking.academicYear} academic year · ${booking.block}`} />

      <Card navy>
        <div className="row row--between">
          <span className="text-sm" style={{ color: 'var(--soft)' }}>
            Total paid
          </span>
          {balance <= 0 ? <Badge tone="green">✓ Cleared</Badge> : <Badge tone="amber">Balance due</Badge>}
        </div>
        <div style={{ fontSize: 32, fontWeight: 800 }}>{formatGHS(paid)}</div>
        <Progress value={pct} />
        <div className="grid-3">
          <div className="col">
            <span className="stat__label">Amount due</span>
            <b className="text-sm">{formatGHS(booking.totalFee)}</b>
          </div>
          <div className="col">
            <span className="stat__label">Balance</span>
            <b className="text-sm">{formatGHS(balance)}</b>
          </div>
          <div className="col">
            <span className="stat__label">Deadline</span>
            <b className="text-sm">12 Oct 2026</b>
          </div>
        </div>
      </Card>

      <div className="btn-row">
        <Button icon="card" to="/payments/instalments">
          {balance > 0 ? 'Make payment' : 'Instalments'}
        </Button>
        <Button variant="outline" icon="download" onClick={() => window.print()}>
          Statement
        </Button>
      </div>

      {plan && (
        <Link to="/payments/instalments" className="card" style={{ flexDirection: 'row', alignItems: 'center', color: 'inherit' }}>
          <IconTile name="cal" />
          <div className="col grow">
            <b className="text-sm" style={{ fontSize: 14 }}>
              Instalment plan
            </b>
            <span className="text-xs text-muted">
              {plan.instalments.length} instalments · {plan.instalments.filter((i) => i.status === 'PAID').length} paid
            </span>
          </div>
          <Icon name="chev" size={18} className="text-muted" />
        </Link>
      )}

      <SectionHeader title="Receipts" action={`${payments.length} payments`} onAction={() => {}} />
      <Card flush>
        {payments.map((p) => (
          <button type="button" key={p.id} className="list-item">
            <IconTile name="receipt" />
            <div className="col grow">
              <span className="bold" style={{ fontSize: 14 }}>
                Payment #{p.id}
              </span>
              <span className="text-xs text-muted">
                {p.bank} · {p.mode} · {formatDate(p.date)}
              </span>
            </div>
            <b style={{ fontSize: 14 }}>{formatGHS(p.amount)}</b>
            <Icon name="chev" size={18} />
          </button>
        ))}
      </Card>

      <Note title="Refund policy">
        Fees are non-refundable. If your bed is reassigned to another student, 80% of the amount realised is refunded.
      </Note>
    </>
  );
}
