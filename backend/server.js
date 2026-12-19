const path = require('path');
const dotenv = require('dotenv');

// Load .env from the backend directory
const envPath = path.join(__dirname, '.env');
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('❌ Error loading .env:', result.error.message);
} else {
  console.log('✅ .env file loaded successfully');
  console.log(
    'MongoDB URI found:',
    Boolean(process.env.MONGODB_URI)
  );
}

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const predictionRoutes = require('./routes/predictionRoutes');
const userRoutes = require('./routes/userRoutes');
const errorHandler = require('./middleware/errorMiddleware');
const { checkMlHealth } = require('./services/mlClientService');

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const MONGODB_URI = process.env.MONGODB_URI ;

// Trust proxy for rate limiting behind reverse proxies
app.set('trust proxy', 1);

// Middleware
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/api/health', async (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  const mlStatus = await checkMlHealth();

  res.status(200).json({
    status: 'healthy',
    service: 'OfferShield Backend API',
    database: dbStatus,
    mlService: mlStatus ? 'connected' : 'offline',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/users', userRoutes);

// Centralized Error Handling
app.use(errorHandler);

// Connect to MongoDB and start HTTP Server
// Connect to MongoDB and start HTTP Server
async function startServer() {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error(
        'MONGODB_URI is undefined. Check backend/.env'
      );
    }

    await mongoose.connect(mongoUri);

    console.log(
      '✅ [OfferShield] MongoDB connected successfully!'
    );

    app.listen(PORT, () => {
      console.log(
        `🚀 [OfferShield Backend] Server running on port ${PORT}`
      );

      console.log(
        `🔗 Health check: http://localhost:${PORT}/api/health`
      );
    });
  } catch (error) {
    console.error(
      '❌ [OfferShield Database Error]:',
      error.message
    );

    process.exit(1);
  }
}

startServer();

module.exports = app;
