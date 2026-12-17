// Screen 15 · Admin dashboard (CR-06, FR-EVO-05.9)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { Badge, Button, Card, ErrorMessage, Field, Loading, Toast, Toggle, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { USE_MOCK } from '../../services/api';
import { decideRoomChange, getAdminDashboard, savePenaltyPolicy, sendReminder, TODAY } from '../../services/hostelService';
import { formatGHS, initials } from '../../utils/format';
import { calculatePenalty } from '../../utils/penalty';
import useAsync from '../../utils/useAsync';
import '../../styles/admin.css';

const NAV = [
  ['grid', 'Dashboard'],
  ['users', 'Students'],
  ['bed', 'Rooms'],
  ['card', 'Payments'],
  ['cal', 'Instalment plans'],
  ['alert', 'Late penalties'],
  ['swap', 'Room changes'],
  ['cog', 'Settings'],
];

const FILTERS = ['All', 'Pending', 'In review', 'Approved', 'Declined'];

function downloadCsv(rows, filename) {
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboard() {
  const { user, logout, login } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(getAdminDashboard, []);
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('Pending');
  const [policy, setPolicy] = useState(null);
  const [search, setSearch] = useState('');
  const [toast, showToast] = useToast();

  useEffect(() => {
    if (data) {
      setRequests(data.changeRequests);
      setPolicy(data.policy);
    }
  }, [data]);

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (loading || !policy) return <Loading />;

  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const shown = requests.filter(
    (r) =>
      (filter === 'All' || r.status === filter) &&
      `${r.id} ${r.student} ${r.studentId} ${r.from} ${r.to}`.toLowerCase().includes(search.toLowerCase()),
  );
  const rules = { graceDays: Number(policy.graceDays), ratePerWeek: Number(policy.ratePerWeek), cap: Number(policy.cap) };
  const overdue = data.overdue.map((o) => ({ ...o, ...calculatePenalty({ amount: o.amount, dueDate: o.dueDate, today: TODAY, policy: rules }) }));
  const example = calculatePenalty({ amount: 2080, dueDate: '2026-10-12', today: TODAY, policy: rules });

  async function decide(id, decision) {
    await decideRoomChange(id, decision);
    setRequests(requests.map((r) => (r.id === id ? { ...r, status: decision } : r)));
    showToast(`${id} ${decision.toLowerCase()}.`);
  }

  async function savePolicy() {
    await savePenaltyPolicy(policy);
    showToast('Penalty policy saved.');
  }

  const pct = (v) => Math.round(Number(v) * 100);

  return (
    <div className="admin">
      <aside className="admin__side">
        <div className="admin__brand">
          <span className="admin__logo">HH</span>
          <div className="col">
            <b>HostelHub</b>
            <span className="text-xs" style={{ color: 'var(--soft)' }}>
              Admin console
            </span>
          </div>
        </div>
        {NAV.map(([icon, label]) => (
          <button type="button" key={label} className={`admin__nav${label === 'Room changes' ? ' admin__nav--on' : ''}`}>
            <Icon name={icon} size={18} />
            {label}
            {label === 'Room changes' && pendingCount > 0 && <span className="badge">{pendingCount}</span>}
          </button>
        ))}
        {USE_MOCK && (
          <button
            type="button"
            className="admin__nav"
            style={{ marginTop: 'auto' }}
            onClick={() => login('kasante@st.ug.edu.gh', 'demo').then(() => navigate('/home'))}
          >
            <Icon name="user" size={18} />
            Switch to student view
          </button>
        )}
        <button
          type="button"
          className="admin__nav"
          style={USE_MOCK ? undefined : { marginTop: 'auto' }}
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
            <h1 style={{ fontSize: 26, fontWeight: 800 }}>Room changes &amp; penalties</h1>
            <span className="text-sm text-muted">Semester 1 · 2026/27 · Tuesday 17 Nov 2026</span>
          </div>
          <label className="field__box admin__search">
            <Icon name="search" size={16} />
            <span className="sr-only">Search</span>
            <input className="field__input" style={{ padding: '10px 0', fontSize: 13 }} placeholder="Search student, room or ID" value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
          {USE_MOCK && (
            <Button size="sm" variant="soft" icon="user" onClick={() => login('kasante@st.ug.edu.gh', 'demo').then(() => navigate('/home'))}>
              Student view
            </Button>
          )}
          <button type="button" className="round-btn" style={{ width: 40, height: 40 }} aria-label="Notifications">
            <Icon name="bell" size={18} />
          </button>
          <span className="avatar" style={{ width: 40, height: 40, fontSize: 13 }}>
            {initials(`${user.firstName} ${user.lastName}`)}
          </span>
        </div>

        <div className="kpis">
          {data.kpis.map((k) => (
            <Card key={k.label} style={{ gap: 6, padding: 18 }}>
              <span style={{ alignSelf: 'flex-start' }}>
                <Badge tone={k.tone}>{k.label}</Badge>
              </span>
              <span className="kpi__value">{k.value}</span>
              <span className="text-xs text-muted">{k.note}</span>
            </Card>
          ))}
        </div>

        <Card flush>
          <div className="row row--between" style={{ padding: '16px 20px', flexWrap: 'wrap' }}>
            <h2 className="h-section">Room change requests</h2>
            <div className="chips">
              {FILTERS.map((f) => (
                <button type="button" key={f} className={`chip${filter === f ? ' chip--on' : ''}`} style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>From → To</th>
                  <th>Reason</th>
                  <th>Fee impact</th>
                  <th>Submitted</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-muted" style={{ textAlign: 'center', padding: 24 }}>
                      No requests here.
                    </td>
                  </tr>
                )}
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>
                      <b>{r.student}</b>
                      <br />
                      <span className="text-muted" style={{ fontSize: 11 }}>
                        {r.studentId}
                      </span>
                    </td>
                    <td>
                      {r.from} → {r.to}
                    </td>
                    <td>{r.reason}</td>
                    <td style={{ fontWeight: 600, color: r.fee > 0 ? 'var(--red)' : r.fee < 0 ? 'var(--green)' : 'var(--muted)' }}>
                      {r.fee > 0 ? '+ ' : r.fee < 0 ? '− ' : ''}
                      {formatGHS(Math.abs(r.fee))}
                    </td>
                    <td>{r.submitted}</td>
                    <td>
                      <Badge tone={{ Pending: 'amber', 'In review': 'blue', Approved: 'green', Declined: 'red' }[r.status]}>{r.status}</Badge>
                    </td>
                    <td>
                      {['Pending', 'In review'].includes(r.status) ? (
                        <span className="row" style={{ gap: 6 }}>
                          <button type="button" className="mini-btn mini-btn--approve" onClick={() => decide(r.id, 'Approved')}>
                            <Icon name="check" size={14} />
                            Approve
                          </button>
                          <button type="button" className="mini-btn mini-btn--decline" onClick={() => decide(r.id, 'Declined')}>
                            <Icon name="x" size={14} />
                            Decline
                          </button>
                        </span>
                      ) : (
                        <span className="text-xs text-muted">Done</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="admin__bottom">
          <Card style={{ padding: 20, gap: 14 }}>
            <div className="row row--between">
              <h2 className="h-section">Late penalty policy</h2>
              <Badge tone="green">Active since 1 Aug 2026</Badge>
            </div>
            <div className="policy-fields">
              <Field label="Grace period (days)" type="number" min={0} value={policy.graceDays} onChange={(e) => setPolicy({ ...policy, graceDays: e.target.value })} />
              <Field label="Rate per full week (%)" type="number" min={0} step={0.5} value={pct(policy.ratePerWeek)} onChange={(e) => setPolicy({ ...policy, ratePerWeek: e.target.value / 100 })} />
              <Field label="Cap per instalment (%)" type="number" min={0} value={pct(policy.cap)} onChange={(e) => setPolicy({ ...policy, cap: e.target.value / 100 })} />
            </div>
            {[
              ['autoApply', 'Apply penalties automatically', 'Runs nightly at 00:30 against all open instalments'],
              ['smsReminder', 'SMS reminder 3 days before due date', 'Sent via the SMS gateway to student and guardian'],
              ['freezeDuringWaiver', 'Freeze penalty while a waiver is under review', 'Recommended'],
            ].map(([key, label, sub]) => (
              <div key={key} className="row" style={{ gap: 12 }}>
                <div className="col grow">
                  <b style={{ fontSize: 14 }}>{label}</b>
                  <span className="text-xs text-muted">{sub}</span>
                </div>
                <Toggle on={policy[key]} onChange={(v) => setPolicy({ ...policy, [key]: v })} label={label} />
              </div>
            ))}
            <div className="text-xs text-muted" style={{ background: 'var(--bg)', borderRadius: 10, padding: 12 }}>
              Example: GH₵ 2,080 paid {example.daysLate} days late → ({example.daysLate} − {rules.graceDays}) = {example.chargeableDays} days →{' '}
              {example.weeks} full weeks × {pct(rules.ratePerWeek)}% = {pct(example.rate)}% → {formatGHS(example.penalty, { decimals: 2 })} (max{' '}
              {formatGHS(example.maxPenalty, { decimals: 2 })})
            </div>
            <Button size="sm" style={{ alignSelf: 'flex-start' }} onClick={savePolicy}>
              Save policy
            </Button>
          </Card>

          <Card style={{ padding: 20, gap: 6 }}>
            <div className="row row--between" style={{ paddingBottom: 8 }}>
              <h2 className="h-section">Most overdue instalments</h2>
              <button
                type="button"
                className="link-btn"
                onClick={() =>
                  downloadCsv(
                    [['Student', 'Room', 'Instalment', 'Amount (GHS)', 'Days late', 'Penalty (GHS)'], ...overdue.map((o) => [o.student, o.room, o.instalment, o.amount, o.daysLate, o.penalty.toFixed(2)])],
                    'overdue-instalments.csv',
                  )
                }
              >
                Export CSV
              </button>
            </div>
            {overdue.map((o) => (
              <div key={o.student} className="row" style={{ borderTop: '1px solid var(--line)', padding: '10px 0', gap: 12 }}>
                <div className="col grow">
                  <b className="text-sm">
                    {o.student} · {o.room}
                  </b>
                  <span className="text-xs text-muted">
                    Instalment {o.instalment} · {formatGHS(o.amount)} · {o.daysLate} days late
                  </span>
                </div>
                <div className="col" style={{ alignItems: 'flex-end', gap: 4 }}>
                  <b className="text-sm" style={{ color: 'var(--red)' }}>
                    + {formatGHS(o.penalty, { decimals: 2 })}
                  </b>
                  <button type="button" className="mini-btn" style={{ border: '1px solid var(--line)', background: '#fff' }} onClick={() => sendReminder(o.student).then(() => showToast(`Reminder sent to ${o.student}.`))}>
                    Remind
                  </button>
                </div>
              </div>
            ))}
            <h3 className="h-section" style={{ marginTop: 12, fontSize: 14 }}>
              Bed occupancy by block
            </h3>
            {data.occupancy.map((b) => (
              <div key={b.block} className="row" style={{ gap: 10 }}>
                <span className="text-xs text-muted" style={{ width: 92, flex: 'none' }}>
                  {b.block}
                </span>
                <div className="grow progress progress--light">
                  <div className="progress__fill" style={{ width: `${b.pct}%` }} />
                </div>
                <b className="text-xs" style={{ width: 34, textAlign: 'right' }}>
                  {b.pct}%
                </b>
              </div>
            ))}
          </Card>
        </div>
      </main>
      <Toast message={toast} />
    </div>
  );
}
