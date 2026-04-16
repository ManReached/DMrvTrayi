const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

// Lightweight hit logging
router.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  // Optional: Only log if not in high-traffic production or if explicitly needed
  if (process.env.NODE_ENV !== 'production' || req.query.log) {
    console.info(`[HealthCheck] ${timestamp} - ${req.method} ${req.originalUrl}`);
  }
  next();
});

/**
 * @description Lightweight health check
 * @route GET /health
 * @performance Respond in <50ms, no DB dependency
 */
router.get('/', (req, res) => {
  const healthCheck = {
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development'
  };

  try {
    res.status(200).json(healthCheck);
  } catch (error) {
    healthCheck.status = 'error';
    res.status(503).json(healthCheck);
  }
});

/**
 * @description Deep health check including database connection
 * @route GET /health/deep
 */
router.get('/deep', async (req, res) => {
  try {
    // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
    const isConnected = mongoose.connection.readyState === 1;
    
    const status = isConnected ? 'ok' : 'error';
    const dbStatus = isConnected ? 'connected' : 'disconnected';

    res.status(isConnected ? 200 : 503).json({
      status,
      db: dbStatus
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      db: 'disconnected',
      message: error.message
    });
  }
});

module.exports = router;
