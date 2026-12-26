const { User, Event, Registration } = require('../models');
const { wrap } = require('../middleware');
const list = filter => Registration.find(filter).populate('user', 'name email').populate('event', 'title date').sort({ registrationDate: -1 });
exports.dashboard = wrap(async (req, res) => {
  const [events, users, registrations] = await Promise.all([
    Event.countDocuments(), User.countDocuments(), Registration.countDocuments({ status: 'registered' })]);
  res.json({ events, users, registrations });
});
exports.all = wrap(async (req, res) => res.json(await list({})));
exports.forEvent = wrap(async (req, res) => res.json(await list({ event: req.params.id })));
