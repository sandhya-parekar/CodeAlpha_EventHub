const test = require('node:test');
const assert = require('node:assert');
process.env.JWT_SECRET = 'test-only-secret';
// Uses a separate database, which is wiped before and after the run
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/codealpha_eventhub_test';
const mongoose = require('mongoose');
const app = require('../server');
const connect = require('../config/db');
const { User, Event, Registration } = require('../models');

test('EventHub API workflows', async t => {
  await connect();
  await mongoose.connection.dropDatabase();
  await Promise.all([User.init(), Registration.init()]);
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  t.after(async () => { server.close(); await mongoose.connection.dropDatabase(); await mongoose.disconnect(); });
  const call = async (method, url, token, body) => {
    const res = await fetch(base + url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body && JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  const signup = n => call('POST', '/auth/register', '', { name: n, email: `${n}@test.local`, password: 'password123', role: 'admin' });
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const data = { title: 'Test', description: 'd', category: 'Technology', date: day(10), time: '10:00', location: 'Pune', totalSeats: 1, registrationDeadline: day(5) };
  let a, b, boss, event, reg;

  await t.test('registration and login', async () => {
    a = (await signup('a')).body; b = (await signup('b')).body;
    assert.equal(a.user.role, 'user');
    assert.notEqual((await User.findById(a.user._id).select('+password')).password, 'password123');
    assert.equal((await call('POST', '/auth/login', '', { email: 'a@test.local', password: 'password123' })).status, 200);
    assert.equal((await call('POST', '/auth/login', '', { email: 'a@test.local', password: 'wrong' })).status, 401);
    await signup('boss');
    await User.updateOne({ email: 'boss@test.local' }, { role: 'admin' });
    boss = (await call('POST', '/auth/login', '', { email: 'boss@test.local', password: 'password123' })).body;
    assert.equal(boss.user.role, 'admin');
  });
  await t.test('unauthorized access is blocked', async () => {
    assert.equal((await call('GET', '/registrations/my', '')).status, 401);
    assert.equal((await call('POST', '/events', a.token, data)).status, 403);
    assert.equal((await call('GET', '/admin/dashboard', a.token)).status, 403);
  });
  await t.test('admin creates; users list and view events', async () => {
    const res = await call('POST', '/events', boss.token, data);
    assert.equal(res.status, 201); event = res.body;
    assert.equal((await call('GET', '/events?search=tes&category=Technology', '')).body.length, 1);
    assert.equal((await call('GET', `/events/${event._id}`, '')).body.availableSeats, 1);
  });
  await t.test('simultaneous requests never exceed capacity', async () => {
    const res = await Promise.all([a, b].map(u => call('POST', '/registrations', u.token, { eventId: event._id })));
    assert.deepEqual(res.map(r => r.status).sort(), [201, 409]);
    assert.equal((await Event.findById(event._id)).availableSeats, 0);
    if (res[1].status === 201) [a, b] = [b, a];
    reg = res.find(r => r.status === 201).body;
  });
  await t.test('duplicate and full event are rejected', async () => {
    assert.match((await call('POST', '/registrations', a.token, { eventId: event._id })).body.message, /already/);
    assert.match((await call('POST', '/registrations', b.token, { eventId: event._id })).body.message, /full/);
  });
  await t.test('my registrations, ownership, cancel and re-register', async () => {
    assert.equal((await call('GET', '/registrations/my', a.token)).body.length, 1);
    assert.equal((await call('GET', '/registrations/my', b.token)).body.length, 0);
    assert.equal((await call('DELETE', `/registrations/${reg._id}`, b.token)).status, 404);
    assert.equal((await call('DELETE', `/registrations/${reg._id}`, a.token)).status, 200);
    assert.equal((await call('DELETE', `/registrations/${reg._id}`, a.token)).status, 409);
    assert.equal((await Event.findById(event._id)).availableSeats, 1);
    assert.equal((await call('POST', '/registrations', a.token, { eventId: event._id })).status, 201);
  });
  await t.test('deadline and completed events are rejected', async () => {
    await Event.updateOne({ _id: event._id }, { registrationDeadline: day(-1) });
    assert.match((await call('POST', '/registrations', b.token, { eventId: event._id })).body.message, /deadline/);
    await Event.updateOne({ _id: event._id }, { date: day(-2) });
    assert.match((await call('POST', '/registrations', b.token, { eventId: event._id })).body.message, /over/);
    await Event.updateOne({ _id: event._id }, { date: day(10), registrationDeadline: day(5) });
  });
  await t.test('admin edits, views registrations and deletes', async () => {
    const res = await call('PUT', `/events/${event._id}`, boss.token, { title: 'Edited', totalSeats: 3 });
    assert.equal(res.body.availableSeats, 2);
    assert.equal((await call('GET', `/admin/events/${event._id}/registrations`, boss.token)).body.length, 1);
    assert.equal((await call('GET', '/admin/registrations', boss.token)).status, 200);
    assert.equal((await call('GET', '/admin/dashboard', boss.token)).body.events, 1);
    assert.equal((await call('DELETE', `/events/${event._id}`, boss.token)).status, 200);
    assert.equal(await Registration.countDocuments(), 0);
  });
});
