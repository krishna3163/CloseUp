const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

router.get('/me', auth, userController.getMe);
router.get('/likes-received', auth, userController.getLikesReceived);
router.get('/profile-views', auth, userController.getProfileViews);
router.get('/profile/:id', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);
router.put('/settings', auth, userController.updateSettings);
router.post('/block', auth, userController.blockUser);
router.get('/nearby', auth, userController.getNearbyUsers);
router.post('/location', auth, userController.updateLocation);

module.exports = router;
