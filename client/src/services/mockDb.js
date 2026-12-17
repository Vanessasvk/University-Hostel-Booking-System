// A tiny "database" kept in the browser (localStorage) while VITE_USE_MOCK=true.
// Each account has its own record, so new users start with a clean slate
// and the profile always shows the person who is logged in.

import * as seed from './mockData';

const KEY = 'bhms_db_v2';
export const DB_EVENT = 'bhms-db';

function demoStudent() {
  return {
    password: 'Bani@2026',
    verified: true,
    profile: { ...seed.student },
    booking: { ...seed.booking, roomId: 'r4' },
    plan: { ...seed.instalmentPlan, today: seed.TODAY },
    payments: [...seed.payments],
    tickets: [...seed.tickets],
    roomChange: seed.roomChange,
    notifications: [
      { id: 'n3', title: 'Instalment 3 is overdue', body: 'A GH₵ 166.40 late penalty has been added. Pay now to stop it rising.', link: '/payments/instalments', date: '2026-11-17T08:00:00', read: false, kind: 'payment' },
      { id: 'n2', title: 'Room change approved', body: 'You can move to PB-108 on 20 Nov. Collect your keys at the porters’ lodge.', link: '/rooms/change/status', date: '2026-11-10T14:00:00', read: false, kind: 'room' },
      { id: 'n1', title: 'Complaint #BH-0987 resolved', body: 'Wi-Fi on the 2nd floor is working again.', link: '/support', date: '2026-11-05T10:00:00', read: true, kind: 'support' },
    ],
  };
}

function seedDb() {
  return {
    users: { [seed.student.email]: demoStudent() },
    bedsTaken: {},
    studyRoom: { total: seed.studyRoom.totalSeats, others: 16, reservations: {}, updatedAt: Date.now() },
    extraReviews: [],
    receiptNo: 1500,
  };
}

let cache = null;

export function db() {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY));
  } catch {
    cache = null;
  }
  if (!cache) {
    cache = seedDb();
    persist();
  }
  return cache;
}

function persist() {
  localStorage.setItem(KEY, JSON.stringify(cache));
  window.dispatchEvent(new Event(DB_EVENT));
}

export function save(mutator) {
  const d = db();
  mutator(d);
  persist();
  return d;
}

// Keep tabs in sync: another tab changing the data updates this one.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) {
      cache = null;
      window.dispatchEvent(new Event(DB_EVENT));
    }
  });
}

export function currentEmail() {
  try {
    return JSON.parse(localStorage.getItem('bhms_user'))?.email?.toLowerCase() || null;
  } catch {
    return null;
  }
}

export function getRecord(email = currentEmail()) {
  return email ? db().users[email] || null : null;
}

export function updateRecord(mutator, email = currentEmail()) {
  let rec = null;
  save((d) => {
    rec = d.users[email];
    if (rec) mutator(rec, d);
  });
  return rec;
}

export function addNotification(rec, note) {
  rec.notifications = [
    { id: `n${Date.now()}${Math.floor(Math.random() * 1000)}`, date: new Date().toISOString(), read: false, ...note },
    ...(rec.notifications || []),
  ];
}

export function newStudentRecord(details, password, code) {
  return {
    password,
    verified: false,
    verificationCode: code,
    profile: {
      id: `stu_${Date.now()}`,
      role: 'student',
      firstName: details.firstName.trim(),
      lastName: details.lastName.trim(),
      studentId: details.studentId,
      email: details.email.toLowerCase(),
      phone: details.phone.replace(/\s/g, ''),
      institution: details.institution,
      programme: details.programme || null,
      level: Number(details.level) || null,
      gender: details.gender,
      dob: details.dob,
      stayType: details.stayType,
      nationality: null,
      address: null,
      guardian: { name: details.guardianName, phone: details.guardianPhone.replace(/\s/g, '') },
      passwordChangedAt: new Date().toISOString().slice(0, 10),
    },
    booking: null,
    plan: null,
    payments: [],
    tickets: [],
    roomChange: null,
    notifications: [
      {
        id: `n${Date.now()}`,
        title: 'Welcome to Bani Hall 👋',
        body: 'Choose a room, pick a payment plan and you’re all set.',
        link: '/rooms',
        date: new Date().toISOString(),
        read: false,
        kind: 'info',
      },
    ],
  };
}
