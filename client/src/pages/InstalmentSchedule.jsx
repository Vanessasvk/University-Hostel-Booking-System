// Screen 11 · Instalment schedule (CR-05, FR-EVO-05.3–05.6)
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { Badge, Button, Card, ErrorMessage, Loading, PageHeader, Progress } from '../components/ui';
import { getInstalmentPlan } from '../services/hostelService';
import useDbVersion from '../utils/useDb';
import { formatDate, formatGHS } from '../utils/format';
import { calculatePenalty, DEFAULT_POLICY } from '../utils/penalty';
import useAsync from '../utils/useAsync';

export default function InstalmentSchedule() {
  const version = useDbVersion();
  const { data, loading, error, reload } = useAsync(getInstalmentPlan, [version]);

  if (loading && !data) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) {
    return (
      <>
        <PageHeader title="Instalments" />
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <b>No payment plan yet</b>
          <span className="text-sm text-muted">Book a room and choose a plan to see your schedule.</span>
          <Button to="/payments/plan">Choose a plan</Button>
        </Card>
      </>
    );
  }
  const TODAY = data.today;

  const rows = data.instalments.map((inst) => {
    const paidLate =
      inst.status === 'PAID' && inst.paidDate && new Date(inst.paidDate) > new Date(inst.dueDate);
    const calc =
      inst.status === 'PAID' ? null : calculatePenalty({ amount: inst.amount, dueDate: inst.dueDate, today: TODAY });
    const status = inst.status === 'PAID' ? 'PAID' : calc.daysLate > 0 ? 'OVERDUE' : 'PENDING';
    return { ...inst, status, paidLate, calc };
  });

  const paid = rows.filter((r) => r.status === 'PAID').reduce((s, r) => s + r.amount, 0);
  const open = rows.filter((r) => r.status !== 'PAID');
  const outstanding = open.reduce((s, r) => s + r.amount + (r.calc?.penalty || 0), 0);
  const penalties = open.reduce((s, r) => s + (r.calc?.penalty || 0), 0);
  const overdueRows = rows.filter((r) => r.status === 'OVERDUE');
  const overdue = overdueRows[0];

  return (
    <>
      <PageHeader title="Payments" />
      <p className="text-sm text-muted">{data.instalments.length}-instalment plan · 2026/27</p>

      <Card navy>
        <div className="row row--between">
          <span className="text-sm" style={{ color: 'var(--soft)' }}>
            Outstanding now
          </span>
          {overdue ? <Badge tone="red">{overdueRows.length} overdue</Badge> : <Badge tone="green">Up to date</Badge>}
        </div>
        <div style={{ fontSize: 32, fontWeight: 800 }}>{formatGHS(outstanding, { decimals: 2 })}</div>
        {penalties > 0 && (
          <span className="text-xs" style={{ color: 'var(--soft)' }}>
            {formatGHS(outstanding - penalties, { decimals: 2 })} instalment + {formatGHS(penalties, { decimals: 2 })} late
            penalty
          </span>
        )}
        <Progress value={(paid / data.totalFee) * 100} />
        <div className="grid-3">
          <div className="col">
            <span className="stat__label">Paid</span>
            <b className="text-sm">{formatGHS(paid)}</b>
          </div>
          <div className="col">
            <span className="stat__label">Plan total</span>
            <b className="text-sm">{formatGHS(data.totalFee)}</b>
          </div>
          <div className="col">
            <span className="stat__label">Progress</span>
            <b className="text-sm">{Math.round((paid / data.totalFee) * 100)}%</b>
          </div>
        </div>
      </Card>

      {overdue && (
        <div className="note note--red" style={{ flexDirection: 'column', gap: 12, padding: 16, borderRadius: 16 }}>
          <div className="row row--top">
            <Icon name="alert" />
            <div>
              <b style={{ fontSize: 14 }}>
                Instalment {overdue.no} is {overdue.calc.daysLate} days overdue
              </b>
              A {formatGHS(overdue.calc.penalty, { decimals: 2 })} penalty has been added.
              {overdue.calc.nextIncrease && overdue.calc.penalty > 0 &&
                ` It rises to ${formatGHS(overdue.calc.nextIncrease.penalty, { decimals: 2 })} on ${formatDate(overdue.calc.nextIncrease.date, { withYear: false })}.`}
            </div>
          </div>
          <Button variant="danger" icon="card" block to="/payments/pay">
            Pay {formatGHS(outstanding, { decimals: 2 })} now
          </Button>
        </div>
      )}

      {!overdue && open.length > 0 && (
        <Button icon="card" block to="/payments/pay">
          Pay next instalment
        </Button>
      )}

      <div className="row row--between">
        <h2 className="h-section">Instalments</h2>
        <Link to="/payments/plan" className="link-btn">
          Change plan
        </Link>
      </div>

      {rows.map((r) => {
        const isPaid = r.status === 'PAID';
        return (
          <Card key={r.no} style={{ gap: 8 }}>
            <div className="row" style={{ gap: 12 }}>
              <span className={`tile ${isPaid ? 'tile--green' : 'tile--red'}`} style={{ width: 36, height: 36 }}>
                <Icon name={isPaid ? 'check' : 'clock'} size={18} />
              </span>
              <div className="col grow">
                <b style={{ fontSize: 14 }}>Instalment {r.no}</b>
                <span className="text-xs text-muted">
                  Due {formatDate(r.dueDate, { withYear: false })} ·{' '}
                  {isPaid ? `paid ${formatDate(r.paidDate, { withYear: false })}` : 'not paid'}
                </span>
              </div>
              <div className="col" style={{ alignItems: 'flex-end', gap: 4 }}>
                <b style={{ fontSize: 14 }}>{formatGHS(r.amount, { decimals: 2 })}</b>
                <Badge tone={isPaid ? 'green' : r.status === 'OVERDUE' ? 'red' : 'amber'}>
                  {isPaid ? 'Paid' : r.status === 'OVERDUE' ? 'Overdue' : 'Pending'}
                </Badge>
              </div>
            </div>
            {r.paidLate && (
              <span className="text-xs text-muted" style={{ fontWeight: 500 }}>
                No penalty: paid within the {DEFAULT_POLICY.graceDays}-day grace period
              </span>
            )}
            {r.calc?.penalty > 0 && (
              <Link to={`/payments/penalty/${r.no}`} className="row row--between text-xs" style={{ color: 'var(--red)', fontWeight: 600 }}>
                <span>
                  + {formatGHS(r.calc.penalty, { decimals: 2 })} late penalty ({Math.round(r.calc.rate * 100)}%)
                </span>
                <span className="row" style={{ gap: 2 }}>
                  See breakdown <Icon name="chev" size={14} />
                </span>
              </Link>
            )}
          </Card>
        );
      })}
    </>
  );
}
