import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';
const TEST_DB = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/reclaim_test';

const api = request(app);
const auth = (user) => ({ Authorization: `Bearer ${user.token}` });
const users = {};
let itemId;

const newItem = {
  type: 'found',
  title: 'Black water bottle',
  description: 'Steel bottle with a sticker',
  category: 'Other',
  location: 'Library',
  date: '2026-01-10',
};

before(async () => {
  await mongoose.connect(TEST_DB);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  for (const name of ['asha', 'ravi', 'meera']) {
    const res = await api
      .post('/api/auth/register')
      .send({ name, email: `${name}@example.com`, password: 'password123' });
    users[name] = res.body;
  }
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('rejects weak passwords and duplicate emails', async () => {
  await api.post('/api/auth/register').send({ name: 'x', email: 'x@example.com', password: '123' }).expect(400);
  await api
    .post('/api/auth/register')
    .send({ name: 'x', email: 'asha@example.com', password: 'password123' })
    .expect(409);
});

test('login rejects wrong passwords and injected objects', async () => {
  await api.post('/api/auth/login').send({ email: 'asha@example.com', password: 'wrongpass' }).expect(401);
  await api.post('/api/auth/login').send({ email: { $ne: null }, password: 'password123' }).expect(400);
});

test('posting requires login and valid fields', async () => {
  await api.post('/api/items').send(newItem).expect(401);
  await api.post('/api/items').set(auth(users.asha)).send({ ...newItem, date: '2999-01-01' }).expect(400);
  const res = await api.post('/api/items').set(auth(users.asha)).send(newItem).expect(201);
  itemId = res.body._id;
});

test('search and filters find the item', async () => {
  const hit = await api.get('/api/items?q=bottle&type=found').expect(200);
  assert.equal(hit.body.items.length, 1);
  const miss = await api.get('/api/items?q=(bottle&type=lost').expect(200);
  assert.equal(miss.body.items.length, 0);
});

test('only the owner can edit a post', async () => {
  await api.put(`/api/items/${itemId}`).set(auth(users.ravi)).send({ title: 'Mine now' }).expect(403);
  const res = await api
    .put(`/api/items/${itemId}`)
    .set(auth(users.asha))
    .send({ title: 'Blue water bottle', status: 'returned' })
    .expect(200);
  assert.equal(res.body.title, 'Blue water bottle');
  assert.equal(res.body.status, 'open');
});

test('claim workflow: approve returns the item and shares contacts', async () => {
  const claim = (user) =>
    api.post(`/api/items/${itemId}/claims`).set(auth(user)).send({ message: 'It has my initials on the base' });

  await claim(users.asha).expect(400);
  const ravi = await claim(users.ravi).expect(201);
  const meera = await claim(users.meera).expect(201);

  const pending = await api.get('/api/claims/mine').set(auth(users.ravi)).expect(200);
  assert.equal(pending.body[0].item.postedBy.email, undefined);

  await api.patch(`/api/claims/${ravi.body._id}`).set(auth(users.meera)).send({ status: 'approved' }).expect(403);
  await api.patch(`/api/claims/${ravi.body._id}`).set(auth(users.asha)).send({ status: 'approved' }).expect(200);
  await api.patch(`/api/claims/${meera.body._id}`).set(auth(users.asha)).send({ status: 'approved' }).expect(409);

  const approved = await api.get('/api/claims/mine').set(auth(users.ravi)).expect(200);
  assert.equal(approved.body[0].item.status, 'returned');
  assert.equal(approved.body[0].item.postedBy.email, 'asha@example.com');

  const all = await api.get(`/api/items/${itemId}/claims`).set(auth(users.asha)).expect(200);
  const byName = Object.fromEntries(all.body.map((c) => [c.claimant.name, c]));
  assert.equal(byName.meera.status, 'rejected');
  assert.equal(byName.meera.claimant.email, undefined);
  assert.equal(byName.ravi.claimant.email, 'ravi@example.com');
  assert.equal(byName.ravi.item.postedBy.email, undefined);
});

test('claiming the same item twice by the same user is rejected', async () => {
  const item = await api.post('/api/items').set(auth(users.asha)).send(newItem).expect(201);
  const id = item.body._id;

  const claim = () =>
    api.post(`/api/items/${id}/claims`).set(auth(users.ravi)).send({ message: 'It is mine' });

  await claim().expect(201);
  await claim().expect(409);
});

test('bad ids and unknown routes return clean errors', async () => {
  await api.get('/api/items/not-an-id').expect(400);
  await api.get('/api/items/000000000000000000000000').expect(404);
  await api.get('/api/nope').expect(404);
});

test('deleting a post removes it', async () => {
  await api.delete(`/api/items/${itemId}`).set(auth(users.asha)).expect(204);
  await api.get(`/api/items/${itemId}`).expect(404);
});
