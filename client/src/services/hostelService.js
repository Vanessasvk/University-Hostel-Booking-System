// All data access for the frontend goes through this file.
// With VITE_USE_MOCK=true each function returns simulated data.
// With VITE_USE_MOCK=false it calls the Express API. The endpoint paths below are a
// proposal: confirm them with the API contract owner before switching the flag off.

import api, { USE_MOCK } from './api';
import * as mock from './mockData';

const wait = (data, ms = 250) =>
  new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms));

const body = (res) => res.data;

// ---------- Auth & profile (FR-BASE-01) ----------
export async function login(email, password) {
  if (USE_MOCK) {
    if (!email || !password) throw new Error('Enter your email and password.');
    const user = email.toLowerCase().startsWith('admin') ? mock.adminUser : mock.student;
    return wait({ token: 'mock-token', user });
  }
  return api.post('/auth/login', { email, password }).then(body);
}

export async function register(details) {
  if (USE_MOCK) {
    return wait({ token: 'mock-token', user: { ...mock.student, ...details, role: 'student' } }, 400);
  }
  return api.post('/auth/register', details).then(body);
}

export async function getProfile() {
  if (USE_MOCK) return wait(mock.student);
  return api.get('/students/me').then(body);
}

// ---------- Home ----------
export async function getHome() {
  if (USE_MOCK) {
    return wait({ booking: mock.booking, notices: mock.notices, plan: mock.instalmentPlan, studyRoom: mock.studyRoom });
  }
  return api.get('/students/me/home').then(body);
}

// ---------- Rooms (FR-BASE-02) ----------
export async function getRooms({ block, size, ac } = {}) {
  if (USE_MOCK) {
    const list = mock.rooms.filter(
      (r) => (!block || r.block === block) && (!size || r.size === size) && (!ac || r.ac),
    );
    return wait(list);
  }
  return api.get('/rooms', { params: { block, size, ac } }).then(body);
}

export async function bookRoom(roomId) {
  if (USE_MOCK) return wait({ ok: true, roomId });
  return api.post('/bookings', { roomId }).then(body);
}

// ---------- Payments & instalments (FR-BASE-03, CR-05) ----------
export async function getPayments() {
  if (USE_MOCK) return wait({ booking: mock.booking, payments: mock.payments, plan: mock.instalmentPlan });
  return api.get('/payments/me').then(body);
}

export async function getPlanOptions() {
  if (USE_MOCK) return wait({ plans: mock.plans, dueDates: mock.dueDates, totalFee: mock.booking.totalFee });
  return api.get('/instalments/options').then(body);
}

export async function choosePlan(planId) {
  if (USE_MOCK) return wait({ ok: true, planId });
  return api.post('/instalments/plan', { planId }).then(body);
}

export async function getInstalmentPlan() {
  if (USE_MOCK) return wait(mock.instalmentPlan);
  return api.get('/instalments/me').then(body);
}

export async function requestWaiver(instalmentNo, reason) {
  if (USE_MOCK) return wait({ ok: true, instalmentNo, reason });
  return api.post(`/instalments/${instalmentNo}/waiver`, { reason }).then(body);
}

// ---------- Around Bani (CR-03) ----------
export async function getPlaces() {
  if (USE_MOCK) return wait({ places: mock.places, studyRoom: mock.studyRoom });
  return api.get('/places').then(body);
}

export async function reserveSeat() {
  if (USE_MOCK) return wait({ ok: true });
  return api.post('/places/study-room/reserve').then(body);
}

// ---------- Reviews (CR-02) ----------
export async function getReviews() {
  if (USE_MOCK) return wait({ summary: mock.reviewSummary, recent: mock.recentReviews });
  return api.get('/reviews').then(body);
}

export async function submitReview(review) {
  if (USE_MOCK) return wait({ ok: true, review });
  return api.post('/reviews', review).then(body);
}

// ---------- Support & complaints (CR-01) ----------
export async function getSupport() {
  if (USE_MOCK) return wait({ contacts: mock.contacts, tickets: mock.tickets, faqs: mock.faqs });
  return api.get('/complaints/me').then(body);
}

export async function submitComplaint(complaint) {
  if (USE_MOCK) {
    return wait({ id: `BH-${1043 + Math.floor(Math.random() * 50)}`, status: 'Submitted', ...complaint }, 400);
  }
  return api.post('/complaints', complaint).then(body);
}

// ---------- Room changes (CR-04) ----------
export async function getRoomChange() {
  if (USE_MOCK) return wait(mock.roomChange);
  return api.get('/room-changes/me').then(body);
}

export async function getRoomChangeOptions() {
  if (USE_MOCK) {
    return wait({ booking: mock.booking, reasons: mock.roomChangeReasons, blocks: mock.blocks, roomTypes: mock.roomTypePrices });
  }
  return api.get('/room-changes/options').then(body);
}

export async function submitRoomChange(request) {
  if (USE_MOCK) return wait({ id: 'RC-2026-0152', status: 'Submitted', ...request }, 400);
  return api.post('/room-changes', request).then(body);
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
