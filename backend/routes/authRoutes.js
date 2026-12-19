const express = require('express');

const router = express.Router();

const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimitMiddleware');

const {
  validateRegistration,
  validateLogin,
} = require('../validators/authValidator');

// Registration and login
router.post(
  '/register',
  authLimiter,
  validateRegistration,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validateLogin,
  authController.login
);

// Logout
router.post('/logout', authController.logout);

// Authenticated profile
router.get('/me', requireAuth, authController.getMe);

module.exports = router;