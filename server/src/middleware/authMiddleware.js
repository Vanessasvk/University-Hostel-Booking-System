const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

const protect = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Not authorised: no token provided' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ message: 'Not authorised: invalid or expired token' });
  }

  try {
    const student = await Student.findById(decoded.id);
    if (!student) {
      return res.status(401).json({ message: 'Not authorised: account no longer exists' });
    }

    if (student.passwordChangedAt && decoded.iat * 1000 < student.passwordChangedAt.getTime()) {
      return res.status(401).json({ message: 'Not authorised: password changed, log in again' });
    }

    req.user = student;
    return next();
  } catch (err) {
    return next(err);
  }
};

module.exports = { protect };
