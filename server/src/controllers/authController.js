const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

const { STAY_TYPES, UG_ID_REGEX } = Student;

const PASSWORD_RULES = [
  { test: (p) => p.length >= 8, message: 'at least 8 characters' },
  { test: (p) => /[a-z]/.test(p) && /[A-Z]/.test(p), message: 'upper and lower case letters' },
  { test: (p) => /\d/.test(p), message: 'a number' },
  { test: (p) => /[^A-Za-z0-9]/.test(p), message: 'a special character' },
];

// Accepts the API values and the labels used by the student portal.
const STAY_TYPE_ALIASES = {
  REGULAR_SEMESTER: STAY_TYPES.REGULAR_SEMESTER,
  'REGULAR SEMESTER': STAY_TYPES.REGULAR_SEMESTER,
  VACATION_STAY: STAY_TYPES.VACATION_STAY,
  'VACATION STAY': STAY_TYPES.VACATION_STAY,
};

const normaliseStayType = (value) => {
  if (value === undefined || value === null || value === '') return STAY_TYPES.REGULAR_SEMESTER;
  return STAY_TYPE_ALIASES[String(value).trim().toUpperCase()] || null;
};

const signToken = (student) =>
  jwt.sign({ id: student._id.toString(), role: student.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sendAuthResponse = (res, statusCode, student) =>
  res.status(statusCode).json({ token: signToken(student), user: student.toJSON() });

// POST /api/v1/auth/register
const register = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      studentId,
      email,
      phone,
      dob,
      gender,
      institution,
      programme,
      level,
      stayType,
      guardian,
      guardianName,
      guardianPhone,
      guardianRelation,
      password,
    } = req.body || {};

    if (typeof studentId !== 'string' || !UG_ID_REGEX.test(studentId.trim())) {
      return res.status(400).json({ message: 'Student ID must be exactly 8 digits' });
    }

    const normalisedStayType = normaliseStayType(stayType);
    if (!normalisedStayType) {
      return res.status(400).json({ message: 'Stay type must be REGULAR_SEMESTER or VACATION_STAY' });
    }

    if (typeof password !== 'string') {
      return res.status(400).json({ message: 'Password is required' });
    }
    const failed = PASSWORD_RULES.filter((rule) => !rule.test(password)).map((rule) => rule.message);
    if (failed.length) {
      return res.status(400).json({ message: `Password must contain ${failed.join(', ')}` });
    }

    const guardianDetails = guardian || {
      name: guardianName,
      phone: guardianPhone,
      relation: guardianRelation,
    };
    const hasGuardian = Object.values(guardianDetails).some(Boolean);

    const student = await Student.create({
      firstName,
      lastName,
      studentId: studentId.trim(),
      email,
      phone,
      dob,
      gender,
      institution,
      programme,
      level: level === '' || level === undefined ? undefined : Number(level),
      stayType: normalisedStayType,
      guardian: hasGuardian ? guardianDetails : undefined,
      password,
    });

    return sendAuthResponse(res, 201, student);
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue || {})[0] || 'field';
      const label = field === 'studentId' ? 'Student ID' : field;
      return res.status(409).json({ message: `An account with this ${label} already exists` });
    }
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)
        .map((e) => e.message)
        .join('; ');
      return res.status(400).json({ message });
    }
    return next(err);
  }
};

// POST /api/v1/auth/login
// Log in with the 8-digit UG student ID or the email address.
const login = async (req, res, next) => {
  try {
    const { studentId, email, identifier, password } = req.body || {};
    const id = String(identifier || studentId || email || '').trim();

    if (!id || typeof password !== 'string' || !password) {
      return res.status(400).json({ message: 'Enter your student ID (or email) and password' });
    }

    const query = UG_ID_REGEX.test(id) ? { studentId: id } : { email: id.toLowerCase() };
    const student = await Student.findOne(query).select('+password');

    if (!student || !(await student.comparePassword(password))) {
      return res.status(401).json({ message: 'Incorrect student ID/email or password' });
    }

    return sendAuthResponse(res, 200, student);
  } catch (err) {
    return next(err);
  }
};

// GET /api/v1/auth/me
const getMe = (req, res) => res.status(200).json({ user: req.user.toJSON() });

module.exports = { register, login, getMe };
