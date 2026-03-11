const request = require('supertest');
const mongoose = require('mongoose');
const express = require('express');
const app = express();
const User = require('../models/User');
const authRoutes = require('../routes/auth');

app.use(express.json());
app.use('/api/auth', authRoutes);

describe('Auth API', () => {
  beforeAll(async () => {
    const url = `mongodb://127.0.0.1/dating_app_test`;
    await mongoose.connect(url, { useNewUrlParser: true });
  });

  afterAll(async () => {
    await User.deleteMany();
    await mongoose.connection.close();
  });

  it('should signup a new user', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test Unit',
        email: 'test@unit.com',
        password: 'password123',
        age: 25,
        gender: 'male'
      });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toHaveProperty('token');
  });

  it('should not signup a user with existing email', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        name: 'Test Unit',
        email: 'test@unit.com',
        password: 'password123',
        age: 25,
        gender: 'male'
      });
    expect(res.statusCode).toEqual(400);
  });

  it('should login an existing user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'test@unit.com',
        password: 'password123'
      });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('token');
  });
});
