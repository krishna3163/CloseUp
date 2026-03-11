const express = require('express');
const router = express.Router();
const matchController = require('../controllers/matchController');
const auth = require('../middleware/auth');

router.post('/like', auth, matchController.handleLike);
router.get('/matches', auth, matchController.getMatches);

module.exports = router;
