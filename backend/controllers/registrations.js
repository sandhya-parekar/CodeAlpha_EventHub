const mongoose = require('mongoose');
const { Event, Registration } = require('../models');
const { fail, wrap } = require('../middleware');
const { startOf } = require('./events');
const release = id => Event.updateOne({ _id: id }, { $inc: { availableSeats: 1 } });
exports.create = wrap(async (req, res) => {
  const eventId = String(req.body.eventId || ''), user = req.user._id;
  if (!mongoose.isValidObjectId(eventId)) throw fail(400, 'A valid eventId is required');
  const event = await Event.findById(eventId);
  if (!event) throw fail(404, 'Event not found');
  if (startOf(event) <= new Date()) throw fail(400, 'This event is already over');
  if (event.registrationDeadline < new Date()) throw fail(400, 'Registration deadline has passed');
  if (await Registration.exists({ user, event: eventId, status: 'registered' }))
    throw fail(409, 'You are already registered for this event');
  // atomic seat reservation: only succeeds while a seat remains
  const seat = await Event.findOneAndUpdate({ _id: eventId, availableSeats: { $gt: 0 } }, { $inc: { availableSeats: -1 } });
  if (!seat) throw fail(409, 'This event is full');
  try {
    const reg = await Registration.findOneAndUpdate(
      { user, event: eventId, status: 'cancelled' },
      { status: 'registered', registrationDate: new Date() }, { new: true })
      || await Registration.create({ user, event: eventId });
    res.status(201).json(reg);
  } catch (err) {
    await release(eventId);
    if (err.code === 11000) throw fail(409, 'You are already registered for this event');
    throw err;
  }
});
exports.mine = wrap(async (req, res) =>
  res.json(await Registration.find({ user: req.user._id }).populate('event').sort({ registrationDate: -1 })));
exports.cancel = wrap(async (req, res) => {
  const filter = { _id: req.params.id, user: req.user._id };
  const current = await Registration.findOne(filter).populate('event');
  if (!current) throw fail(404, 'Registration not found');
  if (current.event && startOf(current.event) <= new Date()) throw fail(400, 'A completed event cannot be cancelled');
  const reg = await Registration.findOneAndUpdate({ ...filter, status: 'registered' }, { status: 'cancelled' }, { new: true });
  if (!reg) throw fail(409, 'This registration is already cancelled');
  await release(reg.event);
  res.json({ message: 'Registration cancelled', registration: reg });
});
