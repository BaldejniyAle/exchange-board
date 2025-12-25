/**
 * Main Server Entry Point
 * Initializes and starts the Fastify server with all plugins and routes
 */

import Fastify from 'fastify';
import dotenv from 'dotenv';
import { connectToDatabase } from './db/index.js';
import { registerCors } from './plugins/cors.js';
import { registerRateLimit } from './plugins/rateLimit.js';
import { registerCurrencyRoutes } from './routes/currency.js';
import { registerHistoryRoutes } from './routes/history.js';

// Load environment variables
dotenv.config();

/**
 * Environment configuration with defaults
 */
const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/currencydb',
  trustProxy: process.env.TRUST_PROXY === 'true',
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '5000', 10),
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '1', 10),
  corsAllowOrigins: process.env.CORS_ALLOW_ORIGINS || '*',
};

/**
 * Initializes the Fastify server
 */
async function startServer() {
  // Create Fastify instance
  const fastify = Fastify({
    logger: false, // Using console.log for logging as per requirements
    trustProxy: config.trustProxy,
  });

  try {
    // Connect to MongoDB
    console.log('Connecting to MongoDB...');
    await connectToDatabase(config.mongoUri);

    // Register plugins
    await registerCors(fastify, config.corsAllowOrigins);
    
    // Register history route first (without rate limiting)
    await registerHistoryRoutes(fastify);
    
    // Register rate limiting (will apply to all routes except those skipped)
    await registerRateLimit(fastify, config.rateLimitWindowMs, config.rateLimitMax);
    
    // Register currency route (rate limiting will apply to it)
    await registerCurrencyRoutes(fastify);

    // Start server
    await fastify.listen({ port: config.port, host: '0.0.0.0' });
    console.log(`Server listening on port ${config.port}`);
    console.log(`Trust proxy: ${config.trustProxy}`);
    console.log(`Rate limit: ${config.rateLimitMax} requests per ${config.rateLimitWindowMs}ms`);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();
