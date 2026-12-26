const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { fail, wrap } = require('../middleware');
const session = u => ({
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { _id: u._id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt }
});
exports.register = wrap(async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8)
    throw fail(400, 'Enter a name, a valid email and a password of at least 8 characters');
  if (await User.exists({ email })) throw fail(409, 'That email is already registered');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});
exports.login = wrap(async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(String(req.body.password || ''), user.password)))
    throw fail(401, 'Incorrect email or password');
  res.json(session(user));
});
exports.me = (req, res) => res.json(req.user);
