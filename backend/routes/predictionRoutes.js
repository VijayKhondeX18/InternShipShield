const express = require('express');
const router = express.Router();
const predictionController = require('../controllers/predictionController');
const { requireAuth } = require('../middleware/authMiddleware');
const { predictionLimiter } = require('../middleware/rateLimitMiddleware');
const {
  validateInternshipInput,
  validateJobOfferInput,
} = require('../validators/predictionValidator');

// User must be authenticated for all prediction routes
router.use(requireAuth);

// Dashboard statistics
router.get('/stats', predictionController.getDashboardStats);

// History listing and single record retrieval
router.get('/history', predictionController.getHistory);
router.get('/:id', predictionController.getPredictionById);
router.delete('/:id', predictionController.deletePrediction);

// Prediction endpoints
router.post(
  '/internship',
  predictionLimiter,
  validateInternshipInput,
  predictionController.predictInternship
);

router.post(
  '/job-offer',
  predictionLimiter,
  validateJobOfferInput,
  predictionController.predictJobOffer
);

module.exports = router;
