/**
 * BHMS v1.0.0 — Database Seed Script
 * Owner: Aham Adomah Elienam Tsorblewu
 */
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', 'server', '.env') });
const Student = require('../server/src/models/Student');

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI;

async function connect() {
  if (!MONGO_URI) throw new Error('MONGO_URI (or MONGODB_URI) is not set.');
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');
}

async function seedStudents() {
  await Student.deleteMany({});
  const students = await Student.create([
    { firstName: 'Ama', lastName: 'Admin', studentId: '10000001', email: 'admin@st.ug.edu.gh', phone: '0244000001', gender: 'Female', stayType: 'REGULAR_SEMESTER', role: 'admin', password: 'Password123!' },
    { firstName: 'Kwame', lastName: 'Mensah', studentId: '10987654', email: 'kmensah@st.ug.edu.gh', phone: '0244123456', gender: 'Male', stayType: 'REGULAR_SEMESTER', level: 200, password: 'Password123!' },
    { firstName: 'Ama', lastName: 'Boateng', studentId: '10987655', email: 'aboateng@st.ug.edu.gh', phone: '0244123457', gender: 'Female', stayType: 'REGULAR_SEMESTER', level: 300, password: 'Password123!' },
    { firstName: 'Kojo', lastName: 'Owusu', studentId: '10987656', email: 'kowusu@st.ug.edu.gh', phone: '0244123458', gender: 'Male', stayType: 'REGULAR_SEMESTER', level: 100, password: 'Password123!' },
    { firstName: 'Akosua', lastName: 'Adjei', studentId: '10987657', email: 'aadjei@st.ug.edu.gh', phone: '0244123459', gender: 'Female', stayType: 'REGULAR_SEMESTER', level: 400, password: 'Password123!' },
    { firstName: 'Yaw', lastName: 'Darko', studentId: '10987658', email: 'ydarko@st.ug.edu.gh', phone: '0244123460', gender: 'Male', stayType: 'VACATION_STAY', level: 200, password: 'Password123!' },
    { firstName: 'Adwoa', lastName: 'Nyarko', studentId: '10987659', email: 'anyarko@st.ug.edu.gh', phone: '0244123461', gender: 'Female', stayType: 'VACATION_STAY', level: 300, password: 'Password123!' },
    { firstName: 'Kofi', lastName: 'Asante', studentId: '10987660', email: 'kasante@st.ug.edu.gh', phone: '0244123462', gender: 'Male', stayType: 'REGULAR_SEMESTER', level: 200, password: 'Password123!' },
    { firstName: 'Abena', lastName: 'Sarpong', studentId: '10987661', email: 'asarpong@st.ug.edu.gh', phone: '0244123463', gender: 'Female', stayType: 'VACATION_STAY', level: 100, password: 'Password123!' },
    { firstName: 'Kwesi', lastName: 'Anane', studentId: '10987662', email: 'kanane@st.ug.edu.gh', phone: '0244123464', gender: 'Male', stayType: 'REGULAR_SEMESTER', level: 400, password: 'Password123!' }
  ]);
  console.log('Seeded ' + students.length + ' students');
  return students;
}

async function run() {
  try {
    await connect();
    await seedStudents();
    console.log('\nDone.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    try { await mongoose.connection.close(); } catch (_) {}
    process.exit(1);
  }
}

run();
