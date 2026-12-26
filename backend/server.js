require('dotenv').config();
const express = require('express');
const connect = require('./config/db');
const { errors } = require('./middleware');
const app = express();
app.use(express.json({ limit: '200kb' }));
app.use('/api', require('./routes'));
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use(errors);
module.exports = app;
if (require.main === module) {
  if (!process.env.JWT_SECRET) { console.error('JWT_SECRET is missing. Create backend/.env first.'); process.exit(1); }
  const port = process.env.PORT || 5000;
  connect().then(() => app.listen(port, () => console.log(`API running on http://localhost:${port}`)))
    .catch(err => { console.error('MongoDB connection failed:', err.message); process.exit(1); });
}
