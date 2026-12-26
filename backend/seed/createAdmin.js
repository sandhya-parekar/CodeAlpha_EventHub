const bcrypt = require('bcryptjs');
const connect = require('../config/db');
const { User } = require('../models');
(async () => {
  const { ADMIN_NAME = 'Admin', ADMIN_EMAIL, ADMIN_PASSWORD = '' } = process.env;
  if (!ADMIN_EMAIL || ADMIN_PASSWORD.length < 8) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (8+ characters) in .env');
  await connect();
  if (await User.exists({ role: 'admin' })) console.log('An admin already exists. Nothing changed.');
  else if (await User.exists({ email: ADMIN_EMAIL.toLowerCase() })) console.log('That email belongs to a user. Use a different ADMIN_EMAIL.');
  else {
    await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: await bcrypt.hash(ADMIN_PASSWORD, 10), role: 'admin' });
    console.log('Admin created:', ADMIN_EMAIL);
  }
  process.exit(0);
})().catch(err => { console.error(err.message); process.exit(1); });
