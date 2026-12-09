const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const STAY_TYPES = Object.freeze({
  REGULAR_SEMESTER: 'REGULAR_SEMESTER',
  VACATION_STAY: 'VACATION_STAY',
});

const UG_ID_REGEX = /^\d{8}$/;
const PHONE_REGEX = /^0\d{9}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const normalisePhone = (value) => (typeof value === 'string' ? value.replace(/\s/g, '') : value);

const guardianSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: [true, 'Guardian name is required'] },
    phone: {
      type: String,
      set: normalisePhone,
      required: [true, 'Guardian phone is required'],
      match: [PHONE_REGEX, 'Guardian phone must be a 10-digit number starting with 0'],
    },
    relation: { type: String, trim: true },
  },
  { _id: false }
);

const studentSchema = new mongoose.Schema(
  {
    firstName: { type: String, trim: true, required: [true, 'First name is required'] },
    lastName: { type: String, trim: true, required: [true, 'Last name is required'] },
    studentId: {
      type: String,
      trim: true,
      unique: true,
      required: [true, 'Student ID is required'],
      match: [UG_ID_REGEX, 'Student ID must be exactly 8 digits'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      required: [true, 'Email is required'],
      match: [EMAIL_REGEX, 'Enter a valid email'],
    },
    phone: {
      type: String,
      set: normalisePhone,
      required: [true, 'Phone number is required'],
      match: [PHONE_REGEX, 'Phone must be a 10-digit number starting with 0'],
    },
    dob: { type: Date },
    gender: { type: String, enum: ['Male', 'Female'] },
    institution: { type: String, trim: true, default: 'University of Ghana' },
    programme: { type: String, trim: true },
    level: { type: Number, enum: [100, 200, 300, 400, 500, 600] },
    stayType: {
      type: String,
      enum: {
        values: Object.values(STAY_TYPES),
        message: 'Stay type must be REGULAR_SEMESTER or VACATION_STAY',
      },
      default: STAY_TYPES.REGULAR_SEMESTER,
      required: true,
    },
    guardian: { type: guardianSchema },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    passwordChangedAt: { type: Date },
  },
  { timestamps: true }
);

studentSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
  if (!this.isNew) this.passwordChangedAt = new Date();
});

studentSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

studentSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  },
});

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
module.exports.STAY_TYPES = STAY_TYPES;
module.exports.UG_ID_REGEX = UG_ID_REGEX;
