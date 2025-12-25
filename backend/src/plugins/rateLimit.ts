/**
 * Rate Limiting Plugin
 * Limits requests per IP address based on environment configuration
 * Applied only to /api/v1/currency endpoint
 */

import { FastifyInstance, FastifyRequest } from 'fastify';
import rateLimit from '@fastify/rate-limit';

/**
 * Registers rate limiting plugin with Fastify
 * @param fastify - Fastify instance
 * @param windowMs - Time window in milliseconds
 * @param max - Maximum number of requests per window
 */
export async function registerRateLimit(
  fastify: FastifyInstance,
  windowMs: number,
  max: number
) {
  // Register rate limiting with skipRoute to exclude /api/v1/history
  // Note: skipRoute should return true to skip rate limiting for that route
  await fastify.register(rateLimit, {
    max,
    timeWindow: windowMs,
    statusCode: 429, // Return 429 Too Many Requests instead of default 500
    skipRoute: (request: FastifyRequest) => {
      // Get the route path
      const url = request.url || '';
      const path = url.split('?')[0]; // Remove query parameters
      
      // Skip rate limiting for /api/v1/history
      // Apply to all other routes (including /api/v1/currency)
      const shouldSkip = path === '/api/v1/history';
      
      if (shouldSkip) {
        console.log(`[Rate Limit] Skipped for: ${path}`);
      } else {
        console.log(`[Rate Limit] Applied to: ${path}`);
      }
      
      return shouldSkip;
    },
    errorResponseBuilder: () => {
      return {
        error: 'Слишком частые запросы. Попробуйте через минуту.',
      };
    },
  });
  
  console.log(`Rate limiting enabled: ${max} requests per ${windowMs}ms (applies to all routes except /api/v1/history)`);
}
