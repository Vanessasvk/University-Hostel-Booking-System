// Screen 10 · Choose instalment plan (CR-05, FR-EVO-05.1–05.2)
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Badge, Button, Card, ErrorMessage, IconTile, Loading, Note, PageHeader } from '../components/ui';
import { choosePlan, getPlanOptions } from '../services/hostelService';
import { formatDate, formatGHS } from '../utils/format';
import { DEFAULT_POLICY } from '../utils/penalty';
import useAsync from '../utils/useAsync';

// Plans with fewer parts use the earliest due dates (e.g. 2 parts → 15 Aug, 15 Sep).
function buildSchedule(plan, totalFee, dueDates) {
  if (!plan) return [];
  const amounts = plan.split.map((share) => Math.round(totalFee * share));
  amounts[amounts.length - 1] += totalFee - amounts.reduce((a, b) => a + b, 0); // fix rounding
  return amounts.map((amount, i) => ({ no: i + 1, amount, share: plan.split[i], dueDate: dueDates[i] }));
}

export default function InstalmentPlan() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const onboarding = params.get('onboarding') === '1';
  const { data, loading, error, reload } = useAsync(getPlanOptions, []);
  const [selected, setSelected] = useState('three');
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  const { plans, dueDates, totalFee, booking } = data;

  if (!booking) {
    return (
      <>
        <PageHeader title="Payment plan" />
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <IconTile name="bed" />
          <b>Choose a room first</b>
          <span className="text-sm text-muted">Your payment plan is based on the price of your room.</span>
          <Button to="/rooms?onboarding=1">Find a room</Button>
        </Card>
      </>
    );
  }
  const plan = plans.find((p) => p.id === selected);
  const schedule = buildSchedule(plan, totalFee, dueDates);

  async function confirm() {
    setBusy(true);
    await choosePlan(selected);
    navigate(onboarding ? '/payments/pay?onboarding=1' : '/payments/instalments');
  }

  return (
    <>
      {onboarding && (
        <div className="note note--blue" style={{ alignItems: 'center' }}>
          <span className="num" style={{ background: 'var(--amber)', color: 'var(--navy)' }}>2</span>
          <div>
            <b>Step 2 of 3 · Choose how to pay</b>
            Pay in full or spread it out. You’ll pay the first part next.
          </div>
        </div>
      )}
      <PageHeader title="Payment plan" />
      <p className="text-sm text-muted">
        Room {booking.room} · {booking.block} · {booking.academicYear}
      </p>

      <div className="row row--between" style={{ background: 'var(--navy)', color: '#fff', borderRadius: 16, padding: 16 }}>
        <span className="text-sm" style={{ color: 'var(--soft)' }}>
          Total residential fee
        </span>
        <b style={{ fontSize: 20, fontWeight: 800 }}>{formatGHS(totalFee, { decimals: 2 })}</b>
      </div>

      <div className="stack" role="radiogroup" aria-label="Payment plan">
        {plans.map((p) => {
          const on = p.id === selected;
          const parts = buildSchedule(p, totalFee, dueDates).map((s) => s.amount.toLocaleString('en-GH'));
          return (
            <button
              type="button"
              key={p.id}
              role="radio"
              aria-checked={on}
              className={`radio-card${on ? ' radio-card--on' : ''}`}
              onClick={() => setSelected(p.id)}
            >
              <span className={`radio${on ? ' radio--on' : ''}`} />
              <span className="col" style={{ gap: 3 }}>
                <span className="row" style={{ gap: 8 }}>
                  <b style={{ fontSize: 15 }}>{p.name}</b>
                  {p.tag && <Badge tone={on ? 'white' : 'green'}>{p.tag}</Badge>}
                </span>
                <span className="text-xs text-muted">{p.description}</span>
                <b className="text-sm" style={{ color: 'var(--navy)' }}>
                  GH₵ {parts.join(' + ')}
                </b>
              </span>
            </button>
          );
        })}
      </div>

      <h2 className="h-section">Your schedule</h2>
      <Card flush>
        {schedule.map((s) => (
          <div key={s.no} className="list-item">
            <span className="num">{s.no}</span>
            <div className="col grow">
              <span className="bold" style={{ fontSize: 14 }}>
                Due {formatDate(s.dueDate)}
              </span>
              <span className="text-xs text-muted">{Math.round(s.share * 100)}% of total</span>
            </div>
            <b style={{ fontSize: 14 }}>{formatGHS(s.amount, { decimals: 2 })}</b>
          </div>
        ))}
      </Card>

      <Note title="Late payment rule">
        {DEFAULT_POLICY.graceDays}-day grace period, then {DEFAULT_POLICY.ratePerWeek * 100}% of the overdue amount per full
        week late, capped at {DEFAULT_POLICY.cap * 100}% per instalment.
      </Note>

      <label className="checkbox">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span>I agree to the instalment schedule and late penalty rule.</span>
      </label>

      <Button block disabled={!agree || busy} onClick={confirm}>
        {busy ? 'Saving…' : `Confirm ${plan.name.toLowerCase()} plan`}
      </Button>
    </>
  );
}
