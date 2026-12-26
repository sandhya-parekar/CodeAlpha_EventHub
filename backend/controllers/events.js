const { Event, Registration } = require('../models');
const { fail, wrap } = require('../middleware');
const startOf = e => new Date(`${e.date.toISOString().slice(0, 10)}T${e.time}`);
const FIELDS = ['title', 'description', 'category', 'date', 'time', 'location', 'image', 'totalSeats', 'registrationDeadline'];
const pick = body => Object.fromEntries(FIELDS.filter(k => body[k] !== undefined).map(k => [k, body[k]]));
async function check(data) {
  const doc = new Event({ ...data, availableSeats: data.totalSeats });
  await doc.validate();
  if (!Number.isInteger(doc.totalSeats)) throw fail(400, 'Capacity must be a whole number');
  if (doc.registrationDeadline > startOf(doc)) throw fail(400, 'Deadline must be before the event starts');
  return doc;
}
exports.startOf = startOf;
exports.list = wrap(async (req, res) => {
  const { search, category } = req.query, q = {};
  if (search) q.title = { $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (category) q.category = String(category);
  res.json(await Event.find(q).sort({ date: 1 }));
});
exports.get = wrap(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw fail(404, 'Event not found');
  res.json(event);
});
exports.create = wrap(async (req, res) => {
  const doc = await check(pick(req.body));
  res.status(201).json(await doc.save());
});
exports.update = wrap(async (req, res) => {
  const old = await Event.findById(req.params.id);
  if (!old) throw fail(404, 'Event not found');
  const data = { ...pick(old.toObject()), ...pick(req.body) };
  const doc = await check(data);
  const diff = doc.totalSeats - old.totalSeats;
  const set = Object.fromEntries(FIELDS.map(k => [k, doc[k]]));
  // atomic: capacity can never drop below the seats already booked
  const event = await Event.findOneAndUpdate(
    { _id: old._id, totalSeats: old.totalSeats, availableSeats: { $gte: -diff } },
    { $set: set, $inc: { availableSeats: diff } }, { new: true });
  if (!event) throw fail(409, 'Capacity is below the number of booked seats, or the event just changed');
  res.json(event);
});
exports.remove = wrap(async (req, res) => {
  if (!(await Event.findByIdAndDelete(req.params.id))) throw fail(404, 'Event not found');
  await Registration.deleteMany({ event: req.params.id });
  res.json({ message: 'Event deleted' });
});
