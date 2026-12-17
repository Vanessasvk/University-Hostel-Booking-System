// Simulated data used while VITE_USE_MOCK=true.
// Every name, room, price and total here is made up for the DCIT 321 simulation.

export const TODAY = '2026-11-17';

export const student = {
  id: 'stu_001',
  role: 'student',
  firstName: 'Kwame',
  lastName: 'Asante',
  studentId: '10987654',
  email: 'kasante@st.ug.edu.gh',
  phone: '0241234567',
  institution: 'University of Ghana',
  programme: null,
  level: 300,
  gender: 'Male',
  nationality: null,
  address: null,
  guardian: { name: 'Ama Asante', phone: '0209876543' },
  passwordChangedAt: '2026-10-10',
};

export const adminUser = {
  id: 'adm_001',
  role: 'admin',
  firstName: 'Mercy',
  lastName: 'Adjei',
  email: 'admin@banihostel.com',
};

export const booking = {
  academicYear: '2026/27',
  room: 'LB-214',
  bed: 'Top bed',
  block: 'Liberation Block',
  roomType: '4 in a room, self-contained with balcony & kitchenette',
  status: 'Allotted',
  totalFee: 10400,
};

export const notices = [
  {
    id: 'n1',
    title: 'Water maintenance',
    body: 'Liberation Block · Sat, 8am–12pm. Please store some water.',
    date: '2026-11-21',
  },
];

export const blocks = ['Liberation', 'Perseverance', 'Facility', 'Annex', 'Block A–D'];

export const rooms = [
  { id: 'r1', block: 'Liberation', name: 'Liberation · 2 in a room', size: 2, features: ['S/C', 'Balcony', 'Kitchenette'], floor: '2nd floor', gender: 'Female', bedsLeft: 2, price: 14800, ac: false },
  { id: 'r2', block: 'Liberation', name: 'Liberation · 2 in a room (Conversion)', size: 2, features: ['S/C', 'Balcony', 'Kitchenette'], floor: '1st floor', gender: 'Male', bedsLeft: 1, price: 13900, ac: false },
  { id: 'r3', block: 'Liberation', name: 'Liberation · 2 in a room Condo', size: 2, features: ['S/C', 'Air-con'], floor: '3rd floor', gender: 'Female', bedsLeft: 2, price: 18500, ac: true },
  { id: 'r4', block: 'Liberation', name: 'Liberation · 4 in a room', size: 4, features: ['S/C', 'Balcony', 'Kitchenette'], floor: '2nd floor', gender: 'Male', bedsLeft: 3, price: 10400, ac: false },
  { id: 'r5', block: 'Perseverance', name: 'Perseverance · 2 in a room', size: 2, features: ['S/C', 'Balcony', 'Kitchenette'], floor: '1st floor', gender: 'Male', bedsLeft: 1, price: 12000, ac: false },
  { id: 'r6', block: 'Perseverance', name: 'Perseverance · 4 in a room', size: 4, features: ['S/C', 'Balcony', 'Kitchenette'], floor: 'Ground floor', gender: 'Female', bedsLeft: 0, price: 9800, ac: false },
  { id: 'r7', block: 'Facility', name: 'Facility · 1 in a room (Big room)', size: 1, features: ['S/C', 'Kitchen', 'Air-con'], floor: '1st floor', gender: 'Female', bedsLeft: 1, price: 24000, ac: true },
  { id: 'r8', block: 'Annex', name: 'Old Block · 2 in a room (Annex)', size: 2, features: ['Kitchenette', 'Air-con'], floor: 'Ground floor', gender: 'Male', bedsLeft: 2, price: 15500, ac: true },
  { id: 'r9', block: 'Block A–D', name: 'Old Block · 1 in a room (Block A&B)', size: 1, features: ['S/C', 'Kitchenette'], floor: '2nd floor', gender: 'Male', bedsLeft: 1, price: 16800, ac: false },
];

export const payments = [
  { id: '1371', bank: 'CalBank', mode: 'Online', date: '2026-08-10', amount: 5200 },
  { id: '1402', bank: 'CalBank', mode: 'Online', date: '2026-09-20', amount: 3120 },
];

export const plans = [
  { id: 'full', name: 'Pay in full', description: 'One payment within 7 days', tag: 'No penalty risk', split: [1] },
  { id: 'two', name: '2 instalments', description: '60% within 7 days · 40% a month later', split: [0.6, 0.4] },
  { id: 'three', name: '3 instalments', description: '50% · 30% · 20%, one payment a month', tag: 'Most popular', split: [0.5, 0.3, 0.2] },
];

export const dueDates = ['2026-08-15', '2026-09-15', '2026-10-12'];

export const instalmentPlan = {
  planId: 'three',
  totalFee: 10400,
  instalments: [
    { no: 1, amount: 5200, dueDate: '2026-08-15', paidDate: '2026-08-10', status: 'PAID' },
    { no: 2, amount: 3120, dueDate: '2026-09-15', paidDate: '2026-09-20', status: 'PAID' },
    { no: 3, amount: 2080, dueDate: '2026-10-12', paidDate: null, status: 'OVERDUE' },
  ],
};

export const places = [
  { id: 'p1', category: 'Food', name: 'Main canteen', location: 'Facility Block · Ground floor', open: true, hours: '7am – 10pm', rating: 4.3, phone: '0244000001' },
  { id: 'p2', category: 'Food', name: 'Grill & juice bar', location: 'Liberation Block · Courtyard', open: true, hours: '12pm – 11pm', rating: 4.1, phone: '0244000002' },
  { id: 'p3', category: 'Salons', name: 'Ladies’ salon', location: 'Perseverance Block · Ground floor', open: true, hours: '8am – 8pm', rating: 4.5, phone: '0244000003' },
  { id: 'p4', category: 'Salons', name: 'Barbering shop', location: 'Annex · Shop 3', open: false, hours: '9am – 7pm', rating: 4.2, phone: '0244000004' },
  { id: 'p5', category: 'Services', name: 'Laundry service', location: 'Block C · Ground floor', open: true, hours: '7am – 6pm', rating: 3.9, phone: '0244000005' },
  { id: 'p6', category: 'Services', name: 'Mini-mart', location: 'Facility Block · Shop 1', open: true, hours: '6am – 11pm', rating: 4.0, phone: '0244000006' },
];

export const studyRoom = {
  name: '24-hour study room',
  location: 'Admin Block · 1st floor · Quiet zone',
  totalSeats: 40,
  freeSeats: 22,
  updated: '2 min ago',
};

export const reviewSummary = {
  average: 4.1,
  count: 238,
  categories: [
    { name: 'Security', score: 4.6 },
    { name: 'Cleanliness', score: 4.0 },
    { name: 'Water & power', score: 3.4 },
    { name: 'Wi-Fi', score: 3.1 },
    { name: 'Staff', score: 4.2 },
  ],
};

export const recentReviews = [
  { id: 'rv1', author: 'Anonymous · Liberation', stars: 5, text: 'Security is solid and the porters are friendly. Balcony rooms get great breeze.', date: '2 days ago' },
  { id: 'rv2', author: 'Kofi A. · Block B', stars: 3, text: 'Water goes off on weekends. Please fix the pump schedule.', date: '1 week ago' },
];

export const contacts = {
  phone: '024 463 3401',
  whatsapp: '054 913 8860',
  email: 'info@banihostel.com',
  porterLodge: '024 463 3401',
};

export const tickets = [
  { id: 'BH-1042', title: 'Leaking bathroom tap', category: 'Plumbing', status: 'In progress', note: 'Assigned to maintenance · 1 day ago' },
  { id: 'BH-0987', title: 'Wi-Fi down on 2nd floor', category: 'Wi-Fi', status: 'Resolved', note: 'Closed 5 Nov 2026' },
];

export const faqs = [
  { q: 'How do I check in?', a: 'Bring your student ID to the porters’ lodge once your fees are cleared. You’ll be given your key and a room inventory form.' },
  { q: 'When is the payment deadline?', a: 'All instalments must be paid by 12 October. Late payments attract a penalty after a 7-day grace period.' },
  { q: 'Can I change my room?', a: 'Yes. Go to Book › Request a room change. The hall warden reviews requests within 5 working days.' },
];

export const roomChange = {
  id: 'RC-2026-0148',
  status: 'Approved',
  from: { room: 'LB-214', label: 'Liberation · 4 in a room' },
  to: { room: 'PB-108', label: 'Perseverance · 2 in a room' },
  reason: 'Health / accessibility',
  submitted: '2026-11-03',
  steps: [
    { title: 'Submitted', detail: '3 Nov 2026 · clinic letter attached', state: 'done' },
    { title: 'Under review', detail: '4 Nov · assigned to Mrs. Adjei, Hall Warden', state: 'done' },
    { title: 'Approved', detail: '10 Nov · bed PB-108 (bottom) reserved for you', state: 'done' },
    { title: 'Fee adjusted', detail: '+ GH₵ 1,600 added as Instalment 4 · due 4 Dec', state: 'done' },
    { title: 'Move day', detail: '20 Nov 2026 · collect keys at the porters’ lodge', state: 'now' },
  ],
  history: [{ id: 'RC-2025-0911', reason: 'Noise', label: 'Block B → Liberation · Mar 2026', status: 'Declined' }],
};

export const roomChangeReasons = ['Roommate conflict', 'Health / accessibility', 'Noise', 'Closer to faculty', 'Upgrade room', 'Other'];

export const roomTypePrices = {
  '1 in a room · S/C': 16800,
  '2 in a room · S/C · balcony': 12000,
  '4 in a room · S/C · balcony': 10400,
};

export const adminDashboard = {
  kpis: [
    { label: 'Fees collected', value: 'GH₵ 4.82M', note: '79% of GH₵ 6.10M billed', tone: 'green' },
    { label: 'Overdue instalments', value: '214', note: 'GH₵ 386,500 outstanding', tone: 'red' },
    { label: 'Penalties accrued', value: 'GH₵ 38,940', note: '17 waiver requests open', tone: 'amber' },
    { label: 'Room change requests', value: '12 pending', note: 'Avg. decision time 2.4 days', tone: 'blue' },
  ],
  occupancy: [
    { block: 'Liberation', pct: 96 },
    { block: 'Perseverance', pct: 91 },
    { block: 'Facility', pct: 88 },
    { block: 'Annex', pct: 74 },
    { block: 'Blocks A–D', pct: 83 },
  ],
  changeRequests: [
    { id: 'RC-2026-0151', student: 'Abena Owusu', studentId: '10982341', from: 'BB-022', to: 'LB-310', reason: 'Roommate conflict', fee: 0, submitted: '15 Nov', status: 'Pending' },
    { id: 'RC-2026-0150', student: 'Yaw Mensah', studentId: '11004587', from: 'PB-205', to: 'FB-112', reason: 'Health / accessibility', fee: 2300, submitted: '14 Nov', status: 'Pending' },
    { id: 'RC-2026-0149', student: 'Efua Boateng', studentId: '10976520', from: 'AX-018', to: 'BC-104', reason: 'Closer to faculty', fee: -900, submitted: '13 Nov', status: 'In review' },
    { id: 'RC-2026-0147', student: 'Kojo Appiah', studentId: '11012299', from: 'LB-118', to: 'LB-121', reason: 'Noise', fee: 0, submitted: '12 Nov', status: 'Pending' },
    { id: 'RC-2026-0146', student: 'Akosua Darko', studentId: '10990014', from: 'BD-007', to: 'PB-301', reason: 'Upgrade room', fee: 3600, submitted: '11 Nov', status: 'Pending' },
  ],
  overdue: [
    { student: 'Kwame Asante', room: 'LB-214', instalment: '3 of 3', amount: 2080, dueDate: '2026-10-12' },
    { student: 'Selorm Agbeko', room: 'PB-112', instalment: '2 of 3', amount: 3120, dueDate: '2026-10-15' },
    { student: 'Nana Yeboah', room: 'BC-009', instalment: '2 of 2', amount: 4160, dueDate: '2026-10-18' },
    { student: 'Esi Quaye', room: 'FB-201', instalment: '3 of 3', amount: 2400, dueDate: '2026-10-26' },
  ],
  policy: {
    graceDays: 7,
    ratePerWeek: 0.02,
    cap: 0.1,
    autoApply: true,
    smsReminder: true,
    freezeDuringWaiver: true,
  },
};
