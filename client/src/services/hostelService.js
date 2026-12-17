// All data access for the frontend goes through this file.
// With VITE_USE_MOCK=true each function works on the simulated per-user data in mockDb.js.
// With VITE_USE_MOCK=false it calls the Express API. The endpoint paths below are a
// proposal: confirm them with the API contract owner before switching the flag off.

import api, { USE_MOCK } from './api';
import * as mock from './mockData';
import { addNotification, db, getRecord, newStudentRecord, save, updateRecord } from './mockDb';
import { calculatePenalty } from '../utils/penalty';
import { isUgEmail, schoolForEmail, UG_EMAIL_ERROR } from '../utils/validation';

const wait = (data, ms = 250) =>
  new Promise((resolve) => setTimeout(() => resolve(data == null ? data : structuredClone(data)), ms));
const fail = (message, ms = 300) => new Promise((_, reject) => setTimeout(() => reject(new Error(message)), ms));
const body = (res) => res.data;
const todayISO = () => new Date().toISOString().slice(0, 10);

export const ADMIN_EMAIL = 'admin@st.ug.edu.gh';
const ADMIN_PASSWORD = 'Admin@2026';

function sessionUser(rec) {
  return { ...rec.profile, role: 'student', verified: rec.verified };
}

function requireRecord() {
  const rec = getRecord();
  if (!rec) throw new Error('Your session has expired. Please log in again.');
  return rec;
}

// ---------- Auth & profile (FR-BASE-01) ----------
export async function login(email, password) {
  if (!isUgEmail(email)) return fail(UG_EMAIL_ERROR, 150);
  if (!USE_MOCK && !password) return fail('Enter your password.', 150);
  if (!USE_MOCK) return api.post('/auth/login', { email, password }).then(body);

  // DEMO LOGIN (presentation mode): any UG/UPSA email + any password gets in.
  // A new email gets a fresh, already-verified demo account on the spot.
  const key = email.trim().toLowerCase();
  if (key === ADMIN_EMAIL) {
    return wait({ token: 'mock-admin-token', user: { ...mock.adminUser, email: ADMIN_EMAIL } });
  }
  let rec = getRecord(key);
  if (!rec) {
    const local = key.split('@')[0].replace(/[^a-z]+/g, ' ').trim() || 'student';
    const parts = local.split(' ').map((w) => w[0].toUpperCase() + w.slice(1));
    rec = newStudentRecord(
      {
        firstName: parts[0],
        lastName: parts[1] || 'Student',
        studentId: String(Math.floor(10000000 + Math.random() * 89999999)),
        email: key,
        phone: '',
        institution: schoolForEmail(key) || 'University of Ghana',
        programme: '',
        level: 100,
        gender: null,
        dob: '',
        guardianName: '',
        guardianPhone: '',
      },
      password,
      null,
    );
    rec.verified = true;
    save((d) => {
      d.users[key] = rec;
    });
  } else if (!rec.verified) {
    rec = updateRecord((r) => {
      r.verified = true;
      delete r.verificationCode;
    }, key);
  }
  return wait({ token: `mock-${key}`, user: sessionUser(rec) });
}

export async function register(details) {
  if (!isUgEmail(details.email)) return fail(UG_EMAIL_ERROR, 150);
  if (!USE_MOCK) return api.post('/auth/register', details).then(body);

  const key = details.email.trim().toLowerCase();
  if (getRecord(key)) return fail('An account with this email already exists. Log in instead.');
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const rec = newStudentRecord(details, details.password, code);
  save((d) => {
    d.users[key] = rec;
  });
  return wait({ token: `mock-${key}`, user: sessionUser(rec), devCode: code }, 500);
}

// Verification (change request #8): a 6-digit code is "emailed" to the student.
export async function getVerification() {
  if (!USE_MOCK) return api.get('/auth/verification').then(body);
  const rec = requireRecord();
  return wait({ email: rec.profile.email, studentId: rec.profile.studentId, verified: rec.verified, devCode: rec.verificationCode });
}

export async function resendCode() {
  if (!USE_MOCK) return api.post('/auth/verification/resend').then(body);
  const code = String(Math.floor(100000 + Math.random() * 900000));
  updateRecord((r) => {
    r.verificationCode = code;
  });
  return wait({ devCode: code }, 600);
}

export async function verifyCode(code) {
  if (!USE_MOCK) return api.post('/auth/verification', { code }).then(body);
  const rec = requireRecord();
  if (String(code).trim() !== rec.verificationCode) return fail('That code is not correct. Check your email and try again.', 500);
  const updated = updateRecord((r) => {
    r.verified = true;
    delete r.verificationCode;
    addNotification(r, { title: 'Account verified ✅', body: 'Your UG email and student ID have been confirmed.', kind: 'info', link: '/profile' });
  });
  return wait({ user: sessionUser(updated) }, 500);
}

export async function getProfile() {
  if (!USE_MOCK) return api.get('/students/me').then(body);
  const rec = requireRecord();
  return wait({ ...rec.profile, booking: rec.booking });
}

// ---------- Home ----------
export async function getHome() {
  if (!USE_MOCK) return api.get('/students/me/home').then(body);
  const rec = requireRecord();
  return wait({
    booking: rec.booking,
    notices: [
      ...(db().admin?.notices || [])
        .filter((n) => n.audience === 'All residents' || (rec.booking?.block || '').startsWith(n.audience))
        .map((n) => ({ id: n.id, title: n.title, body: n.body, tone: n.urgent ? 'red' : 'blue' })),
      ...mock.notices,
    ],
    plan: rec.plan,
    payments: rec.payments,
    studyRoom: studyRoomState(),
    unread: rec.notifications.filter((n) => !n.read).length,
  });
}

// ---------- Rooms (FR-BASE-02) ----------
export async function getRooms({ block, size, ac } = {}) {
  if (!USE_MOCK) return api.get('/rooms', { params: { block, size, ac } }).then(body);
  const taken = db().bedsTaken;
  const list = mock.rooms
    .map((r) => ({ ...r, price: db().admin?.prices?.[r.id] ?? r.price, bedsLeft: Math.max(0, r.bedsLeft - (taken[r.id] || 0)) }))
    .filter((r) => (!block || r.block === block) && (!size || r.size === size) && (!ac || r.ac));
  return wait({ rooms: list, booking: getRecord()?.booking || null, gender: getRecord()?.profile.gender });
}

const PREFIX = { Liberation: 'LB', Perseverance: 'PB', Facility: 'FB', Annex: 'AX', 'Block A–D': 'BA' };

export async function bookRoom(roomId) {
  if (!USE_MOCK) return api.post('/bookings', { roomId }).then(body);
  const rec = requireRecord();
  if (rec.booking) return fail('You already have a room. Use “Request a room change” instead.');
  const base = mock.rooms.find((r) => r.id === roomId);
  const room = base && { ...base, price: db().admin?.prices?.[roomId] ?? base.price };
  const taken = db().bedsTaken[roomId] || 0;
  if (!room || room.bedsLeft - taken <= 0) return fail('Sorry, that room just filled up. Please pick another.');
  if (rec.profile.gender && room.gender !== rec.profile.gender) return fail(`This room is for ${room.gender.toLowerCase()} students.`);

  const number = `${PREFIX[room.block] || 'RM'}-${100 + Math.floor(Math.random() * 300)}`;
  save((d) => {
    d.bedsTaken[roomId] = (d.bedsTaken[roomId] || 0) + 1;
    const r = d.users[rec.profile.email];
    r.booking = {
      roomId,
      academicYear: '2026/27',
      room: number,
      bed: room.size > 1 ? 'Bottom bed' : 'Single',
      block: room.block === 'Block A–D' ? 'Old Block' : `${room.block} Block`,
      roomType: `${room.size} in a room · ${room.features.join(', ')}`,
      status: 'Reserved',
      totalFee: room.price,
    };
    addNotification(r, { title: `Bed reserved in ${number}`, body: 'Choose a payment plan to confirm your room.', kind: 'room', link: '/payments/plan' });
  });
  return wait({ ok: true, room: number });
}

// ---------- Payments & instalments (FR-BASE-03, CR-05) ----------
export async function getPayments() {
  if (!USE_MOCK) return api.get('/payments/me').then(body);
  const rec = requireRecord();
  return wait({ booking: rec.booking, payments: rec.payments, plan: rec.plan });
}

function planDueDates(start = new Date()) {
  const add = (days) => {
    const d = new Date(start);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };
  return [add(7), add(37), add(67)];
}

export async function getPlanOptions() {
  if (!USE_MOCK) return api.get('/instalments/options').then(body);
  const rec = requireRecord();
  if (!rec.booking) return wait({ plans: mock.plans, dueDates: planDueDates(), totalFee: 0, booking: null });
  return wait({ plans: mock.plans, dueDates: planDueDates(), totalFee: rec.booking.totalFee, booking: rec.booking, current: rec.plan?.planId || null });
}

export async function choosePlan(planId) {
  if (!USE_MOCK) return api.post('/instalments/plan', { planId }).then(body);
  const rec = requireRecord();
  if (!rec.booking) return fail('Book a room first.');
  const plan = mock.plans.find((p) => p.id === planId);
  const total = rec.booking.totalFee;
  const dates = planDueDates();
  const amounts = plan.split.map((s) => Math.round(total * s));
  amounts[amounts.length - 1] += total - amounts.reduce((a, b) => a + b, 0);
  const paidSoFar = rec.payments.reduce((s, p) => s + p.amount, 0);
  updateRecord((r) => {
    let credit = paidSoFar;
    r.plan = {
      planId,
      totalFee: total,
      today: todayISO(),
      instalments: amounts.map((amount, i) => {
        const paid = credit >= amount;
        credit -= paid ? amount : 0;
        return { no: i + 1, amount, dueDate: dates[i], paidDate: paid ? todayISO() : null, status: paid ? 'PAID' : 'PENDING' };
      }),
    };
    addNotification(r, { title: `${plan.name} plan confirmed`, body: `First payment of GH₵ ${amounts[0].toLocaleString()} is due by ${new Date(dates[0]).toDateString().slice(4)}.`, kind: 'payment', link: '/payments/instalments' });
  });
  return wait({ ok: true, planId });
}

export async function getInstalmentPlan() {
  if (!USE_MOCK) return api.get('/instalments/me').then(body);
  const rec = requireRecord();
  if (!rec.plan) return wait(null);
  return wait({ ...rec.plan, today: rec.plan.today === mock.TODAY ? mock.TODAY : todayISO() });
}

// What the student owes right now, including late penalties.
export function outstandingFor(plan) {
  if (!plan) return { items: [], next: null, total: 0 };
  const today = plan.today || todayISO();
  const items = plan.instalments
    .filter((i) => i.status !== 'PAID')
    .map((i) => {
      const { penalty } = calculatePenalty({ amount: i.amount, dueDate: i.dueDate, today });
      return { ...i, penalty, due: i.amount + penalty };
    });
  return { items, next: items[0] || null, total: items.reduce((s, i) => s + i.due, 0) };
}

// Change request #10: pay with MoMo, card or bank transfer (simulated).
export async function makePayment({ scope, method, detail }) {
  if (!USE_MOCK) return api.post('/payments', { scope, method, detail }).then(body);
  const rec = requireRecord();
  if (!rec.plan) return fail('Choose a payment plan first.');
  const { items, next } = outstandingFor(rec.plan);
  const paying = scope === 'all' ? items : next ? [next] : [];
  if (!paying.length) return fail('Nothing to pay right now.');
  const amount = paying.reduce((s, i) => s + i.due, 0);
  let receipt = null;
  save((d) => {
    d.receiptNo += 1;
    const r = d.users[rec.profile.email];
    receipt = { id: String(d.receiptNo), bank: method.label, mode: detail || method.label, date: todayISO(), amount };
    r.payments = [receipt, ...r.payments];
    r.plan.instalments = r.plan.instalments.map((i) =>
      paying.some((p) => p.no === i.no) ? { ...i, status: 'PAID', paidDate: todayISO() } : i,
    );
    if (r.plan.instalments.every((i) => i.status === 'PAID') && r.booking) r.booking.status = 'Allotted';
    else if (r.booking && r.booking.status === 'Reserved') r.booking.status = 'Confirmed';
    addNotification(r, { title: `Payment received · GH₵ ${amount.toLocaleString('en-GH', { minimumFractionDigits: 2 })}`, body: `Receipt #${receipt.id} via ${method.label}.`, kind: 'payment', link: '/payments' });
  });
  return wait({ ok: true, receipt }, 2200);
}

export async function requestWaiver(instalmentNo, reason) {
  if (!USE_MOCK) return api.post(`/instalments/${instalmentNo}/waiver`, { reason }).then(body);
  updateRecord((r) => {
    const inst = r.plan?.instalments.find((i) => i.no === Number(instalmentNo));
    const today = r.plan?.today || todayISO();
    const pen = inst ? calculatePenalty({ amount: inst.amount, dueDate: inst.dueDate, today }).penalty : 0;
    r.waivers = [{ id: `WV-${100 + Math.floor(Math.random() * 800)}`, instalment: Number(instalmentNo), amount: pen, reason, date: todayISO(), status: 'Pending' }, ...(r.waivers || [])];
  });
  updateRecord((r) => addNotification(r, { title: 'Waiver request sent', body: `Instalment ${instalmentNo}: the hall office will reply within 3 working days.`, kind: 'payment', link: '/payments/instalments' }));
  return wait({ ok: true, instalmentNo, reason });
}

// ---------- Notifications (change request #4) ----------
export async function getNotifications() {
  if (!USE_MOCK) return api.get('/notifications/me').then(body);
  return wait(requireRecord().notifications, 150);
}

export function unreadCount() {
  return (getRecord()?.notifications || []).filter((n) => !n.read).length;
}

export async function markNotificationsRead(id) {
  if (!USE_MOCK) return api.patch('/notifications/read', { id }).then(body);
  updateRecord((r) => {
    r.notifications = r.notifications.map((n) => (!id || n.id === id ? { ...n, read: true } : n));
  });
  return wait({ ok: true }, 50);
}

// ---------- Around Bani & live study room (CR-03, change request #9) ----------
function studyRoomState() {
  const s = db().studyRoom;
  const now = Date.now();
  const active = Object.entries(s.reservations).filter(([, until]) => until > now);
  const mine = s.reservations[getRecord()?.profile.email];
  const free = Math.max(0, s.total - s.others - active.length);
  return {
    ...mock.studyRoom,
    totalSeats: s.total,
    freeSeats: free,
    myReservation: mine && mine > now ? mine : null,
    updatedAt: s.updatedAt,
  };
}

export async function getPlaces() {
  if (!USE_MOCK) return api.get('/places').then(body);
  return wait({ places: mock.places, studyRoom: studyRoomState() });
}

// eslint-disable-next-line no-unused-vars
export function getStudyRoomNow(_version) {
  return studyRoomState();
}

// Other students come and go: the seat count drifts like a real room would.
export function simulateStudyRoomTraffic() {
  save((d) => {
    const s = d.studyRoom;
    const now = Date.now();
    Object.keys(s.reservations).forEach((k) => s.reservations[k] <= now && delete s.reservations[k]);
    const busyHour = new Date().getHours() >= 18 || new Date().getHours() < 1;
    const target = busyHour ? 28 : 14;
    const step = Math.random() < 0.35 ? 0 : s.others < target ? 1 : -1;
    const delta = Math.random() < 0.2 ? -step : step;
    s.others = Math.min(s.total - Object.keys(s.reservations).length, Math.max(0, s.others + delta));
    s.updatedAt = now;
  });
}

export async function reserveSeat() {
  if (!USE_MOCK) return api.post('/places/study-room/reserve').then(body);
  const state = studyRoomState();
  if (state.myReservation) return fail('You already have a seat reserved.');
  if (state.freeSeats <= 0) return fail('The study room is full right now. Try again shortly.');
  const until = Date.now() + 2 * 60 * 60 * 1000;
  save((d) => {
    d.studyRoom.reservations[getRecord().profile.email] = until;
    d.studyRoom.updatedAt = Date.now();
  });
  return wait({ ok: true, until });
}

export async function cancelSeat() {
  if (!USE_MOCK) return api.delete('/places/study-room/reserve').then(body);
  save((d) => {
    delete d.studyRoom.reservations[getRecord().profile.email];
    d.studyRoom.updatedAt = Date.now();
  });
  return wait({ ok: true });
}

// ---------- Reviews (CR-02) ----------
export async function getReviews() {
  if (!USE_MOCK) return api.get('/reviews').then(body);
  return wait({ summary: mock.reviewSummary, recent: [...db().extraReviews, ...mock.recentReviews] });
}

export async function submitReview(review) {
  if (!USE_MOCK) return api.post('/reviews', review).then(body);
  const rec = requireRecord();
  const entry = {
    id: `rv${Date.now()}`,
    author: `${review.anonymous ? 'Anonymous' : `${rec.profile.firstName} ${rec.profile.lastName[0]}.`}${rec.booking ? ` · ${rec.booking.block.replace(' Block', '')}` : ''}`,
    stars: review.stars,
    text: review.text,
    date: 'Just now',
  };
  save((d) => {
    d.extraReviews = [entry, ...d.extraReviews].slice(0, 20);
  });
  return wait({ ok: true, review: entry });
}

// ---------- Support & complaints (CR-01) ----------
export async function getSupport() {
  if (!USE_MOCK) return api.get('/complaints/me').then(body);
  const rec = requireRecord();
  return wait({ contacts: mock.contacts, tickets: rec.tickets, faqs: mock.faqs, room: rec.booking?.room || null });
}

export async function submitComplaint(complaint) {
  if (!USE_MOCK) return api.post('/complaints', complaint).then(body);
  const id = `BH-${1043 + Math.floor(Math.random() * 900)}`;
  updateRecord((r) => {
    r.tickets = [{ id, title: complaint.details.slice(0, 48), category: complaint.category, status: 'Submitted', note: 'Just now' }, ...r.tickets];
    addNotification(r, { title: `Complaint #${id} received`, body: 'We’ll update you here as it’s handled.', kind: 'support', link: '/support' });
  });
  return wait({ id, status: 'Submitted' }, 400);
}

// ---------- Room changes (CR-04) ----------
export async function getRoomChange() {
  if (!USE_MOCK) return api.get('/room-changes/me').then(body);
  return wait(requireRecord().roomChange);
}

export async function getRoomChangeOptions() {
  if (!USE_MOCK) return api.get('/room-changes/options').then(body);
  const rec = requireRecord();
  return wait({ booking: rec.booking, reasons: mock.roomChangeReasons, blocks: mock.blocks, roomTypes: mock.roomTypePrices });
}

export async function submitRoomChange(request) {
  if (!USE_MOCK) return api.post('/room-changes', request).then(body);
  const rec = requireRecord();
  const id = `RC-2026-0${152 + Math.floor(Math.random() * 40)}`;
  const today = new Date().toDateString().slice(4, 10);
  updateRecord((r) => {
    r.roomChange = {
      id,
      status: 'Submitted',
      from: { room: rec.booking.room, label: `${rec.booking.block.replace(' Block', '')} · ${rec.booking.roomType.split(' · ')[0]}` },
      to: { room: 'To be assigned', label: `${request.block} · ${request.roomType.split(' · ')[0]}` },
      reason: request.reason,
      submitted: todayISO(),
      steps: [
        { title: 'Submitted', detail: `${today}${request.file ? ' · document attached' : ''}`, state: 'done' },
        { title: 'Under review', detail: 'The hall warden will look at it within 5 working days', state: 'now' },
        { title: 'Decision', detail: 'Approved or declined', state: 'todo' },
        { title: 'Fee adjusted', detail: 'Any difference is added to or credited on your plan', state: 'todo' },
        { title: 'Move day', detail: 'Collect keys at the porters’ lodge', state: 'todo' },
      ],
      history: rec.roomChange ? [{ id: rec.roomChange.id, reason: rec.roomChange.reason, label: `${rec.roomChange.from.room} → ${rec.roomChange.to.room}`, status: rec.roomChange.status }, ...(rec.roomChange.history || [])] : [],
    };
    addNotification(r, { title: `Room change ${id} submitted`, body: 'You’ll be notified when the warden decides.', kind: 'room', link: '/rooms/change/status' });
  });
  return wait({ id, status: 'Submitted' }, 400);
}

export async function cancelRoomChange() {
  if (!USE_MOCK) return api.delete('/room-changes/me').then(body);
  updateRecord((r) => {
    if (r.roomChange) r.roomChange.status = 'Cancelled';
  });
  return wait({ ok: true });
}

// ---------- Admin (CR-06) ----------
export async function getAdminDashboard() {
  if (USE_MOCK) return wait(mock.adminDashboard);
  return api.get('/admin/dashboard').then(body);
}

export async function decideRoomChange(id, decision) {
  if (USE_MOCK) return wait({ ok: true, id, decision });
  return api.patch(`/admin/room-changes/${id}`, { decision }).then(body);
}

export async function savePenaltyPolicy(policy) {
  if (USE_MOCK) return wait({ ok: true, policy });
  return api.put('/admin/penalty-policy', policy).then(body);
}

export async function sendReminder(student) {
  if (USE_MOCK) return wait({ ok: true, student });
  return api.post('/admin/reminders', { student }).then(body);
}

export { TODAY } from './mockData';
