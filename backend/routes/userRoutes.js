const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');

router.use(requireAuth);
router.get('/profile', authController.getMe);

module.exports = router;
