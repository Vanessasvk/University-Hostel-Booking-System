// Screen 12 · Late penalty breakdown (CR-05, FR-EVO-05.4, 05.6, 05.8)
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { Button, Card, ErrorMessage, Field, Loading, PageHeader, Toast, useToast } from '../components/ui';
import { getInstalmentPlan, requestWaiver } from '../services/hostelService';
import { formatDate, formatGHS } from '../utils/format';
import { calculatePenalty, DEFAULT_POLICY } from '../utils/penalty';
import useAsync from '../utils/useAsync';

function Row({ label, value, strong, color }) {
  return (
    <div className="kv">
      <span>{label}</span>
      <span style={{ fontWeight: strong ? 700 : 600, color }}>{value}</span>
    </div>
  );
}

export default function PenaltyBreakdown() {
  const { no } = useParams();
  const { data, loading, error, reload } = useAsync(getInstalmentPlan, []);
  const [showWaiver, setShowWaiver] = useState(false);
  const [reason, setReason] = useState('');
  const [toast, showToast] = useToast();

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  if (!data) return <p className="empty">No payment plan yet.</p>;
  const TODAY = data.today;
  const inst = data.instalments.find((i) => String(i.no) === String(no));
  if (!inst) return <p className="empty">Instalment not found.</p>;

  const p = DEFAULT_POLICY;
  const c = calculatePenalty({ amount: inst.amount, dueDate: inst.dueDate, today: TODAY });
  const graceEnd = new Date(inst.dueDate);
  graceEnd.setDate(graceEnd.getDate() + p.graceDays);
  const lastCharge = new Date(inst.dueDate);
  lastCharge.setDate(lastCharge.getDate() + p.graceDays + c.weeks * 7);
  const pct = Math.round(c.rate * 100);

  async function sendWaiver(e) {
    e.preventDefault();
    await requestWaiver(inst.no, reason);
    setShowWaiver(false);
    setReason('');
    showToast('Waiver request sent. The penalty is frozen while it’s reviewed.');
  }

  return (
    <>
      <PageHeader title="Late penalty" />
      <p className="text-sm text-muted">
        Instalment {inst.no} of {data.instalments.length} · Room LB-214
      </p>

      <Card style={{ alignItems: 'center', gap: 6, padding: 20, borderRadius: 20 }}>
        <span className="tile tile--red" style={{ width: 48, height: 48 }}>
          <Icon name="calc" size={24} />
        </span>
        <span style={{ fontSize: 34, fontWeight: 800, color: 'var(--red)' }}>{formatGHS(c.penalty, { decimals: 2 })}</span>
        <span className="text-sm text-muted" style={{ fontWeight: 500 }}>
          Current penalty · {pct}% of {formatGHS(inst.amount, { decimals: 2 })}
        </span>
      </Card>

      <h2 className="h-section">How it’s calculated</h2>
      <Card style={{ gap: 10 }}>
        <Row label="Amount overdue" value={formatGHS(inst.amount, { decimals: 2 })} />
        <Row label="Due date" value={formatDate(inst.dueDate)} />
        <Row label="Today" value={formatDate(TODAY)} />
        <Row label="Days late" value={`${c.daysLate} days`} />
        <Row label="Grace period" value={`− ${p.graceDays} days`} />
        <div className="divider" />
        <Row label="Chargeable days" value={`${c.chargeableDays} days`} />
        <Row label="Full weeks charged" value={`${c.weeks} weeks`} />
        <Row label="Rate" value={`${p.ratePerWeek * 100}% per week`} />
        <div className="divider" />
        <Row
          label={`Penalty (${c.weeks} × ${p.ratePerWeek * 100}% = ${pct}%)`}
          value={formatGHS(c.penalty, { decimals: 2 })}
          strong
          color="var(--red)"
        />
        <Row label={`Maximum (${p.cap * 100}% cap)`} value={formatGHS(c.maxPenalty, { decimals: 2 })} />
      </Card>

      <h2 className="h-section">What happens next</h2>
      <Card style={{ gap: 14 }}>
        {[
          { date: graceEnd, title: 'Grace period ended', note: 'Penalty starts counting', color: 'var(--muted)' },
          c.weeks > 0 && {
            date: lastCharge,
            title: `Week ${c.weeks} charged`,
            note: `${pct}% · ${formatGHS(c.penalty, { decimals: 2 })}`,
            color: 'var(--amber)',
          },
          c.nextIncrease && {
            date: c.nextIncrease.date,
            title: `Week ${c.weeks + 1} charged${c.nextIncrease.rate >= p.cap ? ' · cap reached' : ''}`,
            note: `${Math.round(c.nextIncrease.rate * 100)}% · ${formatGHS(c.nextIncrease.penalty, { decimals: 2 })}${c.nextIncrease.rate >= p.cap ? ' (maximum)' : ''}`,
            color: 'var(--red)',
          },
        ]
          .filter(Boolean)
          .map((item) => (
            <div key={item.title} className="row row--top" style={{ gap: 12 }}>
              <span style={{ width: 12, height: 12, borderRadius: '50%', background: item.color, marginTop: 4, flex: 'none' }} />
              <div className="col">
                <b className="text-sm">
                  {formatDate(item.date, { withYear: false })} · {item.title}
                </b>
                <span className="text-xs text-muted">{item.note}</span>
              </div>
            </div>
          ))}
      </Card>

      {showWaiver ? (
        <form className="card" onSubmit={sendWaiver}>
          <b>Request a waiver</b>
          <Field
            label="Why should the penalty be waived?"
            as="textarea"
            rows={4}
            required
            placeholder="e.g. My sponsor’s payment was delayed by the bank…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="btn-row">
            <Button variant="outline" onClick={() => setShowWaiver(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!reason.trim()}>
              Send request
            </Button>
          </div>
        </form>
      ) : (
        <div className="btn-row">
          <Button to="/payments/pay">Pay now</Button>
          <Button variant="outline" onClick={() => setShowWaiver(true)}>
            Request waiver
          </Button>
        </div>
      )}

      <p className="text-xs text-muted">
        Waivers are reviewed by the hall office within 3 working days. The penalty is frozen while a waiver is under review.
      </p>
      <Toast message={toast} />
    </>
  );
}
