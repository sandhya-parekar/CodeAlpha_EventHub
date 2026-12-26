const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { User } = require('../models');
const fail = (status, message) => Object.assign(new Error(message), { status });
const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
const auth = wrap(async (req, res, next) => {
  let id;
  try { id = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET).id; }
  catch { throw fail(401, 'Please log in to continue'); }
  req.user = await User.findById(id);
  if (!req.user) throw fail(401, 'Account not found');
  next();
});
const admin = (req, res, next) => next(req.user.role === 'admin' ? undefined : fail(403, 'Admin access required'));
const validId = (req, res, next, id) => next(mongoose.isValidObjectId(id) ? undefined : fail(400, 'Invalid id'));
const errors = (err, req, res, next) => {
  let status = err.status || 500, message = err.message;
  if (err.name === 'ValidationError' || err.name === 'CastError') status = 400;
  if (err.code === 11000) { status = 409; message = 'This record already exists'; }
  if (status === 500) { console.error(err); message = 'Something went wrong on the server'; }
  res.status(status).json({ message });
};
module.exports = { fail, wrap, auth, admin, validId, errors };
