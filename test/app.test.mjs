import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { connectDB } from '../db.mjs';
import app from '../app.mjs';

let mongod;

test.before(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await connectDB(uri);
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
});

test('GET / returns 200 and contains landing title', async (t) => {
  const res = await request(app).get('/');
  assert.strictEqual(res.status, 200);
  assert.match(res.text, /Bienvenido|SuperManager/);
});

test('GET /superheroes returns list', async (t) => {
  const res = await request(app).get('/superheroes');
  assert.strictEqual(res.status, 200);
  assert.match(res.text, /Listado de Superhéroes/);
});

test('GET /superheroes/new returns form', async () => {
  const res = await request(app).get('/superheroes/new');
  assert.strictEqual(res.status, 200);
  assert.match(res.text, /Agregar Superhéroe/);
});

test('POST /superheroes returns 400 on validation errors', async () => {
  const res = await request(app).post('/superheroes').type('form').send({ name: '', alias: '', powerLevel: 'abc' });
  assert.strictEqual(res.status, 400);
  assert.match(res.text, /El nombre es obligatorio/);
});

test('POST /superheroes should create and redirect on valid data', async () => {
  const res = await request(app).post('/superheroes').type('form').send({ name: 'Batman', alias: 'Bruce Wayne', universe: 'DC', powerLevel: 75 });
  assert.strictEqual(res.status, 302);
  const follow = await request(app).get(res.header.location);
  assert.strictEqual(follow.status, 200);
  assert.match(follow.text, /Batman/);
});