const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    opportunityType: {
      type: String,
      required: true,
      enum: ['internship', 'job_offer'],
    },
    submittedFeatures: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    predictedClass: {
      type: Number, // 0 = Lower Indicated Risk, 1 = Elevated / Suspicious Risk
      required: true,
    },
    riskCategory: {
      type: String,
      required: true,
      enum: [
        'Low Risk',
        'Moderate Risk',
        'High Risk',
        'Very High Risk',
        'Lower Indicated Risk',
        'Needs Further Verification',
        'Potentially Suspicious',
        'Low',
        'Moderate',
        'High',
        'Very High',
      ],
    },
    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    supportedModelOutput: {
      riskScore: { type: Number, default: null },
      confidenceScore: { type: Number, default: null },
      riskIndicators: [{ type: String }],
      positiveIndicators: [{ type: String }],
      unverifiedItems: [{ type: String }],
      recommendedSteps: [{ type: String }],
      assessmentAnswers: [{ type: mongoose.Schema.Types.Mixed }],
      factorBreakdown: [{ type: mongoose.Schema.Types.Mixed }],
      explanation: { type: String },
      isDemonstrationMode: { type: Boolean, default: true },
    },
    modelVersion: {
      type: String,
      default: 'v2.0-kaggle-integrated',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for fast history queries per user
predictionSchema.index({ userId: 1, createdAt: -1 });
predictionSchema.index({ userId: 1, opportunityType: 1 });
predictionSchema.index({ userId: 1, riskCategory: 1 });

module.exports = mongoose.model('Prediction', predictionSchema);
