const { Schema, model } = require('mongoose');
const req = (type, extra = {}) => ({ type, required: true, ...extra });
const User = model('User', new Schema({
  name: req(String, { trim: true }),
  email: req(String, { unique: true, lowercase: true, trim: true }),
  password: req(String, { select: false }),
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
}));
const Event = model('Event', new Schema({
  title: req(String, { trim: true }), description: req(String), category: req(String, { trim: true }),
  date: req(Date), time: req(String, { match: /^([01]\d|2[0-3]):[0-5]\d$/ }), location: req(String),
  image: { type: String, default: '' },
  totalSeats: req(Number, { min: 1 }), availableSeats: req(Number, { min: 0 }),
  registrationDeadline: req(Date), createdAt: { type: Date, default: Date.now }
}));
const regSchema = new Schema({
  user: req(Schema.Types.ObjectId, { ref: 'User' }),
  event: req(Schema.Types.ObjectId, { ref: 'Event' }),
  registrationDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['registered', 'cancelled'], default: 'registered' }
});
regSchema.index({ user: 1, event: 1 }, { unique: true });
module.exports = { User, Event, Registration: model('Registration', regSchema) };
