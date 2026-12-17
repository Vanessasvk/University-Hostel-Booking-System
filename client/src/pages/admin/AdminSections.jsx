// Every page of the admin console (sidebar sections)
import { useMemo, useState } from 'react';
import Icon from '../../components/Icon';
import { Badge, Button, Field, Toggle } from '../../components/ui';
import {
  decideChange,
  decideWaiver,
  deleteNotice,
  PLAN_NAME,
  postNotice,
  remindAllOverdue,
  remindStudent,
  resetDemoData,
  saveSettings,
  savePolicy,
  setCheckIn,
  setComplaintStatus,
  setRoomPrice,
} from '../../services/adminService';
import { calculatePenalty } from '../../utils/penalty';
import { formatDate } from '../../utils/format';
import { Bars, Columns, downloadCsv, Empty, FilterChips, InfoGrid, Kpi, money, Panel, Search, Select, Status } from './AdminParts';

const BLOCKS = ['All blocks', 'Liberation', 'Perseverance', 'Facility', 'Annex', 'Block A–D'];
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const short = (iso) => (iso ? formatDate(iso, { withYear: false }) : '—');
const has = (text, q) => text.toLowerCase().includes(q.trim().toLowerCase());

// ============ 1. Dashboard ============
export function DashboardSection({ data, go, openStudent }) {
  const { students, payments, changeRequests, complaints, roomTypes, waivers, log } = data;
  const housed = students.filter((s) => s.booking);
  const billed = housed.reduce((t, s) => t + s.booking.totalFee, 0);
  const collected = payments.reduce((t, p) => t + p.amount, 0);
  const overdue = students.filter((s) => s.status === 'Overdue');
  const owed = overdue.reduce((t, s) => t + s.balance, 0);
  const penalties = students.reduce((t, s) => t + s.penalty, 0);
  const pending = changeRequests.filter((c) => ['Pending', 'In review'].includes(c.status));
  const openComplaints = complaints.filter((c) => c.status !== 'Resolved');
  const capacity = roomTypes.reduce((t, r) => t + r.capacity, 0);

  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => ({
    label: m,
    value: payments.filter((p) => p.date && new Date(p.date).getMonth() === 6 + i).reduce((t, p) => t + p.amount, 0),
  }));
  const blocks = BLOCKS.slice(1).map((b) => {
    const cap = roomTypes.filter((r) => r.block === b).reduce((t, r) => t + r.capacity, 0);
    const used = roomTypes.filter((r) => r.block === b).reduce((t, r) => t + r.residents, 0);
    return { label: b, value: pct(used, cap), tone: pct(used, cap) > 90 ? 'red' : 'navy' };
  });
  const methods = Object.entries(payments.reduce((m, p) => ({ ...m, [p.method]: (m[p.method] || 0) + p.amount }), {}))
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  return (
    <>
      <div className="kpis">
        <Kpi label="Fees collected" icon="card" tone="green" value={money(collected)} note={`${pct(collected, billed)}% of ${money(billed)} billed`} />
        <Kpi label="Overdue" icon="alert" tone="red" value={`${overdue.length} students`} note={`${money(owed)} still owed`} />
        <Kpi label="Penalties" icon="clock" tone="amber" value={money(penalties)} note={`${waivers.filter((w) => w.status === 'Pending').length} waiver requests open`} />
        <Kpi label="Beds filled" icon="bed" tone="blue" value={`${pct(housed.length, capacity)}%`} note={`${housed.length} of ${capacity} beds`} />
      </div>

      <div className="admin-grid admin-grid--2-1">
        <Panel title="Fees collected per month" right={<Badge tone="green">{money(collected)} total</Badge>}>
          <Columns items={months} format={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)} />
        </Panel>
        <Panel title="Needs your attention">
          <button type="button" className="todo" onClick={() => go('changes')}>
            <span className="kpi__icon kpi__icon--blue"><Icon name="swap" size={16} /></span>
            <span className="grow"><b>{pending.length} room change requests</b><span>waiting for a decision</span></span>
            <Icon name="chev" size={16} />
          </button>
          <button type="button" className="todo" onClick={() => go('penalties')}>
            <span className="kpi__icon kpi__icon--red"><Icon name="alert" size={16} /></span>
            <span className="grow"><b>{overdue.length} overdue students</b><span>send reminders or review waivers</span></span>
            <Icon name="chev" size={16} />
          </button>
          <button type="button" className="todo" onClick={() => go('complaints')}>
            <span className="kpi__icon kpi__icon--amber"><Icon name="help" size={16} /></span>
            <span className="grow"><b>{openComplaints.length} open complaints</b><span>{openComplaints.filter((c) => c.urgency === 'Urgent').length} marked urgent</span></span>
            <Icon name="chev" size={16} />
          </button>
          <button type="button" className="todo" onClick={() => go('notices')}>
            <span className="kpi__icon kpi__icon--green"><Icon name="bell" size={16} /></span>
            <span className="grow"><b>Post a notice</b><span>reaches students’ notifications</span></span>
            <Icon name="chev" size={16} />
          </button>
        </Panel>
      </div>

      <div className="admin-grid admin-grid--3">
        <Panel title="Beds filled by block">
          <Bars items={blocks} max={100} format={(v) => `${v}%`} />
        </Panel>
        <Panel title="How students pay">
          <Bars items={methods} format={money} tone="green" />
        </Panel>
        <Panel title="Payment status">
          <Bars
            items={['Paid up', 'On track', 'Overdue', 'No plan', 'No room'].map((s) => ({ label: s, value: students.filter((x) => x.status === s).length, tone: { 'Paid up': 'green', 'On track': 'navy', Overdue: 'red', 'No plan': 'amber', 'No room': 'gray' }[s] }))}
          />
        </Panel>
      </div>

      <div className="admin-grid admin-grid--2">
        <Panel title="Latest payments" right={<button type="button" className="link-btn" onClick={() => go('payments')}>See all</button>} flush>
          {payments.slice(0, 6).map((p) => (
            <button type="button" key={`${p.studentKey}-${p.id}`} className="row-item" onClick={() => openStudent(p.studentKey)}>
              <span className="avatar avatar--sm">{p.student.split(' ').map((w) => w[0]).join('')}</span>
              <span className="grow col"><b className="text-sm">{p.student}</b><span className="text-xs text-muted">{p.method} · {short(p.date)} · {p.room}</span></span>
              <b className="text-sm" style={{ color: 'var(--green)' }}>+ {money(p.amount)}</b>
            </button>
          ))}
        </Panel>
        <Panel title="Recent activity" flush>
          {log.length === 0 && <Empty>Actions you take (approvals, reminders, notices) show up here.</Empty>}
          {log.slice(0, 7).map((l, i) => (
            <div key={i} className="row-item">
              <span className="kpi__icon kpi__icon--blue"><Icon name="check" size={14} /></span>
              <span className="grow text-sm">{l.text}</span>
              <span className="text-xs text-muted">{new Date(l.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}

// ============ 2. Students ============
export function StudentsSection({ data, openStudent }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [block, setBlock] = useState('All blocks');
  const [school, setSchool] = useState('All schools');
  const statuses = ['All', 'Paid up', 'On track', 'Overdue', 'No plan', 'No room'];
  const counts = Object.fromEntries(statuses.map((s) => [s, s === 'All' ? data.students.length : data.students.filter((x) => x.status === s).length]));
  const list = data.students.filter(
    (s) =>
      (status === 'All' || s.status === status) &&
      (block === 'All blocks' || s.booking?.blockKey === block) &&
      (school === 'All schools' || s.institution === school) &&
      has(`${s.name} ${s.studentId} ${s.email} ${s.booking?.room || ''}`, q),
  );
  return (
    <Panel
      flush
      title={`Residents (${list.length})`}
      right={
        <>
          <Search value={q} onChange={setQ} placeholder="Name, ID, email or room" />
          <Select label="Block" value={block} onChange={setBlock} options={BLOCKS} />
          <Select label="School" value={school} onChange={setSchool} options={['All schools', 'University of Ghana', 'UPSA']} />
          <Button size="sm" variant="outline" icon="download" onClick={() => downloadCsv([['Name', 'Student ID', 'Email', 'School', 'Room', 'Plan', 'Paid', 'Balance', 'Status'], ...list.map((s) => [s.name, s.studentId, s.email, s.institution, s.booking?.room, PLAN_NAME[s.plan?.planId], s.paid, s.balance, s.status])], 'residents.csv')}>
            Export
          </Button>
        </>
      }
    >
      <div style={{ padding: '0 20px 12px' }}>
        <FilterChips options={statuses} value={status} onChange={setStatus} counts={counts} />
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>School</th>
              <th>Room</th>
              <th>Plan</th>
              <th style={{ width: 180 }}>Fees paid</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan={7}><Empty>No students match.</Empty></td></tr>
            )}
            {list.map((s) => (
              <tr key={s.key} className="clickable" onClick={() => openStudent(s.key)}>
                <td>
                  <div className="row" style={{ gap: 10 }}>
                    <span className="avatar avatar--sm">{s.firstName[0]}{s.lastName[0]}</span>
                    <div className="col">
                      <b>{s.name} {s.source === 'app' && <Badge tone="blue">App</Badge>}</b>
                      <span className="text-muted" style={{ fontSize: 11 }}>{s.studentId} · Level {s.level || '—'}</span>
                    </div>
                  </div>
                </td>
                <td>{s.institution === 'University of Ghana' ? 'UG' : s.institution}</td>
                <td>{s.booking ? <><b>{s.booking.room}</b><br /><span className="text-muted" style={{ fontSize: 11 }}>{s.booking.block}</span></> : <span className="text-muted">—</span>}</td>
                <td>{s.plan ? PLAN_NAME[s.plan.planId] || 'Custom' : '—'}</td>
                <td>
                  {s.booking ? (
                    <div className="col" style={{ gap: 4 }}>
                      <span className="text-xs">{money(s.paid)} of {money(s.booking.totalFee)}</span>
                      <div className="progress progress--light"><div className="progress__fill" style={{ width: `${pct(s.paid, s.booking.totalFee)}%` }} /></div>
                    </div>
                  ) : '—'}
                </td>
                <td><Status value={s.status} /></td>
                <td><Icon name="chev" size={16} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

export function StudentDetail({ s, data, toast }) {
  const complaints = data.complaints.filter((c) => c.student === s.name);
  const changes = data.changeRequests.filter((c) => c.student === s.name);
  return (
    <>
      <div className="row" style={{ gap: 12 }}>
        <span className="avatar" style={{ width: 52, height: 52 }}>{s.firstName[0]}{s.lastName[0]}</span>
        <div className="col grow">
          <b style={{ fontSize: 16 }}>{s.name}</b>
          <span className="text-xs text-muted">{s.email}</span>
          <span className="row" style={{ gap: 6, marginTop: 4 }}><Status value={s.status} />{s.booking && <Status value={s.booking.status} />}{s.source === 'app' && <Badge tone="blue">Signed up on app</Badge>}</span>
        </div>
      </div>

      <div className="btn-row" style={{ flexWrap: 'wrap' }}>
        <Button size="sm" icon="bell" disabled={s.status === 'Paid up'} onClick={() => remindStudent(s).then(() => toast(`Reminder sent to ${s.name}.`))}>
          Send reminder
        </Button>
        {s.booking && s.booking.status !== 'Checked in' && (
          <Button size="sm" variant="soft" icon="check" onClick={() => setCheckIn(s, 'Checked in').then(() => toast(`${s.name} checked in.`))}>Check in</Button>
        )}
        {s.booking?.status === 'Checked in' && (
          <Button size="sm" variant="outline" icon="logout" onClick={() => setCheckIn(s, 'Checked out').then(() => toast(`${s.name} checked out.`))}>Check out</Button>
        )}
        <Button size="sm" variant="outline" icon="phone" to={`tel:${s.phone}`}>Call</Button>
      </div>

      <h3 className="drawer__h">Personal details</h3>
      <InfoGrid rows={[['Student ID', s.studentId], ['School', s.institution], ['Programme', s.programme], ['Level', s.level], ['Gender', s.gender], ['Phone', s.phone || '—'], ['Guardian', s.guardian?.name || '—'], ['Guardian phone', s.guardian?.phone || '—']]} />

      <h3 className="drawer__h">Room</h3>
      {s.booking ? (
        <InfoGrid rows={[['Room', s.booking.room], ['Bed', s.booking.bed], ['Block', s.booking.block], ['Type', s.booking.roomType], ['Fee', money(s.booking.totalFee)], ['Status', s.booking.status]]} />
      ) : (
        <p className="text-sm text-muted">Hasn’t booked a room yet.</p>
      )}

      <h3 className="drawer__h">Instalments {s.plan && `· ${PLAN_NAME[s.plan.planId] || ''}`}</h3>
      {s.plan ? (
        <table className="admin-table admin-table--mini">
          <thead><tr><th>#</th><th>Amount</th><th>Due</th><th>Status</th><th>Penalty</th></tr></thead>
          <tbody>
            {s.plan.instalments.map((i) => (
              <tr key={i.no}>
                <td>{i.no}</td>
                <td>{money(i.amount)}</td>
                <td>{short(i.dueDate)}</td>
                <td><Status value={i.status} />{i.daysLate > 0 && <span className="text-xs text-muted"> {i.daysLate}d</span>}</td>
                <td style={{ color: i.penalty ? 'var(--red)' : undefined }}>{i.penalty ? money(i.penalty) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-muted">No payment plan chosen.</p>
      )}

      <h3 className="drawer__h">Payments ({s.payments.length})</h3>
      {s.payments.length === 0 ? <p className="text-sm text-muted">No payments yet.</p> : s.payments.map((p) => (
        <div key={p.id} className="row row--between text-sm" style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>
          <span>#{p.id} · {p.method} · {short(p.date)}</span>
          <b>{money(p.amount)}</b>
        </div>
      ))}

      <h3 className="drawer__h">Complaints & requests</h3>
      {complaints.length + changes.length === 0 && <p className="text-sm text-muted">None.</p>}
      {complaints.map((c) => (
        <div key={c.id} className="row row--between text-sm" style={{ padding: '6px 0' }}><span>{c.id} · {c.title}</span><Status value={c.status} /></div>
      ))}
      {changes.map((c) => (
        <div key={c.id} className="row row--between text-sm" style={{ padding: '6px 0' }}><span>{c.id} · move {c.from} → {c.to}</span><Status value={c.status} /></div>
      ))}
    </>
  );
}

// ============ 3. Rooms ============
export function RoomsSection({ data, toast, openStudent }) {
  const [block, setBlock] = useState('All blocks');
  const [q, setQ] = useState('');
  const [prices, setPrices] = useState({});
  const types = data.roomTypes.filter((r) => block === 'All blocks' || r.block === block);
  const rooms = data.roomsList.filter((r) => (block === 'All blocks' || r.block === block) && has(`${r.number} ${r.occupants.map((o) => o.name).join(' ')}`, q));
  return (
    <>
      <div className="kpis">
        <Kpi label="Room types" icon="bed" value={data.roomTypes.length} note="across 5 blocks" />
        <Kpi label="Beds" icon="users" tone="green" value={data.roomTypes.reduce((t, r) => t + r.capacity, 0)} note={`${data.roomTypes.reduce((t, r) => t + r.residents, 0)} taken`} />
        <Kpi label="Free beds" icon="check" tone="amber" value={data.roomTypes.reduce((t, r) => t + Math.max(0, r.capacity - r.residents), 0)} note="available to book now" />
        <Kpi label="Rooms in use" icon="grid" tone="blue" value={data.roomsList.length} note={`${data.roomsList.filter((r) => r.occupants.length >= r.size).length} full`} />
      </div>

      <Panel title="Room types & prices" right={<Select label="Block" value={block} onChange={setBlock} options={BLOCKS} />} flush>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Room type</th><th>Block</th><th>For</th><th>Features</th><th style={{ width: 160 }}>Beds taken</th><th>Price / year</th><th /></tr></thead>
            <tbody>
              {types.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.name}</b><br /><span className="text-muted" style={{ fontSize: 11 }}>{r.floor} · {r.size} per room</span></td>
                  <td>{r.block}</td>
                  <td>{r.gender}</td>
                  <td className="text-xs">{r.features.join(' · ')}</td>
                  <td>
                    <div className="col" style={{ gap: 4 }}>
                      <span className="text-xs">{r.residents} of {r.capacity}</span>
                      <div className="progress progress--light"><div className="progress__fill" style={{ width: `${pct(r.residents, r.capacity)}%` }} /></div>
                    </div>
                  </td>
                  <td>
                    <input className="admin-input" type="number" step={100} value={prices[r.id] ?? r.price} onChange={(e) => setPrices({ ...prices, [r.id]: e.target.value })} aria-label={`Price for ${r.name}`} />
                  </td>
                  <td>
                    {prices[r.id] !== undefined && Number(prices[r.id]) !== r.price && (
                      <button type="button" className="mini-btn mini-btn--approve" onClick={() => setRoomPrice(r.id, prices[r.id]).then(() => toast('Price saved. Students see it when booking.'))}>Save</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title={`Rooms (${rooms.length})`} right={<Search value={q} onChange={setQ} placeholder="Room number or name" />}>
        <div className="room-grid">
          {rooms.map((r) => {
            const full = r.occupants.length >= r.size;
            return (
              <div key={r.number} className={`room-tile${full ? ' room-tile--full' : ''}`}>
                <div className="row row--between">
                  <b>{r.number}</b>
                  <Badge tone={full ? 'red' : 'green'}>{full ? 'Full' : `${r.size - r.occupants.length} free`}</Badge>
                </div>
                <span className="text-xs text-muted">{r.type} · {r.gender}</span>
                <div className="beds">
                  {Array.from({ length: r.size }).map((_, i) => (
                    <span key={i} className={`bed${r.occupants[i] ? ' bed--on' : ''}`} title={r.occupants[i]?.name || 'Free bed'} />
                  ))}
                </div>
                {r.occupants.map((o) => (
                  <button key={o.key} type="button" className="link-btn text-xs" style={{ textAlign: 'left' }} onClick={() => openStudent(o.key)}>
                    {o.name} · {o.bed}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}

// ============ 4. Payments ============
export function PaymentsSection({ data, openStudent }) {
  const [q, setQ] = useState('');
  const [method, setMethod] = useState('All methods');
  const [month, setMonth] = useState('All months');
  const methods = ['All methods', ...new Set(data.payments.map((p) => p.method))];
  const months = ['All months', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const list = data.payments.filter(
    (p) => (method === 'All methods' || p.method === method) && (month === 'All months' || (p.date && months[new Date(p.date).getMonth() - 5] === month)) && has(`${p.student} ${p.id} ${p.room}`, q),
  );
  const total = list.reduce((t, p) => t + p.amount, 0);
  const byMethod = (m) => data.payments.filter((p) => p.method.includes(m)).reduce((t, p) => t + p.amount, 0);
  return (
    <>
      <div className="kpis">
        <Kpi label="Mobile money" icon="phone" tone="amber" value={money(byMethod('MoMo') + byMethod('Cash') + byMethod('Money'))} note="MTN, Telecel, AirtelTigo" />
        <Kpi label="Cards" icon="card" tone="blue" value={money(byMethod('card') + byMethod('Visa') + byMethod('Mastercard'))} note="Visa & Mastercard" />
        <Kpi label="Bank" icon="receipt" tone="green" value={money(byMethod('Bank') + byMethod('Online'))} note="Transfers & online" />
        <Kpi label="Transactions" icon="doc" value={data.payments.length} note={`${money(data.payments.reduce((t, p) => t + p.amount, 0))} in total`} />
      </div>
      <Panel
        flush
        title={`Transactions · ${money(total)}`}
        right={
          <>
            <Search value={q} onChange={setQ} placeholder="Student, receipt or room" />
            <Select label="Method" value={method} onChange={setMethod} options={methods} />
            <Select label="Month" value={month} onChange={setMonth} options={months} />
            <Button size="sm" variant="outline" icon="download" onClick={() => downloadCsv([['Receipt', 'Date', 'Student', 'Room', 'Method', 'Amount (GHS)'], ...list.map((p) => [p.id, p.date, p.student, p.room, p.method, p.amount])], 'payments.csv')}>
              Export
            </Button>
          </>
        }
      >
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Receipt</th><th>Date</th><th>Student</th><th>Room</th><th>Method</th><th>Instalment</th><th style={{ textAlign: 'right' }}>Amount</th></tr></thead>
            <tbody>
              {list.length === 0 && <tr><td colSpan={7}><Empty>No payments match.</Empty></td></tr>}
              {list.map((p) => (
                <tr key={`${p.studentKey}-${p.id}`} className="clickable" onClick={() => openStudent(p.studentKey)}>
                  <td><b>#{p.id}</b></td>
                  <td>{short(p.date)}</td>
                  <td>{p.student} {p.source === 'app' && <Badge tone="blue">App</Badge>}</td>
                  <td>{p.room}</td>
                  <td>{p.method}</td>
                  <td>{p.instalment ? `#${p.instalment}` : '—'}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--green)' }}>{money(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

// ============ 5. Instalment plans ============
export function PlansSection({ data, openStudent, toast }) {
  const [plan, setPlan] = useState('All');
  const withPlan = data.students.filter((s) => s.plan);
  const counts = { full: 0, two: 0, three: 0 };
  withPlan.forEach((s) => { counts[s.plan.planId] = (counts[s.plan.planId] || 0) + 1; });
  const soon = withPlan
    .filter((s) => s.nextDue && s.nextDue.status === 'PENDING')
    .sort((a, b) => a.nextDue.dueDate.localeCompare(b.nextDue.dueDate));
  const list = withPlan.filter((s) => plan === 'All' || PLAN_NAME[s.plan.planId] === plan);
  return (
    <>
      <div className="plan-cards">
        {[
          ['full', 'One payment', '100%'],
          ['two', '60% then 40%', '2 payments'],
          ['three', '50% · 30% · 20%', '3 payments'],
        ].map(([id, split, note]) => (
          <div key={id} className="card kpi">
            <div className="row row--between"><b>{PLAN_NAME[id]}</b><Badge tone="blue">{note}</Badge></div>
            <span className="kpi__value">{counts[id]} <span className="text-sm text-muted">students</span></span>
            <span className="text-xs text-muted">{split} · {pct(counts[id], withPlan.length)}% of residents</span>
            <div className="progress progress--light"><div className="progress__fill" style={{ width: `${pct(counts[id], withPlan.length)}%` }} /></div>
          </div>
        ))}
      </div>

      <div className="admin-grid admin-grid--2-1">
        <Panel flush title="Students on plans" right={<FilterChips options={['All', ...Object.values(PLAN_NAME)]} value={plan} onChange={setPlan} />}>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Student</th><th>Plan</th><th>Progress</th><th>Next due</th><th>Status</th></tr></thead>
              <tbody>
                {list.map((s) => {
                  const done = s.plan.instalments.filter((i) => i.status === 'PAID').length;
                  return (
                    <tr key={s.key} className="clickable" onClick={() => openStudent(s.key)}>
                      <td><b>{s.name}</b><br /><span className="text-muted" style={{ fontSize: 11 }}>{s.booking?.room}</span></td>
                      <td>{PLAN_NAME[s.plan.planId]}</td>
                      <td>
                        <div className="dots">
                          {s.plan.instalments.map((i) => <span key={i.no} className={`dot dot--${i.status.toLowerCase()}`} title={`#${i.no} ${i.status}`} />)}
                          <span className="text-xs text-muted">{done}/{s.plan.instalments.length}</span>
                        </div>
                      </td>
                      <td>{s.nextDue ? `${money(s.nextDue.amount)} · ${short(s.nextDue.dueDate)}` : '—'}</td>
                      <td><Status value={s.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Coming up" right={<Badge tone="amber">{soon.length}</Badge>} flush>
          {soon.length === 0 && <Empty>No upcoming payments.</Empty>}
          {soon.slice(0, 8).map((s) => (
            <div key={s.key} className="row-item">
              <span className="grow col"><b className="text-sm">{s.name}</b><span className="text-xs text-muted">#{s.nextDue.no} · due {short(s.nextDue.dueDate)}</span></span>
              <span className="col" style={{ alignItems: 'flex-end', gap: 4 }}>
                <b className="text-sm">{money(s.nextDue.amount)}</b>
                <button type="button" className="mini-btn mini-btn--line" onClick={() => remindStudent(s, `Instalment ${s.nextDue.no} (${money(s.nextDue.amount)}) is due on ${short(s.nextDue.dueDate)}.`).then(() => toast(`Reminder sent to ${s.name}.`))}>Remind</button>
              </span>
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}

// ============ 6. Late penalties ============
export function PenaltiesSection({ data, toast, openStudent }) {
  const [policy, setPolicy] = useState(data.policy);
  const overdueRows = useMemo(
    () =>
      data.students
        .flatMap((s) => (s.plan?.instalments || []).filter((i) => i.status === 'OVERDUE').map((i) => ({ s, i })))
        .sort((a, b) => b.i.daysLate - a.i.daysLate),
    [data],
  );
  const rules = { graceDays: Number(policy.graceDays), ratePerWeek: Number(policy.ratePerWeek), cap: Number(policy.cap) };
  const ex = calculatePenalty({ amount: 2080, dueDate: '2026-10-12', today: '2026-11-17', policy: rules });
  const p100 = (v) => Math.round(Number(v) * 100);
  const total = overdueRows.reduce((t, r) => t + r.i.penalty, 0);
  return (
    <>
      <div className="kpis">
        <Kpi label="Overdue instalments" icon="alert" tone="red" value={overdueRows.length} note={`${money(overdueRows.reduce((t, r) => t + r.i.amount, 0))} unpaid`} />
        <Kpi label="Penalties so far" icon="clock" tone="amber" value={money(total)} note="added to students’ balances" />
        <Kpi label="Waivers waiting" icon="doc" tone="blue" value={data.waivers.filter((w) => w.status === 'Pending').length} note="students asking to remove a penalty" />
        <Kpi label="Grace period" icon="cal" tone="green" value={`${data.policy.graceDays} days`} note={`then ${p100(data.policy.ratePerWeek)}% a week, max ${p100(data.policy.cap)}%`} />
      </div>

      <Panel
        flush
        title="Overdue instalments"
        right={
          <>
            <Button size="sm" icon="bell" disabled={!overdueRows.length} onClick={() => remindAllOverdue([...new Map(overdueRows.map((r) => [r.s.key, r.s])).values()]).then(() => toast('Reminders sent to every overdue student.'))}>
              Remind all
            </Button>
            <Button size="sm" variant="outline" icon="download" onClick={() => downloadCsv([['Student', 'Room', 'Instalment', 'Amount', 'Due', 'Days late', 'Penalty'], ...overdueRows.map(({ s, i }) => [s.name, s.booking?.room, i.no, i.amount, i.dueDate, i.daysLate, i.penalty])], 'overdue.csv')}>
              Export
            </Button>
          </>
        }
      >
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Student</th><th>Room</th><th>Instalment</th><th>Due date</th><th>Days late</th><th>Penalty</th><th>Owes now</th><th /></tr></thead>
            <tbody>
              {overdueRows.length === 0 && <tr><td colSpan={8}><Empty>No overdue instalments. 🎉</Empty></td></tr>}
              {overdueRows.map(({ s, i }) => (
                <tr key={`${s.key}-${i.no}`}>
                  <td><button type="button" className="link-btn" onClick={() => openStudent(s.key)}><b>{s.name}</b></button></td>
                  <td>{s.booking?.room}</td>
                  <td>#{i.no} · {money(i.amount)}</td>
                  <td>{short(i.dueDate)}</td>
                  <td><Badge tone={i.daysLate > 30 ? 'red' : 'amber'}>{i.daysLate} days</Badge></td>
                  <td style={{ color: 'var(--red)', fontWeight: 700 }}>{i.penalty ? `+ ${money(i.penalty)}` : 'In grace'}</td>
                  <td><b>{money(i.amount + i.penalty)}</b></td>
                  <td><button type="button" className="mini-btn mini-btn--line" onClick={() => remindStudent(s).then(() => toast(`Reminder sent to ${s.name}.`))}>Remind</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="admin-grid admin-grid--2">
        <Panel title="Waiver requests" flush>
          {data.waivers.length === 0 && <Empty>No waiver requests.</Empty>}
          {data.waivers.map((w) => (
            <div key={w.id} className="row-item" style={{ alignItems: 'flex-start' }}>
              <span className="grow col" style={{ gap: 2 }}>
                <b className="text-sm">{w.student} · {w.room}</b>
                <span className="text-xs text-muted">{w.id} · instalment {w.instalment} · {money(w.amount)} penalty · {short(w.date)}</span>
                <span className="text-xs">“{w.reason}”</span>
              </span>
              {w.status === 'Pending' ? (
                <span className="row" style={{ gap: 6 }}>
                  <button type="button" className="mini-btn mini-btn--approve" onClick={() => decideWaiver(w, 'Approved').then(() => toast('Waiver approved.'))}><Icon name="check" size={14} />Approve</button>
                  <button type="button" className="mini-btn mini-btn--decline" onClick={() => decideWaiver(w, 'Rejected').then(() => toast('Waiver rejected.'))}><Icon name="x" size={14} />Reject</button>
                </span>
              ) : (
                <Status value={w.status} />
              )}
            </div>
          ))}
        </Panel>

        <Panel title="Penalty rules" right={<Badge tone="green">Active</Badge>}>
          <div className="policy-fields">
            <Field label="Grace (days)" type="number" min={0} value={policy.graceDays} onChange={(e) => setPolicy({ ...policy, graceDays: e.target.value })} />
            <Field label="Per week (%)" type="number" min={0} step={0.5} value={p100(policy.ratePerWeek)} onChange={(e) => setPolicy({ ...policy, ratePerWeek: e.target.value / 100 })} />
            <Field label="Maximum (%)" type="number" min={0} value={p100(policy.cap)} onChange={(e) => setPolicy({ ...policy, cap: e.target.value / 100 })} />
          </div>
          {[
            ['autoApply', 'Add penalties automatically', 'Every night at 00:30'],
            ['smsReminder', 'Remind 3 days before a due date', 'To the student and guardian'],
            ['freezeDuringWaiver', 'Pause penalty during a waiver review', 'Recommended'],
          ].map(([key, label, sub]) => (
            <div key={key} className="row" style={{ gap: 12 }}>
              <div className="col grow"><b style={{ fontSize: 14 }}>{label}</b><span className="text-xs text-muted">{sub}</span></div>
              <Toggle on={policy[key]} onChange={(v) => setPolicy({ ...policy, [key]: v })} label={label} />
            </div>
          ))}
          <div className="text-xs text-muted" style={{ background: 'var(--bg)', borderRadius: 10, padding: 12 }}>
            Example: GH₵ 2,080 paid {ex.daysLate} days late → {ex.chargeableDays} days after grace → {ex.weeks} full weeks × {p100(rules.ratePerWeek)}% = {p100(ex.rate)}% → <b>{money(ex.penalty)}</b> (max {money(ex.maxPenalty)})
          </div>
          <Button size="sm" style={{ alignSelf: 'flex-start' }} onClick={() => savePolicy(policy).then(() => toast('Penalty rules saved. Balances updated.'))}>Save rules</Button>
        </Panel>
      </div>
    </>
  );
}

// ============ 7. Room changes ============
export function ChangesSection({ data, toast, openStudent }) {
  const [filter, setFilter] = useState('Pending');
  const [q, setQ] = useState('');
  const filters = ['All', 'Pending', 'In review', 'Approved', 'Declined'];
  const counts = Object.fromEntries(filters.map((f) => [f, f === 'All' ? data.changeRequests.length : data.changeRequests.filter((r) => r.status === f).length]));
  const list = data.changeRequests.filter((r) => (filter === 'All' || r.status === filter) && has(`${r.id} ${r.student} ${r.studentId} ${r.from} ${r.to}`, q));
  const decide = (r, d) => decideChange(r, d).then(() => toast(`${r.id} ${d.toLowerCase()}.${r.source === 'app' ? ' The student has been notified.' : ''}`));
  return (
    <Panel flush title="Room change requests" right={<Search value={q} onChange={setQ} placeholder="Student, ID or room" />}>
      <div style={{ padding: '0 20px 12px' }}><FilterChips options={filters} value={filter} onChange={setFilter} counts={counts} /></div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>ID</th><th>Student</th><th>From → To</th><th>Reason</th><th>Fee change</th><th>Sent</th><th>Status</th><th>Decision</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={8}><Empty>No requests here.</Empty></td></tr>}
            {list.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>
                  {r.studentKey ? <button type="button" className="link-btn" onClick={() => openStudent(r.studentKey)}><b>{r.student}</b></button> : <b>{r.student}</b>}
                  {r.source === 'app' && <> <Badge tone="blue">App</Badge></>}
                  <br /><span className="text-muted" style={{ fontSize: 11 }}>{r.studentId}</span>
                </td>
                <td>{r.from} → {r.to}</td>
                <td>{r.reason}</td>
                <td style={{ fontWeight: 600, color: r.fee > 0 ? 'var(--red)' : r.fee < 0 ? 'var(--green)' : 'var(--muted)' }}>{r.fee > 0 ? '+ ' : r.fee < 0 ? '− ' : ''}{money(Math.abs(r.fee))}</td>
                <td>{/\d{4}-/.test(r.submitted) ? short(r.submitted) : r.submitted}</td>
                <td><Status value={r.status} /></td>
                <td>
                  {['Pending', 'In review'].includes(r.status) ? (
                    <span className="row" style={{ gap: 6 }}>
                      <button type="button" className="mini-btn mini-btn--approve" onClick={() => decide(r, 'Approved')}><Icon name="check" size={14} />Approve</button>
                      <button type="button" className="mini-btn mini-btn--decline" onClick={() => decide(r, 'Declined')}><Icon name="x" size={14} />Decline</button>
                    </span>
                  ) : <span className="text-xs text-muted">Done</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

// ============ 8. Complaints ============
export function ComplaintsSection({ data, toast, openStudent }) {
  const [filter, setFilter] = useState('Open');
  const [q, setQ] = useState('');
  const isOpen = (c) => c.status !== 'Resolved';
  const filters = ['Open', 'Submitted', 'In progress', 'Resolved', 'All'];
  const counts = { Open: data.complaints.filter(isOpen).length, All: data.complaints.length, Submitted: data.complaints.filter((c) => c.status === 'Submitted').length, 'In progress': data.complaints.filter((c) => c.status === 'In progress').length, Resolved: data.complaints.filter((c) => c.status === 'Resolved').length };
  const list = data.complaints.filter((c) => (filter === 'All' || (filter === 'Open' ? isOpen(c) : c.status === filter)) && has(`${c.id} ${c.student} ${c.title} ${c.room} ${c.category}`, q));
  const cats = Object.entries(data.complaints.reduce((m, c) => ({ ...m, [c.category]: (m[c.category] || 0) + 1 }), {})).map(([label, value]) => ({ label, value }));
  return (
    <>
      <div className="kpis">
        <Kpi label="Open" icon="help" tone="amber" value={counts.Open} note="not yet resolved" />
        <Kpi label="Urgent" icon="alert" tone="red" value={data.complaints.filter((c) => isOpen(c) && c.urgency === 'Urgent').length} note="fix within 24 hours" />
        <Kpi label="Resolved" icon="check" tone="green" value={counts.Resolved} note="this semester" />
        <Kpi label="From the app" icon="phone" tone="blue" value={data.complaints.filter((c) => c.source === 'app').length} note="sent by students just now" />
      </div>
      <div className="admin-grid admin-grid--2-1">
        <Panel flush title="Complaints" right={<Search value={q} onChange={setQ} placeholder="Search complaints" />}>
          <div style={{ padding: '0 20px 12px' }}><FilterChips options={filters} value={filter} onChange={setFilter} counts={counts} /></div>
          {list.length === 0 && <Empty>No complaints here.</Empty>}
          {list.map((c) => (
            <div key={c.id} className="row-item" style={{ alignItems: 'flex-start' }}>
              <span className={`kpi__icon kpi__icon--${c.urgency === 'Urgent' ? 'red' : 'blue'}`}><Icon name="alert" size={14} /></span>
              <span className="grow col" style={{ gap: 2 }}>
                <b className="text-sm">{c.title}</b>
                <span className="text-xs text-muted">
                  {c.id} · {c.category} · {c.studentKey ? <button type="button" className="link-btn text-xs" onClick={() => openStudent(c.studentKey)}>{c.student}</button> : c.student} · {c.room} · {short(c.date)}
                </span>
                <span className="row" style={{ gap: 6, marginTop: 4 }}><Status value={c.urgency} />{c.source === 'app' && <Badge tone="blue">App</Badge>}</span>
              </span>
              <select className="admin-select" value={c.status} aria-label={`Status of ${c.id}`} onChange={(e) => setComplaintStatus(c, e.target.value).then(() => toast(`${c.id} marked ${e.target.value.toLowerCase()}.`))}>
                {['Submitted', 'In progress', 'Resolved'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </Panel>
        <Panel title="By category">
          <Bars items={cats} tone="amber" />
        </Panel>
      </div>
    </>
  );
}

// ============ 9. Notices ============
export function NoticesSection({ data, toast }) {
  const empty = { title: '', body: '', audience: 'All residents', urgent: false };
  const [form, setForm] = useState(empty);
  const [err, setErr] = useState('');
  async function send(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.body.trim()) {
      setErr('Add a title and a message.');
      return;
    }
    setErr('');
    await postNotice(form);
    setForm(empty);
    toast('Notice posted. Students see it on Home and in notifications.');
  }
  return (
    <div className="admin-grid admin-grid--1-1">
      <Panel title="Post a notice">
        <form className="stack" onSubmit={send}>
          <Field label="Title" placeholder="e.g. Water maintenance" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Field label="Message" as="textarea" rows={4} placeholder="What should students know?" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          <Field label="Send to" as="select" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
            {['All residents', 'Liberation', 'Perseverance', 'Facility', 'Annex', 'Old Block'].map((a) => <option key={a}>{a}</option>)}
          </Field>
          <div className="row" style={{ gap: 12 }}>
            <div className="col grow"><b style={{ fontSize: 14 }}>Mark as urgent</b><span className="text-xs text-muted">Shown in red on students’ Home page</span></div>
            <Toggle on={form.urgent} onChange={(v) => setForm({ ...form, urgent: v })} label="Urgent" />
          </div>
          {err && <span className="field__error">{err}</span>}
          <Button type="submit" icon="bell">Post notice</Button>
        </form>
      </Panel>
      <Panel title={`Posted notices (${data.notices.length})`} flush>
        {data.notices.length === 0 && <Empty>No notices yet. Post one and log in as a student to see it.</Empty>}
        {data.notices.map((n) => (
          <div key={n.id} className="row-item" style={{ alignItems: 'flex-start' }}>
            <span className={`kpi__icon kpi__icon--${n.urgent ? 'red' : 'blue'}`}><Icon name="bell" size={14} /></span>
            <span className="grow col" style={{ gap: 2 }}>
              <b className="text-sm">{n.title}</b>
              <span className="text-xs">{n.body}</span>
              <span className="text-xs text-muted">{n.audience} · {new Date(n.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </span>
            <button type="button" className="mini-btn mini-btn--decline" onClick={() => deleteNotice(n.id).then(() => toast('Notice removed.'))}>Remove</button>
          </div>
        ))}
      </Panel>
    </div>
  );
}

// ============ 10. Settings ============
export function SettingsSection({ data, toast, user }) {
  const [s, setS] = useState(data.settings);
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });
  return (
    <div className="admin-grid admin-grid--1-1">
      <Panel title="Hall details">
        <Field label="Hall name" value={s.hallName} onChange={set('hallName')} />
        <Field label="Hall warden" value={s.warden} onChange={set('warden')} />
        <div className="policy-fields" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <Field label="Office phone" value={s.officePhone} onChange={set('officePhone')} />
          <Field label="Academic year" value={s.academicYear} onChange={set('academicYear')} />
        </div>
        <Field label="Office email" value={s.officeEmail} onChange={set('officeEmail')} />
        <Button size="sm" style={{ alignSelf: 'flex-start' }} onClick={() => saveSettings(s).then(() => toast('Settings saved.'))}>Save details</Button>
      </Panel>
      <div className="stack">
        <Panel title="Sign-up rules">
          {[
            ['allowSignups', 'Allow new students to register', 'Turn off when the hall is full'],
            ['allowUpsa', 'Accept UPSA students (@upsamail.edu.gh)', 'UG emails (@st.ug.edu.gh) are always accepted'],
            ['maintenanceMode', 'Maintenance mode', 'Students see a “back soon” message'],
          ].map(([k, label, sub]) => (
            <div key={k} className="row" style={{ gap: 12 }}>
              <div className="col grow"><b style={{ fontSize: 14 }}>{label}</b><span className="text-xs text-muted">{sub}</span></div>
              <Toggle on={s[k]} onChange={(v) => saveSettings({ ...s, [k]: v }).then(() => setS({ ...s, [k]: v }))} label={label} />
            </div>
          ))}
        </Panel>
        <Panel title="Your account">
          <InfoGrid rows={[['Name', `${user.firstName} ${user.lastName}`], ['Email', user.email], ['Role', 'Hall administrator'], ['Last login', 'Today']]} />
        </Panel>
        <Panel title="Demo data">
          <p className="text-sm text-muted">Clears every account and change made in this browser and starts fresh. Use this before a presentation.</p>
          <Button size="sm" variant="danger" onClick={() => window.confirm('Reset all demo data?') && resetDemoData()}>Reset demo data</Button>
        </Panel>
      </div>
    </div>
  );
}
