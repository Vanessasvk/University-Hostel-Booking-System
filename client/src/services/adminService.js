// Admin console data (demo mode).
// Mixes ~40 sample residents with the REAL accounts created in this browser, so anything a
// student does in the app (sign up, book, pay, complain, request a move) shows up here,
// and what the admin does (approve, remind, post a notice, change a price) reaches the student.
import * as mock from './mockData';
import { addNotification, db, save } from './mockDb';
import { calculatePenalty } from '../utils/penalty';

const wait = (data, ms = 250) => new Promise((r) => setTimeout(() => r(structuredClone(data)), ms));
export const todayISO = () => new Date().toISOString().slice(0, 10);

export const DEFAULT_POLICY = { graceDays: 7, ratePerWeek: 0.02, cap: 0.1, autoApply: true, smsReminder: true, freezeDuringWaiver: true };
export const DEFAULT_SETTINGS = {
  hallName: 'Bani Hall (Bani Hostel)',
  warden: 'Mrs. Adjei',
  officePhone: mock.contacts.phone,
  officeEmail: 'office@banihostel.com',
  academicYear: '2026/27',
  allowSignups: true,
  allowUpsa: true,
  maintenanceMode: false,
};

// ---------- sample residents (same every time) ----------
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const FIRST_M = ['Kwabena', 'Yaw', 'Kofi', 'Kojo', 'Kwesi', 'Nii', 'Selorm', 'Elikem', 'Ebo', 'Fiifi', 'Mawuli', 'Daniel', 'Samuel', 'Prince', 'Jeffrey'];
const FIRST_F = ['Abena', 'Akosua', 'Efua', 'Esi', 'Adwoa', 'Ama', 'Akua', 'Yaa', 'Nana', 'Dzifa', 'Naa', 'Afua', 'Gifty', 'Priscilla', 'Mavis'];
const LAST = ['Owusu', 'Mensah', 'Boateng', 'Appiah', 'Darko', 'Agbeko', 'Yeboah', 'Quaye', 'Addo', 'Tetteh', 'Ofori', 'Asamoah', 'Amponsah', 'Larbi', 'Ansah', 'Frimpong', 'Nkrumah', 'Badu', 'Osei', 'Kyei'];
const PROGRAMMES = ['BSc Information Technology', 'BSc Computer Science', 'BA Economics', 'BSc Nursing', 'BSc Accounting', 'LLB Law', 'BA Psychology', 'BSc Marketing', 'BSc Actuarial Science', 'BA Political Science'];
const PREFIX = { Liberation: 'LB', Perseverance: 'PB', Facility: 'FB', Annex: 'AX', 'Block A–D': 'BD' };
const METHODS = ['MTN MoMo', 'MTN MoMo', 'MTN MoMo', 'Telecel Cash', 'AirtelTigo Money', 'Visa card', 'Bank transfer'];
const PLAN_SPLIT = { full: [1], two: [0.6, 0.4], three: [0.5, 0.3, 0.2] };
const PLAN_NAME = { full: 'Pay in full', two: '2 instalments', three: '3 instalments' };
const DUE = ['2026-08-15', '2026-09-15', '2026-10-12', '2026-12-28', '2027-01-20'];

function buildSamples() {
  const r = rng(42);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const out = [];
  for (let i = 0; i < 40; i += 1) {
    const room = mock.rooms[i % mock.rooms.length];
    const gender = room.gender;
    const first = pick(gender === 'Male' ? FIRST_M : FIRST_F);
    const last = pick(LAST);
    const upsa = r() < 0.2;
    const planId = pick(['full', 'two', 'three', 'three', 'three']);
    // some later-term plans are still running
    const late = r();
    const dueSet = planId === 'full' ? [DUE[0]] : planId === 'two' ? (late < 0.3 ? [DUE[2], DUE[3]] : [DUE[0], DUE[1]]) : late < 0.25 ? [DUE[1], DUE[3], DUE[4]] : [DUE[0], DUE[1], DUE[2]];
    const fee = room.price;
    const behaviour = r(); // <0.55 good payer, <0.8 one late, else behind
    const payments = [];
    const instalments = PLAN_SPLIT[planId].map((s, n) => {
      const amount = Math.round(fee * s);
      const due = dueSet[n];
      const isPast = due < todayISO();
      let status = 'PENDING';
      let paidDate = null;
      if (isPast) {
        const skip = (behaviour > 0.8 && n >= 1) || (behaviour > 0.55 && behaviour <= 0.8 && n === PLAN_SPLIT[planId].length - 1 && planId !== 'full');
        if (!skip) {
          status = 'PAID';
          const lateBy = behaviour > 0.55 && n === 1 ? 12 : -Math.floor(r() * 6);
          const d = new Date(due);
          d.setDate(d.getDate() + lateBy);
          paidDate = d.toISOString().slice(0, 10);
          payments.push({ id: String(1100 + i * 4 + n), date: paidDate, amount, method: pick(METHODS), instalment: n + 1 });
        }
      }
      return { no: n + 1, amount, dueDate: due, paidDate, status };
    });
    const studentId = String(10900000 + Math.floor(r() * 200000));
    out.push({
      key: `sample-${i}`,
      source: 'sample',
      name: `${first} ${last}`,
      firstName: first,
      lastName: last,
      studentId,
      email: `${first[0].toLowerCase()}${last.toLowerCase()}${i}@${upsa ? 'upsamail.edu.gh' : 'st.ug.edu.gh'}`,
      institution: upsa ? 'UPSA' : 'University of Ghana',
      programme: pick(PROGRAMMES),
      level: pick([100, 200, 300, 400]),
      gender,
      phone: `02${Math.floor(r() * 10)}${String(Math.floor(r() * 10000000)).padStart(7, '0')}`,
      guardian: { name: `${pick(gender === 'Male' ? FIRST_F : FIRST_M)} ${last}`, phone: `05${Math.floor(r() * 10)}${String(Math.floor(r() * 10000000)).padStart(7, '0')}` },
      roomTypeId: room.id,
      booking: {
        room: `${PREFIX[room.block]}-${100 + Math.floor(i / 3) * 7 + (i % 3)}`,
        block: room.block === 'Block A–D' ? 'Old Block' : `${room.block} Block`,
        blockKey: room.block,
        roomType: room.name,
        bed: room.size === 1 ? 'Single' : pick(['Top bed', 'Bottom bed']),
        totalFee: fee,
        status: r() < 0.85 ? 'Checked in' : 'Allotted',
      },
      plan: { planId, instalments },
      payments,
      joined: `2026-0${7 + Math.floor(r() * 2)}-${String(1 + Math.floor(r() * 27)).padStart(2, '0')}`,
    });
  }
  return out;
}
const SAMPLES = buildSamples();

const SAMPLE_CHANGES = mock.adminDashboard.changeRequests.map((c) => ({ ...c, source: 'sample' }));
const SAMPLE_COMPLAINTS = [
  { id: 'BH-1051', student: 'Abena Owusu', room: 'LB-118', category: 'Plumbing', title: 'Shower has no hot water', urgency: 'Normal', status: 'Submitted', date: '2026-12-15' },
  { id: 'BH-1049', student: 'Kofi Tetteh', room: 'PB-205', category: 'Electrical', title: 'Socket near the bed sparks when used', urgency: 'Urgent', status: 'In progress', date: '2026-12-14' },
  { id: 'BH-1046', student: 'Esi Quaye', room: 'FB-201', category: 'Wi-Fi', title: 'Wi-Fi keeps dropping at night', urgency: 'Normal', status: 'In progress', date: '2026-12-12' },
  { id: 'BH-1044', student: 'Yaw Mensah', room: 'AX-018', category: 'Furniture', title: 'Wardrobe door is broken', urgency: 'Low', status: 'Submitted', date: '2026-12-10' },
  { id: 'BH-1042', student: 'Kwame Asante', room: 'LB-214', category: 'Plumbing', title: 'Leaking bathroom tap', urgency: 'Normal', status: 'In progress', date: '2026-12-08' },
  { id: 'BH-1038', student: 'Akosua Darko', room: 'BD-007', category: 'Security', title: 'Main gate light is off', urgency: 'Urgent', status: 'Resolved', date: '2026-12-02' },
  { id: 'BH-1035', student: 'Nana Yeboah', room: 'BC-009', category: 'Cleaning', title: 'Corridor bins not emptied', urgency: 'Low', status: 'Resolved', date: '2026-11-28' },
].map((c) => ({ ...c, source: 'sample' }));
const SAMPLE_WAIVERS = [
  { id: 'WV-031', student: 'Selorm Agbeko', room: 'PB-112', instalment: 2, amount: 62.4, reason: 'Hospital admission (letter attached)', date: '2026-12-11', status: 'Pending' },
  { id: 'WV-029', student: 'Esi Quaye', room: 'FB-201', instalment: 3, amount: 48, reason: 'Scholarship money came late', date: '2026-12-06', status: 'Pending' },
  { id: 'WV-024', student: 'Nana Yeboah', room: 'BC-009', instalment: 2, amount: 83.2, reason: 'Bereavement', date: '2026-11-25', status: 'Approved' },
];

// ---------- helpers ----------
function admin(d) {
  if (!d.admin) d.admin = {};
  const a = d.admin;
  a.policy ||= { ...DEFAULT_POLICY };
  a.settings ||= { ...DEFAULT_SETTINGS };
  a.decisions ||= {};
  a.complaints ||= {};
  a.waivers ||= {};
  a.notices ||= [];
  a.prices ||= {};
  a.checkIn ||= {};
  a.reminders ||= [];
  a.log ||= [];
  return a;
}

function withMoney(s, policy, today) {
  const rules = { graceDays: Number(policy.graceDays), ratePerWeek: Number(policy.ratePerWeek), cap: Number(policy.cap) };
  const inst = (s.plan?.instalments || []).map((i) => {
    if (i.status === 'PAID') return { ...i, penalty: 0, daysLate: 0 };
    const c = calculatePenalty({ amount: i.amount, dueDate: i.dueDate, today, policy: rules });
    return { ...i, status: c.daysLate > 0 ? 'OVERDUE' : 'PENDING', penalty: c.penalty, daysLate: c.daysLate };
  });
  const paid = (s.payments || []).reduce((t, p) => t + p.amount, 0);
  const fee = s.booking?.totalFee || 0;
  const open = inst.filter((i) => i.status !== 'PAID');
  const overdue = inst.filter((i) => i.status === 'OVERDUE');
  const penalty = overdue.reduce((t, i) => t + i.penalty, 0);
  const status = !s.booking ? 'No room' : !s.plan ? 'No plan' : open.length === 0 ? 'Paid up' : overdue.length ? 'Overdue' : 'On track';
  return {
    ...s,
    plan: s.plan ? { ...s.plan, instalments: inst } : null,
    paid,
    balance: Math.max(0, fee - paid),
    penalty,
    nextDue: open[0] || null,
    overdueCount: overdue.length,
    status,
  };
}

function realStudents(d) {
  return Object.entries(d.users || {}).map(([email, rec]) => {
    const p = rec.profile;
    const room = mock.rooms.find((x) => x.id === rec.booking?.roomId);
    return {
      key: email,
      source: 'app',
      name: `${p.firstName} ${p.lastName}`,
      firstName: p.firstName,
      lastName: p.lastName,
      studentId: p.studentId,
      email,
      institution: p.institution,
      programme: p.programme || '—',
      level: p.level,
      gender: p.gender || '—',
      phone: p.phone,
      guardian: p.guardian,
      roomTypeId: rec.booking?.roomId,
      booking: rec.booking ? { ...rec.booking, blockKey: room?.block || rec.booking.block.replace(' Block', '') } : null,
      plan: rec.plan ? { planId: rec.plan.planId, instalments: rec.plan.instalments } : null,
      payments: (rec.payments || []).map((x) => ({ id: x.id, date: x.date, amount: x.amount, method: String(x.mode || x.method || 'Online').split(' · ')[0].replace('MTN Mobile Money', 'MTN MoMo') })),
      tickets: rec.tickets || [],
      roomChange: rec.roomChange,
      verified: rec.verified,
      joined: p.passwordChangedAt || todayISO(),
    };
  });
}

function log(a, text) {
  a.log = [{ text, date: new Date().toISOString() }, ...a.log].slice(0, 30);
}

// ---------- read everything ----------
export function getAdminData() {
  const d = db();
  const a = admin(structuredClone(d));
  const today = todayISO();
  const real = realStudents(d);
  const realIds = new Set(real.map((s) => s.studentId));
  const students = [...real, ...SAMPLES.filter((s) => !realIds.has(s.studentId))].map((s) => {
    const x = withMoney(s, a.policy, s.source === 'app' && d.users[s.key]?.plan?.today ? d.users[s.key].plan.today : today);
    if (a.checkIn[s.key] && x.booking) x.booking = { ...x.booking, status: a.checkIn[s.key] };
    return x;
  });

  // room types with live beds + admin prices
  const roomTypes = mock.rooms.map((rt) => {
    const residents = students.filter((s) => s.roomTypeId === rt.id);
    const capacity = residents.length + rt.bedsLeft + 2 - (d.bedsTaken?.[rt.id] || 0);
    return { ...rt, price: a.prices[rt.id] ?? rt.price, residents: residents.length, capacity: Math.max(capacity, residents.length) };
  });

  // physical rooms from residents
  const roomMap = {};
  students.forEach((s) => {
    if (!s.booking) return;
    const rt = mock.rooms.find((x) => x.id === s.roomTypeId);
    const k = s.booking.room;
    roomMap[k] ||= { number: k, block: s.booking.blockKey || s.booking.block, type: rt?.name || s.booking.roomType, size: rt?.size || 2, gender: rt?.gender || s.gender, occupants: [] };
    roomMap[k].occupants.push({ name: s.name, key: s.key, bed: s.booking.bed, status: s.booking.status });
  });
  const roomsList = Object.values(roomMap).sort((x, y) => x.number.localeCompare(y.number));

  const payments = students
    .flatMap((s) => (s.payments || []).map((p) => ({ ...p, student: s.name, studentKey: s.key, room: s.booking?.room || '—', source: s.source })))
    .sort((x, y) => (y.date || '').localeCompare(x.date || ''));

  const changeRequests = [
    ...real
      .filter((s) => s.roomChange && s.roomChange.id !== mock.roomChange.id)
      .map((s) => ({
        id: s.roomChange.id,
        student: s.name,
        studentId: s.studentId,
        studentKey: s.key,
        from: s.roomChange.from.room,
        to: s.roomChange.to.label || s.roomChange.to.room,
        reason: s.roomChange.reason,
        fee: 0,
        submitted: s.roomChange.submitted,
        status: s.roomChange.status === 'Submitted' ? 'Pending' : s.roomChange.status,
        source: 'app',
      })),
    ...SAMPLE_CHANGES,
  ].map((c) => ({ ...c, status: a.decisions[c.id] || c.status }));

  const complaints = [
    ...real.flatMap((s) =>
      (s.tickets || [])
        .filter((t) => !SAMPLE_COMPLAINTS.some((c) => c.id === t.id))
        .map((t) => ({ id: t.id, student: s.name, studentKey: s.key, room: s.booking?.room || '—', category: t.category || 'Other', title: t.title, urgency: t.urgency || 'Normal', status: t.status, date: t.date || today, source: 'app' })),
    ),
    ...SAMPLE_COMPLAINTS,
  ].map((c) => ({ ...c, status: a.complaints[c.id] || c.status }));

  const waivers = [
    ...real.flatMap((s) =>
      (d.users[s.key]?.waivers || []).map((w) => ({ ...w, student: s.name, studentKey: s.key, room: s.booking?.room || '—', source: 'app' })),
    ),
    ...SAMPLE_WAIVERS,
  ].map((w) => ({ ...w, status: a.waivers[w.id] || w.status }));

  return { students, roomTypes, roomsList, payments, changeRequests, complaints, waivers, notices: a.notices, policy: a.policy, settings: a.settings, log: a.log, reminders: a.reminders, today };
}

export async function loadAdmin() {
  return wait(getAdminData());
}

// ---------- actions ----------
function notifyStudent(d, key, note) {
  const rec = d.users?.[key];
  if (rec) addNotification(rec, note);
}

export async function decideChange(req, decision) {
  save((d) => {
    const a = admin(d);
    a.decisions[req.id] = decision;
    log(a, `Room change ${req.id} (${req.student}) ${decision.toLowerCase()}`);
    const rec = req.studentKey && d.users[req.studentKey];
    if (rec?.roomChange?.id === req.id) {
      rec.roomChange.status = decision;
      rec.roomChange.steps = rec.roomChange.steps.map((s, i) =>
        i === 1 ? { ...s, state: 'done' } : i === 2 ? { ...s, title: decision, detail: `${new Date().toDateString().slice(4, 10)} · by the hall warden`, state: decision === 'Approved' ? 'done' : 'done' } : i === 3 && decision === 'Approved' ? { ...s, state: 'now' } : s,
      );
      addNotification(rec, { title: `Room change ${decision.toLowerCase()}`, body: decision === 'Approved' ? 'The warden approved your request. We’ll tell you your move day.' : 'The warden declined your request. Visit the hall office if you have questions.', kind: 'room', link: '/rooms/change/status' });
    }
  });
  return wait({ ok: true });
}

export async function remindStudent(student, message) {
  save((d) => {
    const a = admin(d);
    a.reminders = [{ student: student.name, date: new Date().toISOString() }, ...a.reminders].slice(0, 50);
    log(a, `Payment reminder sent to ${student.name}`);
    notifyStudent(d, student.key, { title: 'Payment reminder from the hall office', body: message || 'You have an instalment due or overdue. Please pay to avoid penalties.', kind: 'payment', link: '/payments' });
  });
  return wait({ ok: true });
}

export async function remindAllOverdue(list) {
  save((d) => {
    const a = admin(d);
    list.forEach((s) => notifyStudent(d, s.key, { title: 'Your payment is overdue', body: 'Please pay as soon as possible. Penalties grow every week.', kind: 'payment', link: '/payments' }));
    log(a, `Reminders sent to ${list.length} overdue students`);
  });
  return wait({ ok: true });
}

export async function setCheckIn(student, status) {
  save((d) => {
    const a = admin(d);
    a.checkIn[student.key] = status;
    log(a, `${student.name} marked as ${status.toLowerCase()}`);
    const rec = d.users[student.key];
    if (rec?.booking) {
      rec.booking.status = status;
      addNotification(rec, { title: status === 'Checked in' ? 'Welcome! You’re checked in' : `Status changed: ${status}`, body: `Room ${rec.booking.room}`, kind: 'room', link: '/home' });
    }
  });
  return wait({ ok: true });
}

export async function setComplaintStatus(c, status) {
  save((d) => {
    const a = admin(d);
    a.complaints[c.id] = status;
    log(a, `Complaint ${c.id} → ${status}`);
    const rec = c.studentKey && d.users[c.studentKey];
    if (rec) {
      rec.tickets = rec.tickets.map((t) => (t.id === c.id ? { ...t, status, note: status === 'Resolved' ? `Closed ${new Date().toDateString().slice(4, 10)}` : 'Assigned to maintenance' } : t));
      addNotification(rec, { title: `Complaint #${c.id}: ${status}`, body: c.title, kind: 'support', link: '/support' });
    }
  });
  return wait({ ok: true });
}

export async function decideWaiver(w, decision) {
  save((d) => {
    const a = admin(d);
    a.waivers[w.id] = decision;
    log(a, `Waiver ${w.id} (${w.student}) ${decision.toLowerCase()}`);
    notifyStudent(d, w.studentKey, { title: `Penalty waiver ${decision.toLowerCase()}`, body: decision === 'Approved' ? 'Your late penalty has been removed.' : 'Your waiver request was not approved.', kind: 'payment', link: '/payments/instalments' });
  });
  return wait({ ok: true });
}

export async function postNotice(notice) {
  const n = { id: `an${Date.now()}`, date: new Date().toISOString(), ...notice };
  save((d) => {
    const a = admin(d);
    a.notices = [n, ...a.notices];
    log(a, `Notice posted: ${notice.title}`);
    Object.values(d.users || {}).forEach((rec) => {
      const block = rec.booking?.block || '';
      if (notice.audience === 'All residents' || block.startsWith(notice.audience)) {
        addNotification(rec, { title: notice.title, body: notice.body, kind: 'info', link: '/home' });
      }
    });
  });
  return wait(n);
}

export async function deleteNotice(id) {
  save((d) => {
    const a = admin(d);
    a.notices = a.notices.filter((n) => n.id !== id);
  });
  return wait({ ok: true });
}

export async function savePolicy(policy) {
  save((d) => {
    const a = admin(d);
    a.policy = { ...policy, graceDays: Number(policy.graceDays), ratePerWeek: Number(policy.ratePerWeek), cap: Number(policy.cap) };
    log(a, 'Late penalty policy updated');
  });
  return wait({ ok: true });
}

export async function saveSettings(settings) {
  save((d) => {
    const a = admin(d);
    a.settings = settings;
    log(a, 'Hall settings updated');
  });
  return wait({ ok: true });
}

export async function setRoomPrice(roomTypeId, price) {
  save((d) => {
    const a = admin(d);
    a.prices[roomTypeId] = Number(price);
    const rt = mock.rooms.find((r) => r.id === roomTypeId);
    log(a, `Price for ${rt?.name} set to GH₵ ${Number(price).toLocaleString()}`);
  });
  return wait({ ok: true });
}

export function resetDemoData() {
  localStorage.removeItem('bhms_db_v2');
  window.location.href = '/login';
}

export { PLAN_NAME };
