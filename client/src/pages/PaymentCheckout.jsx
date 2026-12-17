// Make a payment: Mobile Money, Visa/Mastercard (debit or credit) or bank transfer (change request #10)
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Icon from '../components/Icon';
import { Button, Card, ErrorMessage, Field, IconTile, Loading, Note, PageHeader } from '../components/ui';
import { getInstalmentPlan, makePayment, outstandingFor } from '../services/hostelService';
import { formatDate, formatGHS } from '../utils/format';
import useAsync from '../utils/useAsync';

const METHODS = [
  { id: 'mtn', label: 'MTN Mobile Money', short: 'MTN MoMo', kind: 'momo', color: '#FFCC00', ink: '#0F172A', prefixes: ['024', '025', '053', '054', '055', '059'] },
  { id: 'telecel', label: 'Telecel Cash', short: 'Telecel', kind: 'momo', color: '#E60000', ink: '#fff', prefixes: ['020', '050'] },
  { id: 'at', label: 'AirtelTigo Money', short: 'AT Money', kind: 'momo', color: '#0050A0', ink: '#fff', prefixes: ['026', '027', '056', '057'] },
  { id: 'card', label: 'Visa / Mastercard', short: 'Card', kind: 'card', note: 'Debit or credit card' },
  { id: 'bank', label: 'Bank transfer', short: 'Bank', kind: 'bank', note: 'CalBank, GCB, Ecobank, Fidelity…' },
];

const BANK = { name: 'CalBank PLC', branch: 'Legon branch', account: 'Bani Hostel Ltd', number: '1400003458712' };

function luhn(num) {
  const digits = num.replace(/\D/g, '');
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return digits.length >= 13 && sum % 10 === 0;
}

function cardBrand(num) {
  if (/^4/.test(num)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(num)) return 'Mastercard';
  return 'Card';
}

export default function PaymentCheckout() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const onboarding = params.get('onboarding') === '1';
  const { data: plan, loading, error, reload } = useAsync(getInstalmentPlan, []);
  const [scope, setScope] = useState('next');
  const [methodId, setMethodId] = useState('mtn');
  const [momo, setMomo] = useState('');
  const [card, setCard] = useState({ name: '', number: '', expiry: '', cvv: '' });
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState('form'); // form | processing | done
  const [receipt, setReceipt] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorMessage error={error} onRetry={reload} />;

  if (!plan) {
    return (
      <>
        <PageHeader title="Make a payment" />
        <Card style={{ alignItems: 'center', textAlign: 'center' }}>
          <IconTile name="cal" />
          <b>Choose a payment plan first</b>
          <span className="text-sm text-muted">Then you can pay your first instalment here.</span>
          <Button to="/payments/plan">Choose a plan</Button>
        </Card>
      </>
    );
  }

  const { items, next, total } = outstandingFor(plan);
  const method = METHODS.find((m) => m.id === methodId);
  const amount = scope === 'all' ? total : next?.due || 0;

  if (stage === 'done') {
    return (
      <>
        <Card style={{ alignItems: 'center', textAlign: 'center', padding: 28, gap: 10 }}>
          <span className="tile tile--green" style={{ width: 64, height: 64 }}>
            <Icon name="check" size={32} />
          </span>
          <h1 className="title">Payment successful</h1>
          <span style={{ fontSize: 28, fontWeight: 800 }}>{formatGHS(receipt.amount, { decimals: 2 })}</span>
          <span className="text-sm text-muted">
            Receipt #{receipt.id} · {receipt.bank} · {formatDate(receipt.date)}
          </span>
        </Card>
        {onboarding && (
          <Note tone="green" icon="check" title="You’re all set!">
            Your room is confirmed. You can check in once all instalments are paid, and you’ll get a reminder 3 days before each due date.
          </Note>
        )}
        <div className="btn-row">
          <Button variant="outline" to="/payments">
            View receipts
          </Button>
          <Button to="/home">Go to home</Button>
        </div>
      </>
    );
  }

  if (!next) {
    return (
      <>
        <PageHeader title="Make a payment" />
        <Note tone="green" icon="check" title="Nothing to pay">
          All your instalments are paid. Well done!
        </Note>
        <Button to="/payments">Back to payments</Button>
      </>
    );
  }

  function validate() {
    const e = {};
    if (method.kind === 'momo') {
      const digits = momo.replace(/\s/g, '');
      if (!/^0\d{9}$/.test(digits)) e.momo = 'Enter a 10-digit number, e.g. 024 123 4567';
      else if (!method.prefixes.includes(digits.slice(0, 3))) e.momo = `That number isn’t a ${method.short} number. Check the network you picked.`;
    }
    if (method.kind === 'card') {
      if (card.name.trim().length < 3) e.name = 'Enter the name on the card';
      if (!luhn(card.number)) e.number = 'That card number doesn’t look right';
      const [mm, yy] = card.expiry.split('/').map((x) => Number(x));
      const exp = new Date(2000 + (yy || 0), mm || 0, 1);
      if (!mm || mm > 12 || !yy || exp <= new Date()) e.expiry = 'Use MM/YY, and the card must not be expired';
      if (!/^\d{3,4}$/.test(card.cvv)) e.cvv = '3 digits on the back';
    }
    return e;
  }

  async function pay(e) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;
    setStage('processing');
    try {
      const detail =
        method.kind === 'momo'
          ? `${method.short} · ${momo.replace(/\s/g, '').replace(/^(\d{3})\d{3}(\d{4})$/, '$1***$2')}`
          : method.kind === 'card'
            ? `${cardBrand(card.number.replace(/\D/g, ''))} •••• ${card.number.replace(/\D/g, '').slice(-4)}`
            : `Bank transfer · ref ${reference}`;
      const res = await makePayment({ scope, method, detail });
      setReceipt(res.receipt);
      setStage('done');
    } catch (err) {
      setErrors({ submit: err.message });
      setStage('form');
    }
  }

  const reference = `BH-${(plan.instalments.length * 1000 + (next?.no || 0)).toString().padStart(5, '0')}`;
  const formatCardNo = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
  const formatExpiry = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  };

  return (
    <form onSubmit={pay} noValidate style={{ display: 'contents' }}>
      {onboarding && (
        <div className="note note--blue" style={{ alignItems: 'center' }}>
          <span className="num" style={{ background: 'var(--amber)', color: 'var(--navy)' }}>3</span>
          <div>
            <b>Step 3 of 3 · Pay your first instalment</b>
            This confirms your room.
          </div>
        </div>
      )}
      <PageHeader title="Make a payment" />

      <div className="stack" role="radiogroup" aria-label="What to pay">
        <button type="button" role="radio" aria-checked={scope === 'next'} className={`radio-card${scope === 'next' ? ' radio-card--on' : ''}`} onClick={() => setScope('next')}>
          <span className={`radio${scope === 'next' ? ' radio--on' : ''}`} />
          <span className="col grow">
            <b style={{ fontSize: 15 }}>Instalment {next.no}</b>
            <span className="text-xs text-muted">
              Due {formatDate(next.dueDate)}
              {next.penalty > 0 && ` · includes ${formatGHS(next.penalty, { decimals: 2 })} late penalty`}
            </span>
          </span>
          <b>{formatGHS(next.due, { decimals: 2 })}</b>
        </button>
        {items.length > 1 && (
          <button type="button" role="radio" aria-checked={scope === 'all'} className={`radio-card${scope === 'all' ? ' radio-card--on' : ''}`} onClick={() => setScope('all')}>
            <span className={`radio${scope === 'all' ? ' radio--on' : ''}`} />
            <span className="col grow">
              <b style={{ fontSize: 15 }}>Everything left</b>
              <span className="text-xs text-muted">{items.length} instalments · no more reminders</span>
            </span>
            <b>{formatGHS(total, { decimals: 2 })}</b>
          </button>
        )}
      </div>

      <h2 className="h-section">Pay with</h2>
      <div className="pay-methods">
        {METHODS.map((m) => (
          <button type="button" key={m.id} className={`pay-method${methodId === m.id ? ' pay-method--on' : ''}`} onClick={() => setMethodId(m.id)} aria-pressed={methodId === m.id}>
            {m.kind === 'momo' ? (
              <span className="pay-method__logo" style={{ background: m.color, color: m.ink }}>
                {m.short.split(' ')[0].slice(0, 4)}
              </span>
            ) : (
              <span className="pay-method__logo" style={{ background: 'var(--blue-bg)', color: 'var(--navy)' }}>
                <Icon name={m.kind === 'card' ? 'card' : 'receipt'} size={18} />
              </span>
            )}
            <span className="text-xs bold">{m.short}</span>
          </button>
        ))}
      </div>

      <Card>
        <b>{method.label}</b>
        {method.kind === 'momo' && (
          <>
            <Field label="Mobile Money number" icon="phone" type="tel" inputMode="numeric" placeholder={`${method.prefixes[0]} 123 4567`} value={momo} onChange={(e) => setMomo(e.target.value)} error={errors.momo} />
            <span className="text-xs text-muted">You’ll get a prompt on your phone. Enter your MoMo PIN there to approve.</span>
          </>
        )}
        {method.kind === 'card' && (
          <>
            <Field label="Name on card" icon="user" autoComplete="cc-name" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} error={errors.name} />
            <Field label="Card number" icon="card" inputMode="numeric" autoComplete="cc-number" placeholder="1234 5678 9012 3456" value={card.number} onChange={(e) => setCard({ ...card, number: formatCardNo(e.target.value) })} error={errors.number} />
            <div className="btn-row" style={{ alignItems: 'flex-start' }}>
              <Field label="Expiry" icon="cal" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={card.expiry} onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })} error={errors.expiry} />
              <Field label="CVV" icon="lock" inputMode="numeric" autoComplete="cc-csc" maxLength={4} placeholder="123" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} error={errors.cvv} />
            </div>
            <span className="text-xs text-muted">Visa and Mastercard, debit or credit. Your card details are not stored.</span>
          </>
        )}
        {method.kind === 'bank' && (
          <>
            <div className="kv"><span>Bank</span><span>{BANK.name} · {BANK.branch}</span></div>
            <div className="kv"><span>Account name</span><span>{BANK.account}</span></div>
            <div className="kv"><span>Account number</span><span>{BANK.number}</span></div>
            <div className="kv"><span>Reference</span><span style={{ color: 'var(--red)' }}>{reference}</span></div>
            <span className="text-xs text-muted">Use the reference exactly so we can match your payment. Tap the button below after you’ve sent it.</span>
          </>
        )}
      </Card>

      {errors.submit && <p className="field__error">{errors.submit}</p>}

      <Button type="submit" block disabled={stage === 'processing'}>
        {stage === 'processing'
          ? method.kind === 'momo'
            ? 'Approve the prompt on your phone…'
            : method.kind === 'card'
              ? 'Contacting your bank…'
              : 'Confirming transfer…'
          : method.kind === 'bank'
            ? `I’ve sent ${formatGHS(amount, { decimals: 2 })}`
            : `Pay ${formatGHS(amount, { decimals: 2 })}`}
      </Button>
      <p className="text-xs text-muted" style={{ textAlign: 'center' }}>
        <Icon name="shield" size={12} /> Secure payment · Demo mode, no real money is charged
      </p>
      {!onboarding && (
        <button type="button" className="link-btn" style={{ textAlign: 'center' }} onClick={() => navigate('/payments/instalments')}>
          See my instalment schedule
        </button>
      )}
    </form>
  );
}
