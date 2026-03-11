const { signup, login } = require('../controllers/authController');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

jest.mock('../models/User');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('Auth Controller', () => {
    let req, res;

    beforeEach(() => {
        req = { body: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn()
        };
    });

    test('signup should create a new user and return a token', async () => {
        req.body = { email: 'test@test.com', password: 'password', name: 'Test', age: 20, gender: 'male' };
        User.findOne.mockResolvedValue(null);
        bcrypt.hash.mockResolvedValue('hashed_pass');
        User.prototype.save = jest.fn().mockResolvedValue(true);
        User.prototype.toObject = jest.fn().mockReturnValue({ _id: '123', name: 'Test' });
        jwt.sign.mockReturnValue('fake_token');

        await signup(req, res);

        expect(res.status).toHaveBeenCalledWith(201);
        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: 'fake_token' }));
    });

    test('login should return a token for valid credentials', async () => {
        req.body = { email: 'test@test.com', password: 'password' };
        User.findOne.mockResolvedValue({ _id: '123', password: 'hashed_pass', toObject: () => ({_id: '123'}) });
        bcrypt.compare.mockResolvedValue(true);
        jwt.sign.mockReturnValue('fake_token');

        await login(req, res);

        expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: 'fake_token' }));
    });
});
